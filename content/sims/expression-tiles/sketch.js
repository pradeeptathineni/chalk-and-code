// content/sims/expression-tiles/sketch.js - build an expression from pieces, collect the like ones, and put numbers in for the letters.
//
// A blue bar is one x, a green bar is one y, a yellow square is 1. A bar's length is the number its letter stands for,
// so the whole row's length is the expression's value: change x and every x bar changes together.

const T = TilesModel;
const GOALS = [{ x: 3, y: 0, 1: 2 }, { x: 2, y: 1, 1: 4 }, { x: 1, y: 2, 1: 0 }, { x: 4, y: 0, 1: 1 }, { x: 2, y: 2, 1: 3 }, { x: 0, y: 3, 1: 5 }];
let tiles = ["x", "1", "x", "1", "1"], grouped = false, goal = 0, xs, ys, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const say = (text) => { document.getElementById("say").textContent = text; };
  const goalText = () => T.collected([...Array(GOALS[goal].x).fill("x"), ...Array(GOALS[goal].y).fill("y"), ...Array(GOALS[goal][1]).fill("1")]);

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Add pieces to build an expression. A bar's length is the number its letter stands for. Hollow bars are taken away. Drag bars to reorder them.";
    const modes = document.getElementById("modes");
    for (const k of T.KINDS) SimKit.button(modes, { label: `Add ${k === "1" ? "a 1" : `an ${k}`.replace("an y", "a y")}`, onClick: () => { if (tiles.length < 14) tiles.push(k); else say("The row is full. Take a piece away first."); refresh(); } });
    for (const k of T.KINDS) SimKit.button(modes, { label: `Take away ${k === "1" ? "a 1" : k === "x" ? "an x" : "a y"}`, onClick: () => { if (tiles.length < 14) tiles.push(`-${k}`); else say("The row is full. Take a piece off first."); refresh(); } });
    const controls = document.getElementById("controls");
    SimKit.checkbox(controls, { label: "Collect like pieces", onChange: (on) => { grouped = on; refresh(); } });
    xs = SimKit.slider(controls, { label: "x stands for", min: 0, max: 8, step: 1, value: 3, digits: 0, onChange: refresh });
    ys = SimKit.slider(controls, { label: "y stands for", min: 0, max: 8, step: 1, value: 5, digits: 0, onChange: refresh });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Remove the last piece", onClick: () => { tiles.pop(); refresh(); } });
    SimKit.button(buttons, { label: "Clear", onClick: () => { tiles = []; refresh(); } });
    SimKit.button(buttons, { label: "New goal", onClick: () => { goal = (goal + 1) % GOALS.length; tiles = []; refresh(); } });
    // Drag a bar to another place in the row
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.width) / box.width]; };
    const hit = (e) => { const [x, y] = at_(e); return drawn.findIndex((d) => x >= d.x - 3 && x <= d.x + Math.max(d.w, 14) + 3 && y >= d.y - 3 && y <= d.y + d.h + 3); };
    const grabbed = (e) => (grouped || hit(e) < 0 ? null : hit(e));
    const move = (e) => {
      const over = hit(e);
      if (over < 0 || over === held) return;
      tiles.splice(over, 0, ...tiles.splice(held, 1));
      held = over;
      refresh();
    };
    const release = () => {};
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; held = null; release(); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    readouts = SimKit.readouts(document.getElementById("readouts"), { goal: "Goal", written: "Written out", collected: "Collected", value: "Its value" });
    refresh();
  };

  let drawn = []; // where each bar was last drawn
  function refresh() {
    readouts.set("goal", `build ${goalText()}`);
    readouts.set("written", T.written(tiles));
    // Hidden until the box is ticked, so the learner can predict it. The worked sum would give it away too.
    readouts.set("collected", grouped ? T.collected(tiles) : "tick Collect like pieces");
    readouts.set("value", grouped ? T.worked(tiles, xs.value(), ys.value()) : String(T.value(tiles, xs.value(), ys.value())));
    say(T.same(tiles, GOALS[goal]) ? `That is ${goalText()}. However you order the pieces, it collects to the same thing.` : "");
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.7 : 2.6);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const m = 14, order = grouped ? [...tiles].sort((a, b) => T.KINDS.indexOf(a.replace("-", "")) - T.KINDS.indexOf(b.replace("-", "")) || a.length - b.length) : tiles;
    const len = (k) => (k.endsWith("x") ? xs.value() : k.endsWith("y") ? ys.value() : 1);
    // One unit of length, so the longest row there can be still fits: wrap onto rows of at most `per` units
    const total = order.reduce((s, k) => s + len(k), 0), rowsWanted = p.width < 480 ? 4 : 2;
    // Rows of bars must stay above the total line: with many long bars, use more, thinner rows
    const base = p.height - 34, space = base - m - 14;
    let rowsFit = rowsWanted, per, u, tall;
    for (;;) {
      per = Math.max(12, Math.ceil(total / rowsFit) + Math.max(...order.map(len), 1), ...order.map(len)); u = (p.width - 2 * m) / per;
      tall = Math.min(34, Math.max(12, u * 1.4), space / rowsFit - 8);
      const rows = Math.ceil(total / (per - Math.max(...order.map(len), 1) + 1));
      if (rows <= rowsFit || rowsFit >= 8) break;
      rowsFit++;
    }
    let x = 0, row = 0;
    const colors = { x: Chalk.blue, y: Chalk.green, 1: Chalk.yellow };
    p.textAlign(p.CENTER, p.CENTER); p.textSize(14);
    drawn = [];
    for (const k of order) {
      const w = len(k), kind = k.replace("-", ""), less = k !== kind;
      if (x + w > per + 0.001) { x = 0; row++; }
      const px = m + x * u, py = m + 6 + row * (tall + 8);
      // A piece taken away is hollow
      if (less) { p.stroke(colors[kind]); p.strokeWeight(2); p.noFill(); } else { p.stroke(Chalk.board); p.strokeWeight(2); p.fill(colors[kind]); }
      drawn.push({ x: px, y: py, w: Math.max(w * u, 5), h: tall });
      // A letter that stands for 0 still shows, as a sliver, so the piece doesn't vanish
      p.rect(px, py, Math.max(w * u, 5), tall, 4);
      if (w * u >= 14) { p.noStroke(); p.fill(less ? colors[kind] : Chalk.board); p.text(less ? `−${kind}` : kind, px + (w * u) / 2, py + tall / 2); }
      x += Math.max(w, 5 / u);
    }
    if (!order.length) { p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.LEFT, p.TOP); p.text("No pieces yet.", m, m + 6); }
    // The whole length, as a ruler line underneath
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(m, base, p.width - m, base);
    p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.TOP); p.textSize(13);
    p.text(`Total: ${String(T.value(tiles, xs.value(), ys.value())).replace("-", "−")}   (x is ${xs.value()}, y is ${ys.value()})`, m, base + 8);
  };
});
