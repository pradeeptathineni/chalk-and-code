// Two lines: solving two equations at once.
//
// Each equation y = m × x + b is a line: all the pairs (x, y) that make it true.
// A pair that makes BOTH true has to be on both lines, so it is the point where they cross.
//     different slopes   one crossing point: one solution
//     same slope, different b   parallel lines: no solution
//     same slope, same b   the same line twice: every point on it is a solution
// Open with ?mode=plans for the phone-plan story from the lesson: two plans, a monthly price and a price for each GB,
// drawn where both are zero or more (0 to 20 GB across, USD 0 to 60 up).

const story = new URLSearchParams(location.search).get("mode") === "plans";
let m1, b1, m2, b2, readouts;
let target = null; // a point both lines have to pass through
const REACH = story ? 10 : 3; // how far along the second handle of a line sits

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const num = (n) => `${Math.round(n * 100) / 100}`.replace("-", "−");
  const rule = (m, b) => `y = ${m === 0 ? "" : `${m === 1 ? "" : m === -1 ? "−" : num(m)}x`}${b === 0 && m !== 0 ? "" : m === 0 ? num(b) : ` ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}`}`;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Each line is every pair (x, y) that fits its equation. Drag the round handles or move the sliders. Where is the pair that fits both?";
    const controls = document.getElementById("controls");
    const pair = (name, slope, start) => story
      ? [SimKit.slider(controls, { label: `${name}: price for each GB`, min: 0, max: 5, step: 0.5, value: slope, digits: 1, onChange: refresh }),
         SimKit.slider(controls, { label: `${name}: monthly price`, min: 0, max: 50, step: 5, value: start, digits: 0, onChange: refresh })]
      : [SimKit.slider(controls, { label: `${name} line: slope`, min: -3, max: 3, step: 0.5, value: slope, digits: 1, onChange: refresh }),
         SimKit.slider(controls, { label: `${name} line: starts at`, min: -8, max: 8, step: 1, value: start, digits: 0, onChange: refresh })];
    [m1, b1] = story ? pair("Plan A", 2, 10) : pair("Blue", 1, 1);
    [m2, b2] = story ? pair("Plan B", 0.5, 25) : pair("Pink", -1, 5);
    if (story) document.getElementById("hint").textContent = "Plan A is blue and Plan B is pink. Across is GB used in a month, up is the bill in USD. Where do the two bills match?";
    readouts = SimKit.readouts(document.getElementById("readouts"), story ? { a: "Plan A", b: "Plan B", c: "Same bill at" } : { a: "Blue", b: "Pink", c: "Both true at" });
    const say = document.getElementById("say");
    if (!story) SimKit.button(document.getElementById("buttons"), { label: "Give me a point to hit", onClick: () => {
      const roll = () => Math.round(Math.random() * 10) - 5;
      do target = { x: roll() || 2, y: roll() }; while (m1.value() * target.x + b1.value() === target.y || m2.value() * target.x + b2.value() === target.y);
      say.textContent = `Make both lines pass through the ring at (${num(target.x)}, ${num(target.y)}).`;
      refresh();
    } });
    // Each line has two handles: one slides it up and down, the other tilts it
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.width) / box.width]; };
    const handles = () => [[m1, b1], [m2, b2]].flatMap(([m, b]) => [0, REACH].map((x) => ({ m, b, x, px: toX(x), py: toY(m.value() * x + b.value()) })));
    const grabbed = (e) => {
      const [x, y] = at(e);
      let best = null, near = 24;
      for (const h of handles()) { const d = Math.hypot(h.px - x, h.py - y); if (d < near) [best, near] = [h, d]; }
      return best;
    };
    const move = (e) => {
      const y = fromY(at(e)[1]);
      const snap = (v, slider) => { const s = slider.input, step = Number(s.step); return Math.max(Number(s.min), Math.min(Number(s.max), Math.round(v / step) * step)); };
      if (held.x === 0) held.b.set(snap(y, held.b));
      else held.m.set(snap((y - held.b.value()) / held.x, held.m));
      refresh();
    };
    const release = () => {};
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; held = null; release(); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    refresh();
  };
  let toX = () => 0, toY = () => 0, fromY = () => 0; // set each time the picture is drawn
  const grips = () => {
    for (const [m, b, color] of [[m1, b1, Chalk.blue], [m2, b2, Chalk.pink]]) for (const x of [0, REACH]) {
      p.stroke(color); p.strokeWeight(3); p.fill(Chalk.board); p.circle(toX(x), toY(m.value() * x + b.value()), 15);
    }
  };

  const crossing = () => {
    if (m1.value() === m2.value()) return null;
    const x = (b2.value() - b1.value()) / (m1.value() - m2.value());
    return { x, y: m1.value() * x + b1.value() };
  };

  function refresh() {
    readouts.set("a", rule(m1.value(), b1.value()));
    readouts.set("b", rule(m2.value(), b2.value()));
    const at = crossing();
    if (target) {
      const through = (m, b) => Math.abs(m.value() * target.x + b.value() - target.y) < 1e-9;
      const count = (through(m1, b1) ? 1 : 0) + (through(m2, b2) ? 1 : 0);
      if (count) document.getElementById("say").textContent = count === 2 ? `Both lines pass through (${num(target.x)}, ${num(target.y)}). It solves both equations${at ? "" : ", and so does every other point on them"}.` : "One line is through the ring. Now the other.";
    }
    if (story) {
      readouts.set("a", `USD ${num(b1.value())} + ${num(m1.value())} for each GB`);
      readouts.set("b", `USD ${num(b2.value())} + ${num(m2.value())} for each GB`);
    }
    readouts.set("c", at && story ? (at.x < 0 ? "never: one plan is always cheaper" : `${num(at.x)} GB, where both cost USD ${num(at.y)}`) : at ? `(${num(at.x)}, ${num(at.y)})` : b1.value() === b2.value() ? "every point: they are the same line" : "nowhere: the lines are parallel");
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1 : 1.6);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    if (story) return plans();
    const span = 10, u = Math.min(p.width, p.height) / (2 * span + 1), cx = p.width / 2, cy = p.height / 2;
    const X = (x) => cx + x * u, Y = (y) => cy - y * u, wide = Math.ceil(p.width / u / 2);
    [toX, toY, fromY] = [X, Y, (y) => (cy - y) / u];
    p.strokeWeight(1);
    for (let i = -wide; i <= wide; i++) { p.stroke(i === 0 ? Chalk.chalk : Chalk.grid); p.line(X(i), 0, X(i), p.height); }
    for (let j = -span; j <= span; j++) { p.stroke(j === 0 ? Chalk.chalk : Chalk.grid); p.line(0, Y(j), p.width, Y(j)); }
    p.noStroke(); p.fill(Chalk.dim); p.textSize(11);
    // A number on an axis gives way where the crossing's label will sit (or where it is moved in to at an edge)
    const meet = crossing(), shown = meet && Math.abs(meet.x) <= wide && Math.abs(meet.y) <= span;
    p.textSize(14);
    const labelWide = shown ? p.textWidth(`(${num(meet.x)}, ${num(meet.y)})`) : 0;
    const labelLeft = shown ? Math.min(X(meet.x) + 9, p.width - 4 - labelWide) : 0;
    const taken = (x, y) => shown && x > labelLeft - 14 && x < labelLeft + labelWide + 14 && y > Y(meet.y) - 32 && y < Y(meet.y) + 4;
    p.textSize(11);
    p.textAlign(p.CENTER, p.TOP); for (let i = -wide + 1; i < wide; i++) if (i % 2 === 0 && i && !taken(X(i), Y(0) + 9)) p.text(num(i), X(i), Y(0) + 3);
    p.textAlign(p.RIGHT, p.CENTER); for (let j = -span + 1; j < span; j++) if (j % 2 === 0 && j && !taken(X(0) - 9, Y(j))) p.text(num(j), X(0) - 4, Y(j));
    const line = (m, b, color, dashed) => {
      p.stroke(color); p.strokeWeight(3);
      if (dashed) p.drawingContext.setLineDash([10, 10]);
      p.line(X(-wide), Y(-wide * m + b), X(wide), Y(wide * m + b));
      p.drawingContext.setLineDash([]);
    };
    line(m1.value(), b1.value(), Chalk.blue);
    // When the two are the same line, the pink one is dashed so both can be seen
    line(m2.value(), b2.value(), Chalk.pink, m1.value() === m2.value() && b1.value() === b2.value());
    const at = crossing();
    if (at && Math.abs(at.x) <= wide && Math.abs(at.y) <= span) {
      p.stroke(Chalk.yellow); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
      p.line(X(at.x), Y(at.y), X(at.x), Y(0)); p.line(X(at.x), Y(at.y), X(0), Y(at.y));
      p.drawingContext.setLineDash([]);
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.yellow); p.circle(X(at.x), Y(at.y), 13);
      p.strokeWeight(4); p.textSize(14); p.textAlign(p.LEFT, p.BOTTOM);
      p.text(`(${num(at.x)}, ${num(at.y)})`, X(at.x) + 9, Y(at.y) - 7);
    } else if (at) {
      p.noStroke(); p.fill(Chalk.yellow); p.textSize(13); p.textAlign(p.CENTER, p.TOP);
      p.text(`They cross off the picture, at (${num(at.x)}, ${num(at.y)})`, p.width / 2, 8);
    }
    if (target) { p.noFill(); p.stroke(Chalk.green); p.strokeWeight(3); p.circle(X(target.x), Y(target.y), 22); }
    grips();
  };

  // The phone plans: only the corner where GB and dollars are zero or more, with its own scale on each axis
  function plans() {
    const left = 44, right = p.width - 14, top = 14, bottom = p.height - 40, GB = 20, USD = 60;
    const X = (x) => left + (x / GB) * (right - left), Y = (y) => bottom - (y / USD) * (bottom - top);
    [toX, toY, fromY] = [X, Y, (y) => ((bottom - y) / (bottom - top)) * USD];
    p.strokeWeight(1); p.textSize(11);
    for (let x = 0; x <= GB; x += 2) { p.stroke(x ? Chalk.grid : Chalk.chalk); p.line(X(x), top, X(x), bottom); }
    for (let y = 0; y <= USD; y += 10) { p.stroke(y ? Chalk.grid : Chalk.chalk); p.line(left, Y(y), right, Y(y)); }
    p.noStroke(); p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.TOP); for (let x = 0; x <= GB; x += 4) p.text(`${x}`, X(x), bottom + 4);
    p.textAlign(p.RIGHT, p.CENTER); for (let y = 10; y < USD; y += 10) p.text(`${y}`, left - 5, Y(y));
    p.fill(Chalk.chalk); p.textSize(12);
    p.textAlign(p.CENTER, p.TOP); p.text("GB used in a month", (left + right) / 2, bottom + 20);
    p.textAlign(p.LEFT, p.TOP); p.text("USD", 4, top - 6);
    // Each bill, cut off where it leaves the picture
    const bill = (m, b, color, dashed) => {
      const end = m > 0 ? Math.min(GB, (USD - b) / m) : GB;
      p.stroke(color); p.strokeWeight(3);
      if (dashed) p.drawingContext.setLineDash([10, 10]);
      p.line(X(0), Y(b), X(end), Y(m * end + b));
      p.drawingContext.setLineDash([]);
    };
    bill(m1.value(), b1.value(), Chalk.blue);
    bill(m2.value(), b2.value(), Chalk.pink, m1.value() === m2.value() && b1.value() === b2.value());
    const at = crossing();
    if (at && at.x >= 0 && at.x <= GB && at.y <= USD) {
      p.stroke(Chalk.yellow); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
      p.line(X(at.x), Y(at.y), X(at.x), bottom); p.line(X(at.x), Y(at.y), left, Y(at.y));
      p.drawingContext.setLineDash([]);
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.yellow); p.circle(X(at.x), Y(at.y), 13);
      p.strokeWeight(4); p.textSize(14);
      const words = `${num(at.x)} GB, USD ${num(at.y)}`, onLeft = X(at.x) + 9 + p.textWidth(words) > right;
      p.textAlign(onLeft ? p.RIGHT : p.LEFT, p.TOP); p.text(words, X(at.x) + (onLeft ? -9 : 9), Y(at.y) + 9);
    } else if (at && at.x > GB) {
      p.noStroke(); p.fill(Chalk.yellow); p.textSize(13); p.textAlign(p.CENTER, p.TOP);
      p.text(`The bills match off the picture, at ${num(at.x)} GB`, (left + right) / 2, top + 2);
    }
    grips();
  }
});
