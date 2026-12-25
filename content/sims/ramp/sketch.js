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

const W = 960;
const H = 560;
const G = 9.8;
const LENGTH = 4; // ramp length in metres
const PX_PER_M = 125;

let angle, grip, mass, readouts;
let s = 0; // metres slid from the top
let v = 0; // m/s down the slope
let t = 0;
let released = false;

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
    const a = slips ? G * (Math.sin(th) - 0.8 * mu * Math.cos(th)) : 0;

    if (released && slips && s < LENGTH) {
      const dt = Math.min(p.deltaTime, 50) / 1000;
      // Exact for constant acceleration.
      const left = LENGTH - s;
      const ds = v * dt + 0.5 * a * dt * dt;
      if (ds >= left) {
        const need = (-v + Math.sqrt(v * v + 2 * a * left)) / a;
        v += a * need;
        t += need;
        s = LENGTH;
      } else {
        v += a * dt;
        t += dt;
        s += ds;
      }
    }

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
    const fr = slips ? (released && s >= LENGTH ? 0 : 0.8 * limit) : slide;
    if (fr > 0.05) SimKit.arrow(p, cx, cy, -fr * k * Math.cos(th), -fr * k * Math.sin(th), Chalk.pink);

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
    p.text(slips ? (s >= LENGTH ? "It reached the bottom." : "Too steep to hold: it will slide.") : "Friction can hold it: it stays still.", 20, 530);

    readouts.set("slide", `${slide.toFixed(1)} N`);
    readouts.set("hold", `${limit.toFixed(1)} N`);
    readouts.set("a", `${a.toFixed(2)} m/s²`);
    readouts.set("v", `${v.toFixed(2)} m/s`);
    readouts.set("t", `${t.toFixed(2)} s`);
  };
});
