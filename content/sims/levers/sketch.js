// Levers: a plank on a pivot, a load on the left end, your push on the right end.
//
// Each force tries to turn the plank. Its turning effect is
//     force × distance from the pivot
// The side with the bigger turning effect goes down. They balance when
//     load × load distance = push × push distance
// (The plank itself is treated as weighing nothing.)

const W = 960;
const H = 500;
const LEN = 4; // plank length, meters
const PX = 200; // pixels per meter
const X0 = 80; // left end of the plank
const PY = 310; // pivot height on screen
const G = 9.8;

let pivot, load, push, readouts, guess;
let tilt = 0; // radians, + means the right end is down

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const c = document.getElementById("controls");
    pivot = SimKit.slider(c, { label: "Pivot, distance from the load", min: 0.5, max: 3.5, step: 0.1, value: 2, unit: "m" });
    load = SimKit.slider(c, { label: "Mass of the load", min: 5, max: 50, step: 1, value: 30, unit: "kg", digits: 0 });
    push = SimKit.slider(c, { label: "Your push down", min: 0, max: 500, step: 2, value: 100, unit: "N", digits: 0 });

    readouts = SimKit.readouts(document.getElementById("readouts"), { l: "Load side", r: "Your side", need: "Push needed to balance", what: "Result" });
    const needed = () => Math.round((load.value() * G * pivot.value()) / (LEN - pivot.value()));
    guess = SimGuess({
      parent: document.getElementById("readouts"),
      truth: needed,
      answer: () => `${needed()} N`,
      question: () => `${pivot.value()} ${load.value()}`,
      change: () => {},
      near: 10,
    });
    // Slide the pivot along the floor, or pull the right end down to push harder
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const snap = (slider, v) => { const s = slider.input, step = Number(s.step); slider.set(Math.max(Number(s.min), Math.min(Number(s.max), Math.round(v / step) * step))); };
    const grabbed = (e) => {
      const [x, y] = at_(e), fx = X0 + pivot.value() * PX;
      if (y > PY + 20 && Math.abs(x - fx) < 60) return "pivot";
      return x > X0 + LEN * PX - 90 && y > PY - 150 && y < PY + 110 ? { y, push: push.value() } : null;
    };
    const move = (e) => {
      const [x, y] = at_(e);
      if (held === "pivot") snap(pivot, (x - X0) / PX);
      else snap(push, held.push + (y - held.y) * 2.5);
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });

  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  p.draw = () => {
    const a = pivot.value(); // load distance
    const b = LEN - a; // push distance
    const W_load = load.value() * G;
    const leftTurn = W_load * a;
    const rightTurn = push.value() * b;
    const need = leftTurn / b;
    const diff = rightTurn - leftTurn;
    // Within 1 percent counts as balanced.
    const balanced = Math.abs(diff) <= 0.01 * leftTurn;
    const floorDrop = 90; // pixels the longer end can fall
    const limit = Math.asin(floorDrop / (Math.max(a, b) * PX));
    const target = balanced ? 0 : Math.sign(diff) * limit;
    tilt += (target - tilt) * 0.08;

    SimKit.grid(p, (50 * p.width) / W); // before scaling, so it fills the board
    p.scale(p.width / W);
    const floor = PY + floorDrop + 10;
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(0, floor, W, floor);

    const fx = X0 + a * PX;
    p.fill(Chalk.dim);
    p.triangle(fx, PY, fx - 34, floor, fx + 34, floor);

    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    const lx = fx - a * PX * cos;
    const ly = PY - a * PX * sin;
    const rx = fx + b * PX * cos;
    const ry = PY + b * PX * sin;
    p.stroke(Chalk.yellow);
    p.strokeWeight(10);
    p.line(lx, ly, rx, ry);

    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.green);
    const box = 36 + load.value() * 0.8;
    p.rect(lx - box / 2, ly - box - 6, box, box, 6);

    p.textSize(22);
    p.textAlign(p.LEFT, p.BASELINE);
    const PX_N = 0.3; // one scale for both forces
    SimKit.arrow(p, lx + box / 2 + 10, ly - 10 - W_load * PX_N, 0, W_load * PX_N, Chalk.blue);
    if (push.value() > 0) SimKit.arrow(p, rx, ry - 10 - push.value() * PX_N, 0, push.value() * PX_N, Chalk.pink);

    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(24);
    p.textAlign(p.CENTER, p.TOP);
    p.text(`${a.toFixed(1)} m`, X0 + (a * PX) / 2, floor + 14);
    p.text(`${b.toFixed(1)} m`, fx + (b * PX) / 2, floor + 14);
    p.fill(Chalk.blue);
    p.textAlign(p.LEFT, p.TOP);
    p.text(`load weighs ${W_load.toFixed(0)} N`, 20, 20);
    p.fill(Chalk.pink);
    p.textAlign(p.RIGHT, p.TOP);
    p.text(`you push ${push.value()} N`, W - 20, 20);

    readouts.set("l", `${W_load.toFixed(0)} N × ${a.toFixed(1)} m = ${leftTurn.toFixed(0)} N m`);
    readouts.set("r", `${push.value()} N × ${b.toFixed(1)} m = ${rightTurn.toFixed(0)} N m`);
    guess.sync();
    readouts.set("need", guess.covered() ? "guess it first" : `${need.toFixed(0)} N`);
    readouts.set("what", balanced ? "balanced" : diff > 0 ? "load goes up" : "load stays down");
  };
});
