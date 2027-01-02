// Ramp: gravity on a slope, split into two parts.
//
//     along the slope:    m × g × sin(angle)     (tries to slide the block)
//     into the slope:     m × g × cos(angle)     (the ramp pushes back this hard)
//
// A still block stays put while friction can match the slide:
//     m g sin(angle) ≤ mu × m g cos(angle),  which is  tan(angle) ≤ mu
// Once sliding, friction is a little weaker (0.8 × mu), and
//     a = g × (sin(angle) − 0.8 × mu × cos(angle))
// The mass cancels out of both.
//
// A finger can drag the high end of the ramp to tilt it, and drag the block to place it or shove it. A block shoved
// uphill is slowed by gravity and friction together, so it stops sooner than it would coming down.

const W = 960;
const H = 560;
const G = 9.8;
const LENGTH = 4; // ramp length in meters
const PX_PER_M = 125;

let angle, grip, mass, readouts;
let s = 0; // meters slid from the top
let v = 0; // m/s down the slope
let t = 0;
let released = false;
let drag = null;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const c = document.getElementById("controls");
    angle = SimKit.slider(c, { label: "Ramp angle", min: 0, max: 45, step: 1, value: 15, unit: "°", digits: 0, onChange: reset });
    grip = SimKit.slider(c, { label: "Grip between block and ramp", min: 0, max: 0.8, step: 0.05, value: 0.4, digits: 2, onChange: reset });
    mass = SimKit.slider(c, { label: "Mass of block", min: 1, max: 5, step: 0.5, value: 2, unit: "kg", onChange: reset });

    const b = document.getElementById("buttons");
    SimKit.button(b, { label: "Release", primary: true, onClick: () => { reset(); released = true; } });
    SimKit.button(b, { label: "Reset", onClick: reset });

    const canvas = document.querySelector("#stage canvas");
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
    // Where things are now, and how far down the slope a point is
    const shape = () => { const th = (angle.value() * Math.PI) / 180, run = LENGTH * PX_PER_M * Math.cos(th), rise = LENGTH * PX_PER_M * Math.sin(th); return { th, topX: 860 - run, topY: 470 - rise }; };
    const along = ({ x, y }) => { const g = shape(); return (((x - g.topX) * Math.cos(g.th) + (y - g.topY) * Math.sin(g.th) - 40) / (LENGTH * PX_PER_M - 80)) * LENGTH; };
    const held = (point) => {
      const g = shape(), d = 40 + s * ((LENGTH * PX_PER_M - 80) / LENGTH);
      // The high end is taken from its outer side, so a block waiting at the top does not get in the way
      if (point.x < g.topX + 10 && Math.hypot(point.x - g.topX, point.y - g.topY) < 110) return "ramp";
      if (Math.hypot(point.x - (g.topX + d * Math.cos(g.th)), point.y - (g.topY + d * Math.sin(g.th) - 30)) < 70) return "block";
      return null;
    };
    canvas.addEventListener("touchstart", (e) => { if (held(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      const point = at(e), what = held(point);
      if (!what) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { what, from: s - along(point), trail: [{ s, t: e.timeStamp }] };
      if (what === "block") { v = 0; released = false; }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const point = at(e);
      if (drag.what === "block") {
        s = Math.max(0, Math.min(LENGTH, drag.from + along(point)));
        drag.trail.push({ s, t: e.timeStamp });
      } else {
        const degrees = (Math.atan2(470 - point.y, Math.max(1, 860 - point.x)) * 180) / Math.PI;
        angle.set(Math.max(0, Math.min(45, Math.round(degrees))));
        reset();
      }
    });
    canvas.addEventListener("pointerup", (e) => {
      if (drag?.what === "block") {
        // It leaves the finger at the speed of the finger's last tenth of a second; let go at rest, it is released
        const since = drag.trail.findLast((p) => e.timeStamp - p.t >= 60) ?? drag.trail[0];
        const speed = (s - since.s) / Math.max(0.06, (e.timeStamp - since.t) / 1000);
        v = e.timeStamp - since.t > 200 || Math.abs(speed) < 0.4 ? 0 : Math.max(-7, Math.min(7, speed));
        released = true;
        t = 0;
      }
      drag = null;
    });
    canvas.addEventListener("pointercancel", () => (drag = null));

    readouts = SimKit.readouts(document.getElementById("readouts"), { slide: "Pull down the slope", hold: "Most friction can hold", a: "Acceleration", v: "Speed", t: "Time" });
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function reset() {
    s = 0;
    v = 0;
    t = 0;
    released = false;
  }

  p.draw = () => {
    const th = (angle.value() * Math.PI) / 180;
    const mu = grip.value();
    const m = mass.value();
    const slide = m * G * Math.sin(th);
    const press = m * G * Math.cos(th);
    const limit = mu * press;
    const slips = slide > limit + 1e-9;
    // Friction points against the motion, so going uphill it adds to gravity's pull
    const way = v < 0 ? -1 : 1;
    const a = v || slips ? G * (Math.sin(th) - way * 0.8 * mu * Math.cos(th)) : 0;

    if (released && !drag && (v || slips) && (s < LENGTH || v < 0)) {
      const dt = Math.min(p.deltaTime, 50) / 1000;
      const before = v;
      s += v * dt + 0.5 * a * dt * dt;
      v += a * dt;
      t += dt;
      // Friction stops a sliding block; it does not turn it round
      if (before && Math.sign(v) !== Math.sign(before)) v = 0;
      if (s >= LENGTH) s = LENGTH;
      if (s <= 0) { s = 0; v = 0; }
      if (!v && !slips) released = false;
    }
    const why = s >= LENGTH ? "It reached the bottom." : v < 0 ? "Going up: gravity and friction both slow it." : v > 0 && !slips ? "Friction beats gravity's pull down the slope, so it slows and stops." : slips ? `Too steep to hold: gravity pulls ${slide.toFixed(1)} N, friction can hold ${limit.toFixed(1)} N.` : `It holds: gravity pulls ${slide.toFixed(1)} N down the slope, and friction can hold ${limit.toFixed(1)} N.`;
    const line = document.getElementById("say");
    if (line.textContent !== why) line.textContent = why;

    SimKit.grid(p, (60 * p.width) / W); // before scaling, so it fills the board
    p.scale(p.width / W);

    // Ramp: top on the left, bottom on the right.
    const bx = 860;
    const by = 470;
    const run = LENGTH * PX_PER_M * Math.cos(th);
    const rise = LENGTH * PX_PER_M * Math.sin(th);
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.fill(Chalk.grid);
    p.triangle(bx - run, by - rise, bx, by, bx - run, by);

    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(bx - run, by - rise, 22);

    const size = 54;
    // Keep the block on the drawn ramp: it starts one block in from the top.
    const d = 40 + s * ((LENGTH * PX_PER_M - 80) / LENGTH);
    const px = bx - run + d * Math.cos(th);
    const py = by - rise + d * Math.sin(th);
    const cx = px + (size / 2) * Math.sin(th);
    const cy = py - (size / 2) * Math.cos(th);
    p.push();
    p.translate(cx, cy);
    p.rotate(th);
    p.fill(Chalk.dim);
    p.rect(-size / 2, -size / 2, size, size, 6);
    p.pop();

    const k = 2; // pixels per newton
    p.textSize(22);
    p.textAlign(p.LEFT, p.BASELINE);
    SimKit.arrow(p, cx, cy, 0, m * G * k, Chalk.blue);
    SimKit.arrow(p, cx, cy, press * k * Math.sin(th), -press * k * Math.cos(th), Chalk.green);
    // Up the slope is positive here; a block moving uphill has friction pointing down it
    const fr = s >= LENGTH && released ? 0 : v ? way * 0.8 * limit : slips ? 0.8 * limit : slide;
    if (Math.abs(fr) > 0.05) SimKit.arrow(p, cx, cy, -fr * k * Math.cos(th), -fr * k * Math.sin(th), Chalk.pink);

    p.noStroke();
    p.textSize(24);
    p.textAlign(p.LEFT, p.TOP);
    p.fill(Chalk.blue);
    p.text("gravity", 620, 20);
    p.fill(Chalk.green);
    p.text("ramp pushes out", 620, 52);
    p.fill(Chalk.pink);
    p.text("friction", 620, 84);
    p.fill(Chalk.yellow);
    p.textAlign(p.LEFT, p.BASELINE);
    p.text("Drag the top to tilt. Drag or shove the block.", 20, 530);

    readouts.set("slide", `${slide.toFixed(1)} N`);
    readouts.set("hold", `${limit.toFixed(1)} N`);
    readouts.set("a", `${a.toFixed(2)} m/s²`);
    readouts.set("v", `${v.toFixed(2)} m/s`);
    readouts.set("t", `${t.toFixed(2)} s`);
  };
});
