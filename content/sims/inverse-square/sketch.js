// How hard do they push: two charges or two masses, the force on each, and how it falls with distance.
// Physics in model.js. Nothing moves by itself: the picture is redrawn when a setting changes.

const I = InverseModel;
const MODES = {
  charges: { label: "Two charges", near: 0.05, far: 0.3, unit: "cm", per: 100, left: 50, right: 50, apart: 0.1 },
  masses: { label: "Two masses", near: 2, far: 10, unit: "m", per: 1, left: 5, right: 5, apart: 4 },
};
let mode = "charges";
// The amounts as they were before the last change, so the chart can show the old curve beside the new one
const before = { charges: null, masses: null };
function amount(side, value) {
  before[mode] = { left: now().left, right: now().right };
  now()[side] = value;
}
let readouts;

const now = () => MODES[mode];
// The force in newtons at a distance, with the amounts as set
const forceAt = (meters) => (mode === "charges" ? I.charges(now().left * 1e-9, now().right * 1e-9, meters) : -I.masses(now().left * 1000, now().right * 1000, meters));
const force = () => forceAt(now().apart);
const distance = (meters) => `${Number((meters * now().per).toFixed(1))} ${now().unit}`;

function describe() {
  const f = force();
  readouts.set("f", f === 0 ? "none" : `${I.tidy(f)}, ${I.way(f) === "apart" ? "pushing them apart" : "pulling them together"}`);
  readouts.set("w", I.about(f));
  readouts.set("d", distance(now().apart));
  const say = document.getElementById("say");
  const text = mode === "masses"
    ? "Masses only ever pull. Gravity is so weak that two boulders as heavy as trucks pull with less than the weight of a paperclip."
    : f === 0 ? "One of them has no charge, so there is no push or pull." : f > 0 ? "Like charges push each other apart. Each feels the same size of push." : "Unlike charges pull each other together. Each feels the same size of pull.";
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 440;
  let narrow = false;
  let buttons = [];
  const apart = {}; // each mode's distance slider

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    buttons.forEach((b, i) => { const on = Object.keys(MODES)[i] === mode; b.className = on ? "primary" : ""; b.setAttribute("aria-pressed", on); });
    // The page's style for a controls box wins over the hidden attribute, so the box is taken out by style
    document.getElementById("charges").style.display = mode === "charges" ? "" : "none";
    document.getElementById("masses").style.display = mode === "masses" ? "" : "none";
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two charges or two masses on a line, each with an arrow for the force on it. Beside them, a chart of the force against the distance between them, with a dot at the distance now. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Force on each", w: "That is", d: "Distance apart" });
    buttons = Object.entries(MODES).map(([key, m]) => SimKit.button(document.getElementById("modes"), { label: m.label, onClick: () => { mode = key; changed(); } }));
    const c = document.getElementById("charges");
    SimKit.slider(c, { label: "Left charge", min: -100, max: 100, step: 10, value: MODES.charges.left, unit: "nC", digits: 0, onChange: (v) => { amount("left", v); changed(); } });
    SimKit.slider(c, { label: "Right charge", min: -100, max: 100, step: 10, value: MODES.charges.right, unit: "nC", digits: 0, onChange: (v) => { amount("right", v); changed(); } });
    apart.charges = SimKit.slider(c, { label: "Distance apart", min: 5, max: 30, step: 1, value: MODES.charges.apart * 100, unit: "cm", digits: 0, onChange: (v) => { MODES.charges.apart = v / 100; changed(); } });
    const m = document.getElementById("masses");
    SimKit.slider(m, { label: "Left mass", min: 1, max: 10, step: 1, value: MODES.masses.left, unit: "metric tons", digits: 0, onChange: (v) => { amount("left", v); changed(); } });
    SimKit.slider(m, { label: "Right mass", min: 1, max: 10, step: 1, value: MODES.masses.right, unit: "metric tons", digits: 0, onChange: (v) => { amount("right", v); changed(); } });
    apart.masses = SimKit.slider(m, { label: "Distance apart", min: 2, max: 10, step: 0.5, value: MODES.masses.apart, unit: "m", digits: 1, onChange: (v) => { MODES.masses.apart = v; changed(); } });
    // Drag either body to move them apart or together
    const el = canvas.elt;
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const edges = () => {
      const w = narrow ? W : 560, left = narrow ? 96 : 120, span = w - (narrow ? 192 : 240);
      return { left, span, least: narrow ? 116 : 90, y: (narrow ? 330 : H) * 0.46 };
    };
    const where = () => { const m = now(), s = edges(); return s.left + s.least + ((m.apart - m.near) / (m.far - m.near)) * (s.span - s.least); };
    const grabbed = (e) => {
      const [x, y] = at_(e), s = edges();
      if (Math.abs(y - s.y) > 50) return null;
      return Math.abs(x - where()) < 44 ? "right" : Math.abs(x - s.left) < 44 ? "left" : null;
    };
    let from = 0;
    const move = (e) => {
      const [x] = at_(e), s = edges(), m = now(), slider = apart[mode];
      // The left body holds its place on the screen, so dragging it leftward moves them apart by the same amount
      const to = held === "right" ? x : where() + (from ? from - x : 0);
      from = held === "left" ? x : 0;
      const meters = m.near + ((to - s.left - s.least) / (s.span - s.least)) * (m.far - m.near);
      const step = Number(slider.input.step), v = Math.max(Number(slider.input.min), Math.min(Number(slider.input.max), Math.round((meters * m.per) / step) * step));
      if (v === slider.value()) return;
      slider.set(v);
      m.apart = v / m.per;
      changed();
    };
    el.addEventListener("pointerdown", () => (from = 0));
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
    H = narrow ? 760 : 440;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // One body: a charge with its sign, or a boulder
  function body(x, y, amount) {
    if (mode === "charges") {
      const color = amount > 0 ? Chalk.pink : amount < 0 ? Chalk.blue : Chalk.dim;
      p.stroke(color);
      p.strokeWeight(3);
      p.fill(Chalk.board);
      p.circle(x, y, 44);
      words(amount > 0 ? "+" : amount < 0 ? "–" : "0", x, y - 1, color, 20);
      words(`${amount > 0 ? "+" : amount < 0 ? "–" : ""}${Math.abs(amount)} nC`, x, y + (narrow ? 52 : 44), color, 13);
    } else {
      const size = 26 + Math.cbrt(amount) * 14;
      p.stroke(Chalk.chalk);
      p.strokeWeight(3);
      p.fill(Chalk.dim);
      p.circle(x, y, size);
      words(`${amount} t`, x, y + size / 2 + (narrow ? 24 : 18), Chalk.chalk, 13);
    }
  }

  // The two bodies on a line, the distance between them, and the force on each
  function scene(x, y, w, h) {
    const m = now();
    const mid = y + h * 0.46;
    const left = x + (narrow ? 96 : 120);
    const span = w - (narrow ? 192 : 240);
    const least = narrow ? 116 : 90; // the closest the two are drawn, so their labels stay apart
    const right = left + least + ((m.apart - m.near) / (m.far - m.near)) * (span - least);
    const f = force();
    // Arrow length grows with the square root of the force, so a small force can still be seen
    const top = Math.abs(mode === "charges" ? I.charges(100e-9, 100e-9, m.near) : I.masses(1e4, 1e4, m.near));
    const len = f === 0 ? 0 : Math.min(narrow ? 80 : 100, Math.max(16, Math.sqrt(Math.abs(f) / top) * 170));
    const out = f > 0 ? 1 : -1;
    // Two arrows that point at each other stop short of the middle, so they stay two arrows
    const room = out < 0 ? Math.max(12, (right - left) / 2 - 12) : Infinity;
    body(left, mid, m.left);
    body(right, mid, m.right);
    if (len) {
      const lift = narrow ? 50 : 44;
      SimKit.arrow(p, left, mid - lift, -out * Math.min(len, room), 0, Chalk.yellow);
      SimKit.arrow(p, right, mid - lift, out * Math.min(len, room), 0, Chalk.yellow);
    }
    // The distance, marked under the two
    const rule = mid + (narrow ? 104 : 86);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, rule, right, rule);
    p.line(left, rule - 6, left, rule + 6);
    p.line(right, rule - 6, right, rule + 6);
    words(distance(m.apart), (left + right) / 2, rule + (narrow ? 22 : 16), Chalk.dim, 13);
    words(f === 0 ? "no force" : `${I.tidy(f)} on each`, x + w / 2, y + (narrow ? 22 : 18), Chalk.yellow, 14);
  }

  // Force against distance, for the amounts as set, with a dot at the distance now
  function chart(x, y, w, h) {
    const m = now();
    const left = x + (narrow ? 30 : 34);
    const right = x + w - (narrow ? 30 : 34);
    const top = y + (narrow ? 52 : 40);
    const bottom = y + h - (narrow ? 50 : 40);
    // The force at a distance for other amounts: the curve as it was before the last change
    const old = before[mode];
    const oldAt = (meters) => (old ? (mode === "charges" ? I.charges(old.left * 1e-9, old.right * 1e-9, meters) : I.masses(old.left * 1000, old.right * 1000, meters)) : 0);
    const full = Math.max(Math.abs(forceAt(m.near)), Math.abs(oldAt(m.near)));
    const dx = (meters) => left + ((meters - m.near) / (m.far - m.near)) * (right - left);
    const fy = (newtons) => bottom - (full === 0 ? 0 : Math.abs(newtons) / full) * (bottom - top);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, bottom, right, bottom);
    p.line(left, bottom, left, top);
    p.noFill();
    if (old && Math.abs(oldAt(m.near)) !== Math.abs(forceAt(m.near))) {
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.drawingContext.setLineDash([6, 6]);
      p.beginShape();
      for (let k = 0; k <= 200; k++) {
        const meters = m.near + (k / 200) * (m.far - m.near);
        p.vertex(dx(meters), fy(oldAt(meters)));
      }
      p.endShape();
      p.drawingContext.setLineDash([]);
      words("dashes: before the change", right, y + (narrow ? 22 : 16), Chalk.dim, 12, p.RIGHT);
    }
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let k = 0; k <= 200; k++) {
      const meters = m.near + (k / 200) * (m.far - m.near);
      p.vertex(dx(meters), fy(forceAt(meters)));
    }
    p.endShape();
    // Guide lines from the dot to both axes
    const at = { x: dx(m.apart), y: fy(force()) };
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([4, 5]);
    p.line(at.x, at.y, at.x, bottom);
    p.line(left, at.y, at.x, at.y);
    p.drawingContext.setLineDash([]);
    p.noStroke();
    p.fill(Chalk.pink);
    p.circle(at.x, at.y, narrow ? 16 : 13);
    words("force", left, y + (narrow ? 22 : 16), Chalk.yellow, 13, p.LEFT);
    words(full === 0 ? "" : I.tidy(full), left + (narrow ? 80 : 56), y + (narrow ? 22 : 16), Chalk.dim, 12, p.LEFT);
    words(distance(m.near), left, bottom + (narrow ? 24 : 18), Chalk.dim, 12, p.LEFT);
    words(distance(m.far), right, bottom + (narrow ? 24 : 18), Chalk.dim, 12, p.RIGHT);
    words("distance apart", (left + right) / 2, bottom + (narrow ? 24 : 18), Chalk.dim, 12);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      scene(0, 0, W, 330);
      chart(0, 340, W, 420);
    } else {
      scene(0, 0, 560, H);
      chart(560, 20, 400, H - 40);
    }
  };
});
