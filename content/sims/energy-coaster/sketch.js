// Roller coaster energy: a cart on a frictionless or slightly rough track.
//
//     height energy   PE = m × g × h
//     motion energy   KE = ½ × m × v²
//     heat from friction   grows by  mu × m × g × (distance moved sideways)
//
// With no friction PE + KE stays the same all the way round.
// With friction PE + KE + heat stays the same.
// (A real coaster also presses harder on the curves; we leave that out.)

const W = 960;
const H = 560;
const G = 9.8;
let M = 100; // kg: the car and its riders
const END = 20; // track length, metres across
const FLOOR = 0.5; // lowest height of the track, metres
const X = 40; // pixels of the left end
const SX = 33; // pixels per metre across
const GROUND = 480;
const SY = 44; // pixels per metre up

let startH, hillH, rough, readouts;
let x = 0; // metres across
let v = 0; // speed along the track, + is to the right
let heat = 0; // joules
let running = false;

// Height of the track (metres) at x metres across.
function height(px, h0, h1) {
  const blend = (a, b, u) => a + ((b - a) * (1 - Math.cos(Math.PI * u))) / 2;
  if (px < 5) return FLOOR + (h0 - FLOOR) * (1 - px / 5) ** 2;
  if (px < 10) return blend(FLOOR, h1, (px - 5) / 5);
  if (px < 15) return blend(h1, FLOOR, (px - 10) / 5);
  return FLOOR + (9 - FLOOR) * ((px - 15) / 5) ** 2;
}

// Move the cart on by dt seconds. Returns the new { x, v, heat }.
function advance(state, dt, h0, h1, mu) {
  let { x, v, heat } = state;
  const e = 0.001;
  const slope = (height(Math.min(END, x + e), h0, h1) - height(Math.max(0, x - e), h0, h1)) /
    (Math.min(END, x + e) - Math.max(0, x - e));
  const cos = 1 / Math.sqrt(1 + slope * slope); // of the track's angle
  const sin = slope * cos;
  // Still, and too flat for gravity to beat friction: stay put.
  if (Math.abs(v) < 0.02 && Math.abs(slope) <= mu) return { x, v: 0, heat };
  let nv = v - G * sin * dt;
  if (mu > 0) {
    const dir = v !== 0 ? Math.sign(v) : Math.sign(nv);
    nv -= dir * mu * G * cos * dt;
  }
  let nx = x + nv * cos * dt;
  if (nx < 0) { nx = 0; nv = 0; }
  if (nx > END) { nx = END; nv = 0; }
  heat += mu * M * G * Math.abs(nx - x);
  return { x: nx, v: nv, heat };
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.wordsFloor = 8; // three names share the width of three bars
    p.textFont("Helvetica");

    const c = document.getElementById("controls");
    startH = SimKit.slider(c, { label: "Starting height", min: 2, max: 8, step: 0.5, value: 6, unit: "m", onChange: reset });
    hillH = SimKit.slider(c, { label: "Height of the middle hill", min: 1, max: 8, step: 0.5, value: 4, unit: "m", onChange: reset });
    rough = SimKit.slider(c, { label: "Friction (0 is none)", min: 0, max: 0.1, step: 0.01, value: 0, digits: 2, onChange: reset });
    // A heavier car has more energy of every kind, in the same shares, so its speed and its bars come out the same
    SimKit.slider(c, { label: "Mass of the car and riders", min: 50, max: 400, step: 50, value: M, unit: "kg", digits: 0, onChange: (kg) => { M = kg; reset(); } });

    const b = document.getElementById("buttons");
    SimKit.button(b, { label: "Release", primary: true, onClick: () => { reset(); running = true; } });
    SimKit.button(b, { label: "Pause or carry on", onClick: () => (running = !running) });
    SimKit.button(b, { label: "Reset", onClick: reset });

    readouts = SimKit.readouts(document.getElementById("readouts"), { h: "Height", v: "Speed", pe: "Height energy", ke: "Motion energy", q: "Heat" });
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function reset() {
    x = 0;
    v = 0;
    heat = 0;
    running = false;
  }

  p.draw = () => {
    const h0 = startH.value();
    const h1 = hillH.value();
    if (running) {
      // Many small steps keep the energy sum steady.
      const steps = 40;
      const dt = Math.min(p.deltaTime, 50) / 1000 / steps;
      let state = { x, v, heat };
      for (let i = 0; i < steps; i++) state = advance(state, dt, h0, h1, rough.value());
      ({ x, v, heat } = state);
    }

    SimKit.grid(p, (44 * p.width) / W); // before scaling, so it fills the board
    p.scale(p.width / W);
    const toX = (m) => X + m * SX;
    const toY = (m) => GROUND - m * SY;

    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(X, GROUND, toX(END), GROUND);
    p.drawingContext.setLineDash([6, 8]);
    p.stroke(Chalk.yellow);
    p.line(X, toY(h0), toX(END), toY(h0));
    p.drawingContext.setLineDash([]);

    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.beginShape();
    for (let m = 0; m <= END + 0.001; m += 0.1) p.vertex(toX(m), toY(height(Math.min(m, END), h0, h1)));
    p.endShape();

    const h = height(x, h0, h1);
    p.noStroke();
    p.fill(Chalk.pink);
    const size = 16 + 4 * Math.cbrt(M / 50); // a heavier car is drawn bigger
    p.circle(toX(x), toY(h) - size / 2, size);

    // Energy bars. A full bar is the energy at the very start.
    const pe = M * G * h;
    const ke = 0.5 * M * v * v;
    const full = M * G * h0;
    const bars = [
      ["height", pe, Chalk.blue],
      ["motion", ke, Chalk.green],
      ["heat", heat, Chalk.pink],
    ];
    bars.forEach(([name, value, col], i) => {
      const bx = 725 + i * 78;
      const tall = 330 * Math.min(1.4, value / full);
      p.fill(col);
      p.rect(bx, GROUND - tall, 56, tall);
      p.textAlign(p.CENTER, p.TOP);
      p.textSize(22);
      p.text(name, bx + 28, GROUND + 10);
    });
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.line(718, GROUND - 330, 950, GROUND - 330);
    p.noStroke();
    p.fill(Chalk.yellow);
    p.textSize(22);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text("energy at the start", 834, GROUND - 336);

    readouts.set("h", `${h.toFixed(1)} m`);
    readouts.set("v", `${Math.abs(v).toFixed(1)} m/s`);
    readouts.set("pe", `${(pe / 1000).toFixed(2)} kJ`);
    readouts.set("ke", `${(ke / 1000).toFixed(2)} kJ`);
    readouts.set("q", `${(heat / 1000).toFixed(2)} kJ`);
  };
});
