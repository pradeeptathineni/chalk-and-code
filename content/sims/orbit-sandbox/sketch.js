// Orbit sandbox: Newton's cannon.
//
// Gravity pulls the ball toward the centre of the Earth with acceleration
//     a = G M ÷ r²        (G M for Earth = 3.986 × 10^14 m³/s²)
// We take many small time steps. In each one the pull changes the velocity,
// and the velocity changes the position. That is the whole simulation: no
// orbit shape is drawn in advance. There is no air.

const GM = 3.986e14;
const EARTH = 6371000; // radius, m
const TOWER = 1000000; // 1,000 km, far taller than any real tower, so you can see it
const R0 = EARTH + TOWER;

const W = 960;
const H = 700;
const CX = 480;
const CY = 350;
const SCALE = 130 / EARTH; // pixels per metre
const SECONDS_PER_FRAME = 40;

let speed, readouts;
let gravityOn = true; // the switch: with gravity off, nothing bends the path
let ball = null; // {x, y, vx, vy, t, trail, turned, lastAngle, state}
const old = []; // earlier paths

const circleSpeed = Math.sqrt(GM / R0); // m/s
const escapeSpeed = Math.sqrt((2 * GM) / R0);

function newBall(v) {
  // Start at the top of the tower, moving sideways (to the right).
  return { x: 0, y: R0, vx: v, vy: 0, t: 0, trail: [[0, R0]], turned: 0, state: "flying" };
}

// One step of length dt seconds (kick, drift, kick).
function step(b, dt) {
  const pull = () => {
    const r = Math.hypot(b.x, b.y);
    const k = gravityOn ? GM / (r * r * r) : 0;
    return [-k * b.x, -k * b.y];
  };
  let [ax, ay] = pull();
  b.vx += (ax * dt) / 2;
  b.vy += (ay * dt) / 2;
  const before = Math.atan2(b.x, b.y);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  [ax, ay] = pull();
  b.vx += (ax * dt) / 2;
  b.vy += (ay * dt) / 2;
  b.t += dt;
  let turn = Math.atan2(b.x, b.y) - before; // angle swept round the Earth
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  b.turned += turn;
  const r = Math.hypot(b.x, b.y);
  if (r <= EARTH) b.state = "landed";
  else if (r > 9 * EARTH) b.state = "gone";
}

// True when the ball is moving too fast for Earth to pull it back.
function escaping(b) {
  return !gravityOn || b.vx ** 2 + b.vy ** 2 >= (2 * GM) / Math.hypot(b.x, b.y);
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const c = document.getElementById("controls");
    speed = SimKit.slider(c, { label: "Sideways launch speed", min: 0, max: 11, step: 0.05, value: 4, unit: "km/s", digits: 2 });

    SimKit.checkbox(c, { label: "Gravity on", checked: true, onChange: (on) => (gravityOn = on) });

    const b = document.getElementById("buttons");
    SimKit.button(b, { label: "Fire", primary: true, onClick: () => fire() });
    SimKit.button(b, { label: "Set speed for a circular orbit", onClick: () => speed.set((circleSpeed / 1000).toFixed(2)) });
    SimKit.button(b, { label: "Clear paths", onClick: () => { old.length = 0; ball = null; } });

    readouts = SimKit.readouts(document.getElementById("readouts"), { h: "Height", v: "Speed now", t: "Time", laps: "Laps", what: "What happened" });
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function fire() {
    if (ball) old.push(ball.trail);
    if (old.length > 6) old.shift();
    ball = newBall(speed.value() * 1000);
  }

  function path(trail, colour, weight) {
    p.noFill();
    p.stroke(colour);
    p.strokeWeight(weight);
    p.beginShape();
    for (const [x, y] of trail) p.vertex(CX + x * SCALE, CY - y * SCALE);
    p.endShape();
  }

  p.draw = () => {
    if (ball && ball.state === "flying") {
      for (let i = 0; i < SECONDS_PER_FRAME && ball.state === "flying"; i++) step(ball, 1);
      // Stop adding to the trail after three laps: it only draws over itself.
      if (Math.abs(ball.turned) < 6 * Math.PI) ball.trail.push([ball.x, ball.y]);
    }

    SimKit.grid(p, (60 * p.width) / W); // before scaling, so it fills the board
    p.scale(p.width / W);
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(CX, CY, 2 * EARTH * SCALE);
    p.fill(Chalk.board);
    p.textSize(28);
    p.textAlign(p.CENTER, p.CENTER);
    p.text("Earth", CX, CY);
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.line(CX, CY - EARTH * SCALE, CX, CY - R0 * SCALE);

    for (const t of old) path(t, Chalk.dim, 1.5);
    if (ball) {
      path(ball.trail, Chalk.yellow, 2.5);
      p.noStroke();
      p.fill(Chalk.pink);
      p.circle(CX + ball.x * SCALE, CY - ball.y * SCALE, 14);
      // Arrow for the pull of gravity, always toward the centre.
      const r = Math.hypot(ball.x, ball.y);
      if (ball.state === "flying" && gravityOn) SimKit.arrow(p, CX + ball.x * SCALE, CY - ball.y * SCALE, (-ball.x / r) * 46, (ball.y / r) * 46, Chalk.blue);
    }

    let what = "Press Fire";
    if (ball) {
      const laps = Math.floor(Math.abs(ball.turned) / (2 * Math.PI));
      if (ball.state === "landed") what = "It hit the ground";
      else if (ball.state === "gone") what = escaping(ball) ? "It escaped" : "Far out of view";
      else if (!gravityOn) what = "No pull: straight on";
      else if (laps > 0) what = "In orbit";
      else what = "Flying";
      readouts.set("h", `${Math.max(0, Math.round((Math.hypot(ball.x, ball.y) - EARTH) / 1000)).toLocaleString("en-US")} km`);
      readouts.set("v", `${(Math.hypot(ball.vx, ball.vy) / 1000).toFixed(2)} km/s`);
      readouts.set("t", `${Math.round(ball.t / 60)} min`);
      readouts.set("laps", `${laps}`);
    } else {
      for (const k of ["h", "v", "t", "laps"]) readouts.set(k, "–");
    }
    readouts.set("what", what);

    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(22);
    p.textAlign(p.LEFT, p.TOP);
    p.text(`circular orbit: ${(circleSpeed / 1000).toFixed(2)} km/s`, 16, 16);
    p.text(`escape: ${(escapeSpeed / 1000).toFixed(2)} km/s`, 16, 46);
  };
});
