// Move a shape: slides, flips, turns, and enlargements on a coordinate grid.
//
// Each move is a rule for what happens to a point (x, y):
//     slide by (a, b)            (x + a, y + b)
//     flip over the x-axis       (x, −y)
//     flip over the y-axis       (−x, y)
//     quarter turn about O       (−y, x)      counterclockwise
//     enlarge by k about O       (k·x, k·y)
// Slides, flips, and turns keep every length and angle: the image is the same size and shape (congruent).
// An enlargement keeps the angles and multiplies every length by k and the area by k²: same shape (similar).
// Open with ?mode=enlarge to start with the enlargement control showing first.

const START = [[1, 1], [5, 1], [5, 2], [2, 2], [2, 4], [1, 4]];
const LETTERS = "ABCDEF";
let shape = START.map(([x, y]) => ({ x, y }));
let moves = [];
let factor = 1; // every length in the image is this many times the original
let dx, dy, grow, readouts;
let target = null; // corners to move the shape onto

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, span; // the grid runs from −span to span across
  const say = (text) => (document.getElementById("say").textContent = text);
  const num = (n) => `${Math.round(n * 100) / 100}`.replace("-", "−");
  const area = (pts) => Math.abs(pts.reduce((s, q, i) => { const n = pts[(i + 1) % pts.length]; return s + q.x * n.y - n.x * q.y; }, 0)) / 2;

  function move(name, rule, k = 1) {
    const next = shape.map(rule);
    if (next.some((q) => Math.abs(q.x) > 12 || Math.abs(q.y) > 8)) return say("That would leave the grid. Try a smaller move, or start over.");
    shape = next; factor *= k; moves.push(name);
    const there = target && shape.every((q, i) => Math.abs(q.x - target[i].x) < 1e-9 && Math.abs(q.y - target[i].y) < 1e-9);
    say(there ? `On the target in ${moves.length} move${moves.length === 1 ? "" : "s"}: ${moves.join(", then ")}.` : `Moves so far: ${moves.join(", then ")}.`);
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "The blue shape is the original. Each button moves the pink image, and you can drag it to slide it. Watch what happens to corner A, the side lengths, and the area.";
    const controls = document.getElementById("controls"), buttons = document.getElementById("buttons");
    dx = SimKit.slider(controls, { label: "Slide across", min: -6, max: 6, step: 1, value: 3, digits: 0 });
    dy = SimKit.slider(controls, { label: "Slide up", min: -6, max: 6, step: 1, value: -2, digits: 0 });
    grow = SimKit.slider(controls, { label: "Enlarge by", min: 0.5, max: 2, step: 0.5, value: 2, digits: 1 });
    SimKit.button(buttons, { label: "Slide", primary: true, onClick: () => move(`slide by (${num(dx.value())}, ${num(dy.value())})`, (q) => ({ x: q.x + dx.value(), y: q.y + dy.value() })) });
    SimKit.button(buttons, { label: "Flip over the x-axis", onClick: () => move("flip over the x-axis", (q) => ({ x: q.x, y: -q.y })) });
    SimKit.button(buttons, { label: "Flip over the y-axis", onClick: () => move("flip over the y-axis", (q) => ({ x: -q.x, y: q.y })) });
    SimKit.button(buttons, { label: "Quarter turn about O", onClick: () => move("quarter turn about O", (q) => ({ x: -q.y, y: q.x })) });
    SimKit.button(buttons, { label: "Enlarge about O", onClick: () => move(`enlarge by ${num(grow.value())}`, (q) => ({ x: q.x * grow.value(), y: q.y * grow.value() }), grow.value()) });
    SimKit.button(buttons, { label: "Start over", onClick: () => { shape = START.map(([x, y]) => ({ x, y })); moves = []; factor = 1; say(""); refresh(); } });
    SimKit.button(buttons, { label: "Give me a target", onClick: () => {
      // A flip or a turn followed by a slide, so the target can always be reached
      const turns = [(q) => q, (q) => ({ x: q.x, y: -q.y }), (q) => ({ x: -q.x, y: q.y }), (q) => ({ x: -q.y, y: q.x })];
      let next;
      do {
        const turn = turns[Math.floor(Math.random() * turns.length)], ax = Math.floor(Math.random() * 13) - 6, ay = Math.floor(Math.random() * 13) - 6;
        next = START.map(([x, y]) => turn({ x, y })).map((q) => ({ x: q.x + ax, y: q.y + ay }));
      } while (next.some((q) => Math.abs(q.x) > 8 || Math.abs(q.y) > 7) || next.every((q, i) => q.x === START[i][0] && q.y === START[i][1]));
      target = next;
      shape = START.map(([x, y]) => ({ x, y })); moves = []; factor = 1;
      say("Move the shape onto the dashed target, corner A to corner A.");
      refresh();
    } });
    // Drag the image to slide it by whole squares
    const el = stage.querySelector("canvas");
    let grab = null;
    const at = (e) => { const box = el.getBoundingClientRect(); const u = p.width / (2 * span + 1); return [(((e.clientX - box.left) * p.width) / box.width - p.width / 2) / u, (p.height / 2 - ((e.clientY - box.top) * p.height) / box.height) / u]; };
    const onShape = (e) => { const [x, y] = at(e); const xs = shape.map((q) => q.x), ys = shape.map((q) => q.y); return x > Math.min(...xs) - 0.6 && x < Math.max(...xs) + 0.6 && y > Math.min(...ys) - 0.6 && y < Math.max(...ys) + 0.6; };
    el.addEventListener("pointerdown", (e) => { if (!onShape(e)) return; grab = { from: at(e), was: shape, by: [0, 0] }; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!grab) return;
      const [x, y] = at(e), by = [Math.round(x - grab.from[0]), Math.round(y - grab.from[1])];
      const next = grab.was.map((q) => ({ x: q.x + by[0], y: q.y + by[1] }));
      if (next.some((q) => Math.abs(q.x) > 12 || Math.abs(q.y) > 8)) return;
      grab.by = by;
      shape = next;
      p.redraw();
    });
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => {
      if (!grab) return;
      const { was, by } = grab;
      grab = null;
      shape = was;
      if (by[0] || by[1]) move(`slide by (${num(by[0])}, ${num(by[1])})`, (q) => ({ x: q.x + by[0], y: q.y + by[1] }));
    });
    el.addEventListener("touchstart", (e) => onShape(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => grab && e.preventDefault(), { passive: false });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Corner A", b: "Side AB", c: "Area", d: "The image is" });
    if (new URLSearchParams(location.search).get("mode") === "enlarge") controls.prepend(grow.input.closest("label"));
    refresh();
  };

  function refresh() {
    const original = START.map(([x, y]) => ({ x, y }));
    readouts.set("a", `(1, 1) → (${num(shape[0].x)}, ${num(shape[0].y)})`);
    readouts.set("b", `4 → ${num(Math.hypot(shape[1].x - shape[0].x, shape[1].y - shape[0].y))}`);
    readouts.set("c", `${num(area(original))} → ${num(area(shape))} squares`);
    readouts.set("d", !moves.length ? "not moved yet" : Math.abs(factor - 1) < 1e-9 ? "congruent: same shape and size" : `similar: same shape, every length × ${num(factor)}`);
    const narrow = (stage.clientWidth || 800) < 600;
    span = Math.max(narrow ? 9 : 13, ...shape.flatMap((q) => [Math.ceil(Math.abs(q.x)) + 1, Math.ceil(Math.abs(q.y)) + 1]));
    SimKit.fit(p, stage, narrow ? 1 : 13 / 8.6);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const u = p.width / (2 * span + 1), cx = p.width / 2, cy = p.height / 2;
    const X = (x) => cx + x * u, Y = (y) => cy - y * u;
    const rows = Math.floor(p.height / u / 2);
    p.strokeWeight(1); p.textSize(11);
    for (let i = -span; i <= span; i++) { p.stroke(i === 0 ? Chalk.chalk : Chalk.grid); p.line(X(i), 0, X(i), p.height); }
    for (let j = -rows; j <= rows; j++) { p.stroke(j === 0 ? Chalk.chalk : Chalk.grid); p.line(0, Y(j), p.width, Y(j)); }
    // Where the corner letters will go, so a number on an axis gives way to a letter that lands on it
    const mid = { x: shape.reduce((s, q) => s + q.x, 0) / 6, y: shape.reduce((s, q) => s + q.y, 0) / 6 };
    const letterAt = (q) => { const d = Math.hypot(q.x - mid.x, q.y - mid.y) || 1; return { x: X(q.x) + ((q.x - mid.x) / d) * 11, y: Y(q.y) - ((q.y - mid.y) / d) * 11 }; };
    const taken = (x, y) => shape.some((q) => { const at = letterAt(q); return Math.abs(at.x - x) < 22 && Math.abs(at.y - y) < 18; });
    p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.CENTER, p.TOP);
    for (let i = -span + 1; i < span; i++) if (i % 2 === 0 && i && !taken(X(i), Y(0) + 9)) p.text(num(i), X(i), Y(0) + 3);
    p.textAlign(p.RIGHT, p.CENTER);
    for (let j = -rows + 1; j < rows; j++) if (j % 2 === 0 && j && !taken(X(0) - 10, Y(j))) p.text(num(j), X(0) - 4, Y(j));
    p.textAlign(p.RIGHT, p.TOP); p.text("O", X(0) - 4, Y(0) + 3);

    const draw = (pts, color, alpha, weight) => {
      p.stroke(color); p.strokeWeight(weight); p.fill(SimKit.fade(p, color, alpha));
      p.beginShape(); pts.forEach((q) => p.vertex(X(q.x), Y(q.y))); p.endShape(p.CLOSE);
    };
    draw(START.map(([x, y]) => ({ x, y })), Chalk.blue, 50, 1.5);
    if (target) {
      p.drawingContext.setLineDash([5, 5]);
      draw(target, Chalk.green, 20, 2);
      p.drawingContext.setLineDash([]);
      p.noStroke(); p.fill(Chalk.green); p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
      p.text("target A", X(target[0].x), Y(target[0].y) - 10);
    }
    if (moves.length || shape.some((q, i) => q.x !== START[i][0] || q.y !== START[i][1])) draw(shape, Chalk.pink, 90, 2.5);
    // Letters on the image's corners, pushed away from the middle of the shape
    p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
    shape.forEach((q, i) => {
      const at = letterAt(q);
      p.stroke(Chalk.board); p.strokeWeight(3); p.fill(i === 0 ? Chalk.yellow : Chalk.chalk);
      p.text(LETTERS[i], at.x, at.y);
    });
    p.noStroke(); p.fill(Chalk.yellow); p.circle(X(shape[0].x), Y(shape[0].y), 7);
  };
});
