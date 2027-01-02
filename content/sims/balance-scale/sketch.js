// Balance scale: an equation you can handle.
//
// Each side holds some boxes (every box weighs x) and some unit weights:
//     left  = a × x + b
//     right = c × x + d
// The scale is level exactly when left = right. Doing the same thing to both
// sides keeps it level, which is how an equation is solved.

let W = 960;
let H = 440;

const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const gcd = (m, n) => (n === 0 ? m : gcd(n, m % n));

// Make a puzzle with a whole-number answer.
function makePuzzle(level) {
  const x = rand(2, 6);
  let a, b, c = 0, d;
  if (level === "one") {
    if (Math.random() < 0.5) {
      a = 1;
      b = rand(2, 9);
    } else {
      a = rand(2, 4);
      b = 0;
    }
  } else if (level === "two") {
    a = rand(2, 4);
    b = rand(1, 9);
  } else {
    c = rand(1, 2);
    a = c + rand(1, 2);
    b = rand(1, 6);
  }
  d = (a - c) * x + b; // chosen so that the two sides are equal
  return { x, a, b, c, d };
}

const side = (boxes, units) => {
  const parts = [];
  if (boxes) parts.push(boxes === 1 ? "x" : `${boxes}x`);
  if (units || !boxes) parts.push(`${units}`);
  return parts.join(" + ");
};

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, peek, readouts;
  let level = "two";
  let state, start;
  let history = [];
  let tilt = 0;
  let pieces = []; // where each box and weight was last drawn
  const levelButtons = {};
  const moves = {};

  function fit() {
    const narrow = stage.clientWidth < 560;
    W = narrow ? 420 : 960;
    H = narrow ? 340 : 440;
    SimKit.fit(p, stage, W / H);
  }

  const leftWeight = () => state.a * state.x + state.b;
  const rightWeight = () => state.c * state.x + state.d;
  const equation = () => {
    const sign = leftWeight() === rightWeight() ? "=" : leftWeight() > rightWeight() ? ">" : "<";
    return `${side(state.a, state.b)} ${sign} ${side(state.c, state.d)}`;
  };
  // The number of equal groups that both sides can be shared into (1 means none).
  const groups = () => [state.a, state.b, state.c, state.d].reduce(gcd, 0);

  function change(edit) {
    history.push({ ...state });
    edit(state);
    refresh();
  }

  function newPuzzle(chosen) {
    level = chosen;
    state = makePuzzle(level);
    start = { ...state };
    history = [];
    for (const [key, b] of Object.entries(levelButtons)) b.className = key === level ? "primary" : "";
    refresh();
  }

  // Gray out moves that are not possible, and update the words under the picture.
  function refresh() {
    moves.unit.disabled = !(state.b > 0 && state.d > 0);
    moves.box.disabled = !(state.a > 0 && state.c > 0);
    moves.share.disabled = groups() < 2;
    moves.share.textContent = groups() < 2 ? "Share both sides into equal groups" : `Share both sides into ${groups()} equal groups`;
    moves.left.disabled = state.b === 0;
    moves.undo.disabled = history.length === 0;
    const level_ = leftWeight() === rightWeight();
    const alone = (state.a === 1 && state.b === 0 && state.c === 0) || (state.c === 1 && state.d === 0 && state.a === 0);
    readouts.set("eq", equation());
    readouts.set("status", !level_ ? "Tipped. Undo to level it." : alone ? `Solved: x = ${state.x}` : "Level");
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(960, 440).parent(stage);
    p.textFont("Helvetica");

    readouts = SimKit.readouts(document.getElementById("readouts"), { eq: "Equation", status: "Scale" });
    const controls = document.getElementById("controls");
    peek = SimKit.checkbox(controls, { label: "Peek at what one box weighs" });

    const buttons = document.getElementById("buttons");
    moves.unit = SimKit.button(buttons, { label: "Take 1 off both sides", onClick: () => change((s) => { s.b--; s.d--; }) });
    moves.box = SimKit.button(buttons, { label: "Take a box off both sides", onClick: () => change((s) => { s.a--; s.c--; }) });
    moves.share = SimKit.button(buttons, { label: "Share both sides into equal groups", onClick: () => change((s) => { const k = groups(); s.a /= k; s.b /= k; s.c /= k; s.d /= k; }) });
    moves.left = SimKit.button(buttons, { label: "Take 1 off the left only", onClick: () => change((s) => { s.b--; }) });
    moves.undo = SimKit.button(buttons, { label: "Undo", onClick: () => { state = history.pop(); refresh(); } });
    SimKit.button(buttons, { label: "Start over", onClick: () => { state = { ...start }; history = []; refresh(); } });
    levelButtons.one = SimKit.button(buttons, { label: "New: one step", onClick: () => newPuzzle("one") });
    levelButtons.two = SimKit.button(buttons, { label: "New: two steps", onClick: () => newPuzzle("two") });
    levelButtons.both = SimKit.button(buttons, { label: "New: boxes on both sides", onClick: () => newPuzzle("both") });

    // Tap a box or a weight to lift it off that pan alone, and watch the beam
    const el = stage.querySelector("canvas");
    el.addEventListener("click", (e) => {
      const box = el.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width, y = ((e.clientY - box.top) * W) / box.width;
      const hit = pieces.find((q) => x >= q.x - 3 && x <= q.x + q.s + 3 && y >= q.y - 3 && y <= q.y + q.s + 3);
      if (hit) change((s) => s[hit.key]--);
    });
    const wanted = new URLSearchParams(location.search).get("mode");
    newPuzzle(["one", "two", "both"].includes(wanted) ? wanted : "two");
    fit();
  };

  p.windowResized = fit;

  // Boxes sit on the pan and unit weights are stacked above them.
  function drawPan(cx, y, boxes, units, keys) {
    const narrow = W < 560;
    const half = narrow ? 92 : 190;
    const boxSize = narrow ? 34 : 52;
    const unit = narrow ? 14 : 22;
    const perRow = Math.floor((2 * half) / (unit + 3));

    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.line(cx - half, y, cx + half, y);
    p.rectMode(p.CORNER);
    p.textAlign(p.CENTER, p.CENTER);

    const boxLeft = cx - (boxes * (boxSize + 4) - 4) / 2;
    for (let i = 0; i < boxes; i++) {
      const x = boxLeft + i * (boxSize + 4);
      p.stroke(Chalk.board);
      p.strokeWeight(1);
      p.fill(Chalk.yellow);
      p.rect(x, y - boxSize - 3, boxSize, boxSize, 5);
      pieces.push({ x, y: y - boxSize - 3, s: boxSize, key: keys[0] });
      p.noStroke();
      p.fill(Chalk.board);
      p.textSize(narrow ? 17 : 22);
      p.text(peek.value() ? state.x : "x", x + boxSize / 2, y - boxSize / 2 - 3);
    }

    const base = y - 3 - (boxes ? boxSize + 4 : 0);
    const inRow = Math.min(units, perRow);
    const unitLeft = cx - (inRow * (unit + 3) - 3) / 2;
    for (let i = 0; i < units; i++) {
      p.noStroke();
      p.fill(Chalk.blue);
      const ux = unitLeft + (i % perRow) * (unit + 3), uy = base - (Math.floor(i / perRow) + 1) * (unit + 3);
      p.rect(ux, uy, unit, unit, 3);
      pieces.push({ x: ux, y: uy, s: unit, key: keys[1] });
    }
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    const narrow = W < 560;
    const target = Math.sign(leftWeight() - rightWeight()) * Math.min(Math.abs(leftWeight() - rightWeight()), 3) * 0.035;
    tilt += (target - tilt) * 0.15; // ease towards the new position

    const cx = W / 2;
    const pivot = narrow ? 80 : 110; // the pans hang low, so the weights never cover the beam
    const arm = narrow ? 112 : 250;
    const hang = narrow ? 170 : 200;

    // Stand
    p.noStroke();
    p.fill(Chalk.dim);
    const foot = narrow ? 16 : 30;
    p.triangle(cx, pivot, cx - foot, H - 30, cx + foot, H - 30);

    // Beam: the heavier end goes down
    const dx = arm * Math.cos(tilt);
    const dy = arm * Math.sin(tilt);
    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    p.line(cx - dx, pivot + dy, cx + dx, pivot - dy);

    pieces = [];
    for (const [ex, ey, boxes, units, keys] of [
      [cx - dx, pivot + dy, state.a, state.b, ["a", "b"]],
      [cx + dx, pivot - dy, state.c, state.d, ["c", "d"]],
    ]) {
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.line(ex, ey, ex, ey + hang);
      drawPan(ex, ey + hang, boxes, units, keys);
    }

    p.noStroke();
    p.fill(Chalk.chalk);
    p.textAlign(p.CENTER, p.TOP);
    p.textSize(narrow ? 22 : 28);
    p.text(equation(), cx, 16);
  };
});
