// Inside a battery: two ends, the paste between them, and the wire outside. The sums are in model.js.

const C = CellModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { made: "alkaline", left: 1, mode: "off" };
let readouts;
let note = "";
let bet = null; // which end the learner says electrons will go to

const cell = () => C.cells[set.made];

function describe() {
  const f = C.flow(set.made, set.left, set.mode);
  readouts.set("v", `${C.volts(set.made, set.left).toFixed(1)} V`);
  readouts.set("l", `${Math.round(set.left * 100)}%`);
  readouts.set("e", f.electrons ? `to the ${f.electrons} end` : "not moving");
  readouts.set("i", f.ions ? `${cell().ion === "+" ? "positive ions" : "negative ions"}, to the ${f.ions} side` : "not moving");
  let words = note;
  if (!words) {
    if (set.mode === "on" && set.left <= 0) words = "Flat. The starting materials are used up, so nothing pushes electrons round. They have not run out: the wire still holds plenty.";
    else if (set.mode === "on") words = `The lamp is on. The ${cell().minus} side gives up electrons, they go round the wire, and the ${cell().plus} side takes them. Ions cross the middle to keep both sides balanced.`;
    else if (set.mode === "charge" && set.left >= 1) words = "Full. The charger has pushed the reaction all the way back.";
    else if (set.mode === "charge") words = "Charging. The charger pushes electrons the other way, and the ions go back where they came from.";
    else words = "The switch is open, so electrons have no path. The middle lets ions through but not electrons.";
  }
  if (bet && set.mode === "on" && f.electrons) words = `You said the ${bet} end. ${bet === f.electrons ? "Right" : "Not so"}: electrons go to the ${f.electrons} end. ${words}`;
  const say = document.getElementById("say");
  if (say.textContent !== words) say.textContent = words;
}

new p5((p) => {
  let stage;
  const W = 480;
  const H = 400;
  let phase = 0;

  const words = (text, x, y, color, size = 17, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // The wire runs from the minus end, up, across and down to the plus end
  const path = [[60, 210], [60, 60], [420, 60], [420, 210]];
  const along = (t) => {
    const lengths = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
    let d = t * lengths.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lengths.length; i++) {
      if (d <= lengths[i]) return [p.lerp(path[i][0], path[i + 1][0], d / lengths[i]), p.lerp(path[i][1], path[i + 1][1], d / lengths[i])];
      d -= lengths[i];
    }
    return path[path.length - 1];
  };

  function dot(x, y, sign, color) {
    p.noStroke();
    p.fill(color);
    p.circle(x, y, 18);
    p.stroke(Chalk.board);
    p.strokeWeight(2.5);
    p.line(x - 5, y, x + 5, y);
    if (sign === "+") p.line(x, y - 5, x, y + 5);
  }

  function changed() {
    const f = C.flow(set.made, set.left, set.mode);
    if (f.electrons && !still) p.loop();
    else p.noLoop();
    describe();
    p.redraw();
  }

  function press(mode) {
    note = "";
    if (mode === "charge" && !cell().recharges) {
      set.mode = "off";
      note = "This kind is not made to be recharged. Pushing current back into it can make it leak or burst. Never try it.";
    } else {
      set.mode = mode;
      // With motion turned off, each press moves a quarter of a cell at once
      if (still) set.left = C.step(set.made, set.left, mode, 0.25);
    }
    changed();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    SimKit.keepWords(p, 13);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A cell cut open: a minus end, a paste in the middle, and a plus end, with a wire and a lamp across the top. Electrons move in the wire and ions move through the middle. The readings are below.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { v: "Voltage", l: "Left to react", e: "Electrons in the wire", i: "Inside the cell" });
    const made = {};
    for (const [key, c] of Object.entries(C.cells)) {
      made[key] = SimKit.button(document.getElementById("made"), { label: c.name, onClick: () => {
        Object.assign(set, { made: key, left: 1, mode: "off" });
        note = "";
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        changed();
      } });
      made[key].setAttribute("aria-pressed", String(key === set.made));
    }
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Switch on", primary: true, onClick: () => press("on") });
    SimKit.button(go, { label: "Switch off", onClick: () => press("off") });
    SimKit.button(go, { label: "Charge", onClick: () => press("charge") });
    SimKit.button(go, { label: "Fresh cell", onClick: () => { Object.assign(set, { left: 1, mode: "off" }); note = ""; bet = null; changed(); } });
    for (const side of ["minus", "plus"]) SimKit.button(go, { label: `I bet electrons go to ${side}`, onClick: () => { bet = side; note = `Your bet: the ${side} end. Now tap the switch.`; set.mode = "off"; changed(); } });
    // The switch in the wire can be tapped
    canvas.elt.addEventListener("click", (e) => {
      const box = canvas.elt.getBoundingClientRect(), x = ((e.clientX - box.left) * W) / box.width, y = ((e.clientY - box.top) * W) / box.width;
      if (set.mode !== "charge" && Math.hypot(x - 120, y - 60) < 40) press(set.mode === "on" ? "off" : "on");
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    const wide = Math.min(stage.clientWidth || 480, 560);
    p.resizeCanvas(wide, Math.round((wide * H) / W));
    p.redraw();
  };

  p.draw = () => {
    if (p.isLooping()) {
      // A whole cell lasts about 20 seconds
      set.left = C.step(set.made, set.left, set.mode, p.deltaTime / 20000);
      phase = (phase + p.deltaTime / 4000) % 1;
      if (!C.flow(set.made, set.left, set.mode).electrons) p.noLoop();
      describe();
    }
    const f = C.flow(set.made, set.left, set.mode);
    p.scale(p.width / W);
    p.background(Chalk.board);
    // The wire
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(4);
    p.beginShape();
    for (const [x, y] of path) p.vertex(x, y);
    p.endShape();
    // The lamp, or the charger
    const lit = set.mode === "on" && set.left > 0;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    if (set.mode === "charge") {
      p.fill(Chalk.board);
      p.rect(185, 35, 110, 50, 8);
      words("charger", 240, 60, Chalk.chalk);
    } else {
      p.fill(lit ? Chalk.yellow : Chalk.board);
      p.circle(240, 60, 50);
      words(lit ? "lamp on" : "lamp off", 240, 102, lit ? Chalk.yellow : Chalk.dim);
    }
    if (set.mode !== "charge") {
      // The switch: a gap in the wire with an arm that lifts when it is open
      p.noStroke();
      p.fill(Chalk.board);
      p.rect(98, 52, 44, 16);
      p.stroke(set.mode === "off" ? Chalk.pink : Chalk.chalk);
      p.strokeWeight(4);
      p.line(98, 60, set.mode === "off" ? 134 : 142, set.mode === "off" ? 34 : 60);
      p.fill(Chalk.chalk);
      p.circle(98, 60, 8);
      p.circle(142, 60, 8);
      words(set.mode === "off" ? "switch open: tap" : "switch closed", 120, 92, set.mode === "off" ? Chalk.pink : Chalk.dim, 14);
    }
    if (f.electrons) {
      for (let i = 0; i < 8; i++) {
        const t = (i / 8 + phase / 2) % 1;
        const [x, y] = along(f.electrons === "plus" ? t : 1 - t);
        // Not over the lamp or the charger
        if (!(y < 90 && Math.abs(x - 240) < 68)) dot(x, y, "−", Chalk.blue);
      }
      words(f.electrons === "plus" ? "electrons →" : "← electrons", 240, 132, Chalk.blue);
    }
    // The cell: how much of each end has reacted
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    p.rect(30, 210, 420, 130, 10);
    p.line(150, 210, 150, 340);
    p.line(330, 210, 330, 340);
    p.noStroke();
    const ready = SimKit.fade(p, Chalk.green, 110);
    p.fill(ready);
    const h = 128 * set.left;
    p.rect(32, 339 - h, 117, h);
    p.rect(331, 339 - h, 117, h);
    words("minus end", 90, 232, Chalk.chalk);
    words(cell().minus, 90, 322, Chalk.chalk, 15);
    words("plus end", 390, 232, Chalk.chalk);
    words(cell().plus.split(" ")[0], 390, cell().plus.includes(" ") ? 304 : 322, Chalk.chalk, 15);
    if (cell().plus.includes(" ")) words(cell().plus.split(" ")[1], 390, 322, Chalk.chalk, 15);
    words("paste", 240, 232, Chalk.dim);
    for (let i = 0; i < 4; i++) {
      const t = (i / 4 + (f.ions ? phase : 0)) % 1;
      const x = p.lerp(166, 314, f.ions === "minus" ? 1 - t : t);
      dot(x, 262 + (i % 2) * 26, cell().ion, cell().ion === "+" ? Chalk.pink : Chalk.yellow);
    }
    words(f.ions === "plus" ? "ions →" : f.ions === "minus" ? "← ions" : "ions", 240, 322, Chalk.dim);
    words("shaded: still ready to react", 240, 368, Chalk.dim, 15);
  };
});
