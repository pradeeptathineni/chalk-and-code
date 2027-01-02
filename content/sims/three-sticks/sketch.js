// three-sticks/sketch.js - Three sticks: the longest lies flat and the other two swing from its ends.
//
// Opens with ?a=6&b=4&c=9&hide=1&circles=1 for a lesson or a picture.
// Every number comes from model.js. The ends can be dragged, and nothing is kept or sent anywhere.

const W = 540;
const H = 440;
const M = ThreeSticks;
const UNIT = 38;
const BASE = 400;

const len = { a: 6, b: 4, c: 9 };
let hidden = false;
let circles = false;
let hand = null; // the angles of the two short sticks, once the learner has taken hold of one
let tips = null; // where their ends are on the drawing
let readouts;

function refresh() {
  if (!readouts) return;
  const [a, b, c] = M.sorted(Object.values(len));
  readouts.set("sum", hidden ? "hidden" : `${a} + ${b} = ${a + b}`);
  readouts.set("long", String(c));
  readouts.set("verdict", hidden ? "hidden" : { triangle: "yes, the sticks close up", flat: "no, they only lie flat along the long one", short: "no, the short ones can't reach" }[M.fit(Object.values(len))]);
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
    for (const k of ["a", "b", "c"]) {
      const v = Number(asked.get(k));
      if (v >= 1 && v <= 12) len[k] = Math.round(v);
    }
    hidden = asked.get("hide") === "1";
    circles = asked.get("circles") === "1";
    document.getElementById("hint").textContent = "The longest stick lies flat. The other two swing from its ends. Drag their ends and try to make them meet.";
    readouts = SimKit.readouts(document.getElementById("readouts"), { sum: "Two shorter sticks", long: "Longest stick", verdict: "A triangle?" });
    const controls = document.getElementById("controls");
    for (const [k, label] of [["a", "First stick"], ["b", "Second stick"], ["c", "Third stick"]]) {
      SimKit.slider(controls, { label, min: 1, max: 12, step: 1, value: len[k], digits: 0, onChange: (v) => { len[k] = Math.round(v); hand = null; refresh(); } });
    }
    SimKit.checkbox(controls, { label: "Hide the answer", checked: hidden, onChange: (v) => { hidden = v; refresh(); } });
    SimKit.checkbox(controls, { label: "Show where the ends can swing", checked: circles, onChange: (v) => { circles = v; } });
    // Take a short stick by its end and swing it
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.width) / box.width]; };
    const joints = () => { const c = M.sorted(Object.values(len))[2]; return [(W - c * UNIT) / 2, (W + c * UNIT) / 2]; };
    const grabbed = (e) => {
      if (!tips) return null;
      const [x, y] = at_(e), k = p.width / W;
      const near = tips.map(([tx, ty]) => Math.hypot(tx * k - x, ty * k - y));
      const i = near[0] <= near[1] ? 0 : 1;
      return near[i] < 30 ? i : null;
    };
    const move = (e) => {
      const [x, y] = at_(e), k = p.width / W, [left, right] = joints();
      // The first time, both sticks start from where they are drawn
      if (!hand) hand = tips.map(([tx, ty], i) => Math.atan2(BASE - ty, i ? right - tx : tx - left));
      hand[held] = Math.max(0, Math.min(Math.PI, Math.atan2(BASE - y / k, held ? right - x / k : x / k - left)));
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const [a, b, c] = M.sorted(Object.values(len));
    const kind = M.fit(Object.values(len));
    const left = (W - c * UNIT) / 2;
    const right = left + c * UNIT;
    const stick = (x1, y1, x2, y2, color) => {
      p.stroke(color);
      p.strokeWeight(6);
      p.line(x1, y1, x2, y2);
    };
    if (circles) {
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.drawingContext.setLineDash([5, 5]);
      p.arc(left, BASE, 2 * a * UNIT, 2 * a * UNIT, p.PI, p.TWO_PI);
      p.arc(right, BASE, 2 * b * UNIT, 2 * b * UNIT, p.PI, p.TWO_PI);
      p.drawingContext.setLineDash([]);
    }
    stick(left, BASE, right, BASE, Chalk.chalk);
    // Where each short stick ends, and where its length is written
    let ends;
    if (hidden) {
      // Before the answer, the short sticks wait straight up at their ends
      ends = [[left, BASE - a * UNIT], [right, BASE - b * UNIT]];
    } else if (kind === "triangle") {
      const [x, y] = M.corner(a, b, c);
      const tip = [left + x * UNIT, BASE - y * UNIT];
      ends = [tip, tip];
    } else {
      const t = kind === "flat" ? 0 : (25 * Math.PI) / 180;
      const lift = kind === "flat" ? 10 : 0;
      ends = [[left + a * UNIT * Math.cos(t), BASE - lift - a * UNIT * Math.sin(t)], [right - b * UNIT * Math.cos(t), BASE - lift - b * UNIT * Math.sin(t)]];
    }
    if (hand) ends = [[left + a * UNIT * Math.cos(hand[0]), BASE - a * UNIT * Math.sin(hand[0])], [right - b * UNIT * Math.cos(hand[1]), BASE - b * UNIT * Math.sin(hand[1])]];
    tips = ends;
    const lift = !hidden && !hand && kind === "flat" ? 10 : 0;
    stick(left, BASE - lift, ...ends[0], Chalk.blue);
    stick(right, BASE - lift, ...ends[1], Chalk.pink);
    p.noStroke();
    p.textSize(16);
    const name = (words, x, y, color, across = p.CENTER) => {
      p.fill(color);
      p.textAlign(across, p.CENTER);
      p.text(words, x, y);
    };
    name(String(c), (left + right) / 2, BASE + 20, Chalk.chalk);
    if (hand && Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) < 12) name(kind === "flat" ? "They meet, but lie flat" : "They meet: a triangle", W / 2, 24, Chalk.green);
    name(String(a), (left + ends[0][0]) / 2 - 12, (BASE - lift + ends[0][1]) / 2 - 10, Chalk.blue, p.RIGHT);
    name(String(b), (right + ends[1][0]) / 2 + 12, (BASE - lift + ends[1][1]) / 2 - 10, Chalk.pink, p.LEFT);
  };
});
