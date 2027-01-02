// Getting the message back: fast swings, a diode, and a capacitor that smooths. Physics in model.js.
// Nothing moves by itself: each chart shows six seconds at once and is redrawn when a setting changes.

const D = DetectorModel;
const set = { volts: 1, diode: "germanium", smooth: 0.3 };
const CHOICES = [["germanium", "Germanium diode"], ["silicon", "Silicon diode"], [null, "No diode"]];
const FULL = 3.3; // volts from the middle of a chart to its edge
let readouts;
let out = [];
let audio = null;

// The earpiece line played as sound. Time is squeezed about 600 times, so the message becomes a note you can hear
// and the fast swings left over become a hiss far above it
function hear() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const rate = audio.sampleRate, count = Math.floor(rate * 1.2);
    const buffer = audio.createBuffer(1, count, rate), data = buffer.getChannelData(0);
    const steady = out.slice(Math.round(2 / D.STEP), Math.round(4 / D.STEP));
    const mean = steady.reduce((a, b) => a + b, 0) / steady.length;
    for (let n = 0; n < count; n++) {
      const t = 2 + (((n / rate) * 300) % 2); // the message repeats every 2 seconds
      const edge = Math.min(1, n / (rate * 0.03), (count - n) / (rate * 0.03));
      data[n] = Math.max(-1, Math.min(1, ((out[Math.round(t / D.STEP)] ?? 0) - mean) / FULL)) * 0.6 * edge;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.start();
  } catch (e) {
    /* no sound available: the chart still shows it */
  }
}

function describe() {
  out = D.trace(set);
  readouts.set("k", set.diode ? `${D.KNEES[set.diode]} V` : "no diode");
  readouts.set("s", `${D.sound(set).toFixed(2)} V up and down`);
  readouts.set("c", `${Math.round(D.copy(set) * 100)} in 100`);
  readouts.set("r", `${(D.size(set.volts, 1.5)).toFixed(2)} V to ${(D.size(set.volts, 0.5)).toFixed(2)} V`);
  const say = document.getElementById("say");
  const text = D.say(set);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 540;
  let narrow = false;
  let buttons = [];

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    buttons.forEach((b, i) => { b.className = CHOICES[i][0] === set.diode ? "primary" : ""; b.setAttribute("aria-pressed", CHOICES[i][0] === set.diode); });
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A circuit: the signal goes through a diode to a capacitor and an earpiece side by side. Three charts over six seconds: the fast swings coming in, what is left after the diode, and the voltage at the earpiece beside the shape of the message. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { r: "Size of the swings", k: "The diode's step", s: "Sound at the earpiece", c: "How well it copies the message" });
    buttons = CHOICES.map(([kind, label]) => SimKit.button(document.getElementById("diodes"), { label, onClick: () => { set.diode = kind; changed(); } }));
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Middle size of the swings", min: 0.1, max: 2, step: 0.1, value: set.volts, unit: "V", digits: 1, onChange: (v) => { set.volts = v; changed(); } });
    SimKit.slider(controls, { label: "Smoothing time", min: 0.02, max: 2, step: 0.02, value: set.smooth, unit: "s", digits: 2, onChange: (v) => { set.smooth = v; changed(); } });
    const row = document.createElement("div");
    row.className = "buttons";
    stage.after(row);
    SimKit.button(row, { label: "Hear the earpiece", onClick: hear });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 900 : 540;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // The circuit: signal in, the diode, then the capacitor and the earpiece side by side
  function circuit(x, y, w, h) {
    const top = y + (narrow ? 62 : 150);
    const bottom = y + h - (narrow ? 34 : 150);
    const left = x + (narrow ? 60 : 40);
    const right = x + w - (narrow ? 70 : 50);
    const mid = left + (right - left) * (narrow ? 0.5 : 0.52);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    if (set.diode) CircuitParts.diode(p, left, top, mid, top);
    else CircuitParts.wire(p, [[left, top], [mid, top]]);
    CircuitParts.wire(p, [[mid, top], [right, top]]);
    CircuitParts.wire(p, [[left, bottom], [right, bottom]]);
    CircuitParts.capacitor(p, mid, top, mid, bottom);
    CircuitParts.earpiece(p, right, top, right, bottom);
    CircuitParts.dot(p, mid, top);
    CircuitParts.dot(p, mid, bottom);
    p.noFill();
    p.circle(left, top, 8);
    p.circle(left, bottom, 8);
    words("signal in", left - 6, bottom + (narrow ? 24 : 20), Chalk.blue, 12, p.LEFT);
    words(set.diode ? set.diode : "no diode", (left + mid) / 2, top - (narrow ? 30 : 24), Chalk.yellow, 12);
    words("capacitor", mid - (narrow ? 22 : 18), (top + bottom) / 2, Chalk.dim, 12, p.RIGHT);
    words("earpiece", right - (narrow ? 26 : 20), (top + bottom) / 2 + (narrow ? 44 : 34), Chalk.pink, 12, p.RIGHT);
  }

  // One chart: a title, a zero line, and a curve given as volts(t)
  function chart(x, y, w, h, title, color, volts, ghost, oneSided) {
    const left = x + 20;
    const right = x + w - 20;
    const top = y + (narrow ? 44 : 30);
    const bottom = y + h - 8;
    // A curve that never goes below zero gets the whole height, with zero at the bottom
    const mid = oneSided ? bottom - 2 : (top + bottom) / 2;
    const scale = (oneSided ? bottom - top - 2 : (bottom - top) / 2) / FULL;
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(left, mid, right, mid);
    const n = 900;
    if (ghost) {
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.drawingContext.setLineDash([6, 6]);
      p.beginShape();
      for (let k = 0; k <= n; k++) p.vertex(left + (k / n) * (right - left), mid - ghost((k / n) * D.SPAN) * scale);
      p.endShape();
      p.drawingContext.setLineDash([]);
    }
    p.noFill();
    p.stroke(color);
    p.strokeWeight(2);
    p.beginShape();
    for (let k = 0; k <= n; k++) p.vertex(left + (k / n) * (right - left), mid - Math.max(oneSided ? 0 : -FULL, Math.min(FULL, volts((k / n) * D.SPAN))) * scale);
    p.endShape();
    words(title, left, y + (narrow ? 20 : 14), color, 13, p.LEFT);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const at = (t) => out[Math.min(out.length - 1, Math.round(t / D.STEP))] ?? 0;
    const shape = (t) => D.size(set.volts, t);
    const rows = [
      [narrow ? "1. Coming in" : "1. Coming in from the tuned circuit", Chalk.blue, (t) => D.incoming(set.volts, t), shape, false],
      [narrow ? "2. After the diode" : "2. After the diode, before any smoothing", Chalk.yellow, (t) => D.afterDiode(set.volts, t, set.diode), null, Boolean(set.diode)],
      [narrow ? "3. At the earpiece (dashes: message)" : "3. At the earpiece (dashes: the message)", Chalk.pink, at, shape, Boolean(set.diode)],
    ];
    if (narrow) {
      circuit(0, 0, W, 210);
      rows.forEach(([title, color, volts, ghost, one], i) => chart(0, 222 + i * 226, W, 220, title, color, volts, ghost, one));
    } else {
      circuit(0, 0, 300, H);
      rows.forEach(([title, color, volts, ghost, one], i) => chart(300, 6 + i * 178, 660, 172, title, color, volts, ghost, one));
    }
  };
});
