// Free-body builder: every force on one crate, drawn as an arrow. A finger can drag a push arrow longer or shorter, or
// shove the crate and let go, and the flag asks for the crate to be stopped on it.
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
let x = 0; // meters from the middle
let running = false;
const FLAGS = [3, -4, 5, -6, 2];
let flag = 0, drag = null, moved = false;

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
    SimKit.button(b, { label: "Reset", onClick: () => { v = 0; x = 0; running = moved = false; goButton.textContent = "Go"; aim(); } });
    SimKit.button(b, { label: "Move the flag", onClick: () => { flag = (flag + 1) % FLAGS.length; aim(); } });
    aim();

    // Where a finger is, in the drawing's own measure, and what it has hold of: a push arrow's tip or the crate
    const canvas = document.querySelector("#stage canvas");
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
    const crate = () => { const size = 70 + mass.value() * 5; return { size, x: W / 2 + x * PX_PER_M, y: 380 - size / 2 }; };
    const held = ({ x: px, y: py }) => {
      const c = crate();
      if (py < 260 || py > 420) return null;
      if (Math.abs(px - c.x) < c.size / 2) return "crate";
      const tip = { right: c.x + c.size / 2 + right.value() * PX_PER_N, left: c.x - c.size / 2 - left.value() * PX_PER_N };
      return Object.keys(tip).find((side) => Math.abs(px - tip[side]) < 60) ?? null;
    };
    const set = (slider, value) => {
      slider.input.value = String(Math.max(0, Math.min(100, Math.round(value / 5) * 5)));
      slider.input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    canvas.addEventListener("touchstart", (e) => { if (held(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      const point = at(e), what = held(point);
      if (!what) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { what, trail: [{ x: point.x, t: e.timeStamp }], from: x - point.x / PX_PER_M };
      if (what === "crate") v = 0;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const point = at(e), c = crate();
      drag.trail.push({ x: point.x, t: e.timeStamp });
      if (drag.what === "crate") x = Math.max(-7.5, Math.min(7.5, drag.from + point.x / PX_PER_M));
      else if (drag.what === "right") set(right, (point.x - c.x - c.size / 2) / PX_PER_N);
      else set(left, (c.x - c.size / 2 - point.x) / PX_PER_N);
    });
    canvas.addEventListener("pointerup", (e) => {
      if (drag?.what === "crate") {
        // The speed of the finger over its last tenth of a second is the speed the crate leaves with
        const end = at(e), since = drag.trail.findLast((s) => e.timeStamp - s.t >= 60) ?? drag.trail[0];
        const speed = (end.x - since.x) / PX_PER_M / Math.max(0.06, (e.timeStamp - since.t) / 1000);
        v = Math.abs(speed) < 0.5 || e.timeStamp - since.t > 200 ? 0 : Math.max(-8, Math.min(8, speed));
        if (v) { running = moved = true; goButton.textContent = "Pause"; }
      }
      drag = null;
    });
    canvas.addEventListener("pointercancel", () => (drag = null));

    readouts = SimKit.readouts(document.getElementById("readouts"), { net: "Net force", a: "Acceleration", v: "Velocity", state: "Forces along the floor" });
  };

  function aim(text) {
    document.getElementById("say").textContent = text ?? `Stop the crate on the flag, ${Math.abs(FLAGS[flag])} m to the ${FLAGS[flag] > 0 ? "right" : "left"}. Drag a push arrow, or shove the crate and let go.`;
  }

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
    if (running && !drag) step(Math.min(p.deltaTime, 50) / 1000);
    if (running && v) moved = true;
    else if (moved && !drag) {
      moved = false;
      const off = x - FLAGS[flag];
      aim(Math.abs(off) < 0.4 ? "Stopped on the flag. Move the flag and try again with less grip." : `Stopped ${Math.abs(off).toFixed(1)} m ${off > 0 ? "right" : "left"} of the flag. Try again.`);
    }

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
    // Floor marks every meter, so the motion is visible.
    p.strokeWeight(1);
    for (let i = -8; i <= 8; i++) p.line(W / 2 + i * PX_PER_M, floor, W / 2 + i * PX_PER_M - 12, floor + 14);

    const fx = W / 2 + FLAGS[flag] * PX_PER_M;
    p.stroke(Chalk.green);
    p.strokeWeight(4);
    p.line(fx, floor, fx, floor + 55);
    p.noStroke();
    p.fill(Chalk.green);
    p.triangle(fx, floor + 25, fx + 30, floor + 38, fx, floor + 50);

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
