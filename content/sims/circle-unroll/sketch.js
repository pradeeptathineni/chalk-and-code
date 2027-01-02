// Unroll a circle: where pi comes from, and why a circle's area is pi × r × r.
//
// Around  A wheel rolls one full turn along a ruler marked in wheel-widths (diameters).
//         Whatever the size of the wheel, it travels a little more than 3 of its own widths: pi ≈ 3.14159.
//             distance around = pi × diameter
// Area    Cut the circle into wedges and stand them in a row, every second one upside down.
//         The more wedges, the closer the row is to a rectangle half the way around (pi × r) long and r high.
//             area = pi × r × r
// Open with ?mode=area to start there.

const MODES = { around: "Around", area: "Area" };
const HINTS = {
  around: "Tap under the ruler where you think one turn will end. Then drag the wheel to roll it. Change its size and roll again. How many wheel-widths does it travel?",
  area: "Cut the circle into more wedges, then slide them into a row. What shape does the row become?",
};
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "around";
let size, turn, wedges, spread, readouts;
let mark = null; // where the learner thinks one full turn will end, in wheel-widths

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};
  const row = (input) => input.closest("label");

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 360).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; refresh(); } });
    }
    const controls = document.getElementById("controls");
    size = SimKit.slider(controls, { label: "Wheel width (diameter)", min: 10, max: 60, step: 1, value: 30, unit: "cm", digits: 0, onChange: refresh });
    turn = SimKit.slider(controls, { label: "Roll", min: 0, max: 1, step: 0.01, value: 0, unit: "of a turn", digits: 2, onChange: refresh });
    wedges = SimKit.slider(controls, { label: "Wedges", min: 4, max: 48, step: 2, value: 8, digits: 0, onChange: refresh });
    spread = SimKit.slider(controls, { label: "Slide into a row", min: 0, max: 1, step: 0.01, value: 0, digits: 2, onChange: refresh });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "One full turn", primary: true, onClick: () => { (mode === "around" ? turn : spread).set(1); refresh(); } });
    SimKit.button(buttons, { label: "Back to the start", onClick: () => { (mode === "around" ? turn : spread).set(0); refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "", b: "", c: "" });
    const unit = () => (p.width - 40) / 4.2;
    const ground = () => p.height * 0.72;
    // Drag on the picture; elsewhere a finger still scrolls the page
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.height) / box.height]; };
    const grabbed = (e) => {
      if (mode !== "around") return null;
      const [x, y] = at(e), r = unit() / 2;
      return Math.hypot(x - (20 + r + turn.value() * Math.PI * unit()), y - (ground() - r)) < r + 12 ? "wheel" : null;
    };
    const move = (e) => {
      const t = Math.max(0, Math.min(1, Math.round(((at(e)[0] - 20 - unit() / 2) / (Math.PI * unit())) * 100) / 100));
      if (t === turn.value()) return;
      turn.set(t);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    // A tap under the ruler says where one turn will end
    el.addEventListener("click", (e) => {
      const [x, y] = at(e);
      if (mode !== "around" || y < ground() - 6) return;
      mark = Math.max(0, Math.min(3.5, (x - 20 - unit() / 2) / unit()));
      refresh();
    });
    refresh();
  };

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = HINTS[mode];
    const around = mode === "around";
    row(turn.input).hidden = !around;
    row(wedges.input).hidden = row(spread.input).hidden = around;
    document.querySelector("#buttons button").textContent = around ? "One full turn" : "Slide all the way";
    const d = size.value(), r = d / 2;
    const labels = [...document.getElementById("readouts").children];
    const name = (i, text) => (labels[i].firstChild.textContent = `${text}: `);
    if (around) {
      const far = turn.value() * Math.PI * d;
      name(0, "Rolled"); readouts.set("a", `${far.toFixed(1)} cm`);
      name(1, "In wheel-widths"); readouts.set("b", `${(far / d).toFixed(2)}`);
      name(2, "Distance around ÷ width"); readouts.set("c", turn.value() === 1 ? `${(far / d).toFixed(4)}` : "roll a full turn");
    } else {
      name(0, "Radius"); readouts.set("a", `${r} cm`);
      name(1, "Row: length × height"); readouts.set("b", `${(Math.PI * r).toFixed(1)} cm × ${r} cm`);
      name(2, "Area"); readouts.set("c", `${(Math.PI * r * r).toFixed(1)} cm²`);
    }
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.15 : 2.3);
    p.redraw();
  }
  p.windowResized = refresh;

  function drawAround() {
    const d = size.value(), t = turn.value();
    const m = 20, ground = p.height * 0.72;
    // The ruler is always 3.5 wheel-widths long, so a bigger wheel is drawn the same size:
    // that is the point. Its own width is the unit.
    const unit = (p.width - 2 * m) / 4.2, r = unit / 2;
    const x0 = m + r, x = x0 + t * Math.PI * unit;
    p.stroke(Chalk.chalk); p.strokeWeight(2);
    p.line(m, ground, p.width - m, ground);
    p.textSize(13); p.textAlign(p.CENTER, p.TOP);
    for (let i = 0; i <= 3; i++) {
      p.stroke(Chalk.chalk); p.line(x0 + i * unit, ground, x0 + i * unit, ground + 10);
      p.noStroke(); p.fill(Chalk.dim);
      p.text(i === 0 ? "0" : `${i} width${i > 1 ? "s" : ""}`, x0 + i * unit, ground + 14);
      p.text(`${i * d} cm`, x0 + i * unit, ground + 14 + p.lineOf(15));
    }
    if (mark !== null) {
      const at = x0 + mark * unit;
      p.stroke(Chalk.pink); p.strokeWeight(3); p.line(at, ground - 10, at, ground + 12);
      p.noStroke(); p.fill(Chalk.pink); p.textAlign(p.CENTER, p.TOP); p.textSize(13);
      const off = Math.abs(mark - Math.PI);
      p.text(t < 1 ? "your mark" : off < 0.12 ? `your mark: ${mark.toFixed(2)}, very close` : `your mark: ${mark.toFixed(2)}, it was ${Math.PI.toFixed(2)}`, Math.max(80, Math.min(p.width - 90, at)), ground + 14 + 2 * p.lineOf(15));
    }
    // The part of the rim already laid on the ground
    p.stroke(Chalk.yellow); p.strokeWeight(5);
    p.line(x0, ground, x, ground);
    p.noFill(); p.strokeWeight(5);
    p.arc(x, ground - r, 2 * r, 2 * r, p.HALF_PI, p.HALF_PI + (1 - t) * p.TWO_PI);
    p.stroke(Chalk.chalk); p.strokeWeight(1.5);
    p.circle(x, ground - r, 2 * r);
    // One spoke, to show the turning, and the width
    const a = p.HALF_PI + t * p.TWO_PI;
    p.stroke(Chalk.pink); p.strokeWeight(2);
    p.line(x, ground - r, x + r * Math.cos(a), ground - r + r * Math.sin(a));
    p.stroke(Chalk.blue);
    p.line(x - r, ground - r, x + r, ground - r);
    p.noStroke(); p.fill(Chalk.blue); p.textAlign(p.CENTER, p.BOTTOM);
    p.textAlign(p.CENTER, p.BOTTOM); p.text(`${d} cm wide`, Math.max(x, m + p.textWidth(`${d} cm wide`) / 2), ground - 2 * r - 6);
    if (t === 1) {
      p.fill(Chalk.yellow); p.textAlign(p.RIGHT, p.BOTTOM);
      p.text(`one turn = ${(Math.PI).toFixed(2)} widths`, x - r - 8, ground - r);
    }
  }

  function drawArea() {
    const n = wedges.value(), s = spread.value();
    const m = 16;
    const r = Math.min((p.width - 2 * m) / (Math.PI + 1.3), p.height * 0.36);
    const step = p.TWO_PI / n;
    const cx = p.width / 2, cy = p.height / 2;
    // Each wedge travels from its place in the circle to its place in the row
    const rowLeft = cx - (Math.PI * r) / 2 - (r * Math.sin(step / 2)) / 2, rowTop = cy - r / 2;
    for (let i = 0; i < n; i++) {
      const up = i % 2 === 0;
      const from = { x: cx, y: cy, a: -p.HALF_PI + (i + 0.5) * step };
      // In the row, wedges point up and down in turn, half a chord apart
      const chord = 2 * r * Math.sin(step / 2);
      const to = { x: rowLeft + (i + 1) * (chord / 2), y: up ? rowTop : rowTop + r * Math.cos(step / 2), a: up ? p.HALF_PI : -p.HALF_PI };
      let da = to.a - from.a;
      while (da > Math.PI) da -= p.TWO_PI;
      while (da < -Math.PI) da += p.TWO_PI;
      const tip = { x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s, a: from.a + da * s };
      p.stroke(Chalk.board); p.strokeWeight(1);
      p.fill(up ? Chalk.blue : Chalk.green);
      p.arc(tip.x, tip.y, 2 * r, 2 * r, tip.a - step / 2, tip.a + step / 2, p.PIE);
    }
    p.noStroke(); p.fill(Chalk.chalk); p.textSize(13);
    if (s === 1) {
      p.textAlign(p.CENTER, p.TOP);
      p.text("half the way around = π × r", cx, rowTop + r + 10);
      // Above the slices, where the board is always clear
      p.fill(Chalk.yellow); p.textAlign(p.LEFT, p.BOTTOM);
      p.text("r", rowLeft + 4, rowTop - 3);
      p.stroke(Chalk.yellow); p.strokeWeight(2);
      p.line(rowLeft, rowTop + r + 4, rowLeft + Math.PI * r, rowTop + r + 4);
      p.line(rowLeft - 2, rowTop, rowLeft - 2, rowTop + r);
    } else if (s === 0) {
      p.stroke(Chalk.yellow); p.strokeWeight(2);
      p.line(cx, cy, cx + r, cy);
      // The board's own color reads on the blue and green slices in either theme
      p.noStroke(); p.fill(Chalk.board); p.textAlign(p.CENTER, p.BOTTOM);
      p.text("r", cx + r / 2, cy - 4);
    }
  }

  p.draw = () => { p.background(Chalk.board); if (mode === "around") drawAround(); else drawArea(); };
});
