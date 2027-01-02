// content/sims/thermometers/sketch.js - two thermometers side by side: which number is less, how far each is from zero, and the gap between them.
//
// Lower on the thermometer is always less, so −8 is less than −3 even though 8 is more than 3.
// Distance from zero is shown apart from that, as a length with no direction.

let a, b, far = false, readouts;
let walking = 0;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const show = (v) => (v < 0 ? `−${-v}` : `${v}`);

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Drag either thermometer. Lower down is colder, and colder is less.";
    const controls = document.getElementById("controls");
    a = SimKit.slider(controls, { label: "Town A", min: -20, max: 20, step: 1, value: -8, digits: 0, onChange: refresh });
    b = SimKit.slider(controls, { label: "Town B", min: -20, max: 20, step: 1, value: -3, digits: 0, onChange: refresh });
    SimKit.checkbox(controls, { label: "Show distance from zero", onChange: (on) => { far = on; refresh(); } });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Swap the signs", onClick: () => { a.set(-a.value()); b.set(-b.value()); refresh(); } });
    // Town A walks up or down one degree at a time, so the sum can be counted
    const walk = (by) => {
      clearInterval(walking);
      const from = a.value(), to = Math.max(-20, Math.min(20, from + by));
      walking = setInterval(() => {
        if (a.value() === to) {
          clearInterval(walking);
          document.getElementById("say").textContent = `Town A went from ${show(from)}, ${to > from ? "up" : "down"} ${Math.abs(to - from)}, to ${show(to)}.`;
          return;
        }
        a.set(a.value() + Math.sign(by));
        refresh();
      }, 280);
    };
    SimKit.button(buttons, { label: "A warms by 5", onClick: () => walk(5) });
    SimKit.button(buttons, { label: "A cools by 5", onClick: () => walk(-5) });
    // Drag either column
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.width) / box.width]; };
    const columns = () => { const mid = p.width / 2, off = Math.min(110, p.width * 0.26); return [[a, mid - off], [b, mid + off]]; };
    const grabbed = (e) => columns().find(([, x]) => Math.abs(at_(e)[0] - x) < 30) || null;
    const move = (e) => {
      clearInterval(walking);
      const top = 22, base = p.height - 34;
      held[0].set(Math.max(-20, Math.min(20, Math.round(((base - at_(e)[1]) / (base - top)) * 40 - 20))));
      refresh();
    };
    const release = () => {};
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; held = null; release(); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    readouts = SimKit.readouts(document.getElementById("readouts"), { compare: "Compare", colder: "Colder", zero: "Distance from zero", gap: "Gap between them" });
    refresh();
  };

  function refresh() {
    const x = a.value(), y = b.value();
    readouts.set("compare", `${show(x)} ${x < y ? "<" : x > y ? ">" : "="} ${show(y)}`);
    readouts.set("colder", x === y ? "neither, they match" : `Town ${x < y ? "A" : "B"}, lower on the scale`);
    readouts.set("zero", far ? `A is ${Math.abs(x)} away, B is ${Math.abs(y)} away` : "tick the box to see");
    readouts.set("gap", `${Math.abs(x - y)} degrees`);
    document.getElementById("say").textContent = x < 0 && y < 0 && x !== y ? `Both are below zero. ${show(Math.min(x, y))} is farther from zero, and that makes it the lesser one.` : "";
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 0.95 : 1.9);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const top = 22, base = p.height - 34, y = (v) => base - ((v + 20) / 40) * (base - top), mid = p.width / 2, off = Math.min(110, p.width * 0.26), w = 22;
    // The scale down the middle, numbered every 5
    p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
    for (let v = -20; v <= 20; v += 5) {
      p.stroke(v === 0 ? Chalk.chalk : Chalk.dim); p.strokeWeight(v === 0 ? 2 : 1); p.line(mid - off + w, y(v), mid - 22, y(v)); p.line(mid + 22, y(v), mid + off - w, y(v));
      p.noStroke(); p.fill(v === 0 ? Chalk.chalk : Chalk.dim); p.text(show(v), mid, y(v));
    }
    [[a.value(), mid - off, "A", Chalk.blue], [b.value(), mid + off, "B", Chalk.green]].forEach(([v, x, name, color], k) => {
      p.noFill(); p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.rect(x - w / 2, top - 6, w, base - top + 12, w / 2);
      p.noStroke(); p.fill(color); p.rect(x - w / 2 + 4, y(v), w - 8, base - y(v) + 2, 4);
      const side = k ? 1 : -1;
      p.fill(Chalk.chalk); p.textAlign(k ? p.LEFT : p.RIGHT, p.CENTER); p.text(show(v), x + side * (w / 2 + 8), y(v));
      p.textAlign(p.CENTER, p.TOP); p.text(`Town ${name}`, x, base + 12);
      if (far && v !== 0) {
        // A bracket from zero to the reading, on the outer side
        const bx = x + side * (w / 2 + 42 > p.width / 2 - off ? w / 2 + 30 : w / 2 + 42);
        p.stroke(Chalk.yellow); p.strokeWeight(2); p.line(bx, y(0), bx, y(v)); p.line(bx - 4, y(0), bx + 4, y(0)); p.line(bx - 4, y(v), bx + 4, y(v));
        p.noStroke(); p.fill(Chalk.yellow); p.textAlign(k ? p.LEFT : p.RIGHT, p.CENTER); p.text(`${Math.abs(v)}`, bx + side * 7, (y(0) + y(v)) / 2);
      }
    });
  };
});
