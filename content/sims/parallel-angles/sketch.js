// parallel-angles/sketch.js - Draws two lines crossed by a third and letters the eight angles, or a triangle with a
// line through its top corner.
//
// Two views:
//   ?mode=cross     two lines and a crossing line; turn the bottom line to stop them being parallel (default)
//   ?mode=triangle  a triangle and the line through its top corner parallel to its base
// For pictures: ?mode=cross&cross=70&tilt=10&pair=sameSide and ?mode=triangle&a=40&b=30&pair=alternate
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = ParallelAngles;

let view = "cross";
let pairKind = "corresponding";
const lines = { ...M.START };
const tri = { ...M.START_TRIANGLE };
let showLine = true;
let hideSizes = false;
let readouts, viewBtns;
let shape = null; // where the triangle's base corners are drawn
const pairBtns = {};
const sliders = {};

function refresh() {
  if (!readouts) return;
  const crossing = view === "cross";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === crossing));
    b.className = (i === 0) === crossing ? "primary" : "";
  });
  for (const [key, b] of Object.entries(pairBtns)) {
    b.setAttribute("aria-pressed", String(key === pairKind));
    b.className = key === pairKind ? "primary" : "";
  }
  document.getElementById("buttons").style.display = crossing ? "" : "none";
  for (const key of ["cross", "tilt"]) sliders[key].input.closest(".control").style.display = crossing ? "" : "none";
  for (const key of ["a", "b"]) sliders[key].input.closest(".control").style.display = crossing ? "none" : "";
  sliders.line.input.closest(".check").style.display = crossing ? "none" : "";
  sliders.hide.input.closest(".check").style.display = crossing ? "" : "none";
  for (const key of ["top", "bottom", "pair", "verdict"]) readouts.row(key).style.display = crossing ? "" : "none";
  for (const key of ["corners", "along", "outside"]) readouts.row(key).style.display = crossing ? "none" : "";
  document.getElementById("hint").textContent = crossing
    ? "A line crosses two others and makes eight angles, lettered a to h. Pick a pair to compare. Then drag the bottom line, or the top of the crossing line, and see what happens."
    : "Drag the top corner. The line through it is parallel to the base. The angles at A and B turn up again beside the angle at C, and the three make a straight line.";
  if (crossing) {
    const all = M.angles(lines);
    readouts.set("top", hideSizes ? "hidden" : ["a", "b", "c", "d"].map((k) => `${k} ${all[k]}°`).join(", "));
    readouts.set("bottom", hideSizes ? "hidden" : ["e", "f", "g", "h"].map((k) => `${k} ${all[k]}°`).join(", "));
    readouts.set("pair", hideSizes ? `${M.NAMES[pairKind]}: ${M.PAIRS[pairKind].join(" and ")}` : `${M.NAMES[pairKind]}: ${M.pair(lines, pairKind).say}`);
    readouts.set("verdict", M.verdict(lines));
  } else {
    const t = M.triangle(tri);
    readouts.set("corners", `A ${t.a}°, B ${t.b}°, C ${t.c}°`);
    readouts.set("along", t.line);
    readouts.set("outside", `${t.outside}°, the same as A and C together: ${t.far}`);
  }
}

function setView(next) {
  view = next === "triangle" ? "triangle" : "cross";
  refresh();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(30);
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const deg = (dx, dy) => (Math.atan2(dy, dx) * 180) / Math.PI;
    const step = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v / 5) * 5));
    const crossing = () => { const gap = 120; return { x: 290 - (gap / Math.sin((lines.cross * Math.PI) / 180)) * Math.cos((lines.cross * Math.PI) / 180), y: 110 + gap }; };
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (view === "triangle") return shape && Math.hypot(x - shape.C[0], y - shape.C[1]) < 40 ? "apex" : null;
      // The top end of the crossing line, or either half of the bottom line
      if (y < 80 && Math.abs(x - (290 + (110 - y) / Math.tan((lines.cross * Math.PI) / 180))) < 34) return "cross";
      const b = crossing();
      return y > 160 && Math.abs(x - b.x) > 60 && Math.abs(y - (b.y - (x - b.x) * Math.tan((lines.tilt * Math.PI) / 180))) < 30 ? "tilt" : null;
    };
    const move = (e) => {
      const [x, y] = at(e);
      const change = (target, key, value) => { if (target[key] === value) return; target[key] = value; sliders[key].set(value); refresh(); };
      if (held === "cross") change(lines, "cross", step(deg(x - 290, 110 - y), 40, 140));
      else if (held === "tilt") {
        const b = crossing();
        change(lines, "tilt", step(deg(Math.abs(x - b.x), (b.y - y) * Math.sign(x - b.x)), -20, 20));
      } else if (shape) {
        change(tri, "a", step(deg(x - shape.A[0], shape.A[1] - y), 30, 80));
        change(tri, "b", step(deg(shape.B[0] - x, shape.B[1] - y), 30, 60));
      }
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Two lines and a crossing line", onClick: () => setView("cross") }), SimKit.button(views, { label: "Inside a triangle", onClick: () => setView("triangle") })];
    const box = document.getElementById("readouts");
    const labels = { top: "Top crossing", bottom: "Bottom crossing", pair: "This pair", verdict: "The two lines", corners: "Corners", along: "Along the line at C", outside: "Outside angle at B" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const buttons = document.getElementById("buttons");
    for (const key of Object.keys(M.PAIRS)) {
      pairBtns[key] = SimKit.button(buttons, { label: M.NAMES[key], onClick: () => { pairKind = key; refresh(); } });
    }
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = v;
      refresh();
    };
    sliders.cross = SimKit.slider(controls, { label: "Angle of the crossing line", min: 40, max: 140, step: 5, value: lines.cross, unit: "°", digits: 0, onChange: change(lines, "cross") });
    sliders.tilt = SimKit.slider(controls, { label: "Turn the bottom line", min: -20, max: 20, step: 5, value: lines.tilt, unit: "°", digits: 0, onChange: change(lines, "tilt") });
    sliders.hide = SimKit.checkbox(controls, { label: "Hide the sizes", checked: false, onChange: (v) => { hideSizes = v; refresh(); } });
    sliders.a = SimKit.slider(controls, { label: "Corner A", min: 30, max: 80, step: 5, value: tri.a, unit: "°", digits: 0, onChange: change(tri, "a") });
    sliders.b = SimKit.slider(controls, { label: "Corner B", min: 30, max: 60, step: 5, value: tri.b, unit: "°", digits: 0, onChange: change(tri, "b") });
    sliders.line = SimKit.checkbox(controls, { label: "Show the line through the top corner", checked: true, onChange: (v) => { showLine = v; } });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const stepped = (name, least, most) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round((Number(asked.get(name)) || 0) / 5) * 5)) : null);
    for (const [name, target, least, most] of [["cross", lines, 40, 140], ["tilt", lines, -20, 20], ["a", tri, 30, 80], ["b", tri, 30, 60]]) {
      const v = stepped(name, least, most);
      if (v === null) continue;
      target[name] = v;
      sliders[name].set(v);
    }
    if (M.PAIRS[asked.get("pair")]) pairKind = asked.get("pair");
    setView(asked.get("mode"));
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };
  const rad = (deg) => (deg * Math.PI) / 180;
  // Angles are measured anticlockwise from "to the right", as on paper, so screen y is flipped
  const along = (x, y, deg, far) => [x + far * Math.cos(rad(deg)), y - far * Math.sin(rad(deg))];
  const stroke = (tint, weight) => {
    p.stroke(tint);
    p.strokeWeight(weight);
    p.noFill();
  };
  const segment = (x, y, deg, back, forward) => {
    const [x1, y1] = along(x, y, deg, -back);
    const [x2, y2] = along(x, y, deg, forward);
    p.line(x1, y1, x2, y2);
  };
  // A wedge between two directions, anticlockwise from the first to the second
  function wedge(x, y, from, to, radius, tint) {
    p.noStroke();
    p.fill(SimKit.fade(p, tint, 110));
    p.arc(x, y, radius * 2, radius * 2, -rad(to), -rad(from), p.PIE);
  }
  // A label sits on the middle line of its angle, further out when the angle is narrow so it clears both arms
  const reach = (size, half = 15) => Math.min(half > 15 ? 150 : 95, Math.max(26, half / Math.sin(rad(size / 2))));
  function label(text, x, y, from, to, tint, size = 20, extra = 0, half = 15) {
    const [lx, ly] = along(x, y, (from + to) / 2, reach(to - from, half) + extra);
    words(text, lx, ly, size, tint);
  }

  function drawCross() {
    const top = { x: 290, y: 110 };
    const gap = 120;
    const far = gap / Math.sin(rad(lines.cross));
    const [bx, by] = along(top.x, top.y, lines.cross, -far);
    stroke(Chalk.chalk, 3);
    p.line(30, top.y, 510, top.y);
    segment(bx, by, lines.tilt, 280, 280);
    stroke(Chalk.blue, 3);
    segment(top.x, top.y, lines.cross, far + 60 / Math.sin(rad(lines.cross)), 55 / Math.sin(rad(lines.cross)));
    // Each letter's angle runs anticlockwise between two arms
    const c = lines.cross;
    const t = lines.tilt;
    const spans = {
      a: [top.x, top.y, 0, c], b: [top.x, top.y, c, 180], c: [top.x, top.y, 180, 180 + c], d: [top.x, top.y, 180 + c, 360],
      e: [bx, by, t, c], f: [bx, by, c, 180 + t], g: [bx, by, 180 + t, 180 + c], h: [bx, by, 180 + c, 360 + t],
    };
    const chosen = M.PAIRS[pairKind];
    for (const key of chosen) {
      const [x, y, from, to] = spans[key];
      wedge(x, y, from, to, Math.max(22, reach(to - from) - 12), Chalk.yellow);
    }
    for (const [key, [x, y, from, to]] of Object.entries(spans)) {
      const picked = chosen.includes(key);
      label(key, x, y, from, to, picked ? Chalk.yellow : Chalk.chalk, picked ? 24 : 20, picked ? 6 : 0);
    }
    if (M.parallel(lines)) {
      // Parallel lines are marked with matching arrowheads
      stroke(Chalk.green, 3);
      for (const y of [top.y, by]) {
        p.line(470, y, 458, y - 8);
        p.line(470, y, 458, y + 8);
      }
    }
    words(M.parallel(lines) ? "parallel" : `they meet on the ${M.meet(lines)}`, W / 2, 20, 20, M.parallel(lines) ? Chalk.green : Chalk.pink);
  }

  function drawTriangle() {
    const t = M.triangle(tri);
    // Work the triangle out on a base of 1, then scale it to fit the board
    const cot = (deg) => 1 / Math.tan(rad(deg));
    const tall = 1 / (cot(t.a) + cot(t.b));
    const cx = tall * cot(t.a);
    const least = Math.min(0, cx);
    const scale = Math.min(330 / (1 - least), 170 / tall);
    const left = (W - 60 - scale * (1 - least)) / 2 - scale * least;
    const base = 280;
    const A = [left, base];
    const B = [left + scale, base];
    const C = [left + scale * cx, base - scale * tall];
    shape = { A, B, C };
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(C[0], C[1], 16);
    stroke(Chalk.chalk, 3);
    p.line(A[0], A[1], B[0] + 70, B[1]);
    p.line(A[0], A[1], C[0], C[1]);
    p.line(B[0], B[1], C[0], C[1]);
    if (showLine) {
      stroke(Chalk.blue, 3);
      p.line(20, C[1], W - 20, C[1]);
      wedge(C[0], C[1], 180, 180 + t.a, 24, Chalk.yellow);
      wedge(C[0], C[1], 360 - t.b, 360, 24, Chalk.green);
      label(`${t.a}°`, C[0], C[1], 180, 180 + t.a, Chalk.yellow, 19, 8, 26);
      label(`${t.b}°`, C[0], C[1], 360 - t.b, 360, Chalk.green, 19, 8, 26);
    }
    wedge(A[0], A[1], 0, t.a, 24, Chalk.yellow);
    wedge(B[0], B[1], 180 - t.b, 180, 24, Chalk.green);
    wedge(C[0], C[1], 180 + t.a, 360 - t.b, 18, Chalk.chalk);
    wedge(B[0], B[1], 0, 180 - t.b, 18, Chalk.pink);
    label(`${t.a}°`, A[0], A[1], 0, t.a, Chalk.yellow, 19, 8, 26);
    label(`${t.b}°`, B[0], B[1], 180 - t.b, 180, Chalk.green, 19, 8, 26);
    label(`${t.c}°`, C[0], C[1], 180 + t.a, 360 - t.b, Chalk.chalk, 19, 8, 26);
    label(`${t.outside}°`, B[0], B[1], 0, 180 - t.b, Chalk.pink, 19, 10);
    words("A", A[0] - 16, A[1] + 8, 20, Chalk.chalk);
    words("B", B[0] + 4, B[1] + 22, 20, Chalk.chalk);
    words("C", C[0], C[1] - 20, 20, Chalk.chalk);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "cross") drawCross();
    else drawTriangle();
    p.pop();
  };
});
