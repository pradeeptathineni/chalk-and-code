// Two lines: solving two equations at once.
//
// Each equation y = m × x + b is a line: all the pairs (x, y) that make it true.
// A pair that makes BOTH true has to be on both lines, so it is the point where they cross.
//     different slopes   one crossing point: one solution
//     same slope, different b   parallel lines: no solution
//     same slope, same b   the same line twice: every point on it is a solution
// Open with ?mode=plans for the phone-plan story from the lesson.

const story = new URLSearchParams(location.search).get("mode") === "plans";
let m1, b1, m2, b2, readouts;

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
    document.getElementById("hint").textContent = "Each line is every pair (x, y) that fits its equation. Move the sliders. Where is the pair that fits both?";
    const controls = document.getElementById("controls");
    m1 = SimKit.slider(controls, { label: "Blue line: slope", min: -3, max: 3, step: 0.5, value: story ? 2 : 1, digits: 1, onChange: refresh });
    b1 = SimKit.slider(controls, { label: "Blue line: starts at", min: -8, max: 8, step: 1, value: story ? 1 : 1, digits: 0, onChange: refresh });
    m2 = SimKit.slider(controls, { label: "Pink line: slope", min: -3, max: 3, step: 0.5, value: story ? 0.5 : -1, digits: 1, onChange: refresh });
    b2 = SimKit.slider(controls, { label: "Pink line: starts at", min: -8, max: 8, step: 1, value: story ? 4 : 5, digits: 0, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Blue", b: "Pink", c: "Both true at" });
    refresh();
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
    readouts.set("c", at ? `(${num(at.x)}, ${num(at.y)})` : b1.value() === b2.value() ? "every point: they are the same line" : "nowhere: the lines are parallel");
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1 : 1.6);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const span = 10, u = Math.min(p.width, p.height) / (2 * span + 1), cx = p.width / 2, cy = p.height / 2;
    const X = (x) => cx + x * u, Y = (y) => cy - y * u, wide = Math.ceil(p.width / u / 2);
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
  };
});
