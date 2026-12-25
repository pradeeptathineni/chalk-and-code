// Free-body builder: every force on one crate, drawn as an arrow.
//
// Up and down, the floor pushes back exactly as hard as gravity pulls:
//     weight = mass × g        normal force = weight
// Along the floor, add the pushes (right is positive) and then friction:
//     net force = right push − left push + friction
//     acceleration = net force ÷ mass          (Newton's second law)
//
// Friction has two cases:
//   not sliding: it matches the pushes, up to a limit of  mu × normal
//   sliding:     it is  0.8 × mu × normal  and points against the motion

const W = 960;
const H = 560;
const G = 9.8;
const PX_PER_N = 2.2; // arrow length for one newton
const PX_PER_M = 60;

let right, left, mass, grip, readouts;
let v = 0; // m/s, positive to the right
let x = 0; // metres from the middle
let running = false;

// Friction force (N) for the current pushes and velocity.
function friction(push, velocity, m, mu) {
  const limit = mu * m * G; // most it can hold when still
  if (velocity !== 0) return -Math.sign(velocity) * 0.8 * limit;
  if (Math.abs(push) <= limit) return -push; // holds the crate still
  return -Math.sign(push) * 0.8 * limit;
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, goButton;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const c = document.getElementById("controls");
    right = SimKit.slider(c, { label: "Push to the right", min: 0, max: 100, step: 5, value: 30, unit: "N", digits: 0 });
    left = SimKit.slider(c, { label: "Push to the left", min: 0, max: 100, step: 5, value: 0, unit: "N", digits: 0 });
    mass = SimKit.slider(c, { label: "Mass of crate", min: 2, max: 10, step: 1, value: 5, unit: "kg", digits: 0 });
    grip = SimKit.slider(c, { label: "Floor grip (0 is perfect ice)", min: 0, max: 0.8, step: 0.05, value: 0.4, digits: 2 });

    const b = document.getElementById("buttons");
    goButton = SimKit.button(b, { label: "Go", primary: true, onClick: () => { running = !running; goButton.textContent = running ? "Pause" : "Go"; } });
    SimKit.button(b, { label: "Reset", onClick: () => { v = 0; x = 0; running = false; goButton.textContent = "Go"; } });

    readouts = SimKit.readouts(document.getElementById("readouts"), { net: "Net force", a: "Acceleration", v: "Velocity", state: "Forces along the floor" });
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function step(dt) {
    const push = right.value() - left.value();
    const m = mass.value();
    const f = friction(push, v, m, grip.value());
    const before = v;
    v += ((push + f) / m) * dt;
    // Friction can stop a sliding crate but never turn it round.
    if (before !== 0 && Math.sign(v) !== Math.sign(before)) v = 0;
    x += v * dt;
    // Wrap round so the crate never leaves the screen.
    if (x > 9) x = -9;
    if (x < -9) x = 9;
  }

  p.draw = () => {
    if (running) step(Math.min(p.deltaTime, 50) / 1000);

    const m = mass.value();
    const push = right.value() - left.value();
    const f = friction(push, v, m, grip.value());
    const net = push + f;
    const weight = m * G;

    SimKit.grid(p, (60 * p.width) / W); // before scaling, so it fills the board
    p.scale(p.width / W);
    const floor = 380;
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(0, floor, W, floor);
    // Floor marks every metre, so the motion is visible.
    p.strokeWeight(1);
    for (let i = -8; i <= 8; i++) p.line(W / 2 + i * PX_PER_M, floor, W / 2 + i * PX_PER_M - 12, floor + 14);

    const size = 70 + m * 5;
    const cx = W / 2 + x * PX_PER_M;
    const cy = floor - size / 2;
    p.fill(Chalk.dim);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.rect(cx - size / 2, floor - size, size, size, 6);

    p.textSize(22);
    p.textAlign(p.LEFT, p.BASELINE);
    const lw = weight * PX_PER_N; // the same scale as every other force
    SimKit.arrow(p, cx, cy, 0, lw, Chalk.blue);
    SimKit.arrow(p, cx, cy, 0, -lw, Chalk.green);
    if (right.value()) SimKit.arrow(p, cx + size / 2, cy - 12, right.value() * PX_PER_N, 0, Chalk.yellow);
    if (left.value()) SimKit.arrow(p, cx - size / 2, cy - 12, -left.value() * PX_PER_N, 0, Chalk.pink);
    if (Math.abs(f) > 0.01) SimKit.arrow(p, cx, floor - 6, f * PX_PER_N, 0, Chalk.chalk);

    // Key, in big type so it stays readable on a phone.
    p.noStroke();
    p.textSize(24);
    p.textAlign(p.LEFT, p.TOP);
    const key = [
      [Chalk.yellow, `right push ${right.value()} N`],
      [Chalk.pink, `left push ${left.value()} N`],
      [Chalk.chalk, `friction ${Math.abs(f).toFixed(0)} N`],
      [Chalk.blue, `gravity ${weight.toFixed(0)} N down`],
      [Chalk.green, `floor ${weight.toFixed(0)} N up`],
    ];
    key.forEach(([col, text], i) => {
      p.fill(col);
      p.text(text, 20 + (i % 3) * 320, 470 + Math.floor(i / 3) * 40);
    });

    const still = Math.abs(net) < 0.01;
    readouts.set("net", still ? "0 N" : `${Math.abs(net).toFixed(1)} N ${net > 0 ? "right" : "left"}`);
    readouts.set("a", `${(net / m).toFixed(2)} m/s²`);
    readouts.set("v", `${v.toFixed(2)} m/s`);
    readouts.set("state", still ? "balanced" : "unbalanced");
  };
});
