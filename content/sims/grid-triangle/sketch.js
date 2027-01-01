// grid-triangle/sketch.js - Points on a grid: the distance between two of them, and whether a triangle has a square corner.
//
// Two views:
//   ?mode=distance  move A and B, and see the level and upright sides between them (default)
//   ?mode=corner    A and B stay, move C, and compare the squares of the three sides
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 500;
const M = GridTriangle;
const CELL = 42;
const LEFT = 62;
const BOTTOM = 452;

let view = "distance";
let hidden = true;
const A = [1, 2];
const B = [5, 5];
const C = [3, 8];
let readouts;

function refresh() {
  if (!readouts) return;
  const d = view === "distance";
  for (const k of ["level", "upright", "sum", "length"]) readouts.row(k).style.display = d ? "" : "none";
  for (const k of ["ab", "bc", "ac", "check", "verdict"]) readouts.row(k).style.display = d ? "none" : "";
  document.getElementById("hint").textContent = d
    ? "The dashed sides run level and upright, so they meet at a square corner. The solid line is the distance."
    : "A and B stay put. Move C, and compare the square of the longest side with the other two added.";
  if (d) {
    const x = Math.abs(B[0] - A[0]);
    const y = Math.abs(B[1] - A[1]);
    const n = M.square(A, B);
    readouts.set("level", hidden ? "hidden" : String(x));
    readouts.set("upright", hidden ? "hidden" : String(y));
    readouts.set("sum", hidden ? "hidden" : `${x * x} + ${y * y} = ${n}`);
    readouts.set("length", hidden ? "hidden" : M.length(n));
    return;
  }
  const t = M.test(A, B, C);
  for (const s of t.sides) readouts.set(s.name.toLowerCase(), hidden ? "hidden" : String(s.n));
  readouts.set("check", hidden ? "hidden" : t.kind === "none" ? "the points are in one straight line" : `${t.short[0].n} + ${t.short[1].n} = ${t.sum}, longest ${t.long.n}`);
  readouts.set(
    "verdict",
    hidden ? "hidden" : { right: `a right angle at ${t.corner}`, obtuse: `no, the angle at ${t.corner} is over 90°`, acute: "no, every angle is under 90°", none: "not a triangle" }[t.kind],
  );
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 560);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    const asked = new URLSearchParams(window.location.search);
    view = asked.get("mode") === "corner" ? "corner" : "distance";
    hidden = asked.get("hide") !== "0";
    if (view === "corner") {
      // The corner view has its own two fixed points, which the lesson works with
      A.splice(0, 2, 1, 1);
      B.splice(0, 2, 7, 4);
    }
    const box = document.getElementById("readouts");
    const labels = { level: "Level side", upright: "Upright side", sum: "Squares added", length: "Distance from A to B", ab: "AB squared", bc: "BC squared", ac: "AC squared", check: "Two shorter squares added", verdict: "Square corner?" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (k) => rows[Object.keys(labels).indexOf(k)];
    const controls = document.getElementById("controls");
    const points = view === "distance" ? [["A", A], ["B", B]] : [["C", C]];
    for (const [name, point] of points) {
      ["across", "up"].forEach((way, i) =>
        SimKit.slider(controls, { label: `Point ${name}, ${way}`, min: 0, max: 10, step: 1, value: point[i], digits: 0, onChange: (v) => { point[i] = Math.round(v); refresh(); } }),
      );
    }
    const hide = SimKit.checkbox(controls, { label: "Hide the answer", checked: hidden, onChange: (v) => { hidden = v; refresh(); } });
    hide.input.checked = hidden;
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  const at = ([x, y]) => [LEFT + x * CELL, BOTTOM - y * CELL];
  const dot = (name, point, color) => {
    const [x, y] = at(point);
    p.noStroke();
    p.fill(color);
    p.circle(x, y, 14);
    // A's words go under its point and the others' over theirs, unless the edge of the grid is in the way
    const under = name === "A" ? point[1] > 0 : point[1] > 8;
    p.textAlign(point[0] > 7 ? p.RIGHT : p.LEFT, under ? p.TOP : p.BOTTOM);
    p.text(`${name} (${point[0]}, ${point[1]})`, x + (point[0] > 7 ? -8 : 8), y + (under ? 8 : -8));
  };

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    p.textSize(13);
    for (let i = 0; i <= 10; i++) {
      p.stroke(Chalk.grid);
      p.strokeWeight(1);
      p.line(...at([i, 0]), ...at([i, 10]));
      p.line(...at([0, i]), ...at([10, i]));
      if (i % 2) continue;
      p.noStroke();
      p.fill(Chalk.dim);
      p.textAlign(p.CENTER, p.TOP);
      p.text(String(i), at([i, 0])[0], BOTTOM + 10);
      p.textAlign(p.RIGHT, p.CENTER);
      if (i) p.text(String(i), LEFT - 12, at([0, i])[1]);
    }
    if (view === "distance") {
      const corner = [B[0], A[1]];
      p.stroke(Chalk.dim);
      p.strokeWeight(3);
      p.drawingContext.setLineDash([8, 6]);
      p.line(...at(A), ...at(corner));
      p.line(...at(corner), ...at(B));
      p.drawingContext.setLineDash([]);
      p.stroke(Chalk.yellow);
      p.strokeWeight(4);
      p.line(...at(A), ...at(B));
      dot("A", A, Chalk.blue);
      dot("B", B, Chalk.pink);
      return;
    }
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.fill(SimKit.fade(p, Chalk.green, 60));
    p.triangle(...at(A), ...at(B), ...at(C));
    dot("A", A, Chalk.blue);
    dot("B", B, Chalk.blue);
    dot("C", C, Chalk.pink);
  };
});
