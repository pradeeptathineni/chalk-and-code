// Compass and straightedge: the two tools of Euclid's geometry.
//
// The straightedge draws the line through two points. It has no marks, so it can't measure.
// The compass draws the circle with a given center through a given point. Every point on it is the same
// distance from the center, and that is the only way these tools ever "measure" anything.
// With just those two moves you can build equal-sided triangles, halve lines and angles, and step six
// equal points around a circle. model.js holds the geometry and checks each challenge exactly.
// Open with ?mode=halve, angle, hexagon, or free to start on another challenge.

const G = GeoModel;
const TOOLS = { compass: "Compass", line: "Straightedge", point: "Point" };
const TOOL_HINTS = {
  compass: "Compass: tap the center, then tap a point for the circle to pass through.",
  line: "Straightedge: tap two points to draw the line through them.",
  point: "Point: tap where two shapes cross to mark it, or anywhere to place a point.",
};
const asked = new URLSearchParams(location.search).get("mode");
let name = G.CHALLENGES[asked] ? asked : "triangle";
let board = G.start(name);
let tool = "compass";
let pending = null; // the first point of a line or circle, waiting for its second
let hover = null;
  let ghost = 0; // how many faint hints have been asked for
let history = [];
let shown = 0; // how many written steps are on the board, or -1 once the learner has drawn something else
let readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, half; // half the board's width in board units
  const modeButtons = {}, toolButtons = {};
  const say = (text) => (document.getElementById("say").textContent = text);
  const scale = () => p.width / (2 * half);
  const X = (x) => p.width / 2 + x * scale(), Y = (y) => p.height / 2 + y * scale();

  function begin(next) {
    name = next; board = G.start(name); pending = null; history = []; shown = 0; hover = null;
    ghost = 0;
    say("");
    refresh();
  }

  const solved = () => G.CHALLENGES[name].solved(board);
  const save = () => history.push({ board: JSON.stringify(board), pending, shown });

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === name ? "primary" : "";
    for (const key in toolButtons) toolButtons[key].className = key === tool ? "primary" : "";
    const challenge = G.CHALLENGES[name];
    document.getElementById("hint").textContent = `${challenge.goal} ${TOOL_HINTS[tool]}`;
    document.getElementById("ghost").disabled = !challenge.steps.length || ghost >= challenge.steps.length || solved();
    document.getElementById("next").disabled = !challenge.steps.length || (shown >= challenge.steps.length);
    document.getElementById("undo").disabled = !history.length;
    const made = board.shapes.filter((s) => !s.given);
    readouts.set("a", `${made.filter((s) => s.kind === "circle").length}`);
    readouts.set("b", `${made.filter((s) => s.kind === "line").length}`);
    readouts.set("c", solved() ? "solved" : name === "free" ? "free play" : "not yet");
    if (solved()) {
      const now = document.getElementById("say").textContent;
      if (!now.includes(challenge.done)) say(shown > 0 ? `${now} ${challenge.done}` : `${challenge.done} Try another way, or pick the next challenge.`);
    }
    const narrow = (stage.clientWidth || 800) < 600;
    half = narrow ? 40 : 48;
    SimKit.fit(p, stage, narrow ? 80 / 60 : 96 / 60);
    p.redraw();
  }

  // One tap with the current tool at a place on the board
  function act(q) {
    const at = G.snap(board, q, 14 / scale());
    save();
    shown = -1;
    const here = G.mark(board, at);
    if (tool === "point") say(at.kind === "crossing" ? `Point ${here.label} marked where two shapes cross.` : `Point ${here.label}.`);
    else if (!pending) {
      pending = here.label;
      say(tool === "compass" ? `Center ${here.label}. Now tap a point for the circle to pass through.` : `From ${here.label}. Now tap a second point.`);
    } else if (pending === here.label) say("Tap a different point for the second one.");
    else {
      if (tool === "compass") G.addCircle(board, pending, here.label); else G.addLine(board, pending, here.label);
      say(tool === "compass" ? `Circle with center ${pending} through ${here.label}.` : `Line through ${pending} and ${here.label}.`);
      pending = null;
    }
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(600, 380).parent(stage).elt;
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, { label }] of Object.entries(G.CHALLENGES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => begin(key) });
    }
    const buttons = document.getElementById("buttons");
    const tools = document.createElement("div");
    tools.className = "buttons"; buttons.before(tools);
    for (const [key, label] of Object.entries(TOOLS)) {
      toolButtons[key] = SimKit.button(tools, { label, onClick: () => { tool = key; pending = null; say(""); refresh(); } });
    }
    // The hint is drawn faintly over the learner's own marks, and they draw it themselves
    SimKit.button(buttons, { label: "Faint hint on my board", onClick: () => {
      const step = G.CHALLENGES[name].steps[ghost++];
      say(`Hint ${ghost} of ${G.CHALLENGES[name].steps.length}, drawn faintly: ${step.say} Now draw it yourself.`);
      refresh();
    } }).id = "ghost";
    SimKit.button(buttons, { label: "Show the next step", primary: true, onClick: () => {
      const steps = G.CHALLENGES[name].steps;
      if (shown < 0) { save(); board = G.start(name); shown = 0; }
      else save();
      pending = null;
      const step = steps[shown++];
      G.apply(board, step);
      say(`Step ${shown} of ${steps.length}. ${step.say}`);
      refresh();
    } }).id = "next";
    SimKit.button(buttons, { label: "Undo", onClick: () => {
      const last = history.pop();
      if (!last) return;
      board = JSON.parse(last.board); pending = last.pending; shown = last.shown;
      say("");
      refresh();
    } }).id = "undo";
    SimKit.button(buttons, { label: "Start over", onClick: () => begin(name) });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Circles drawn", b: "Lines drawn", c: "Challenge" });

    const where = (e) => {
      const rect = canvas.getBoundingClientRect(), k = p.width / rect.width;
      return { x: ((e.clientX - rect.left) * k - p.width / 2) / scale(), y: ((e.clientY - rect.top) * k - p.height / 2) / scale() };
    };
    canvas.addEventListener("click", (e) => act(where(e)));
    canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { hover = where(e); p.redraw(); } });
    canvas.addEventListener("pointerleave", () => { hover = null; p.redraw(); });
    refresh();
  };
  p.windowResized = refresh;

  function drawShape(shape, color, weight) {
    p.noFill(); p.stroke(color); p.strokeWeight(weight);
    if (shape.kind === "circle") {
      const c = G.point(board, shape.c);
      p.circle(X(c.x), Y(c.y), 2 * G.radius(board, shape) * scale());
    } else {
      // A line runs on past its two points, off the edge of the board
      const l = G.along(board, shape);
      p.line(X(l.x - 300 * l.dx), Y(l.y - 300 * l.dy), X(l.x + 300 * l.dx), Y(l.y + 300 * l.dy));
    }
  }

  p.draw = () => {
    p.background(Chalk.board);
    const done = solved();
    for (const shape of board.shapes) {
      drawShape(shape, shape.given ? Chalk.chalk : shape.kind === "circle" ? Chalk.green : Chalk.blue, shape.given ? 2.5 : 1.5);
    }
    // The hint: what its step would draw, worked out on a fresh board so the learner's marks stay
    if (ghost && !done) {
      const model = G.start(name), steps = G.CHALLENGES[name].steps;
      let before = 0;
      for (let i = 0; i < ghost; i++) { if (i === ghost - 1) before = model.shapes.length; G.apply(model, steps[i]); }
      const mine = board;
      board = model;
      p.drawingContext.setLineDash([3, 7]);
      for (const shape of model.shapes.slice(before)) drawShape(shape, Chalk.yellow, 2);
      p.drawingContext.setLineDash([]);
      for (const q of model.points) { p.noFill(); p.stroke(Chalk.yellow); p.strokeWeight(1); p.circle(X(q.x), Y(q.y), 14); }
      board = mine;
    }
    // What the next tap would draw
    if (hover && pending && tool !== "point") {
      const at = G.snap(board, hover, 14 / scale()), from = G.point(board, pending);
      p.drawingContext.setLineDash([5, 5]);
      p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(1.5);
      if (tool === "compass") p.circle(X(from.x), Y(from.y), 2 * G.dist(from, at) * scale());
      else p.line(X(from.x), Y(from.y), X(at.x), Y(at.y));
      p.drawingContext.setLineDash([]);
    }
    if (hover) {
      const at = G.snap(board, hover, 14 / scale());
      if (at.kind !== "free") { p.noFill(); p.stroke(Chalk.yellow); p.strokeWeight(1.5); p.circle(X(at.x), Y(at.y), 16); }
    }
    p.textSize(15); p.textAlign(p.LEFT, p.BOTTOM);
    for (const q of board.points) {
      const first = q.label === pending;
      p.stroke(Chalk.board); p.strokeWeight(2);
      p.fill(first ? Chalk.yellow : q.given ? Chalk.chalk : Chalk.pink);
      p.circle(X(q.x), Y(q.y), first ? 13 : 9);
      // A dark edge keeps a letter readable where a line runs behind it
      p.stroke(Chalk.board); p.strokeWeight(4); p.strokeJoin(p.ROUND);
      p.fill(first || done ? Chalk.yellow : Chalk.chalk);
      p.text(q.label, X(q.x) + 8, Y(q.y) - 6);
    }
    const made = board.shapes.filter((s) => !s.given).length;
    p.canvas.setAttribute("role", "img");
    p.canvas.setAttribute("aria-label", `A drawing board with ${board.points.length} points, ${made} drawn shapes. ${G.CHALLENGES[name].goal}${done ? " Solved." : ""}`);
  };
});
