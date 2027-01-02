// Ringing circuit: a capacitor and a coil in one loop. The physics is in model.js.

const R = RingModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const START = 9; // volts on the capacitor when it is let go
const SPAN = 12; // seconds across the chart
const TOP_AMPS = START * Math.sqrt(0.02 / 5); // the biggest current any setting can reach
const set = { henries: 20, millifarads: 5, ohms: 1 };
let state = { volts: 0, amps: 0 };
let clock = 0;
let trace = [];
let readouts;
let startVolts = START; // what the capacitor was last charged to
let paused = false;
let pace = 1;

const farads = () => set.millifarads / 1000;
const say = (text) => (document.getElementById("say").textContent = text);

function describe() {
  readouts.set("f", `${R.frequency(set.henries, farads()).toFixed(2)} Hz`);
  readouts.set("t", `${R.period(set.henries, farads()).toFixed(2)} s`);
  readouts.set("v", `${state.volts.toFixed(1)} V`);
  readouts.set("i", `${(state.amps * 1000).toFixed(0)} mA`);
  readouts.set("e", `${(R.energy(state, set.henries, farads()) * 1000).toFixed(0)} mJ`);
}

// With reduced motion the whole ring is drawn at once, and the picture holds at the moment of letting go
function drawWhole() {
  let s = { volts: startVolts, amps: 0 };
  trace = [{ t: 0, volts: s.volts, amps: 0 }];
  for (let k = 1; k <= 480; k++) {
    s = R.step(s, set.henries, farads(), set.ohms, SPAN / 480);
    trace.push({ t: (k / 480) * SPAN, volts: s.volts, amps: s.amps });
  }
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;
  let started = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    if (still && started) drawWhole();
    describe();
    p.redraw();
  }

  function letGo(volts = START) {
    started = true;
    startVolts = volts;
    state = { volts, amps: 0 };
    clock = 0;
    trace = [];
    say(`The capacitor starts at ${volts.toFixed(1)} V and is joined to the coil. It rings at ${R.frequency(set.henries, farads()).toFixed(2)} Hz${set.ohms === 0 ? ", and with no resistance it never dies away." : "."}`);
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
    canvas.elt.setAttribute("aria-label", "A capacitor, a resistor, and a coil in one loop, two bars for the energy in the capacitor and in the coil, and a chart of the capacitor's voltage and the coil's current against time. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Rings at", t: "One swing takes", v: "Capacitor voltage", i: "Coil current", e: "Energy left" });
    SimKit.button(document.getElementById("parts"), { label: "Charge the capacitor and let go", primary: true, onClick: () => letGo() });
    if (!still) {
      const hold = SimKit.button(document.getElementById("parts"), { label: "Pause", onClick: () => { paused = !paused; hold.textContent = paused ? "Carry on" : "Pause"; } });
      const slow = SimKit.button(document.getElementById("parts"), { label: "Slow motion", onClick: () => { pace = pace === 1 ? 0.25 : 1; slow.setAttribute("aria-pressed", String(pace !== 1)); slow.textContent = pace === 1 ? "Slow motion" : "Full speed"; } });
    }
    // Drag up or down on the capacitor to choose how much charge, either way round, and let go to start
    const el = canvas.elt;
    let grab = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const middle = () => (56 + (narrow ? 270 : 240) - 30) / 2;
    const onCapacitor = (e) => { const [x, y] = at(e); return Math.abs(x - 70) < 50 && Math.abs(y - middle()) < 60; };
    const charge = (e) => {
      grab = Math.round(Math.max(-START, Math.min(START, (middle() - at(e)[1]) / 6)) * 2) / 2;
      started = false;
      trace = [];
      state = { volts: grab, amps: 0 };
      say(`Charged to ${grab.toFixed(1)} V. Let go.`);
      describe();
      p.redraw();
    };
    el.addEventListener("pointerdown", (e) => { if (!onCapacitor(e)) return; el.setPointerCapture(e.pointerId); charge(e); });
    el.addEventListener("pointermove", (e) => grab !== null && charge(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => {
      if (grab === null) return;
      const volts = grab;
      grab = null;
      letGo(volts);
    });
    el.addEventListener("touchstart", (e) => onCapacitor(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => grab !== null && e.preventDefault(), { passive: false });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Coil", min: 5, max: 50, step: 5, value: set.henries, unit: "H", digits: 0, onChange: (v) => { set.henries = v; changed(); } });
    SimKit.slider(controls, { label: "Capacitor", min: 2, max: 20, step: 1, value: set.millifarads, unit: "mF", digits: 0, onChange: (v) => { set.millifarads = v; changed(); } });
    SimKit.slider(controls, { label: "Resistance in the loop", min: 0, max: 10, step: 1, value: set.ohms, unit: "Ω", digits: 0, onChange: (v) => { set.ohms = v; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("The capacitor is empty. Drag up or down on it to charge it, or use the button.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 840 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  function tick() {
    if (!started || paused) return;
    const dt = (Math.min(p.deltaTime, 100) / 1000) * pace;
    state = R.step(state, set.henries, farads(), set.ohms, dt);
    clock += dt;
    trace.push({ t: clock, volts: state.volts, amps: state.amps });
    while (trace.length && trace[0].t < clock - SPAN) trace.shift();
    if (p.frameCount % 6 === 0) describe();
  }

  function circuit(x, y, w, h) {
    const left = x + 70;
    const right = x + w - 80;
    const top = y + 56;
    const bottom = y + h - 30;
    const mid = (top + bottom) / 2;
    const s = still && started ? { volts: startVolts, amps: 0 } : state;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    p.line(left, bottom, right, bottom);
    p.line(left, top, left, mid - 6);
    p.line(left, bottom, left, mid + 6);
    CircuitParts.capacitor(p, left, mid - 24, left, mid + 24);
    const span = right - left;
    p.line(left, top, left + span * 0.3, top);
    CircuitParts.resistor(p, left + span * 0.3, top, left + span * 0.7, top, 56);
    p.line(left + span * 0.7, top, right, top);
    p.line(right, top, right, mid - 40);
    p.line(right, bottom, right, mid + 40);
    CircuitParts.coil(p, right, mid - 40, right, mid + 40, { bumps: 5, size: 80 });

    // Which plate is positive right now
    if (Math.abs(s.volts) > 0.2) {
      words("+", left - 26, mid + (s.volts > 0 ? -16 : 16), Chalk.pink, 18);
      words("–", left - 26, mid + (s.volts > 0 ? 16 : -16), Chalk.pink, 18);
    }
    // Current: arrows along the top wire, more of them for more current, pointing the way it flows
    const count = Math.min(4, Math.ceil((Math.abs(s.amps) / TOP_AMPS) * 8 - 0.05));
    for (let k = 0; k < count; k++) {
      const ax = left + span * (0.3 + ((k + 0.5) / 4) * 0.4);
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, ax - Math.sign(s.amps) * 11, top - 22, Math.sign(s.amps) * 22, 0, Chalk.yellow);
      p.pop();
    }
    words(`${set.millifarads} mF`, left - (narrow ? 4 : 0), bottom + (narrow ? 20 : 16), Chalk.chalk, 13);
    words(`${set.ohms} Ω`, left + span / 2, top + 26, Chalk.chalk, 13);
    words(`${set.henries} H`, right, bottom + (narrow ? 20 : 16), Chalk.chalk, 13);
  }

  // Two bars: where the energy is right now
  function bars(x, y, w, h) {
    const s = still && started ? { volts: startVolts, amps: 0 } : state;
    const full = 0.5 * farads() * START * START;
    const tall = h - (narrow ? 96 : 70);
    const base = y + h - (narrow ? 56 : 42);
    const each = (cx, joules, color, first, second) => {
      const level = full ? Math.min(1, joules / full) * tall : 0;
      p.noStroke();
      p.fill(color);
      p.rect(cx - 22, base - level, 44, level);
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.rect(cx - 22, base - tall, 44, tall);
      words(first, cx, base + (narrow ? 20 : 14), color, 12);
      words(second, cx, base + (narrow ? 42 : 30), color, 12);
    };
    each(x + w * 0.3, R.inCapacitor(s, farads()), Chalk.pink, "energy in the", "capacitor");
    each(x + w * 0.7, R.inCoil(s, set.henries), Chalk.yellow, "energy in the", "coil");
  }

  function chart(x, y, w, h) {
    const left = x + 20;
    const right = x + w - 20;
    const top = y + (narrow ? 62 : 34);
    const bottom = y + h - 14;
    const mid = (top + bottom) / 2;
    const start = still ? 0 : Math.max(0, clock - SPAN);
    const tx = (t) => left + ((t - start) / SPAN) * (right - left);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, mid, right, mid);
    p.line(left, top, left, bottom);
    const draw = (key, full, color) => {
      p.noFill();
      p.stroke(color);
      p.strokeWeight(2.5);
      p.beginShape();
      for (const point of trace) p.vertex(tx(point.t), mid - (point[key] / full) * (mid - top));
      p.endShape();
    };
    draw("volts", START * 1.05, Chalk.pink);
    draw("amps", TOP_AMPS * 1.05, Chalk.yellow);
    if (narrow) {
      words("capacitor voltage", left, y + 14, Chalk.pink, 13, p.LEFT);
      words("coil current", left, y + 40, Chalk.yellow, 13, p.LEFT);
    } else {
      words("capacitor voltage", left, y + 12, Chalk.pink, 13, p.LEFT);
      words("coil current", left + 160, y + 12, Chalk.yellow, 13, p.LEFT);
      words(still ? `the first ${SPAN} seconds` : `the last ${SPAN} seconds`, right, y + 12, Chalk.dim, 13, p.RIGHT);
    }
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      circuit(0, 0, W, 270);
      bars(40, 290, W - 80, 210);
      chart(0, 520, W, 320);
    } else {
      circuit(0, 0, 540, 240);
      bars(580, 10, 340, 230);
      chart(0, 250, W, 230);
    }
  };
});
