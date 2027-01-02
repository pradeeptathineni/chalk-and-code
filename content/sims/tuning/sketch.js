// Tuning: three signals push on one ringing circuit; the capacitor picks which one builds up. Physics in model.js.

const T = TuningModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LOW = 0.2; // hertz at the left of the dial
const HIGH = 1.4;
const SPAN = 12; // seconds across the chart
const set = { millifarads: 5, ohms: 4 };
let clock = 0;
let readouts;

const farads = () => set.millifarads / 1000;

let audio = null;
// The loop's current played about 500 times faster, so the three signals are three notes
function hear() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const rate = audio.sampleRate, count = Math.floor(rate * 1.5);
    const buffer = audio.createBuffer(1, count, rate), data = buffer.getChannelData(0);
    for (let n = 0; n < count; n++) {
      const edge = Math.min(1, n / (rate * 0.03), (count - n) / (rate * 0.03));
      data[n] = Math.max(-1, Math.min(1, (T.loopCurrent((n / rate) * 500, farads(), set.ohms) * set.ohms) / 1.6)) * 0.6 * edge;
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
  const best = T.strongest(farads(), set.ohms);
  readouts.set("f", `${T.ringsAt(farads()).toFixed(2)} Hz`);
  readouts.set("s", best.share < 0.3 ? "none of them, clearly" : best.lead < 1.3 ? "two of them, about equally" : `the one at ${best.hertz} Hz, ${best.lead >= 10 ? Math.round(best.lead) : best.lead.toFixed(1)} times the next`);
  readouts.set("b", `${T.bandwidth(set.ohms).toFixed(2)} Hz wide`);
  const say = document.getElementById("say");
  const text = best.share > 0.9 && best.lead > 5 ? `Tuned in. The circuit rings in time with the ${best.hertz} Hz signal, and the line below is almost that signal alone.` : best.share > 0.5 ? "Close. One signal is building up, but it is not alone yet." : best.share > 0.3 && best.lead < 1.3 ? "Two signals are getting through about equally. The hill is too wide to keep them apart." : "Between stations. No signal is in time with the circuit, so none builds up.";
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A dial of frequencies with three signals marked on it and a curve for how strongly the circuit answers each frequency. Below it, a chart of the current in the circuit against time. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Circuit rings at", s: "Getting through best", b: "It lets through a band" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Tuning capacitor", min: 1, max: 10, step: 0.05, value: set.millifarads, unit: "mF", digits: 2, onChange: (v) => { set.millifarads = v; changed(); } });
    SimKit.slider(controls, { label: "Resistance in the loop", min: 1, max: 20, step: 1, value: set.ohms, unit: "Ω", digits: 0, onChange: (v) => { set.ohms = v; changed(); } });
    const row = document.createElement("div");
    row.className = "buttons";
    controls.after(row);
    SimKit.button(row, { label: "Hear what gets through", onClick: hear });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 720 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // The dial: the three signals as posts, the circuit's answer as a curve, and how much of each gets through
  function dial(x, y, w, h) {
    const left = x + 30;
    const right = x + w - 30;
    const top = y + (narrow ? 104 : 74);
    const bottom = y + h - (narrow ? 40 : 30);
    const fx = (hertz) => left + ((hertz - LOW) / (HIGH - LOW)) * (right - left);
    const sy = (share) => bottom - share * (bottom - top);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, bottom, right, bottom);
    for (let tick = LOW; tick <= HIGH + 1e-9; tick += 0.2) {
      p.stroke(Chalk.dim);
      p.line(fx(tick), bottom, fx(tick), bottom + 5);
      if (!narrow || Math.round(tick * 10) % 4 === 2) words(`${tick.toFixed(1)}${narrow ? " Hz" : ""}`, fx(tick), bottom + (narrow ? 22 : 16), Chalk.dim, 12);
    }
    if (!narrow) words("Hz", right + 18, bottom + 16, Chalk.dim, 12);
    for (const hertz of T.STATIONS) {
      // The whole signal, faint, and the part of it that builds up in the circuit, solid
      p.stroke(Chalk.dim);
      p.strokeWeight(narrow ? 10 : 8);
      p.strokeCap(p.SQUARE);
      p.line(fx(hertz), bottom, fx(hertz), top);
      p.stroke(Chalk.blue);
      p.line(fx(hertz), bottom, fx(hertz), sy(T.share(hertz, farads(), set.ohms)));
      p.strokeCap(p.ROUND);
      words(`${hertz}`, fx(hertz), top - (narrow ? 16 : 12), Chalk.blue, 13);
    }
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let k = 0; k <= 600; k++) {
      const hertz = LOW + (k / 600) * (HIGH - LOW);
      p.vertex(fx(hertz), sy(T.share(hertz, farads(), set.ohms)));
    }
    p.endShape();
    // A pointer under the dial where the circuit rings
    const at = fx(Math.max(LOW, Math.min(HIGH, T.ringsAt(farads()))));
    p.noStroke();
    p.fill(Chalk.yellow);
    p.triangle(at, bottom + 2, at - 7, bottom + 12, at + 7, bottom + 12);
    words("Three signals in the air", left, y + 12, Chalk.blue, 13, p.LEFT);
    words(narrow ? "The curve: the circuit's answer" : "The curve: how strongly the circuit answers each frequency", left, y + (narrow ? 38 : 30), Chalk.yellow, 13, p.LEFT);
  }

  // The current in the loop against time: all three signals, each as strong as the circuit lets it be
  function chart(x, y, w, h) {
    const left = x + 30;
    const right = x + w - 30;
    const top = y + 34;
    const bottom = y + h - 14;
    const mid = (top + bottom) / 2;
    const full = (1 / set.ohms) * 1.6;
    const start = still ? 0 : clock;
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, mid, right, mid);
    p.noFill();
    p.stroke(Chalk.pink);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let k = 0; k <= 480; k++) {
      const t = start + (k / 480) * SPAN;
      p.vertex(left + (k / 480) * (right - left), mid - Math.max(-1, Math.min(1, T.loopCurrent(t, farads(), set.ohms) / full)) * (mid - top));
    }
    p.endShape();
    words("current in the circuit", left, y + 12, Chalk.pink, 13, p.LEFT);
    words(`${SPAN} seconds`, right, y + 12, Chalk.dim, 13, p.RIGHT);
  }

  p.draw = () => {
    if (!still) clock += Math.min(p.deltaTime, 100) / 1000;
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      dial(0, 0, W, 380);
      chart(0, 400, W, 320);
    } else {
      dial(0, 0, W, 250);
      chart(0, 260, W, 220);
    }
  };
});
