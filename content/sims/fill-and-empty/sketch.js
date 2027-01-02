// Fill and empty: a capacitor, a resistor, a battery, and a two-way switch. The physics is in model.js.

const T = TimingModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BATTERY = 9; // volts
const SPAN = 24; // seconds across the chart
const set = { kilohms: 5, microfarads: 400, filling: false };
const run = { volts: 0, clock: 0, from: 0, flipped: 0, settled: true };
let trace = [{ t: 0, v: 0 }];
let flips = [];
let before = []; // the curve that was cleared, kept faint to compare
let guess = []; // what the learner drew on the chart
let area = null; // where the chart was last drawn
let readouts;
let flipButton;

const ohms = () => set.kilohms * 1000;
const farads = () => set.microfarads * 1e-6;
const target = () => (set.filling ? BATTERY : 0);
const constant = () => T.timeConstant(ohms(), farads());
const seconds = (s) => `${s.toFixed(s < 10 ? 1 : 0)} s`;

function describe() {
  readouts.set("tc", seconds(constant()));
  readouts.set("v", `${run.volts.toFixed(2)} V`);
  readouts.set("i", `${Math.abs(T.current(run.volts, target(), ohms()) * 1000).toFixed(2)} mA`);
}

function say(text) {
  document.getElementById("say").textContent = text;
}

// With reduced motion the whole curve after a flip is drawn at once, and "now" is the end of the chart
function drawWhole() {
  trace = [];
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * SPAN;
    trace.push({ t, v: T.after(run.from, target(), ohms(), farads(), t) });
  }
  run.volts = trace[trace.length - 1].v;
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

  // A new resistor or capacitor sets a new pace from here on, so "one time constant" is counted from this moment.
  // With reduced motion the whole curve is redrawn from the last flip, and that stays its start
  function anew() {
    if (!still && flips.length) {
      run.from = run.volts;
      run.flipped = run.clock;
      run.settled = false;
    }
    changed();
  }

  function flip() {
    set.filling = !set.filling;
    run.from = run.volts;
    run.settled = false;
    if (still) {
      run.clock = 0;
      run.flipped = 0;
      flips = [0];
    } else {
      run.flipped = run.clock;
      flips.push(run.clock);
    }
    flipButton.textContent = set.filling ? "Flip the switch to Empty" : "Flip the switch to Fill";
    const gap = Math.abs(target() - run.from);
    const there = (set.filling ? run.from + 0.632 * gap : run.from - 0.632 * gap).toFixed(1);
    say(`${set.filling ? "Filling" : "Emptying"} from ${run.from.toFixed(1)} V. After one time constant, ${seconds(constant())}, it will be at ${there} V.`);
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
    canvas.elt.setAttribute("aria-label", "A battery, a two-way switch, a resistor, and a capacitor, with a chart of the capacitor's voltage against time. The line and the numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { tc: "One time constant", v: "Capacitor voltage", i: "Current in the resistor" });
    flipButton = SimKit.button(document.getElementById("parts"), { label: "Flip the switch to Fill", primary: true, onClick: flip });
    SimKit.button(document.getElementById("parts"), { label: "Clear the chart", onClick: () => {
      before = trace.slice();
      guess = [];
      run.clock = 0;
      run.flipped = 0;
      run.from = run.volts;
      flips = [];
      trace = [{ t: 0, v: run.volts }];
      changed();
    } });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Resistor", min: 1, max: 20, step: 1, value: set.kilohms, unit: "kΩ", digits: 0, onChange: (v) => { set.kilohms = v; anew(); } });
    SimKit.slider(controls, { label: "Capacitor", min: 100, max: 1000, step: 100, value: set.microfarads, unit: "µF", digits: 0, onChange: (v) => { set.microfarads = v; anew(); } });
    // A finger drawn across the chart leaves a guess to hold the real curve against
    const where = (e) => {
      const box = canvas.elt.getBoundingClientRect(), k = W / box.width;
      return { x: (e.clientX - box.left) * k, y: (e.clientY - box.top) * k };
    };
    const onChart = (q) => area && q.x >= area.left && q.x <= area.right && q.y >= area.top && q.y <= area.bottom;
    let drawing = false;
    const add = (e) => {
      const q = where(e);
      const t = Math.max(0, Math.min(SPAN, ((q.x - area.left) / (area.right - area.left)) * SPAN));
      const v = Math.max(0, Math.min(BATTERY, ((area.bottom - q.y) / (area.bottom - area.top)) * BATTERY * 1.08));
      if (!guess.length || t > guess[guess.length - 1].t) guess.push({ t, v });
      p.redraw();
    };
    canvas.elt.addEventListener("pointerdown", (e) => { if (!onChart(where(e))) return; drawing = true; guess = []; canvas.elt.setPointerCapture(e.pointerId); add(e); });
    canvas.elt.addEventListener("pointermove", (e) => drawing && add(e));
    for (const name of ["pointerup", "pointercancel"]) canvas.elt.addEventListener(name, () => (drawing = false));
    canvas.elt.addEventListener("touchstart", (e) => onChart(where(e.touches[0])) && e.preventDefault(), { passive: false });
    canvas.elt.addEventListener("touchmove", (e) => drawing && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("The capacitor is empty and the switch is on Empty.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 460;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  function tick() {
    const dt = Math.min(p.deltaTime, 100) / 1000;
    run.volts = T.step(run.volts, target(), ohms(), farads(), dt);
    run.clock += dt;
    if (run.clock > SPAN) {
      // The chart is full: start again from the left edge
      run.flipped -= SPAN;
      run.clock = 0;
      flips = [];
      trace = [];
    }
    trace.push({ t: run.clock, v: run.volts });
    if (!run.settled && Math.abs(target() - run.volts) < 0.01 * BATTERY) {
      run.settled = true;
      say(set.filling ? `Full, as near as you can tell: ${run.volts.toFixed(1)} V.` : "Empty, as near as you can tell.");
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
    const amps = T.current(run.volts, target(), ohms());

    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    // Bottom rail, battery branch, and the plain branch the Empty contact uses
    p.line(battery, bottom, right, bottom);
    p.line(battery, bottom, battery, mid + 6);
    p.line(battery, mid - 6, battery, top - 18);
    CircuitParts.battery(p, battery, mid - 24, battery, mid + 24);
    p.line(battery, top - 18, contact, top - 18);
    p.line(contact, top + 18, contact, bottom);
    // The switch arm
    p.circle(contact, top - 18, 6);
    p.circle(contact, top + 18, 6);
    p.circle(pivot, top, 6);
    p.strokeWeight(3.5);
    p.line(pivot, top, contact + 3, set.filling ? top - 17 : top + 17);
    p.strokeWeight(2.5);
    // Resistor and capacitor
    p.line(pivot, top, pivot + 16, top);
    CircuitParts.resistor(p, pivot + 16, top, right - 16, top, 56);
    p.line(right - 16, top, right, top);
    p.line(right, top, right, mid - 6);
    p.line(right, bottom, right, mid + 6);
    CircuitParts.capacitor(p, right, mid - 24, right, mid + 24);

    // How full: a bar beside the capacitor
    const bar = { x: right + 34, y: mid - 50, w: 16, h: 100 };
    p.noStroke();
    p.fill(Chalk.pink);
    const level = (run.volts / BATTERY) * bar.h;
    p.rect(bar.x, bar.y + bar.h - level, bar.w, level);
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.rect(bar.x, bar.y, bar.w, bar.h);

    // Current: arrows over the resistor, more of them for more current, pointing the way it flows
    const most = BATTERY / ohms();
    const count = Math.min(4, Math.ceil((Math.abs(amps) / most) * 4 - 0.02));
    const from = pivot + 30;
    const to = right - 30;
    for (let i = 0; i < count; i++) {
      const ax = from + ((i + 0.5) / 4) * (to - from);
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, ax - (amps > 0 ? 11 : -11), top - 24, amps > 0 ? 22 : -22, 0, Chalk.yellow);
      p.pop();
    }

    words(`${BATTERY} V`, battery - (narrow ? 34 : 30), mid, Chalk.yellow, 14);
    words("Fill", contact - 8, top - 38, set.filling ? Chalk.chalk : Chalk.dim, 13);
    words("Empty", contact - (narrow ? 44 : 34), top + 20, set.filling ? Chalk.dim : Chalk.chalk, 13);
    words(`${set.kilohms} kΩ`, (pivot + right) / 2, top + 28, Chalk.chalk, 13);
    words(`${set.microfarads} µF`, right + 42, mid + (narrow ? 76 : 68), Chalk.chalk, 13);
    words(`${run.volts.toFixed(1)} V`, right + 42, mid - (narrow ? 72 : 66), Chalk.pink, 14);
  }

  function chart(x, y, w, h) {
    const left = x + (narrow ? 58 : 48);
    const right = x + w - 16;
    const top = y + 30;
    const bottom = y + h - (narrow ? 62 : 46);
    const tx = (t) => left + (t / SPAN) * (right - left);
    const vy = (v) => bottom - (v / (BATTERY * 1.08)) * (bottom - top);

    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, top, left, bottom);
    p.line(left, bottom, right, bottom);
    for (let t = 0; t <= SPAN; t += 4) {
      p.stroke(Chalk.dim);
      p.line(tx(t), bottom, tx(t), bottom + 5);
      if (t % 8 === 0) words(`${t} s`, tx(t), bottom + (narrow ? 24 : 18), Chalk.dim, 12);
    }
    for (const v of [0, 3, 6, 9]) {
      p.stroke(Chalk.dim);
      p.line(left - 5, vy(v), left, vy(v));
      words(`${v} V`, left - 9, vy(v), Chalk.dim, 12, p.RIGHT);
    }
    // The battery's voltage: the ceiling the filling curve creeps up to
    p.drawingContext.setLineDash([6, 6]);
    p.stroke(Chalk.dim);
    p.line(left, vy(BATTERY), right, vy(BATTERY));
    for (const t of flips) p.line(tx(t), top, tx(t), bottom);
    p.drawingContext.setLineDash([]);

    area = { left, right, top, bottom };
    p.noFill();
    for (const [curve, color, weight, dash] of [[before, Chalk.dim, 2, []], [guess, Chalk.green, 2.5, [4, 6]]]) {
      p.stroke(color);
      p.strokeWeight(weight);
      p.drawingContext.setLineDash(dash);
      p.beginShape();
      for (const point of curve) p.vertex(tx(point.t), vy(point.v));
      p.endShape();
    }
    p.drawingContext.setLineDash([]);
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.beginShape();
    for (const point of trace) p.vertex(tx(point.t), vy(point.v));
    p.endShape();

    // Where it will be one time constant after the last flip: 63% of the way
    const due = run.flipped + constant();
    if (flips.length && due >= 0 && due <= SPAN) {
      const v = T.after(run.from, target(), ohms(), farads(), constant());
      p.stroke(Chalk.blue);
      p.strokeWeight(2.5);
      p.noFill();
      p.circle(tx(due), vy(v), 13);
      // The label goes on the side of the circle the curve does not cross
      const roomy = tx(due) < right - (narrow ? 190 : 130);
      const up = set.filling !== roomy;
      words("one time constant", tx(due) + (roomy ? 12 : -12), vy(v) + (up ? -1 : 1) * (narrow ? 20 : 15), Chalk.blue, 12, roomy ? p.LEFT : p.RIGHT);
    }
    words("capacitor voltage against time", (left + right) / 2, y + 8, Chalk.dim, 13);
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
