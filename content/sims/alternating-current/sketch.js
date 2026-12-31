// Turning coil: a coil turning in a magnet, and the alternating voltage it makes. The physics is in model.js.

const A = AcModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WINDOW = 4; // seconds across the chart
const set = { hertz: 0.75, turns: 300, swap: false, hand: 0 };
let clock = 0;
let readouts;

// With reduced motion the coil is turned by hand: the slider's angle stands in for the time
const now = () => (still ? set.hand / 360 / set.hertz : clock);
const millivolts = (v) => `${(v * 1000).toFixed(0)} mV`;

function describe() {
  const top = A.peak(set.turns, set.hertz);
  readouts.set("f", `${set.hertz.toFixed(2)} Hz`);
  readouts.set("t", `${A.period(set.hertz).toFixed(2)} s`);
  readouts.set("p", millivolts(top));
  readouts.set("v", millivolts(A.voltage(set.turns, set.hertz, now(), set.swap)));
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
    if (still) p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A coil seen end on, turning between the poles of a magnet, joined to a lamp, with a chart of the voltage against time. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Frequency", t: "Time for one cycle", p: "Peak voltage", v: "Voltage now" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Turning speed", min: 0.25, max: 1.5, step: 0.25, value: set.hertz, unit: "turns a second", digits: 2, onChange: (v) => {
      // Keep the coil where it is when the speed changes, so the picture does not jump
      clock = (clock * set.hertz) / v;
      set.hertz = v;
      changed();
    } });
    SimKit.slider(controls, { label: "Turns on the coil", min: 50, max: 500, step: 50, value: set.turns, unit: "turns", digits: 0, onChange: (v) => { set.turns = v; changed(); } });
    if (still) SimKit.slider(controls, { label: "Turn the coil by hand", min: 0, max: 360, step: 15, value: 0, unit: "°", digits: 0, onChange: (v) => { set.hand = v; changed(); } });
    SimKit.checkbox(document.getElementById("parts"), { label: "Swap the connections every half turn", checked: false, onChange: (on) => {
      set.swap = on;
      document.getElementById("say").textContent = on ? "With the swap, the voltage still rises and falls but never turns around." : "The voltage swings one way and then the other, once each turn.";
      changed();
    } });
    document.getElementById("say").textContent = still ? "Motion is reduced, so turn the coil with the slider. The chart shows the whole pattern." : "The voltage swings one way and then the other, once each turn.";
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 820 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
    p.redraw();
  };

  function scene(x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const pole = narrow ? 56 : 70;
    const gap = Math.min(w - 2 * pole - 30, 300);
    const tall = h - 50;
    const left = cx - gap / 2;
    const right = cx + gap / 2;
    p.noStroke();
    p.fill(Chalk.pink);
    p.rect(left - pole, cy - tall / 2, pole, tall, 6);
    p.fill(Chalk.blue);
    p.rect(right, cy - tall / 2, pole, tall, 6);
    words("N", left - pole / 2, cy, Chalk.board, 24);
    words("S", right + pole / 2, cy, Chalk.board, 24);
    for (let i = 0; i < 5; i++) {
      const ly = cy - tall / 2 + ((i + 0.5) / 5) * tall;
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.line(left + 6, ly, right - 6, ly);
      const ax = left + gap * 0.1;
      p.line(ax, ly, ax - 8, ly - 5);
      p.line(ax, ly, ax - 8, ly + 5);
    }
    // The coil seen end on: an arm with a wire end on each side
    const angle = A.angleAt(set.hertz, now());
    const reach = Math.min(gap / 2 - 30, tall / 2 - 14);
    const ax = Math.cos(angle) * reach;
    const ay = -Math.sin(angle) * reach;
    p.stroke(Chalk.yellow);
    p.strokeWeight(5);
    p.line(cx - ax, cy - ay, cx + ax, cy + ay);
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.circle(cx + ax, cy + ay, 22);
    p.circle(cx - ax, cy - ay, 22);
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(cx, cy, 9);
    words(`coil, ${set.turns} turns`, cx, y + h - (narrow ? 14 : 10), Chalk.yellow, 13);
  }

  function lamp(x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2 - 6;
    const volts = A.voltage(set.turns, set.hertz, now(), set.swap);
    const part = volts / A.peak(500, 1.5);
    // The glow follows the power, which goes as the voltage squared, so it is bright twice in each turn
    const glow = p.color(Chalk.yellow);
    p.noStroke();
    for (let ring = 4; ring >= 1; ring--) {
      glow.setAlpha(Math.min(60, 10 + 220 * part * part));
      p.fill(glow);
      p.circle(cx, cy, 34 + ring * 14);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.circle(cx, cy, 34);
    p.line(cx - 9, cy - 9, cx + 9, cy + 9);
    p.line(cx - 9, cy + 9, cx + 9, cy - 9);
    p.noFill();
    p.line(cx - 17, cy, x + 20, cy);
    p.line(cx + 17, cy, x + w - 20, cy);
    // Which way the current is going through the lamp right now
    const count = Math.min(3, Math.ceil(Math.abs(part) * 6 - 0.05));
    const way = Math.sign(volts);
    for (let i = 0; i < count; i++) {
      const ax = x + 30 + i * 26;
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, ax + (way > 0 ? 0 : 20), cy - 16, way * 20, 0, Chalk.pink);
      p.pop();
    }
    words("lamp", cx, cy + (narrow ? 62 : 54), Chalk.chalk, 13);
    words(count === 0 ? "no current this instant" : way > 0 ? "current this way" : "current that way", cx, y + (narrow ? 18 : 14), Chalk.pink, 13);
  }

  function chart(x, y, w, h) {
    const left = x + (narrow ? 20 : 30);
    const right = x + w - 20;
    const top = y + (narrow ? 44 : 34);
    const bottom = y + h - (narrow ? 34 : 26);
    const mid = (top + bottom) / 2;
    const full = A.peak(500, 1.5) * 1.05;
    const tx = (t) => left + (t / WINDOW) * (right - left);
    const vy = (v) => mid - (v / full) * (mid - top);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, mid, right, mid);
    p.line(left, top, left, bottom);
    for (let t = 0; t <= WINDOW; t++) {
      p.stroke(Chalk.dim);
      p.line(tx(t), mid - 4, tx(t), mid + 4);
      words(`${t} s`, tx(t), bottom + (narrow ? 18 : 14), Chalk.dim, 12);
    }
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let i = 0; i <= 400; i++) {
      const t = (i / 400) * WINDOW;
      p.vertex(tx(t), vy(A.voltage(set.turns, set.hertz, t, set.swap)));
    }
    p.endShape();
    // Where the coil is on the curve right now
    const t = ((now() % WINDOW) + WINDOW) % WINDOW;
    p.stroke(Chalk.pink);
    p.strokeWeight(3);
    p.fill(Chalk.board);
    p.circle(tx(t), vy(A.voltage(set.turns, set.hertz, t, set.swap)), 13);
    // One cycle, marked from the start
    const cycle = A.period(set.hertz) / (set.swap ? 2 : 1);
    p.stroke(Chalk.blue);
    p.strokeWeight(2);
    p.line(tx(0), top - 6, tx(cycle), top - 6);
    p.line(tx(0), top - 11, tx(0), top - 1);
    p.line(tx(cycle), top - 11, tx(cycle), top - 1);
    words("one cycle", tx(cycle) + 8, top - 6, Chalk.blue, 12, p.LEFT);
    words("voltage across the coil", right, y + (narrow ? 14 : 10), Chalk.yellow, 13, p.RIGHT);
  }

  p.draw = () => {
    if (!still) {
      clock += Math.min(p.deltaTime, 100) / 1000;
      if (p.frameCount % 6 === 0) describe();
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      scene(0, 0, W, 300);
      lamp(60, 310, W - 120, 170);
      chart(0, 500, W, 320);
    } else {
      scene(0, 0, 560, 240);
      lamp(600, 20, 320, 200);
      chart(0, 250, W, 230);
    }
  };
});
