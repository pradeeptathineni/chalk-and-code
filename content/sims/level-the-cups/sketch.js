// content/sims/level-the-cups/sketch.js - the mean as the level every cup reaches when the water is shared out evenly.
//
// Each cup holds a whole number of units. Opening the pipes lets the water settle to one level: total ÷ cups.
// Lining the cups up by size shows the median as the middle cup, so the two averages can be told apart.

let cups = [2, 3, 3, 4, 8], open = false, sorted = false, level = 0, pick, amount, guess, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const total = () => cups.reduce((s, c) => s + c, 0), mean = () => total() / cups.length;
  const median = () => { const s = [...cups].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const num = (v) => (Number.isInteger(v) ? `${v}` : v.toFixed(2).replace(/0$/, ""));

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    document.getElementById("hint").textContent = "Drag the water in any cup. Guess where it will settle, drag the dashed line there, then open the pipes.";
    const controls = document.getElementById("controls");
    pick = SimKit.slider(controls, { label: "Cup", min: 1, max: cups.length, step: 1, value: 5, digits: 0, onChange: () => { amount.set(cups[pick.value() - 1]); refresh(); } });
    amount = SimKit.slider(controls, { label: "Water in it", min: 0, max: 12, step: 1, value: 8, digits: 0, onChange: (v) => { cups[pick.value() - 1] = v; refresh(); } });
    guess = SimKit.slider(controls, { label: "My guess for the level", min: 0, max: 12, step: 0.5, value: 3, digits: 1, onChange: refresh });
    SimKit.checkbox(controls, { label: "Line up by size", onChange: (on) => { sorted = on; refresh(); } });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Open the pipes", onClick: () => { open = true; refresh(); } });
    SimKit.button(buttons, { label: "Close the pipes", onClick: () => { open = false; refresh(); } });
    SimKit.button(buttons, { label: "Add a cup", onClick: () => { if (cups.length < 7) { cups.push(3); pick.input.max = cups.length; pick.set(cups.length); } resize(); } });
    SimKit.button(buttons, { label: "Take a cup away", onClick: () => { if (cups.length > 2) cups.pop(); resize(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { total: "All the water", mean: "Mean", median: "Median", guess: "My guess" });
    // Drag inside a cup to set its water; drag beside the cups to move the guess line
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.width) / box.width]; };
    const units = (y) => (p.height - 40 - y) / ((p.height - 66) / 12);
    const cupAt = (x) => {
      const m = 16, slot = (p.width - 2 * m) / cups.length, w = Math.min(64, slot * 0.62), k = Math.floor((x - m) / slot);
      if (k < 0 || k >= cups.length || Math.abs(x - (m + slot * k + slot / 2)) > w / 2 + 2) return -1;
      const order = cups.map((c, i) => ({ c, i }));
      if (sorted) order.sort((a, b) => a.c - b.c);
      return order[k].i;
    };
    const grabbed = (e) => {
      const [x, y] = at_(e);
      if (Math.abs(units(y) - guess.value()) < 0.7 && cupAt(x) < 0) return "guess";
      const i = cupAt(x);
      return i < 0 || open || y > p.height - 30 ? null : i;
    };
    const move = (e) => {
      const v = Math.max(0, Math.min(12, units(at_(e)[1])));
      if (held === "guess") guess.set(Math.round(v * 2) / 2);
      else {
        cups[held] = Math.round(v);
        pick.set(held + 1);
        amount.set(cups[held]);
      }
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    refresh();
  };

  // The cup slider can only reach cups that exist
  function resize() {
    const input = pick.input || document.querySelector("#controls input[type=range]");
    if (input) input.max = cups.length;
    pick.set(Math.min(pick.value(), cups.length));
    amount.set(cups[pick.value() - 1]);
    refresh();
  }

  function refresh() {
    readouts.set("total", `${cups.join(" + ")} = ${total()}`);
    readouts.set("mean", open ? `${total()} ÷ ${cups.length} = ${num(mean())}` : "open the pipes to see");
    readouts.set("median", sorted ? `${num(median())}, ${cups.length % 2 ? "the middle of" : "halfway between the two middle values of"} ${[...cups].sort((a, b) => a - b).join(", ")}` : "line up by size to see");
    const off = Math.abs(guess.value() - mean());
    readouts.set("guess", open ? (off < 0.26 ? `${guess.value()}: right on the level` : `${guess.value()}: off by ${num(Math.round(off * 100) / 100)}`) : `${guess.value()}`);
    document.getElementById("say").textContent = open ? "No water was added or lost. The mean is the level when it is shared out evenly." : "";
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.15 : 2.2);
    p.loop();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const m = 16, top = 26, base = p.height - 40, unit = (base - top) / 12;
    const order = cups.map((c, i) => ({ c, i })); if (sorted) order.sort((a, b) => a.c - b.c);
    const slot = (p.width - 2 * m) / cups.length, w = Math.min(64, slot * 0.62);
    // The water eases to its level; with less motion asked for it moves at once
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const want = open ? 1 : 0; level = still ? want : level + (want - level) * 0.15;
    if (Math.abs(want - level) < 0.002) { level = want; p.noLoop(); }
    p.textSize(13);
    order.forEach(({ c, i }, k) => {
      const x = m + slot * k + (slot - w) / 2, h = (c + (mean() - c) * level) * unit, chosen = i === pick.value() - 1;
      p.noStroke(); p.fill(Chalk.blue); p.rect(x, base - h, w, h);
      p.noFill(); p.stroke(chosen ? Chalk.yellow : Chalk.chalk); p.strokeWeight(chosen ? 3 : 1.5);
      p.line(x, top, x, base); p.line(x, base, x + w, base); p.line(x + w, base, x + w, top);
      p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.CENTER, p.TOP);
      p.text(`cup ${i + 1}`, x + w / 2, base + 6);
      p.text(open ? num(mean()) : `${c}`, x + w / 2, base + 21);
      if (sorted && !open && cups.length % 2 && k === cups.length >> 1) { p.fill(Chalk.green); p.textAlign(p.CENTER, p.BOTTOM); p.text("middle", x + w / 2, top - 4); }
    });
    // The pipe along the bottom, drawn open or shut
    p.stroke(open ? Chalk.blue : Chalk.dim); p.strokeWeight(open ? 5 : 2); p.line(m + slot / 2, base + 2, p.width - m - slot / 2, base + 2);
    // The guess, as a dashed line across every cup
    const gy = base - guess.value() * unit;
    p.stroke(Chalk.orange || Chalk.yellow); p.strokeWeight(2); p.drawingContext.setLineDash([6, 5]); p.line(m, gy, p.width - m, gy); p.drawingContext.setLineDash([]);
    p.textAlign(p.LEFT, p.CENTER); p.noStroke(); p.fill(Chalk.board); p.rect(m, gy - 9, p.textWidth("guess") + 8, 18);
    p.fill(Chalk.orange || Chalk.yellow); p.text("guess", m + 4, gy);
  };
});
