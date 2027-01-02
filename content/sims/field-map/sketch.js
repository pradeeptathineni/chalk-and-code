// Field map: carry a test charge around one or two charges and see the push on it as an arrow.
// With two charges, each gives its own arrow and the two add tip to tail. The physics is in model.js.

const F = FieldModel;
const CELL = 40; // pixels for one square, which is 5 centimeters
const SQUARE = 0.05; // meters
const STEP = CELL / 2; // things sit on a 2.5 centimeter grid
const PER = 0.12; // pixels of arrow for each newton per coulomb
const LONGEST = 300; // an arrow longer than this is drawn this long, and says so

// Places are counted in 2.5 cm steps from the board's bottom left corner
const things = {
  probe: { name: "Test point", gx: 22, gy: 12 },
  a: { name: "Charge A", gx: 18, gy: 8, nc: 2 },
  b: { name: "Charge B", gx: 30, gy: 8, nc: -2, off: true },
};
const show = { everywhere: false, tipToTail: true, voltage: false };
const STRIP = 280; // height of the side view under the board, when voltage is shown
const TOP = 250; // volts at the top of the side view; nearer a charge the hill runs off the top
let flag = null; // a spot to measure voltage from
let readouts;
let hunting = false; // looking for the spot where the two pushes cancel
let redraw = () => {};

const meters = (t) => ({ x: (t.gx / 2) * SQUARE, y: (t.gy / 2) * SQUARE });
const charges = () => [things.a, things.b].filter((c) => !c.off).map((c) => ({ ...meters(c), nc: c.nc, of: c }));
const newtons = (n) => (n >= 9950 ? `${(n / 1000).toFixed(1)} thousand N/C` : `${n.toFixed(n < 10 ? 1 : 0)} N/C`);

// A move is refused when it would leave the board or put the test point on top of a charge
function move(key, gx, gy, cols, rows) {
  const t = things[key];
  gx = Math.max(1, Math.min(cols * 2 - 1, gx));
  gy = Math.max(1, Math.min(rows * 2 - 1, gy));
  const others = key === "probe" ? [things.a, things.b] : key === "a" ? [things.probe, things.b] : [things.probe, things.a];
  if (others.some((o) => !o.off && Math.hypot(o.gx - gx, o.gy - gy) < 2)) return false;
  t.gx = gx;
  t.gy = gy;
  return true;
}

function describe() {
  const list = charges();
  const here = meters(things.probe);
  const field = F.at(list, here.x, here.y);
  const way = F.direction(field.total);
  readouts.set("a", things.a.nc ? newtons(F.size(field.parts[0])) : "none: no charge");
  readouts.set("b", things.b.off ? "not on the board" : things.b.nc ? newtons(F.size(field.parts[1])) : "none: no charge");
  const total = F.size(field.total);
  if (show.voltage) {
    const volts = F.voltage(list, here.x, here.y);
    const sign = (v) => `${v > 0 ? "+" : v < 0 ? "–" : ""}${Math.abs(v).toFixed(0)} V`;
    readouts.set("volts", sign(volts));
    if (flag) {
      const change = volts - F.voltage(list, flag.x, flag.y);
      readouts.set("change", Math.abs(change) < 0.5 ? "0 V: same height" : `${sign(change)}: ${change > 0 ? "uphill" : "downhill"} for a positive charge`);
    } else readouts.set("change", "plant a flag first");
  } else {
    readouts.set("volts", "tick Show voltage");
    readouts.set("change", "–");
  }
  readouts.set("sum", total < 0.05 ? `0 N/C: the pushes cancel${hunting && !things.b.off && things.a.nc ? ". You found the still spot" : ""}` : `${newtons(total)}, pointing ${way.words} (${way.degrees}°)`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 520;
  let narrow = false;
  let held = null;
  const sliders = {};
  let tooLong = false; // some arrow was drawn shorter than it is
  let placed = false;
  const handles = {};
  const cols = () => W / CELL;
  const rows = () => H / CELL;
  const px = (t) => ({ x: t.gx * STEP, y: H - t.gy * STEP });

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // An arrow for a field value at a board position. Returns where its tip landed
  function arrow(from, v, color, label, weight = 3) {
    let dx = v.x * PER;
    let dy = -v.y * PER;
    const long = Math.hypot(dx, dy);
    const cut = long > LONGEST;
    if (cut) {
      dx *= LONGEST / long;
      dy *= LONGEST / long;
    }
    if (long < 0.5) return from;
    if (cut) tooLong = true;
    p.push();
    p.strokeWeight(weight);
    SimKit.arrow(p, from.x, from.y, dx, dy, color);
    p.pop();
    return { x: from.x + dx, y: from.y + dy };
  }

  function place() {
    const k = p.width / W;
    for (const [key, el] of Object.entries(handles)) {
      const at = px(things[key]);
      el.style.left = `${at.x * k}px`;
      el.style.top = `${at.y * k}px`;
      el.hidden = !!things[key].off;
    }
  }

  function changed() {
    describe();
    place();
    p.redraw();
  }
  redraw = changed;

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A board with one or two charges and a test point. Arrows on the test point show the push from each charge and the two together. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Push from A", b: "Push from B", sum: "Together", volts: "Voltage here", change: "Change from the flag" });
    for (const key of ["probe", "a", "b"]) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "handle";
      el.setAttribute("aria-label", `${things[key].name}. Arrow keys move it 2.5 centimeters.`);
      el.addEventListener("keydown", (event) => {
        const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
        if (!by) return;
        event.preventDefault();
        move(key, things[key].gx + by[0], things[key].gy + by[1], cols(), rows());
        changed();
      });
      el.addEventListener("pointerdown", (event) => {
        held = key;
        el.setPointerCapture(event.pointerId);
      });
      el.addEventListener("pointermove", (event) => {
        if (held !== key) return;
        const box = canvas.elt.getBoundingClientRect();
        const k = W / box.width;
        const gx = Math.round(((event.clientX - box.left) * k) / STEP);
        const gy = Math.round((H - (event.clientY - box.top) * k) / STEP);
        if ((gx !== things[key].gx || gy !== things[key].gy) && move(key, gx, gy, cols(), rows())) changed();
      });
      const drop = () => { held = null; };
      el.addEventListener("pointerup", drop);
      el.addEventListener("pointercancel", drop);
      stage.append(el);
      handles[key] = el;
    }
    const controls = document.getElementById("controls");
    sliders.a = SimKit.slider(controls, { label: "Charge A", min: -3, max: 3, step: 1, value: things.a.nc, unit: "nC", digits: 0, onChange: (v) => { things.a.nc = v; changed(); } });
    sliders.b = SimKit.slider(controls, { label: "Charge B", min: -3, max: 3, step: 1, value: things.b.nc, unit: "nC", digits: 0, onChange: (v) => { things.b.nc = v; changed(); } });
    const parts = document.getElementById("parts");
    const onBoard = SimKit.checkbox(parts, { label: "Put charge B on the board", checked: false, onChange: (on) => {
      things.b.off = !on;
      // If the test point is sitting where B lands, step B aside
      while (on && Math.hypot(things.b.gx - things.probe.gx, things.b.gy - things.probe.gy) < 2) things.b.gx -= 2;
      changed();
    } });
    SimKit.checkbox(parts, { label: "Add the arrows tip to tail", checked: true, onChange: (on) => { show.tipToTail = on; changed(); } });
    SimKit.checkbox(parts, { label: "Show the push everywhere", checked: false, onChange: (on) => { show.everywhere = on; changed(); } });
    SimKit.checkbox(parts, { label: "Show voltage", checked: false, onChange: (on) => { show.voltage = on; p.windowResized(); } });
    SimKit.button(document.getElementById("buttons"), { label: "Hunt for a still spot", onClick: () => {
      hunting = true;
      for (const [c, slider] of [[things.a, sliders.a], [things.b, sliders.b]]) { c.nc = 2; slider.set(2); }
      things.b.off = false;
      onBoard.input.checked = true;
      // Start the test point away from the answer
      move("probe", things.probe.gx, Math.min(rows() * 2 - 2, things.a.gy + 6), cols(), rows());
      changed();
    } });
    SimKit.button(document.getElementById("buttons"), { label: "Plant a flag at the ring", onClick: () => { flag = { ...meters(things.probe), gx: things.probe.gx, gy: things.probe.gy }; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 560 : 520;
    SimKit.fit(p, stage, W / (H + (show.voltage ? STRIP : 0)));
    // On a phone's narrower board, start with everything in view
    if (!placed && narrow) Object.assign(things.a, { gx: 6 }), Object.assign(things.b, { gx: 18 }), Object.assign(things.probe, { gx: 10 });
    placed = true;
    // Bring everything back onto a smaller board
    for (const key of ["a", "b", "probe"]) {
      const t = things[key];
      let gx = Math.min(t.gx, cols() * 2 - 2);
      while (!move(key, gx, Math.min(t.gy, rows() * 2 - 2), cols(), rows()) && gx > 1) gx -= 1;
    }
    changed();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let x = 0; x <= W; x += CELL) p.line(x, 0, x, H);
    for (let y = 0; y <= H; y += CELL) p.line(0, y, W, y);

    if (show.voltage) {
      // Height as color: warm where a positive charge would be high up, cool where it would be deep down
      p.noStroke();
      for (let gx = 0; gx < cols() * 2; gx++) {
        for (let gy = 0; gy < rows() * 2; gy++) {
          const volts = F.voltage(charges(), ((gx + 0.5) / 2) * SQUARE, ((gy + 0.5) / 2) * SQUARE);
          if (!Number.isFinite(volts) || Math.abs(volts) < 2) continue;
          p.fill(SimKit.fade(p, volts > 0 ? Chalk.pink : Chalk.blue, 150 * Math.tanh(Math.abs(volts) / 250)));
          p.rect(gx * STEP, H - (gy + 1) * STEP, STEP, STEP);
        }
      }
    }
    const list = charges();

    if (show.everywhere) {
      // Same-length arrows: direction everywhere, with strength shown by how bright each is
      for (let cx = 0.5; cx < cols(); cx++) {
        for (let cy = 0.5; cy < rows(); cy++) {
          const v = F.at(list, cx * SQUARE, cy * SQUARE).total;
          const size = F.size(v);
          if (size < 1 || list.some((c) => Math.hypot(c.x - cx * SQUARE, c.y - cy * SQUARE) < SQUARE * 0.8)) continue;
          const x = cx * CELL;
          const y = H - cy * CELL;
          const ux = (v.x / size) * 13;
          const uy = (-v.y / size) * 13;
          p.push();
          p.strokeWeight(2);
          SimKit.arrow(p, x - ux, y - uy, ux * 2, uy * 2, SimKit.fade(p, Chalk.dim, Math.max(70, Math.min(255, 60 * Math.log10(size)))));
          p.pop();
        }
      }
    }

    for (const c of [things.a, things.b]) {
      if (c.off) continue;
      const at = px(c);
      const color = c.nc > 0 ? Chalk.pink : c.nc < 0 ? Chalk.blue : Chalk.dim;
      p.stroke(color);
      p.strokeWeight(2.5);
      p.fill(Chalk.board);
      p.circle(at.x, at.y, 34);
      // The sign, drawn as strokes so it stays bold at any size
      p.strokeWeight(3.5);
      if (c.nc) p.line(at.x - 8, at.y, at.x + 8, at.y);
      if (c.nc > 0) p.line(at.x, at.y - 8, at.x, at.y + 8);
      words(`${c === things.a ? "A" : "B"}: ${c.nc > 0 ? "+" : ""}${c.nc} nC`, at.x, at.y + 32, Chalk.chalk);
    }

    const here = px(things.probe);
    const where = meters(things.probe);
    const field = F.at(list, where.x, where.y);
    const colors = list.map((c) => (c.nc > 0 ? Chalk.pink : Chalk.blue));
    const names = list.map((c) => (c.of === things.a ? "from A" : "from B"));
    const two = list.length === 2 && F.size(field.parts[0]) > 0.5 && F.size(field.parts[1]) > 0.5;
    let tip = here;
    tooLong = false;
    field.parts.forEach((v, i) => {
      const end = arrow(here, v, colors[i], names[i]);
      if (i === 0) tip = end;
    });
    if (two) {
      if (show.tipToTail) {
        // B's arrow again, starting where A's ends: where it lands is the sum
        p.drawingContext.setLineDash([5, 5]);
        arrow(tip, field.parts[1], colors[1], "", 2);
        p.drawingContext.setLineDash([]);
      }
      arrow(here, field.total, Chalk.yellow, "together", 4);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.circle(here.x, here.y, 14);

    if (flag) {
      const at = { x: flag.gx * STEP, y: H - flag.gy * STEP };
      p.stroke(Chalk.green);
      p.strokeWeight(2.5);
      p.line(at.x, at.y, at.x, at.y - 22);
      p.fill(Chalk.green);
      p.triangle(at.x, at.y - 22, at.x + 14, at.y - 17, at.x, at.y - 12);
    }

    if (show.voltage) {
      // The side view: voltage along the ring's row, drawn as the height of the ground
      const base = H + STRIP / 2 + 12;
      const reach = STRIP / 2 - 26;
      const row = meters(things.probe).y;
      p.noStroke();
      p.fill(Chalk.board);
      p.rect(0, H, W, STRIP);
      p.stroke(Chalk.dim);
      p.strokeWeight(1);
      p.line(0, H, W, H);
      p.line(0, base, W, base);
      words(narrow ? "Side view: voltage as height" : "Side view along the ring's row: voltage as height", 16, H + (narrow ? 22 : 16), Chalk.yellow, 14, p.LEFT);
      words("0 V", W - 10, base + (narrow ? 20 : 14), Chalk.dim, 13, p.RIGHT);
      const height = (x) => {
        const volts = F.voltage(list, x, row);
        return base - (Math.max(-TOP, Math.min(TOP, Number.isFinite(volts) ? volts : Math.sign(volts) * TOP)) / TOP) * reach;
      };
      p.noFill();
      p.stroke(Chalk.chalk);
      p.strokeWeight(2.5);
      p.beginShape();
      for (let x = 0; x <= W; x += 4) p.vertex(x, height(((x / CELL) * SQUARE)));
      p.endShape();
      const ball = px(things.probe);
      p.stroke(Chalk.chalk);
      p.fill(Chalk.yellow);
      p.circle(ball.x, height(meters(things.probe).x) - 8, 14);
      if (flag && flag.gy === things.probe.gy) {
        p.stroke(Chalk.green);
        const fx = flag.gx * STEP;
        p.line(fx, height(flag.x), fx, height(flag.x) - 20);
      }
    }

    // What each arrow is, in a corner rather than on the arrows, where the words would pile up
    const key = list.map((c, i) => [colors[i], `push ${names[i]}`]);
    if (two) key.push([Chalk.yellow, "the two together"]);
    if (tooLong) key.push([Chalk.dim, "an arrow this close is longer than drawn"]);
    key.forEach(([color, text], i) => {
      const y = 18 + i * (narrow ? 22 : 20);
      p.stroke(color);
      p.strokeWeight(4);
      if (color !== Chalk.dim) p.line(12, y, 34, y);
      words(text, color === Chalk.dim ? 12 : 42, y, Chalk.chalk, 13, p.LEFT);
    });

    // A ruler: one square is 5 cm
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(CELL / 2, H - 14, CELL * 1.5, H - 14);
    p.line(CELL / 2, H - 19, CELL / 2, H - 9);
    p.line(CELL * 1.5, H - 19, CELL * 1.5, H - 9);
    words("5 cm", CELL * 1.5 + 8, H - 14, Chalk.chalk, 13, p.LEFT);
  };
});
