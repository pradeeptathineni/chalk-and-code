// Antenna and ground: a wave passes a wire; the wire's length and its ground set the current. Physics in model.js.

const A = AntennaModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { meters: 8, kilohertz: 1000, grounded: true };
let clock = 0;
let readouts, lengthSlider;
const AIM = 20; // microamps to reach with as little wire as possible
let shortest = 0;
let wireAt = null; // where the wire stands and how many drawing units a meter takes

const hertz = () => set.kilohertz * 1000;
const microamps = () => A.current(set.meters, hertz(), set.grounded) * 1e6;
const tidy = (n) => (n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(1) : n.toFixed(2));

function describe() {
  readouts.set("w", `${Math.round(A.wavelength(hertz()))} m long`);
  readouts.set("v", `${tidy(A.pickup(set.meters) * 1000)} mV`);
  readouts.set("i", `${tidy(microamps())} µA`);
  const met = microamps() >= AIM;
  if (met && (!shortest || set.meters < shortest)) shortest = set.meters;
  const aim = `Goal: get ${AIM} µA into the set with the shortest wire you can.${met ? ` ${set.meters} m does it.` : ""}${shortest ? ` Shortest so far: ${shortest} m.` : ""}`;
  const goal = document.getElementById("goal");
  if (goal.textContent !== aim) goal.textContent = aim;
  const say = document.getElementById("say");
  const text = A.say(set.meters, hertz(), set.grounded);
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
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A radio wave from a far station passing an upright wire. The wire runs down through a radio set to the ground. Bars show the push along the wire, the current through the set, and the wire's length beside a quarter of the wave. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { w: "The wave is", v: "Push along the wire", i: "Current through the set" });
    const controls = document.getElementById("controls");
    lengthSlider = SimKit.slider(controls, { label: "Length of the wire", min: 1, max: 30, step: 1, value: set.meters, unit: "m", digits: 0, onChange: (v) => { set.meters = v; changed(); } });
    SimKit.slider(controls, { label: "Station", min: 540, max: 1600, step: 10, value: set.kilohertz, unit: "kHz", digits: 0, onChange: (v) => { set.kilohertz = v; changed(); } });
    SimKit.checkbox(controls, { label: "Ground wire connected", checked: true, onChange: (on) => { set.grounded = on; changed(); } });
    // Pull the top of the wire up or down
    const el = canvas.elt;
    let held = false;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const onTip = (e) => { if (!wireAt) return false; const [x, y] = at(e); return Math.abs(x - wireAt.x) < 40 && Math.abs(y - (wireAt.foot - set.meters * wireAt.each)) < 40; };
    const move = (e) => {
      const meters = Math.max(1, Math.min(30, Math.round((wireAt.foot - at(e)[1]) / wireAt.each)));
      if (meters === set.meters) return;
      set.meters = meters;
      lengthSlider.set(meters);
      changed();
    };
    el.addEventListener("pointerdown", (e) => { if (!onTip(e)) return; held = true; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = false));
    el.addEventListener("touchstart", (e) => onTip(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // The scene: a far station, the wave, the wire, the set, and the ground
  function scene(x, y, w, h) {
    const earth = y + h - (narrow ? 66 : 60);
    const wireX = x + w - (narrow ? 130 : 170);
    const boxTop = earth - 78;
    const boxBottom = earth - 38;
    const perMeter = (boxTop - (y + (narrow ? 60 : 44))) / 30;
    const tip = boxTop - set.meters * perMeter;
    wireAt = { x: wireX, foot: boxTop, each: perMeter };
    const swing = still ? 1 : Math.sin(clock * Math.PI); // one slow swing every two seconds

    // The earth
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x + 16, earth, x + w - 16, earth);
    words("the earth", x + w / 2 - 40, earth + (narrow ? 22 : 16), Chalk.dim, 12);

    // The far station
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    CircuitParts.antenna(p, x + 44, earth, narrow ? 120 : 110);
    words(narrow ? "station" : "station, far away", x + 24, earth + (narrow ? 22 : 16), Chalk.chalk, 12, p.LEFT);

    // The wave: a row of arrows whose size rolls toward the wire
    const from = x + 84;
    const to = wireX - 30;
    const level = earth - (narrow ? 150 : 140);
    const span = 150 * (1000 / set.kilohertz); // a higher station draws a shorter wave
    for (let ax = from; ax <= to; ax += narrow ? 22 : 18) {
      const size = Math.sin(((ax - from) / span) * 2 * Math.PI - (still ? 0 : clock * Math.PI)) * (narrow ? 44 : 40);
      if (Math.abs(size) > 5) SimKit.arrow(p, ax, level + size / 2, 0, -size, Chalk.blue);
    }
    words("the wave's push", (from + to) / 2, level - (narrow ? 50 : 42), Chalk.blue, 13);

    // The wire, with its charges pushed up and down together
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.line(wireX, boxTop, wireX, tip);
    const reach = Math.min(perMeter * set.meters * 0.3, 3 + Math.sqrt(microamps()) * 1.6);
    p.noStroke();
    p.fill(Chalk.pink);
    const dots = Math.max(2, Math.round(set.meters / 3));
    for (let k = 0; k < dots; k++) p.circle(wireX, tip + ((k + 0.5) / dots) * (boxTop - tip) - swing * reach * 0.5, narrow ? 9 : 7);
    p.fill(Chalk.yellow);
    p.circle(wireX, tip, narrow ? 20 : 16);
    words(`${set.meters} m`, wireX + (narrow ? 44 : 34), (tip + boxTop) / 2, Chalk.yellow, 13);

    // The set
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    p.rect(wireX - 34, boxTop, 68, boxBottom - boxTop, 6);
    words("set", wireX, (boxTop + boxBottom) / 2, Chalk.chalk, 13);

    // The way back to the earth
    p.stroke(set.grounded ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(set.grounded ? 3 : 2);
    if (set.grounded) {
      p.line(wireX, boxBottom, wireX, earth);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      CircuitParts.ground(p, wireX, earth);
      words("ground wire", wireX - 44, earth - 19, Chalk.yellow, 12, p.RIGHT);
    } else {
      p.line(wireX, boxBottom, wireX, boxBottom + 10);
      p.drawingContext.setLineDash([3, 6]);
      p.line(wireX, boxBottom + 12, wireX, earth);
      p.drawingContext.setLineDash([]);
      words(narrow ? "only air" : "only the air", wireX - 44, earth - 19, Chalk.dim, 12, p.RIGHT);
    }
  }

  // One bar: a label, a track, and a filled part
  function bar(x, y, w, label, value, part, color) {
    words(label, x, y, color, 13, p.LEFT);
    words(value, x + w, y, color, 13, p.RIGHT);
    const top = y + (narrow ? 22 : 16);
    p.noStroke();
    p.fill(Chalk.dim);
    p.rect(x, top, w, 10, 5);
    p.fill(color);
    p.rect(x, top, Math.max(4, Math.min(1, part) * w), 10, 5);
  }

  function meters(x, y, w) {
    const gap = narrow ? 74 : 86;
    const left = x + 24;
    const wide = w - 48;
    bar(left, y + 24, wide, "push along the wire", `${tidy(A.pickup(set.meters) * 1000)} mV`, A.pickup(set.meters) / A.pickup(30), Chalk.blue);
    bar(left, y + 24 + gap, wide, narrow ? "current in the set" : "current through the set", `${tidy(microamps())} µA`, microamps() / (A.current(30, 1.6e6, true) * 1e6), Chalk.pink);
    const quarter = A.quarterWave(hertz());
    bar(left, y + 24 + 2 * gap, wide, narrow ? "wire, beside ¼ wave" : "your wire, beside a quarter of the wave", `${set.meters} of ${Math.round(quarter)} m`, set.meters / quarter, Chalk.yellow);
  }

  p.draw = () => {
    if (!still) clock += Math.min(p.deltaTime, 100) / 1000;
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      scene(0, 0, W, 540);
      meters(0, 550, W);
    } else {
      scene(0, 0, 590, H);
      meters(590, 90, 370);
    }
  };
});
