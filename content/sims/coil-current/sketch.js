// Coil and current: a coil, a resistor, a battery, and a two-way switch. The physics is in model.js.

const L = InductorModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BATTERY = 9; // volts
const SPAN = 24; // seconds across the chart
const MOST = 2; // amps at the top of the chart
const set = { ohms: 10, henries: 20, on: false };
const run = { amps: 0, clock: 0, from: 0, flipped: 0, settled: true };
let trace = [{ t: 0, i: 0 }];
let flips = [];
let ghosts = []; // curves kept to compare with, each starting at its first flip
let waiting = false; // the chart holds still until the next flip, so that curves start together
let readouts;
let flipButton;

const supply = () => (set.on ? BATTERY : 0);
const target = () => supply() / set.ohms;
const constant = () => L.timeConstant(set.henries, set.ohms);
const seconds = (s) => `${s.toFixed(s < 10 ? 1 : 0)} s`;

function describe() {
  readouts.set("tc", seconds(constant()));
  readouts.set("i", `${run.amps.toFixed(2)} A`);
  readouts.set("v", `${L.coilVolts(run.amps, supply(), set.ohms).toFixed(1)} V`);
  readouts.set("e", `${L.energy(set.henries, run.amps).toFixed(1)} J`);
}

const say = (text) => (document.getElementById("say").textContent = text);

// With reduced motion the whole curve after a flip is drawn at once, and "now" is the end of the chart
function drawWhole() {
  trace = [];
  for (let k = 0; k <= 240; k++) {
    const t = (k / 240) * SPAN;
    trace.push({ t, i: L.after(run.from, target(), set.henries, set.ohms, t) });
  }
  run.amps = trace[trace.length - 1].i;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 460;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    if (still) drawWhole();
    describe();
    p.redraw();
  }

  function flip() {
    set.on = !set.on;
    waiting = false;
    run.from = run.amps;
    run.settled = false;
    if (still) {
      run.clock = 0;
      run.flipped = 0;
      flips = [0];
    } else {
      run.flipped = run.clock;
      flips.push(run.clock);
    }
    flipButton.textContent = set.on ? "Flip the switch to Loop" : "Flip the switch to Battery";
    const there = (run.from + 0.632 * (target() - run.from)).toFixed(2);
    say(`${set.on ? "The battery is in. The current climbs" : "The battery is out. The current keeps going around the loop and dies away"} from ${run.from.toFixed(2)} A. After one time constant, ${seconds(constant())}, it will be at ${there} A.`);
    changed();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A battery, a two-way switch, a resistor, and a coil, with a chart of the current against time. The line and the numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { tc: "One time constant", i: "Current", v: "Voltage across the coil", e: "Energy in the coil's field" });
    flipButton = SimKit.button(document.getElementById("parts"), { label: "Flip the switch to Battery", primary: true, onClick: flip });
    SimKit.button(document.getElementById("parts"), { label: "Clear the chart", onClick: () => {
      run.clock = 0;
      run.flipped = 0;
      run.from = run.amps;
      flips = [];
      ghosts = [];
      trace = [{ t: 0, i: run.amps }];
      changed();
    } });
    SimKit.button(document.getElementById("parts"), { label: "Keep this curve and start again", onClick: () => {
      if (!flips.length) return say("Flip the switch first, so there is a curve to keep.");
      const from = flips[0];
      const points = trace.filter((point) => point.t >= from || still).map((point) => ({ t: still ? point.t : point.t - from, i: point.i }));
      ghosts = [...ghosts, { points, name: `${set.henries} H, ${set.ohms} Ω` }].slice(-3);
      set.on = false;
      Object.assign(run, { amps: 0, clock: 0, from: 0, flipped: 0, settled: true });
      waiting = true;
      flips = [];
      trace = [{ t: 0, i: 0 }];
      flipButton.textContent = "Flip the switch to Battery";
      say("Kept, faintly. Change the coil or the resistor, then flip the switch to race it against the old curve.");
      describe();
      p.redraw();
    } });
    // The switch in the drawing works too
    canvas.elt.addEventListener("click", (e) => {
      const box = canvas.elt.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W;
      const y = ((e.clientY - box.top) / box.height) * H;
      const [sx, sy] = switchAt();
      if (Math.abs(x - sx) < 70 && Math.abs(y - sy) < 55) flip();
    });
    const controls = document.getElementById("controls");
    // The line about the last flip goes stale when a part changes, so say where things stand now
    const retell = () => say(`One time constant is now ${seconds(constant())}, and the current is heading for ${target().toFixed(2)} A.`);
    SimKit.slider(controls, { label: "Resistor", min: 5, max: 50, step: 5, value: set.ohms, unit: "Ω", digits: 0, onChange: (v) => { set.ohms = v; retell(); changed(); } });
    SimKit.slider(controls, { label: "Coil", min: 5, max: 50, step: 5, value: set.henries, unit: "H", digits: 0, onChange: (v) => { set.henries = v; retell(); changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("No current. The switch is on Loop, with the battery out.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 460;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  const switchAt = () => [(narrow ? 480 : 470) * 0.46 - 27, (narrow ? 0 : 20) + 70];

  function tick() {
    if (waiting) return;
    const dt = Math.min(p.deltaTime, 100) / 1000;
    run.amps = L.step(run.amps, target(), set.henries, set.ohms, dt);
    run.clock += dt;
    if (run.clock > SPAN) {
      run.flipped -= SPAN;
      run.clock = 0;
      flips = [];
      trace = [];
    }
    trace.push({ t: run.clock, i: run.amps });
    if (!run.settled && Math.abs(target() - run.amps) < 0.01 * (BATTERY / set.ohms)) {
      run.settled = true;
      say(set.on ? `Steady at ${target().toFixed(2)} A. The coil has stopped pushing back and now acts like plain wire.` : "The current has died away. The coil's energy went into the resistor as heat.");
    }
    if (p.frameCount % 6 === 0) describe();
  }

  function circuit(x, y, w, h) {
    const battery = x + 60;
    const pivot = x + w * 0.46;
    const contact = pivot - 54;
    const right = x + w - 110;
    const top = y + 70;
    const bottom = y + h - 50;
    const mid = (top + bottom) / 2;

    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    p.line(battery, bottom, right, bottom);
    p.line(battery, bottom, battery, mid + 6);
    p.line(battery, mid - 6, battery, top - 18);
    CircuitParts.battery(p, battery, mid - 24, battery, mid + 24);
    p.line(battery, top - 18, contact, top - 18);
    p.line(contact, top + 18, contact, bottom);
    p.circle(contact, top - 18, 6);
    p.circle(contact, top + 18, 6);
    p.circle(pivot, top, 6);
    p.strokeWeight(3.5);
    p.line(pivot, top, contact + 3, set.on ? top - 17 : top + 17);
    p.strokeWeight(2.5);
    p.line(pivot, top, pivot + 16, top);
    CircuitParts.resistor(p, pivot + 16, top, right - 16, top, 56);
    p.line(right - 16, top, right, top);
    p.line(right, top, right, mid - 40);
    p.line(right, bottom, right, mid + 40);
    CircuitParts.coil(p, right, mid - 40, right, mid + 40, { bumps: 5, size: 80 });

    // Current: arrows over the resistor, more of them for more current. It always flows the same way here
    const count = Math.min(5, Math.ceil((run.amps / MOST) * 5 - 0.02));
    const from = pivot + 24;
    const to = right - 24;
    for (let k = 0; k < count; k++) {
      const ax = from + ((k + 0.5) / 5) * (to - from);
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, ax - 11, top - 24, 22, 0, Chalk.yellow);
      p.pop();
    }

    words("tap the switch", contact + 27, top + 52, Chalk.dim, 11);
    words(`${BATTERY} V`, battery - (narrow ? 34 : 30), mid, Chalk.yellow, 14);
    words("Battery", contact - (narrow ? 24 : 16), top - 38, set.on ? Chalk.chalk : Chalk.dim, 13);
    words("Loop", contact - (narrow ? 40 : 30), top + 20, set.on ? Chalk.dim : Chalk.chalk, 13);
    words(`${set.ohms} Ω`, (pivot + right) / 2, top + 28, Chalk.chalk, 13);
    words(`${set.henries} H`, right + (narrow ? 50 : 44), mid + 14, Chalk.chalk, 13);
    words(`${run.amps.toFixed(2)} A`, right + (narrow ? 50 : 44), mid - 14, Chalk.pink, 14);
  }

  function chart(x, y, w, h) {
    const left = x + (narrow ? 58 : 48);
    const right = x + w - 16;
    const top = y + 30;
    const bottom = y + h - (narrow ? 62 : 46);
    const tx = (t) => left + (t / SPAN) * (right - left);
    const iy = (i) => bottom - (i / MOST) * (bottom - top);

    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, top, left, bottom);
    p.line(left, bottom, right, bottom);
    for (let t = 0; t <= SPAN; t += 4) {
      p.stroke(Chalk.dim);
      p.line(tx(t), bottom, tx(t), bottom + 5);
      if (t % 8 === 0) words(`${t} s`, tx(t), bottom + (narrow ? 24 : 18), Chalk.dim, 12);
    }
    for (const i of [0, 0.5, 1, 1.5, 2]) {
      p.stroke(Chalk.dim);
      p.line(left - 5, iy(i), left, iy(i));
      if (i % 1 === 0) words(`${i} A`, left - 9, iy(i), Chalk.dim, 12, p.RIGHT);
    }
    // Battery volts over ohms: the current it settles at
    p.drawingContext.setLineDash([6, 6]);
    p.stroke(Chalk.dim);
    p.line(left, iy(BATTERY / set.ohms), right, iy(BATTERY / set.ohms));
    for (const t of flips) p.line(tx(t), top, tx(t), bottom);
    p.drawingContext.setLineDash([]);

    const shades = [Chalk.blue, Chalk.green, Chalk.pink];
    ghosts.forEach((ghost, k) => {
      p.noFill();
      p.stroke(SimKit.fade(p, shades[k], 140));
      p.strokeWeight(2);
      p.beginShape();
      for (const point of ghost.points) p.vertex(tx(point.t), iy(point.i));
      p.endShape();
      words(ghost.name, right - 4, top + 12 + k * (narrow ? 24 : 16), shades[k], 11, p.RIGHT);
    });
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.beginShape();
    for (const point of trace) p.vertex(tx(point.t), iy(point.i));
    p.endShape();

    const due = run.flipped + constant();
    if (flips.length && due >= 0 && due <= SPAN) {
      const i = L.after(run.from, target(), set.henries, set.ohms, constant());
      p.stroke(Chalk.blue);
      p.strokeWeight(2.5);
      p.noFill();
      p.circle(tx(due), iy(i), 13);
      const roomy = tx(due) < right - (narrow ? 190 : 130);
      const up = set.on !== roomy;
      words("one time constant", tx(due) + (roomy ? 12 : -12), iy(i) + (up ? -1 : 1) * (narrow ? 20 : 15), Chalk.blue, 12, roomy ? p.LEFT : p.RIGHT);
    }
    words("current against time", (left + right) / 2, y + 8, Chalk.dim, 13);
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      circuit(0, 0, W, 360);
      chart(0, 380, W, 420);
    } else {
      circuit(0, 20, 470, H - 60);
      chart(470, 30, 490, H - 40);
    }
  };
});
