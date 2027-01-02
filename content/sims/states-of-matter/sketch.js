// Solid, liquid, gas: particles that jiggle and stick.
//
// Every pair of particles pulls on each other gently when they're close,
// and pushes apart hard if they get too close (this is the Lennard-Jones rule,
// a standard model of how atoms and molecules attract and repel).
// Temperature is how fast the particles jiggle on average.
//   Cold: the pull wins, and particles lock into a neat pattern (solid).
//   Warmer: they jiggle loose but still cling together (liquid).
//   Hot: the jiggling wins and they fly apart (gas).
// A little gravity pulls everything towards the floor, like in a real cup.

// A phone gets an upright drawing, with the thermometer and the name under the box
let W = 960;
let H = 560;
let narrow = false;
const SIG = 22; // particle size in pixels (1 unit in the physics)
const BOX = { x: 40, y: 40, w: 600, h: 440 };
let roof = 0; // how far down the piston has come, in particle sizes
let paused = false;
let finger = null; // where a finger is stirring, in particle sizes, and how it moves
let LX = BOX.w / SIG;
let LY = BOX.h / SIG;
let N = 90;
const DT = 0.004;
const STEPS = 12; // physics steps per frame
const G = 0.12; // gravity in physics units
const CUT2 = 2.5 * 2.5;

let ps = [];
let target, readouts, squeeze;
let T = 0.1; // current temperature (physics units)

function lattice() {
  ps = [];
  const cols = Math.min(15, Math.floor((LX - 4) / 1.12));
  const dx = 1.12;
  const dy = 0.97;
  for (let i = 0; i < N; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    ps.push({ x: 2 + c * dx + (r % 2) * dx * 0.5, y: LY - 0.7 - r * dy, vx: 0, vy: 0, ax: 0, ay: 0 });
  }
}

function forces() {
  for (const p of ps) {
    p.ax = 0;
    p.ay = G; // gravity (y grows downwards)
  }
  for (let i = 0; i < N; i++) {
    const a = ps[i];
    for (let j = i + 1; j < N; j++) {
      const b = ps[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const r2 = dx * dx + dy * dy;
      if (r2 > CUT2) continue;
      const ir2 = 1 / Math.max(r2, 0.64);
      const ir6 = ir2 * ir2 * ir2;
      const f = 24 * ir2 * ir6 * (2 * ir6 - 1); // positive pushes apart, negative pulls together
      a.ax += f * dx;
      a.ay += f * dy;
      b.ax -= f * dx;
      b.ay -= f * dy;
    }
  }
}

function step(goal) {
  for (const p of ps) {
    p.vx += 0.5 * DT * p.ax;
    p.vy += 0.5 * DT * p.ay;
    p.x += DT * p.vx;
    p.y += DT * p.vy;
    // Walls: bounce
    if (p.x < 0.5) { p.x = 0.5; p.vx = Math.abs(p.vx); }
    if (p.x > LX - 0.5) { p.x = LX - 0.5; p.vx = -Math.abs(p.vx); }
    if (p.y < roof + 0.5) { p.y = roof + 0.5; p.vy = Math.abs(p.vy); }
    if (p.y > LY - 0.5) { p.y = LY - 0.5; p.vy = -Math.abs(p.vy); }
  }
  // A stirring finger pushes the particles near it along with it
  if (finger) for (const p of ps) if (Math.hypot(p.x - finger.x, p.y - finger.y) < 2.5) { p.vx += 0.02 * finger.vx; p.vy += 0.02 * finger.vy; }
  forces();
  let ke = 0;
  for (const p of ps) {
    p.vx += 0.5 * DT * p.ax;
    p.vy += 0.5 * DT * p.ay;
    ke += 0.5 * (p.vx * p.vx + p.vy * p.vy);
  }
  T = ke / N; // in 2D, average kinetic energy per particle = temperature
  // Thermostat: nudge every speed so the temperature drifts towards the goal (like a stove or a freezer).
  const k = Math.sqrt(1 + 0.02 * (goal / Math.max(T, 1e-4) - 1));
  for (const p of ps) {
    p.vx *= k;
    p.vy *= k;
  }
}

// Count the particles flying free (fewer than 2 close neighbors). Few in a solid or liquid, most in a gas.
function freeCount() {
  const near = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = ps[i].x - ps[j].x;
      const dy = ps[i].y - ps[j].y;
      if (dx * dx + dy * dy < 1.35 * 1.35) {
        near[i]++;
        near[j]++;
      }
    }
  }
  return near.filter((n) => n < 2).length;
}

function stateOf(free) {
  if (T < 0.38 && free < N * 0.1) return "solid";
  if (free < N * 0.25) return "liquid";
  if (free < N * 0.6) return "boiling: liquid and gas";
  return "gas";
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let state = "solid";
  let free = 0;

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    p.windowResized();
    p.textFont("Helvetica");

    const controls = document.getElementById("controls");
    target = SimKit.slider(controls, { label: "Heat ← cold · hot →", min: 0.05, max: 3, step: 0.01, value: 0.15, digits: 2 });
    target.input.parentElement.querySelector("output").style.visibility = "hidden";

    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Freeze it", onClick: () => target.set(0.1) });
    SimKit.button(buttons, { label: "Melt it", onClick: () => target.set(0.5) });
    SimKit.button(buttons, { label: "Boil it", onClick: () => target.set(2.2) });
    SimKit.button(buttons, { label: "Start again", primary: true, onClick: () => { target.set(0.15); piston.set(0); roof = 0; N = 90; lattice(); forces(); } });
    const piston = SimKit.slider(controls, { label: "Piston pushed down", min: 0, max: 60, step: 5, value: 0, unit: "%", digits: 0, onChange: () => {} });
    squeeze = () => {
      // The piston comes down a little at a time, so no particle is jumped over
      const want = (piston.value() / 100) * LY;
      roof += Math.max(-0.05, Math.min(0.05, want - roof));
    };
    const more = (by) => {
      if (by > 0 && N < 130) for (let i = 0; i < by; i++) ps.push({ x: 1 + Math.random() * (LX - 2), y: roof + 1 + i * 0.1, vx: 0, vy: 0, ax: 0, ay: 0 });
      if (by < 0 && N > 30) ps.splice(ps.length + by, -by);
      N = ps.length;
      forces();
    };
    SimKit.button(buttons, { label: "Add 10", onClick: () => more(10) });
    SimKit.button(buttons, { label: "Take 10 out", onClick: () => more(-10) });
    const hold = SimKit.button(buttons, { label: "Pause", onClick: () => { paused = !paused; hold.textContent = paused ? "Carry on" : "Pause"; } });
    // Stir with a finger
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => { const [x, y] = at(e); return x > BOX.x && x < BOX.x + BOX.w && y > BOX.y + roof * SIG && y < BOX.y + BOX.h ? "stir" : null; };
    const move = (e) => {
      const [px, py] = at(e), x = (px - BOX.x) / SIG, y = (py - BOX.y) / SIG;
      const clamp = (v) => Math.max(-4, Math.min(4, v));
      finger = { x, y, vx: finger ? clamp(x - finger.x) : 0, vy: finger ? clamp(y - finger.y) : 0 };
    };
    const release = () => (finger = null);
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; const was = held; held = null; release(was); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });


    readouts = SimKit.readouts(document.getElementById("readouts"), { state: "Right now it's a", t: "Particles flying free" });
    lattice();
    forces();
  };

  p.windowResized = () => {
    const was = narrow;
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 500 : 960;
    H = narrow ? 700 : 560;
    BOX.w = narrow ? 420 : 600;
    LX = BOX.w / SIG;
    if (was !== narrow && ps.length) { lattice(); forces(); }
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (!paused) for (let i = 0; i < STEPS; i++) { squeeze(); step(target.value()); }
    if (p.frameCount % 10 === 0) {
      free = freeCount();
      state = stateOf(free);
    }

    // Container
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.rect(BOX.x, BOX.y, BOX.w, BOX.h, 4);
    p.strokeWeight(1);
    if (roof > 0.05) {
      p.noStroke();
      p.fill(Chalk.dim);
      p.rect(BOX.x, BOX.y + roof * SIG - 10, BOX.w, 10);
      p.rect(BOX.x + BOX.w / 2 - 8, BOX.y - 30, 16, roof * SIG + 20);
    }

    // Particles colored by their own speed: blue slow, yellow fast
    p.noStroke();
    ps.forEach((q, i) => {
      const s = Math.min(1, Math.hypot(q.vx, q.vy) / 2.4);
      p.fill(i === 40 ? Chalk.pink : p.lerpColor(p.color(Chalk.blue), p.color(Chalk.yellow), s));
      p.circle(BOX.x + q.x * SIG, BOX.y + q.y * SIG, SIG * 0.9);
    });

    // Thermometer
    const tx = narrow ? 70 : 760;
    const top = narrow ? 520 : 70;
    const bot = narrow ? 650 : 430;
    const frac = Math.min(1, T / 3);
    p.fill(Chalk.grid);
    p.stroke(Chalk.dim);
    p.rect(tx - 14, top, 28, bot - top, 14);
    p.circle(tx, bot + 14, 50);
    p.noStroke();
    p.fill(Chalk.pink);
    p.rect(tx - 7, bot - frac * (bot - top - 10), 14, frac * (bot - top - 10) + 10, 7);
    p.circle(tx, bot + 14, 36);
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("hot", tx + 26, top + 10);
    p.text("cold", tx + 26, bot);

    // Big state label
    const like = { solid: "like ice", liquid: "like water", "boiling: liquid and gas": "like a boiling pot", gas: "like steam" }[state];
    p.fill(Chalk.chalk);
    p.textSize(26);
    p.textAlign(p.LEFT, p.TOP);
    p.text(state.split(":")[0].toUpperCase(), narrow ? 180 : 820, narrow ? 560 : 200);
    p.textSize(15);
    p.fill(Chalk.dim);
    p.text(like, narrow ? 180 : 820, narrow ? 600 : 236);

    readouts.set("state", `${state} (${like})`);
    readouts.set("t", `${free} of ${N}`);
  };
});
