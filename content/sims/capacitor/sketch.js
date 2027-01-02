// Capacitor: two plates, a battery, and what the plates hold. The physics is in model.js.

const C = CapacitorModel;
const set = { cm2: 100, mm: 2, volts: 6, on: true };
let stuck = 0; // the charge left on the plates when the battery was taken away
let readouts;
let lamp = false; // a lamp across the plates, once the battery is away
let ticking = 0;

const now = () => C.state({ cm2: set.cm2, mm: set.mm, volts: set.volts, charge: set.on ? undefined : stuck });
const pico = (f) => `${(f * 1e12).toFixed(f < 1e-10 ? 1 : 0)} pF`;
const nano = (c) => `${(c * 1e9).toFixed(2)} nC`;

function describe() {
  const s = now();
  readouts.set("c", pico(s.farads));
  readouts.set("q", nano(s.coulombs));
  readouts.set("v", `${s.volts.toFixed(1)} V`);
  readouts.set("e", `${Math.round(s.field).toLocaleString("en-US")} V/m`);
  readouts.set("u", `${(s.joules * 1e9).toFixed(2)} nJ`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 440;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two plates seen from the side, with the charges on them and the push between them. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { c: "Holds per volt", q: "Charge on each plate", v: "Voltage across", e: "Push in the gap", u: "Energy stored" });
    const controls = document.getElementById("controls");
    const area = SimKit.slider(controls, { label: "Plate area", min: 20, max: 200, step: 10, value: set.cm2, unit: "cm²", digits: 0, onChange: (v) => { set.cm2 = v; changed(); } });
    const space = SimKit.slider(controls, { label: "Gap", min: 0.5, max: 5, step: 0.5, value: set.mm, unit: "mm", digits: 1, onChange: (v) => { set.mm = v; changed(); } });
    const battery = SimKit.slider(controls, { label: "Battery", min: 0, max: 12, step: 1, value: set.volts, unit: "V", digits: 0, onChange: (v) => { set.volts = v; changed(); } });
    SimKit.checkbox(document.getElementById("parts"), { label: "Battery connected", checked: true, onChange: (on) => {
      // Taking the battery away leaves the charge where it is. Putting it back resets the voltage to the battery's
      if (!on) stuck = C.state({ ...set }).coulombs;
      set.on = on;
      battery.input.disabled = !on;
      changed();
      drain();
    } });
    SimKit.checkbox(document.getElementById("parts"), { label: "Light a lamp from the plates", onChange: (on) => { lamp = on; changed(); drain(); } });
    // The lamp empties the plates. Bigger capacitance lasts longer. Shown billions of times slower than it happens
    function drain() {
      clearInterval(ticking);
      if (set.on || !lamp) return;
      ticking = setInterval(() => {
        stuck *= Math.exp(-0.1 / (now().farads / 20e-12));
        if (now().volts < 0.05) { stuck = 0; clearInterval(ticking); }
        changed();
      }, 100);
    }
    // Take hold of a plate: up and down changes the gap, its right end changes the area
    const el = canvas.elt;
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const snap = (slider, v) => { const s = slider.input, step = Number(s.step); slider.set(Math.max(Number(s.min), Math.min(Number(s.max), Math.round(v / step) * step))); return slider.value(); };
    const shape = () => {
      const cx = narrow ? W / 2 : W * 0.6, cy = H / 2 + 10, long = 60 + (set.cm2 / 200) * (narrow ? 250 : 300), gap = 24 + set.mm * 26;
      return { cx, cy, long, gap, right: cx + long / 2, left: cx - long / 2 };
    };
    const grabbed = (e) => {
      const [x, y] = at_(e), s = shape();
      const plate = Math.min(Math.abs(y - (s.cy - s.gap / 2 - 5)), Math.abs(y - (s.cy + s.gap / 2 + 5)));
      if (plate > 26 || x < s.left - 20 || x > s.right + 34) return null;
      return x > s.right - 34 ? "end" : "plate";
    };
    const move = (e) => {
      const [x, y] = at_(e), s = shape();
      if (held === "end") set.cm2 = snap(area, ((2 * (x - s.cx) - 60) / (narrow ? 250 : 300)) * 200);
      else set.mm = snap(space, (2 * Math.abs(y - s.cy) - 10 - 24) / 26);
      changed();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });

    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 520 : 440;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const s = now();
    const cx = narrow ? W / 2 : W * 0.6;
    const cy = H / 2 + 10;
    // The plates, seen edge on: length follows the area, the space between them follows the gap
    const long = 60 + (set.cm2 / 200) * (narrow ? 250 : 300);
    const gap = 24 + set.mm * 26;
    const top = cy - gap / 2;
    const bottom = cy + gap / 2;
    const left = cx - long / 2;

    // Wires to the battery, or loose ends when it is away
    const bx = narrow ? 44 : W * 0.16;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    p.line(left, top - 5, bx, top - 5);
    p.line(left, bottom + 5, bx, bottom + 5);
    if (set.on) {
      p.line(bx, top - 5, bx, cy - 4);
      p.line(bx, bottom + 5, bx, cy + 4);
      CircuitParts.battery(p, bx, cy - 22, bx, cy + 22);
      words(`${set.volts} V`, bx + 20, cy, Chalk.yellow, 15, p.LEFT);
    } else {
      p.circle(bx, top - 5, 7);
      p.circle(bx, bottom + 5, 7);
      words("battery", bx + 8, cy - 9, Chalk.dim, 13, narrow ? p.LEFT : p.CENTER);
      words("taken away", bx + 8, cy + 9, Chalk.dim, 13, narrow ? p.LEFT : p.CENTER);
    }

    // Plates
    p.noStroke();
    p.fill(Chalk.pink);
    p.rect(left, top - 10, long, 10, 3);
    p.fill(Chalk.blue);
    p.rect(left, bottom, long, 10, 3);

    // Charges: one mark for each 0.1 nC, capped so they stay countable
    const marks = Math.min(60, Math.round(Math.abs(s.coulombs) / 1e-10));
    for (let i = 0; i < marks; i++) {
      const x = left + ((i + 0.5) / marks) * long;
      p.stroke(Chalk.pink);
      p.strokeWeight(2);
      p.line(x - 4, top - 20, x + 4, top - 20);
      p.line(x, top - 24, x, top - 16);
      p.stroke(Chalk.blue);
      p.line(x - 4, bottom + 20, x + 4, bottom + 20);
    }

    // The push in the gap: the same everywhere between the plates, so evenly spaced arrows of one length.
    // More arrows for a stronger push
    const arrows = Math.max(0, Math.min(14, Math.round(s.field / 1500)));
    for (let i = 0; i < arrows; i++) {
      const x = left + ((i + 0.5) / arrows) * long;
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, x, top + 5, 0, gap - 12, Chalk.yellow);
      p.pop();
    }

    // The lamp across the plates, brighter the more voltage is left
    if (!set.on && lamp) {
      const lx = narrow ? 44 : W * 0.16, glow = Math.min(1, s.volts / 12);
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.yellow, 200 * glow));
      p.circle(lx + 60, cy + 120, 30 + 50 * glow);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2.5);
      p.noFill();
      p.circle(lx + 60, cy + 120, 30);
      p.line(lx, bottom + 5, lx, cy + 120);
      p.line(lx, cy + 120, lx + 45, cy + 120);
      words(s.volts < 0.05 ? "lamp: empty" : "lamp, slowed down", lx + 60, cy + 156, Chalk.yellow, 13);
    }
    // Round grips on the right ends of the plates
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(left + long - 4, top - 5, 14);
    p.circle(left + long - 4, bottom + 5, 14);
    words("+ plate", left + long + 12, top - 5, Chalk.pink, 14, p.LEFT);
    words("– plate", left + long + 12, bottom + 5, Chalk.blue, 14, p.LEFT);
    if (narrow) {
      words("Each + or – is 0.1 nC.", W / 2, H - 42, Chalk.dim, 13);
      words("Arrows show the push in the gap.", W / 2, H - 18, Chalk.dim, 13);
    } else words("Each + or – is 0.1 nC. Arrows show the push in the gap.", cx, H - 18, Chalk.dim, 13);
    words(`gap ${set.mm} mm, drawn much wider than it is`, narrow ? W / 2 : cx, 20, Chalk.dim, 13);
  };
});
