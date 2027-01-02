// The radio bench: a crystal radio you can tune, take apart, and listen to.
// All the physics is in model.js. This file draws it and makes the sound.

const M = RadioModel;
const setup = { ...M.DEFAULTS };
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PARTS = [
  ["antenna", "Antenna wire"],
  ["ground", "Ground wire"],
  ["coil", "Coil"],
  ["capacitor", "Tuning capacitor"],
  ["diode", "Diode"],
  ["earpiece", "Earpiece"],
];

let readouts;
let sound = null; // { context, node, send }
let starting = null; // the one start of the sound, which every press waits for
let listening = false; // what the last press asked for
let listenButton;
const CURVE = 600; // points along the dial: 2 kHz apart, finer than the sharpest peak
let cache = null; // what the model says for the setup as it stands

// Work the model out once per change, not once per frame
function state() {
  const key = JSON.stringify(setup);
  if (cache && cache.key === key) return cache;
  const load = M.loading(setup);
  const base = M.carriers(setup, load);
  const settled = M.detector(setup, 1).settle(base);
  const curve = [];
  for (let i = 0; i <= CURVE; i++) curve.push(M.gain(setup, 500e3 + (i / CURVE) * 1200e3, load));
  cache = { key, load, base, settled, curve, tuned: M.tunedTo(setup), top: base.indexOf(Math.max(...base)) };
  return cache;
}

function changed() {
  cache = null;
  if (sound) sound.send({ setup });
  describe();
  if (window.radioRedraw) window.radioRedraw();
}

const nice = (volts) => (volts >= 1 ? `${volts.toFixed(2)} V` : volts >= 1e-3 ? `${(volts * 1e3).toFixed(volts >= 0.1 ? 0 : 1)} mV` : `${(volts * 1e6).toFixed(0)} µV`);
// A good earpiece in a quiet room can be heard down to a few trillionths of a watt
const FAINTEST = 1e-11;
const niceWatts = (w) => (w >= 1e-6 ? `${(w * 1e6).toFixed(1)} µW` : w >= 1e-9 ? `${(w * 1e9).toFixed(1)} nW` : w >= FAINTEST ? `${(w * 1e12).toFixed(0)} pW` : "too small to hear");

// Which station the earpiece is giving, in words. A station counts when its sound stands clear of the others
function hearing(s) {
  if (!setup.earpiece) return "nothing: no earpiece";
  if (!setup.diode) return "nothing: no diode";
  if (!setup.coil) return "nothing: no coil";
  if ((s.settled * s.settled) / M.EAR_OHMS < FAINTEST) return "nothing yet";
  const order = s.base.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const names = order.filter(([v]) => v > order[0][0] * 0.35).map(([, i]) => M.STATIONS[i].name);
  return names.length > 1 ? `${names.join(" and ")} at once` : names[0];
}

function describe() {
  const s = state();
  readouts.set("tuned", s.tuned ? `${Math.round(s.tuned / 1e3)} kHz` : "nothing: no coil");
  readouts.set("hear", hearing(s));
  readouts.set("coil", nice(s.base[s.top]));
  readouts.set("power", setup.earpiece ? niceWatts((s.settled * s.settled) / M.EAR_OHMS) : "none");
}

// ---- Sound -------------------------------------------------------------------------------------------------------

// The loop both sound paths run. A real earpiece is far quieter on a weak station than this: loudness here grows
// with the square root of the real voltage, so the faint ones can still be heard
function soundLoop(model) {
  let base = [0, 0, 0];
  let det = null;
  let on = false;
  let t = 0;
  let mean = 0;
  let power = 1; // starts high so the sound fades in rather than bursting in
  const now = [0, 0, 0];
  return {
    set(next, rate) {
      const volts = det ? det.volts() : 0;
      base = model.carriers(next);
      det = model.detector(next, rate, volts);
      on = next.earpiece;
    },
    fill(out, rate) {
      for (let i = 0; i < out.length; i++) {
        t += 1 / rate;
        const v = det ? det.step(model.amplitudes(base, t, now)) : 0;
        mean += (v - mean) * 0.002;
        const swing = v - mean;
        power += (swing * swing - power) * 0.0002;
        const size = Math.sqrt(power);
        const sample = on && size > 1e-5 ? (swing / size) * 0.22 * Math.min(1, Math.sqrt(size / 0.3)) : 0;
        out[i] = Math.max(-1, Math.min(1, sample));
      }
      return t;
    },
  };
}

async function startSound() {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  // Safari starts sound only in answer to the press itself, so ask before anything is waited for
  context.resume().catch(() => {});
  let node;
  let send;
  try {
    // Off the page's own thread, so the picture can't make the sound stutter
    const source = `${radioModel.toString()}\n${soundLoop.toString()}
      registerProcessor("radio", class extends AudioWorkletProcessor {
        constructor() {
          super();
          this.loop = soundLoop(radioModel());
          this.port.onmessage = ({ data }) => this.loop.set(data.setup, sampleRate);
        }
        process(inputs, outputs) {
          this.loop.fill(outputs[0][0], sampleRate);
          return true;
        }
      });`;
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    await context.audioWorklet.addModule(url);
    node = new AudioWorkletNode(context, "radio", { numberOfInputs: 0, outputChannelCount: [1] });
    send = (message) => node.port.postMessage(message);
  } catch (e) {
    // Where that isn't allowed, make the sound on the page's thread
    const loop = soundLoop(M);
    node = context.createScriptProcessor(2048, 0, 1);
    node.onaudioprocess = (event) => loop.fill(event.outputBuffer.getChannelData(0), context.sampleRate);
    send = ({ setup: next }) => loop.set(next, context.sampleRate);
  }
  send({ setup });
  node.connect(context.destination);
  sound = { context, node, send };
}

function showListening() {
  listenButton.textContent = listening ? "Stop the sound" : "Listen";
  listenButton.setAttribute("aria-pressed", String(listening));
}

// The button follows the press, not the browser's sound, which can take a moment to say it is running
async function toggleSound() {
  listening = !listening;
  showListening();
  try {
    starting ??= startSound();
    await starting;
    await (listening ? sound.context.resume() : sound.context.suspend());
  } catch (e) {
    /* no sound available: the pictures still show what the earpiece gets */
    starting = null;
    listening = false;
    showListening();
  }
}

// ---- Keeping the radio ---------------------------------------------------------------------------------------------
// Inside a lesson, the page around this frame keeps the radio in the learner's notebook, where it can go into their
// portfolio, and hands its settings back next time so it opens still working. Nothing is kept until the page has
// said what was there before.
const RANGES = { picofarads: [20, 365], turns: [30, 100], meters: [1, 30] };
let restored = false;

function radioInWords() {
  const s = state();
  const out = PARTS.filter(([key]) => !setup[key]).map(([, label]) => label.toLowerCase());
  return [
    `Tuned to ${s.tuned ? `${Math.round(s.tuned / 1e3)} kHz` : "nothing"}. In the earpiece: ${hearing(s)}.`,
    `Coil of ${setup.turns} turns, tuning capacitor at ${setup.picofarads} pF, antenna wire ${setup.meters} m long${setup.diode ? `, ${setup.diode} diode` : ""}.`,
    out.length ? `Left out: ${out.join(", ")}.` : "Every part is in place. No battery.",
  ].join("\n");
}

function keeping(sliders, boxes, silicon) {
  if (window.parent === window) return;
  const kept = document.getElementById("kept");
  const tell = (text) => { kept.textContent = text; };
  // The button appears once the page has answered, so a page that can't keep anything never shows a dead button
  const button = SimKit.button(document.getElementById("buttons"), { label: "Keep my radio", onClick: () => {
    tell("Keeping your radio…");
    const { picofarads, turns, meters, antenna, ground, coil, capacitor, earpiece } = setup;
    window.parent.postMessage({ sim: "keep", name: "My radio with no battery", text: radioInWords(), state: { picofarads, turns, meters, antenna, ground, coil, capacitor, earpiece, diode: setup.diode || "none" } }, location.origin);
  } });
  button.style.display = "none";
  window.addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
    if (e.data.sim === "restore") {
      restored = true;
      button.style.display = "";
      const s = e.data.state;
      if (!e.data.found || !s || typeof s !== "object") return;
      for (const [key, [low, high]] of Object.entries(RANGES)) {
        if (typeof s[key] === "number" && s[key] >= low && s[key] <= high) { setup[key] = Math.round(s[key]); sliders[key].set(setup[key]); }
      }
      for (const key of ["antenna", "ground", "coil", "capacitor", "earpiece"]) {
        if (typeof s[key] === "boolean") { setup[key] = s[key]; boxes[key].input.checked = s[key]; }
      }
      if (["germanium", "silicon", "none"].includes(s.diode)) {
        setup.diode = s.diode === "none" ? null : s.diode;
        boxes.diode.input.checked = s.diode !== "none";
        if (s.diode !== "none") silicon.input.checked = s.diode === "silicon";
      }
      changed();
      tell("Your radio from last time is back, as you left it.");
    }
    if (e.data.sim === "kept") tell(!e.data.ok ? "That didn't keep. Try again in a moment." : e.data.saved ? "Kept in your notebook. From there you can put it in your portfolio, and it opens still working." : "Sign in to keep your radio in your notebook.");
  });
}

// ---- Picture -----------------------------------------------------------------------------------------------------

new p5((p) => {
  let stage;
  let W = 960;
  let H = 640;
  let narrow = false;

  const dashed = (on) => p.drawingContext.setLineDash(on ? [6, 6] : []);
  const words = (text, x, y, color, size = 15, alignX = p.LEFT, alignY = p.BASELINE) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.25 : size); // a phone shows the picture smaller, so its words are drawn larger
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };

  // The dial: the stations in the air, and how much of each the coil and capacitor let build up
  function dial(x, y, w, h, s) {
    const left = x + 10;
    const right = x + w - 10;
    const floor = y + h - 24;
    const at = (hz) => left + ((hz - 500e3) / 1200e3) * (right - left);
    words(narrow ? "Three stations. Drag here to tune." : "In the air: three stations. Drag along the dial to tune. The curve is what your coil and capacitor let build up.", x, y + 14, Chalk.yellow, 15);
    if (narrow) words("The curve: what your coil and capacitor let build up", x, y + 32, Chalk.dim, 13);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, floor, right, floor);
    for (let khz = 500; khz <= 1700; khz += 100) {
      p.stroke(Chalk.dim);
      p.line(at(khz * 1e3), floor, at(khz * 1e3), floor + 5);
      if (narrow ? khz % 400 === 100 : khz !== 1600) words(khz === 1700 ? "1700 kHz" : `${khz}`, at(khz * 1e3), floor + 20, Chalk.dim, 13, khz === 1700 ? p.RIGHT : p.CENTER);
    }
    const tall = h - (narrow ? 84 : 76);
    const strongest = Math.max(...M.STATIONS.map((st) => st.field));
    M.STATIONS.forEach((st) => {
      const top = floor - tall * Math.sqrt(st.field / strongest);
      p.stroke(Chalk.blue);
      p.strokeWeight(4);
      p.line(at(st.hz), floor, at(st.hz), top);
      words(st.name, at(st.hz), top - 6, Chalk.blue, 14, p.CENTER);
    });
    const peak = Math.max(...s.curve, 1e-9);
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    s.curve.forEach((g, i) => p.vertex(left + (i / CURVE) * (right - left), floor - (tall * g) / Math.max(peak, 1)));
    p.endShape();
    if (s.tuned > 500e3 && s.tuned < 1700e3) {
      p.fill(Chalk.yellow);
      p.noStroke();
      p.triangle(at(s.tuned), floor + 2, at(s.tuned) - 6, floor + 11, at(s.tuned) + 6, floor + 11);
    }
  }

  // The circuit, with each part there or taken out
  function circuit(x, y, w, h) {
    const T = y + h * 0.36;
    const B = y + h * 0.8;
    const xa = x + w * 0.07;
    const x1 = x + w * 0.24;
    const x2 = x + w * 0.42;
    const x3 = x + w * 0.52;
    const x4 = x + w * 0.7;
    const x5 = x + w * 0.8;
    const x6 = x + w * 0.94;
    const part = (there, draw) => {
      p.stroke(there ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(there ? 2.5 : 1.5);
      dashed(!there);
      draw();
      dashed(false);
    };
    const name = (text, there, tx, ty, align = p.CENTER) => words(there ? text : `${text}: out`, tx, ty, there ? Chalk.chalk : Chalk.pink, 14, align);

    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    CircuitParts.wire(p, [[xa, T], [x3, T]]);
    CircuitParts.wire(p, [[x4, T], [x6, T]]);
    CircuitParts.wire(p, [[xa, B], [x6, B]]);
    [[x1, T], [x2, T], [x5, T], [x1, B], [x2, B], [x5, B]].forEach(([dx, dy]) => CircuitParts.dot(p, dx, dy));

    part(setup.antenna, () => CircuitParts.antenna(p, xa, T, h * 0.3));
    name("antenna", setup.antenna, xa + 22, y + h * 0.12, p.LEFT);
    part(setup.ground, () => {
      p.line(xa, T, xa, T);
      CircuitParts.ground(p, xa, B);
    });
    name("ground", setup.ground, xa + 20, B + (narrow ? 44 : 26), p.LEFT);
    part(setup.coil, () => CircuitParts.coil(p, x1, T, x1, B, { size: (B - T) * 0.7 }));
    name("coil", setup.coil, x1 + 16, B + 22, p.RIGHT);
    part(setup.capacitor, () => CircuitParts.capacitor(p, x2, T, x2, B, { variable: true }));
    name("capacitor", setup.capacitor, x2 - 20, B + 22, p.LEFT);
    part(!!setup.diode, () => CircuitParts.diode(p, x3, T, x4, T));
    name(setup.diode === "silicon" ? "silicon diode" : "diode", !!setup.diode, (x3 + x4) / 2, T - 20);
    part(setup.earpiece, () => CircuitParts.earpiece(p, x5, T, x5, B));
    name("earpiece", setup.earpiece, x5 + (narrow ? 14 : 0), B + 22);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    CircuitParts.resistor(p, x6, T, x6, B, Math.min(48, (B - T) * 0.6));
    words(narrow ? "resistor" : "resistor: lets the", x6 + (narrow ? 0 : 6), narrow ? T - 10 : y + h * 0.12, Chalk.chalk, 14, p.RIGHT);
    if (!narrow) words("earpiece empty", x6 + 6, y + h * 0.12 + 18, Chalk.chalk, 14, p.RIGHT);
  }

  // One strip of an oscilloscope: values from -1 to 1 (or 0 to 1) drawn across a box
  function strip(x, y, w, h, title, note, values, color, oneWay) {
    words(title, x, y + 14, Chalk.yellow, 15);
    words(note, x, y + 32, Chalk.dim, 13);
    const top = y + 42;
    const tall = h - 50;
    const zero = oneWay ? top + tall - 6 : top + tall / 2;
    const reach = oneWay ? tall - 14 : tall / 2 - 4;
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    p.noFill();
    p.rect(x, top, w, tall, 6);
    p.stroke(Chalk.dim);
    p.line(x, zero, x + w, zero);
    p.stroke(color);
    p.strokeWeight(1.6);
    p.beginShape();
    values.forEach((v, i) => p.vertex(x + (i / (values.length - 1)) * w, zero - v * reach));
    p.endShape();
  }

  // What is on the coil, what the diode passes, and what the earpiece gets, over the same 12 thousandths of a second
  function traces(x, y, w, h, s, t0) {
    const N = 900;
    const span = 0.012;
    const swings = 36; // carrier swings drawn across the strip; the real number is thousands
    const ref = M.STATIONS[s.top].hz;
    const det = M.detector(setup, N / span);
    const now = [];
    for (let i = -N; i < 0; i++) det.step(M.amplitudes(s.base, t0 + (i / N) * span, now));
    const coil = [];
    const one = [];
    const ear = [];
    for (let i = 0; i < N; i++) {
      const t = t0 + (i / N) * span;
      M.amplitudes(s.base, t, now);
      let v = 0;
      for (let k = 0; k < now.length; k++) v += now[k] * Math.cos(2 * Math.PI * swings * (M.STATIONS[k].hz / ref) * (i / N));
      const out = det.step(now);
      coil.push(v);
      one.push(M.diodeCurrent(setup.coil ? setup : { ...setup, diode: null }, v - out));
      ear.push(setup.earpiece ? out : 0);
    }
    const peak = (list) => Math.max(1e-12, ...list.map(Math.abs));
    const pc = Math.max(peak(coil), 1e-4);
    const po = peak(one);
    const pe = Math.max(peak(ear), 1e-4);
    const strips = [
      ["1. On the coil", `with its sound, up to ${nice(peak(coil))}`, coil.map((v) => v / pc), Chalk.blue, false],
      ["2. After the diode", po > 1e-11 ? "one way only, in bursts" : "nothing gets through", one.map((v) => Math.max(0, v) / Math.max(po, 1e-11)), Chalk.pink, true],
      ["3. In the earpiece", setup.earpiece ? `the sound, up to ${nice(peak(ear))}` : "no earpiece", ear.map((v) => v / pe), Chalk.green, true],
    ];
    strips.forEach(([title, note, values, color, oneWay], i) => {
      if (narrow) strip(x, y + (i * h) / 3, w, h / 3 - 8, title, note, values, color, oneWay);
      else strip(x + (i * w) / 3, y, w / 3 - 14, h, title, note, values, color, oneWay);
    });
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.parent(stage);
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "The stations in the air, the radio's circuit, and the signal at three points in it. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), {
      tuned: "Tuned to", hear: "You hear", coil: "Carrier on the coil, before its sound", power: "Power into the earpiece",
    });
    const controls = document.getElementById("controls");
    const sliders = {};
    const boxes = {};
    sliders.picofarads = SimKit.slider(controls, {
      label: "Tuning capacitor", min: 20, max: 365, step: 1, value: setup.picofarads, unit: "pF", digits: 0,
      onChange: (v) => { setup.picofarads = v; changed(); },
    });
    sliders.turns = SimKit.slider(controls, {
      label: "Turns on the coil", min: 30, max: 100, step: 1, value: setup.turns, unit: "turns", digits: 0,
      onChange: (v) => { setup.turns = v; changed(); },
    });
    sliders.meters = SimKit.slider(controls, {
      label: "Antenna wire", min: 1, max: 30, step: 1, value: setup.meters, unit: "m", digits: 0,
      onChange: (v) => { setup.meters = v; changed(); },
    });
    const parts = document.getElementById("parts");
    PARTS.forEach(([key, label]) => {
      boxes[key] = SimKit.checkbox(parts, {
        label, checked: true,
        onChange: (inPlace) => {
          setup[key] = key === "diode" ? (inPlace ? (silicon.value() ? "silicon" : "germanium") : null) : inPlace;
          changed();
        },
      });
    });
    const silicon = SimKit.checkbox(parts, {
      label: "Use a silicon diode", checked: false,
      onChange: (yes) => { if (setup.diode) setup.diode = yes ? "silicon" : "germanium"; changed(); },
    });
    listenButton = SimKit.button(document.getElementById("buttons"), { label: "Listen", primary: true, onClick: toggleSound });
    listenButton.setAttribute("aria-pressed", "false");
    // Or start with a wire, a coil, and an earpiece, and put the rest in one at a time, hearing what each one changes
    const ORDERED = [["diode", "Now the diode. Without it the earpiece could not follow the sound."], ["ground", "Now the ground wire. It gives the antenna's current somewhere to go."], ["capacitor", "Now the tuning capacitor. Turn it and pick your station."]];
    const place = (key, inPlace) => { boxes[key].input.checked = inPlace; boxes[key].input.dispatchEvent(new Event("change", { bubbles: true })); };
    const told = document.getElementById("kept");
    let step = null;
    const build = SimKit.button(document.getElementById("buttons"), { label: "Build it part by part", onClick: () => {
      if (step === null || step >= ORDERED.length) {
        step = 0;
        ["antenna", "coil", "earpiece"].forEach((key) => place(key, true));
        ORDERED.forEach(([key]) => place(key, false));
        told.textContent = "A wire, a coil, and an earpiece. Press Listen: you hear nothing. What is missing?";
      } else {
        const [key, say] = ORDERED[step];
        step += 1;
        place(key, true);
        told.textContent = say;
      }
      build.textContent = step < ORDERED.length ? "Add the next part" : "Build it again";
    } });
    keeping(sliders, boxes, silicon);
    turnDial(canvas.elt, sliders.picofarads);
    describe();
    window.radioRedraw = () => p.redraw();
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  // The dial drawing is a control too: drag along it and the capacitor turns until the radio is tuned there
  function turnDial(canvas, slider) {
    let holding = null;
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * W) / box.width };
    };
    const span = () => ({ left: narrow ? 26 : 30, right: W - (narrow ? 26 : 30), top: 8, bottom: narrow ? 208 : 178 });
    const on = (point) => setup.coil && setup.capacitor && point.y >= span().top && point.y <= span().bottom;
    const turn = (point) => {
      const { left, right } = span();
      const hz = 500e3 + Math.max(0, Math.min(1, (point.x - left) / (right - left))) * 1200e3;
      let best = setup.picofarads, off = Infinity;
      for (let pf = RANGES.picofarads[0]; pf <= RANGES.picofarads[1]; pf++) {
        const miss = Math.abs(M.tunedTo({ ...setup, picofarads: pf }) - hz);
        if (miss < off) [best, off] = [pf, miss];
      }
      setup.picofarads = best;
      slider.set(best);
      changed();
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && on(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !on(at(e))) return;
      holding = e.pointerId;
      canvas.setPointerCapture(holding);
      turn(at(e));
    });
    canvas.addEventListener("pointermove", (e) => { if (e.pointerId === holding) turn(at(e)); });
    const lift = () => { holding = null; };
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointercancel", lift);
  }

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 1016 : 640;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const s = state();
    // With reduced motion the strips hold still on one moment of the tune
    const t0 = still ? 0.05 : p.millis() / 1000;
    if (narrow) {
      dial(16, 8, W - 32, 200, s);
      circuit(8, 216, W - 16, 250);
      traces(16, 486, W - 32, 524, s, t0);
    } else {
      dial(20, 8, W - 40, 170, s);
      circuit(20, 186, W - 40, 220);
      traces(20, 420, W - 26, 212, s, t0);
    }
  };
});
