// Charges in a wire: current is charge passing a point each second.
//
// Model (a cartoon, not to scale):
//   metal      : some electrons are free. They jiggle all the time, and a battery
//                adds a slow drift toward the + end.
//   plastic    : every electron is held by its own atom. It jiggles but never drifts.
//   salt water : positive and negative ions drift in opposite directions.
// Drift speed grows with the push:   speed = cells × STEP
// Charges crossing a line each second = (charges per pixel of wire) × speed

const W = 960;
const H = 560;
const LEFT = 60;
const LEN = 840;
const TOP = 170;
const DEPTH = 220;
const STEP = 35; // drift speed in pixels per second for one cell
const ROWS = 3;
const COUNT = 36; // charges that can move: one for each fixed + in a metal

const MATERIALS = ["Metal wire", "Plastic", "Salt water"];

let material = 0;
let cells, readouts, matButtons;
let charges = [];
let crossed = 0;
let seconds = 0;

// Lay the movable charges out in three rows
function reset() {
  charges = [];
  for (let i = 0; i < COUNT; i++) {
    const col = Math.floor(i / ROWS);
    const row = i % ROWS;
    const sign = material === 2 && (col + row) % 2 === 0 ? 1 : -1;
    charges.push({ x: (col + 0.5 + 0.2 * row) * (LEN / (COUNT / ROWS)), y: 30 + row * 52, sign, phase: i * 1.7 });
  }
  crossed = 0;
  seconds = 0;
}

// Drift velocity in pixels per second. + is on the right, so electrons go right.
function drift(sign) {
  if (material === 1) return 0;
  return -sign * cells.value() * STEP;
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A length of wire with charges inside. With a battery connected, the charges in a metal drift past a counting line.");

    const controls = document.getElementById("controls");
    cells = SimKit.slider(controls, { label: "Battery push (cells in a row)", min: 0, max: 4, step: 1, value: 0, unit: "cells", digits: 0, onChange: () => { crossed = 0; seconds = 0; } });

    const buttons = document.getElementById("buttons");
    matButtons = MATERIALS.map((name, i) => SimKit.button(buttons, { label: name, primary: i === 0, onClick: () => pick(i) }));
    SimKit.button(buttons, { label: "Restart the count", onClick: () => { crossed = 0; seconds = 0; } });

    readouts = SimKit.readouts(document.getElementById("readouts"), { n: "Charges past the line", t: "Time", r: "Per second" });
    reset();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function pick(i) {
    material = i;
    matButtons.forEach((b, j) => { b.className = j === i ? "primary" : ""; b.setAttribute("aria-pressed", j === i); });
    reset();
  }

  p.draw = () => {
    const dt = Math.min(p.deltaTime / 1000, 0.05);
    seconds += dt;
    p.scale(p.width / W);
    SimKit.grid(p, 60);

    // The wire itself
    p.noStroke();
    p.fill(material === 0 ? Chalk.dim : material === 1 ? Chalk.blue : Chalk.blue);
    p.rect(LEFT, TOP, LEN, DEPTH, 20);

    // Atoms (or ions that are fixed in place) that never travel
    if (material !== 2) {
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(22);
      for (let col = 0; col < 12; col++) {
        for (let row = 0; row < 3; row++) {
          p.noStroke();
          p.fill(242, 159, 181, 90);
          const x = LEFT + 35 + col * 70;
          const y = TOP + 56 + row * 52;
          p.circle(x, y, 30);
          p.fill(Chalk.chalk);
          p.text("+", x, y);
        }
      }
    }

    // Movable charges
    const lineX = LEN / 2;
    for (const c of charges) {
      const before = c.x;
      c.x += drift(c.sign) * dt;
      // Count each charge crossing: +1 one way for electrons, and ions of both signs add up
      if (drift(c.sign) > 0 && before < lineX && c.x >= lineX) crossed++;
      if (drift(c.sign) < 0 && before > lineX && c.x <= lineX) crossed++;
      if (c.x > LEN) c.x -= LEN;
      if (c.x < 0) c.x += LEN;

      // Jiggle: electrons in plastic stay close to their atom
      const i = charges.indexOf(c);
      let x = LEFT + c.x + 8 * Math.sin(seconds * 7 + c.phase);
      let y = TOP + c.y + 8 * Math.cos(seconds * 9 + c.phase * 2);
      if (material === 1) {
        // Each electron circles close to its own atom
        x = LEFT + 35 + Math.floor(i / ROWS) * 70 + 20 * Math.cos(seconds * 5 + c.phase);
        y = TOP + 56 + (i % ROWS) * 52 + 20 * Math.sin(seconds * 5 + c.phase);
      }
      x = Math.max(LEFT + 12, Math.min(LEFT + LEN - 12, x));
      p.noStroke();
      p.fill(c.sign < 0 ? Chalk.blue : Chalk.pink);
      p.circle(x, y, 24);
      p.fill(Chalk.board);
      p.textSize(22);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(c.sign < 0 ? "−" : "+", x, y - 1);
    }

    // Counting line
    p.stroke(Chalk.yellow);
    p.strokeWeight(4);
    p.line(LEFT + lineX, TOP - 14, LEFT + lineX, TOP + DEPTH + 14);

    // Battery ends and direction arrows
    const on = cells.value() > 0;
    p.noStroke();
    p.textSize(30);
    p.textAlign(p.LEFT, p.CENTER);
    p.fill(Chalk.chalk);
    p.text(on ? "− end" : "no battery", LEFT, TOP - 40);
    p.textAlign(p.RIGHT, p.CENTER);
    if (on) p.text("+ end", LEFT + LEN, TOP - 40);

    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(26);
    let message = "No push: charges jiggle, but there is no overall flow.";
    if (material === 1) message = "Plastic: every electron is held by an atom.";
    else if (on) message = material === 0 ? "Electrons drift toward the + end." : "Ions drift both ways: − to the right, + to the left.";
    p.text(message, W / 2, 50);

    if (on && material !== 1) {
      SimKit.arrow(p, W / 2 + 120, TOP + DEPTH + 55, -240, 0, Chalk.yellow);
      p.noStroke();
      p.fill(Chalk.yellow);
      p.textSize(26);
      p.text("current direction (+ to −)", W / 2, TOP + DEPTH + 100);
    }

    readouts.set("n", `${crossed}`);
    readouts.set("t", `${seconds.toFixed(0)} s`);
    readouts.set("r", material === 1 ? "0" : ((COUNT / LEN) * cells.value() * STEP).toFixed(0));
  };
});
