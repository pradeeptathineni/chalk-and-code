// three-sticks/sketch.js - Three sticks: the longest lies flat and the other two swing from its ends.
//
// Opens with ?a=6&b=4&c=9&hide=1&circles=1 for a lesson or a picture.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 440;
const M = ThreeSticks;
const UNIT = 38;
const BASE = 400;

const len = { a: 6, b: 4, c: 9 };
let hidden = false;
let circles = false;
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
    document.getElementById("hint").textContent = "The longest stick lies flat. The other two swing from its ends and try to meet.";
    readouts = SimKit.readouts(document.getElementById("readouts"), { sum: "Two shorter sticks", long: "Longest stick", verdict: "A triangle?" });
    const controls = document.getElementById("controls");
    for (const [k, label] of [["a", "First stick"], ["b", "Second stick"], ["c", "Third stick"]]) {
      SimKit.slider(controls, { label, min: 1, max: 12, step: 1, value: len[k], digits: 0, onChange: (v) => { len[k] = Math.round(v); refresh(); } });
    }
    SimKit.checkbox(controls, { label: "Hide the answer", checked: hidden, onChange: (v) => { hidden = v; refresh(); } });
    SimKit.checkbox(controls, { label: "Show where the ends can swing", checked: circles, onChange: (v) => { circles = v; } });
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
    const lift = !hidden && kind === "flat" ? 10 : 0;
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
    name(String(a), (left + ends[0][0]) / 2 - 12, (BASE - lift + ends[0][1]) / 2 - 10, Chalk.blue, p.RIGHT);
    name(String(b), (right + ends[1][0]) / 2 + 12, (BASE - lift + ends[1][1]) / 2 - 10, Chalk.pink, p.LEFT);
  };
});
