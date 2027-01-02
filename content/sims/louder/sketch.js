// Louder: one transistor after the crystal set's detector. Physics in model.js.
// Nothing moves by itself: the picture is redrawn when a setting changes. Sound plays only when asked for.

const M = LouderModel;
const set = { gain: 100, rest: 7.5e-6, signal: 3e-6 };
let readouts;
let audio = null;

function describe() {
  const power = M.power(set);
  readouts.set("i", M.tidy(power.in, "W"));
  readouts.set("o", M.tidy(power.out, "W"));
  readouts.set("b", M.tidy(power.battery, "W"));
  const say = document.getElementById("say");
  const text = M.say(set);
  if (say.textContent !== text) say.textContent = text;
}

// Play a little over a second of a 440 hertz tone with the wave's real shape.
// Both sounds use one scale, so what goes in really is that much quieter than what comes out.
function play(which) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const rate = audio.sampleRate;
    const count = Math.floor(rate * 1.2);
    const buffer = audio.createBuffer(1, count, rate);
    const data = buffer.getChannelData(0);
    let mean = 0;
    for (let k = 0; k < 200; k++) mean += M.through(set, k / 200) / 200;
    for (let n = 0; n < count; n++) {
      const phase = ((n * 440) / rate) % 1;
      const amps = which === "out" ? M.through(set, phase) - mean : set.signal * Math.sin(2 * Math.PI * phase);
      const edge = Math.min(1, n / (rate * 0.03), (count - n) / (rate * 0.03)); // fade in and out, so there is no click
      data[n] = (amps / (M.MOST / 2)) * 0.7 * edge;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.start();
  } catch (e) {
    /* no sound available: the charts still show both waves */
  }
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
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A circuit: the signal from the detector goes into a transistor's base, and a battery drives current through an earpiece and the transistor. Two charts show the small current going into the base and the large current through the earpiece, which has the same shape unless it is cut off flat at zero or at the most the battery can give. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { i: "Sound power from the detector", o: "Sound power in the earpiece", b: "The battery supplies" });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Hear what goes in (very quiet)", onClick: () => play("in") });
    SimKit.button(buttons, { label: "Hear what comes out", primary: true, onClick: () => play("out") });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Resting current into the base", min: 0, max: 15, step: 0.5, value: set.rest * 1e6, unit: "µA", digits: 1, onChange: (v) => { set.rest = v * 1e-6; changed(); } });
    SimKit.slider(controls, { label: "Signal from the detector", min: 0, max: 10, step: 0.5, value: set.signal * 1e6, unit: "µA", digits: 1, onChange: (v) => { set.signal = v * 1e-6; changed(); } });
    SimKit.slider(controls, { label: "The transistor's gain", min: 50, max: 200, step: 10, value: set.gain, unit: "times", digits: 0, onChange: (v) => { set.gain = v; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 460;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  function circuit(ox, oy) {
    // Positions inside a box 400 wide and 360 tall, starting at (ox, oy)
    const base = { x: ox + 196, y: oy + 200 };
    const lead = ox + 220; // the line the earpiece, transistor, and ground share
    const top = oy + 60;
    const bottom = oy + 320;
    const batteryX = ox + 340;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    // Battery loop: plus end on top
    CircuitParts.battery(p, batteryX, top, batteryX, bottom);
    p.line(lead, top, batteryX, top);
    p.line(lead, bottom, batteryX, bottom);
    CircuitParts.earpiece(p, lead, top, lead, top + 90);
    // The transistor: a bar for the base, a slanted lead up to the earpiece, and one with an arrowhead down to the battery's minus end
    p.circle(base.x + 14, base.y, 64);
    p.strokeWeight(4);
    p.line(base.x, base.y - 20, base.x, base.y + 20);
    p.strokeWeight(2.5);
    p.line(base.x, base.y - 9, lead, base.y - 28);
    p.line(lead, base.y - 28, lead, top + 90);
    p.line(base.x, base.y + 9, lead, base.y + 28);
    p.line(lead, base.y + 28, lead, bottom);
    p.push();
    p.translate(lead, base.y + 28);
    p.rotate(Math.atan2(19, 24));
    p.noStroke();
    p.fill(Chalk.chalk);
    p.triangle(0, 0, -11, -5, -11, 5);
    p.pop();
    // The signal coming in
    p.stroke(Chalk.blue);
    p.strokeWeight(2.5);
    p.line(ox + 70, base.y, base.x, base.y);
    SimKit.arrow(p, ox + 96, base.y - 16, 54, 0, Chalk.blue);
    SimKit.arrow(p, lead + 22, top + 150, 0, 64 * Math.max(0.35, M.through(set, 0) / M.MOST), Chalk.yellow);
    words("from the", ox + 40, base.y - 12, Chalk.blue, 12);
    words("detector", ox + 40, base.y + 12, Chalk.blue, 12);
    words("earpiece", lead - (narrow ? 78 : 66), top + 50, Chalk.chalk, 12);
    words("3 V", batteryX + (narrow ? 38 : 32), (top + bottom) / 2, Chalk.chalk, 12);
    words("transistor", base.x - (narrow ? 56 : 40), base.y + (narrow ? 58 : 50), Chalk.chalk, 12);
  }

  function chart(x0, x1, top, bottom, title, most, value, color, lines) {
    const gx = (part) => x0 + part * (x1 - x0);
    const gy = (v) => bottom - (v / most) * (bottom - top);
    words(title, x0, top - (narrow ? 26 : 20), color, 12, p.LEFT);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(x0, top, x0, bottom);
    p.line(x0, bottom, x1, bottom);
    for (const [v, label] of lines) {
      p.stroke(Chalk.dim);
      p.strokeWeight(1);
      p.drawingContext.setLineDash([4, 5]);
      p.line(x0, gy(v), x1, gy(v));
      p.drawingContext.setLineDash([]);
      words(label, x1, gy(v) - (narrow ? 14 : 10), Chalk.dim, 10, p.RIGHT);
    }
    p.noFill();
    p.stroke(color);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let k = 0; k <= 200; k++) p.vertex(gx(k / 200), gy(value((k / 200) * 2)));
    p.endShape();
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    // On a phone the two waves come first and the circuit sits smaller under them
    if (narrow) {
      p.push();
      p.translate(60, 500);
      p.scale(0.86);
      circuit(0, -20);
      p.pop();
    } else circuit(20, 40);
    const x0 = narrow ? 30 : 500;
    const x1 = W - (narrow ? 24 : 40);
    const a = narrow ? [60, 190] : [60, 180];
    const b = narrow ? [280, 470] : [270, 420];
    chart(x0, x1, a[0], a[1], `Into the base: ${M.tidy(set.rest, "A")} resting, swinging by ${M.tidy(set.signal, "A")}`, 26e-6, (t) => Math.max(0, set.rest + set.signal * Math.sin(2 * Math.PI * t)), Chalk.blue, []);
    chart(x0, x1, b[0], b[1], `Through the earpiece: swinging by ${M.tidy(M.swing(set), "A")}`, M.MOST * 1.12, (t) => M.through(set, t), Chalk.yellow, [[M.MOST, "the most the battery can give: 1.50 mA"]]);
  };
});
