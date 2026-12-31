// Scatter plot and line of fit: does one measurement go with another, and how well can a line predict it?
//
// Each dot is one thing measured twice. A cloud that rises means the two go up together; one that falls
// means one goes down as the other goes up; a shapeless cloud means knowing one tells you nothing about the other.
// A line of fit is drawn through the middle of the cloud. Its misses (the upright gaps to the dots) should be
// small and fall equally above and below. The "best fit" line makes the squares of the misses as small as possible.
// The data sets are invented but believable. Open with ?mode=study, cars, or shoes to start on another.

const SETS = {
  span: { label: "Height and arm span", x: "height (cm)", y: "arm span (cm)", lo: [120, 115], hi: [190, 195], make: (r) => { const x = 125 + r() * 60; return [x, x * 1.01 - 2 + (r() - 0.5) * 12]; } },
  study: { label: "Study time and score", x: "minutes studied", y: "test score", lo: [0, 0], hi: [120, 100], make: (r) => { const x = 5 + r() * 110; return [x, Math.min(100, 38 + x * 0.45 + (r() - 0.5) * 26)]; } },
  cars: { label: "Car age and price", x: "age (years)", y: "price ($1,000s)", lo: [0, 0], hi: [15, 30], make: (r) => { const x = r() * 14; return [x, Math.max(1, 24 - x * 1.45 + (r() - 0.5) * 7)]; } },
  shoes: { label: "Shoe size and test score", x: "shoe size (adults)", y: "test score", lo: [4, 0], hi: [14, 100], make: (r) => [5 + r() * 8, 35 + r() * 60] },
};
const asked = new URLSearchParams(location.search).get("mode");
let key = SETS[asked] ? asked : "span";
let points = [], slope, start, guess, best = false, misses = false, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const setButtons = {};
  const num = (n, d = 1) => `${Number(n.toFixed(d))}`.replace("-", "−");

  // The same dots every time for a data set, so a lesson can talk about them
  function random(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const fit = () => {
    const n = points.length, mx = points.reduce((s, q) => s + q[0], 0) / n, my = points.reduce((s, q) => s + q[1], 0) / n;
    const m = points.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / points.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
    return { m, b: my - m * mx };
  };
  const miss = (m, b) => points.reduce((s, q) => s + Math.abs(q[1] - (m * q[0] + b)), 0) / points.length;

  function load(next) {
    key = next;
    const set = SETS[key], r = random(Object.keys(SETS).indexOf(key) + 11);
    points = Array.from({ length: 24 }, () => set.make(r));
    // Start the learner's line flat through the middle: plainly not right yet
    const my = points.reduce((s, q) => s + q[1], 0) / points.length;
    const reach = (set.hi[1] - set.lo[1]) / (set.hi[0] - set.lo[0]);
    for (const [slider, min, max, value, step] of [[slope, -3 * reach, 3 * reach, 0, reach / 50], [guess, set.lo[0], set.hi[0], (set.lo[0] + set.hi[0]) / 2, (set.hi[0] - set.lo[0]) / 100]]) {
      Object.assign(slider.input, { min, max, step }); slider.set(value);
    }
    Object.assign(start.input, { min: set.lo[1] - (set.hi[1] - set.lo[1]) * 0.5, max: set.hi[1] + (set.hi[1] - set.lo[1]) * 0.5, step: (set.hi[1] - set.lo[1]) / 200 }); start.set(my);
    guess.input.closest("label").querySelector(".row span").textContent = `Predict for this ${set.x.replace(/ \(.*/, "")}`;
    refresh();
  }

  // The learner's line is set by its slope and its height at the middle of the picture, which is easier to steer than its height at x = 0
  const line = () => { const set = SETS[key], mid = (set.lo[0] + set.hi[0]) / 2; return { m: slope.value(), b: start.value() - slope.value() * mid }; };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Each dot is one thing measured twice. Steer the yellow line through the middle of the cloud, then use it to predict.";
    for (const [k, set] of Object.entries(SETS)) setButtons[k] = SimKit.button(document.getElementById("modes"), { label: set.label, onClick: () => load(k) });
    const controls = document.getElementById("controls");
    slope = SimKit.slider(controls, { label: "Your line: slope", min: -3, max: 3, step: 0.01, value: 0, digits: 2, onChange: refresh });
    start = SimKit.slider(controls, { label: "Your line: height in the middle", min: 0, max: 100, step: 1, value: 50, digits: 1, onChange: refresh });
    guess = SimKit.slider(controls, { label: "Predict for", min: 0, max: 100, step: 1, value: 50, digits: 1, onChange: refresh });
    SimKit.checkbox(controls, { label: "Show the misses", onChange: (on) => { misses = on; refresh(); } });
    SimKit.checkbox(controls, { label: "Show the best-fit line", onChange: (on) => { best = on; refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Your line", b: "Typical miss", c: "Your prediction", d: "Best fit's typical miss" });
    load(key);
  };

  function refresh() {
    for (const k in setButtons) setButtons[k].className = k === key ? "primary" : "";
    const { m, b } = line(), f = fit();
    readouts.set("a", `y = ${num(m, 2)}x ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}`);
    readouts.set("b", num(miss(m, b)));
    readouts.set("c", `${num(guess.value())} → ${num(m * guess.value() + b)}`);
    readouts.set("d", best ? num(miss(f.m, f.b)) : "hidden");
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.05 : 1.9);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const set = SETS[key], g = { x: 48, y: 14, w: p.width - 62, h: p.height - 58 };
    const X = (x) => g.x + ((x - set.lo[0]) / (set.hi[0] - set.lo[0])) * g.w, Y = (y) => g.y + g.h - ((y - set.lo[1]) / (set.hi[1] - set.lo[1])) * g.h;
    p.textSize(11);
    for (let i = 0; i <= 5; i++) {
      const x = set.lo[0] + ((set.hi[0] - set.lo[0]) * i) / 5, y = set.lo[1] + ((set.hi[1] - set.lo[1]) * i) / 5;
      p.stroke(Chalk.grid); p.strokeWeight(1); p.line(X(x), g.y, X(x), g.y + g.h); p.line(g.x, Y(y), g.x + g.w, Y(y));
      p.noStroke(); p.fill(Chalk.dim);
      p.textAlign(p.CENTER, p.TOP); p.text(num(x), X(x), g.y + g.h + 4);
      p.textAlign(p.RIGHT, p.CENTER); p.text(num(y), g.x - 5, Y(y));
    }
    p.fill(Chalk.chalk); p.textSize(12);
    p.textAlign(p.CENTER, p.TOP); p.text(set.x, g.x + g.w / 2, g.y + g.h + 22);
    p.textAlign(p.LEFT, p.TOP); p.text(set.y, g.x + 6, g.y + 2);
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.line(g.x, g.y, g.x, g.y + g.h); p.line(g.x, g.y + g.h, g.x + g.w, g.y + g.h);
    p.drawingContext.save(); p.drawingContext.beginPath(); p.drawingContext.rect(g.x, g.y, g.w, g.h); p.drawingContext.clip();
    const { m, b } = line();
    if (misses) { p.stroke(Chalk.pink); p.strokeWeight(1.5); for (const [x, y] of points) p.line(X(x), Y(y), X(x), Y(m * x + b)); }
    const draw = (mm, bb, color, weight) => { p.stroke(color); p.strokeWeight(weight); p.line(X(set.lo[0]), Y(mm * set.lo[0] + bb), X(set.hi[0]), Y(mm * set.hi[0] + bb)); };
    if (best) { const f = fit(); draw(f.m, f.b, Chalk.green, 2); }
    draw(m, b, Chalk.yellow, 2.5);
    p.noStroke(); p.fill(Chalk.blue); for (const [x, y] of points) p.circle(X(x), Y(y), 8);
    const gx = guess.value(), gy = m * gx + b;
    p.stroke(Chalk.yellow); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
    p.line(X(gx), g.y + g.h, X(gx), Y(gy)); p.line(g.x, Y(gy), X(gx), Y(gy));
    p.drawingContext.setLineDash([]);
    p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.yellow); p.circle(X(gx), Y(gy), 12);
    p.drawingContext.restore();
  };
});
