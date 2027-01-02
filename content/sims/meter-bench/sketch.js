// The meter bench: a multimeter on a loop of a battery and two resistors. Physics in model.js.
// Nothing moves by itself: the picture is redrawn when a setting changes.

const M = MeterModel;
const set = { ohms: 10e3, mode: "volts", place: "resistor", meter: "digital" };
const MODES = [["volts", "Volts"], ["amps", "Amps"]];
const PLACES = [["battery", "Across the battery"], ["resistor", "Across resistor 2"], ["loop", "In the loop"]];
const SIZES = [100, 10e3, 1e6, 10e6];
let readouts;
let judging = false; // "Judge it first" is on
let called = null; // what the learner said about this setup
let askedFor = "";
let calls = [];
const key = () => `${set.mode} ${set.place} ${set.ohms} ${set.meter}`;
const covered = () => judging && called === null;

function describe() {
  const result = M.read(set);
  const miss = M.off(result);
  readouts.set("r", result.fuse ? "nothing: the fuse has blown" : M.tidy(result.reading, result.unit));
  readouts.set("w", result.was === null ? "the wrong place for this setting" : M.tidy(result.was, result.unit));
  readouts.set("o", miss === null ? "–" : miss < 0.0005 ? "less than 1 part in 1,000" : `${(miss * 100).toFixed(miss < 0.1 ? 1 : 0)}%`);
  if (askedFor !== key()) {
    askedFor = key();
    called = null;
  }
  const right = !result.fuse && miss !== null && miss < 0.01;
  for (const b of calls) b.style.display = covered() ? "" : "none";
  if (covered()) for (const k of ["r", "o"]) readouts.set(k, "?");
  const say = document.getElementById("say");
  const text = covered() ? "Will the meter read what was there before you connected it?" : (called === null ? "" : `${called === right ? "You called it." : `Not this time: it ${right ? "does" : "does not"}.`} `) + M.say(set);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 440;
  let narrow = false;
  const groups = {};

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    for (const [key, list] of Object.entries(groups)) list.forEach(([value, button]) => { const on = set[key] === value; button.className = on ? "primary" : ""; button.setAttribute("aria-pressed", on); });
    p.redraw();
  }

  function group(id, key, choices) {
    groups[key] = choices.map(([value, label]) => [value, SimKit.button(document.getElementById(id), { label, onClick: () => { set[key] = value; changed(); } })]);
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A loop with a battery on the left and two resistors, and a meter in the middle with two leads. The leads go across the battery, across the second resistor, or into a break in the loop. The meter's screen shows its reading. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { r: "The meter reads", w: "Before the meter, it was", o: "The meter is off by" });
    group("modes", "mode", MODES);
    group("places", "place", PLACES);
    group("sizes", "ohms", SIZES.map((ohms) => [ohms, M.tidy(ohms, "Ω")]));
    calls = [[true, "Yes, it will"], [false, "No, it won't"]].map(([said, label]) => SimKit.button(document.getElementById("calls"), { label, onClick: () => { called = said; changed(); } }));
    SimKit.checkbox(document.getElementById("controls"), { label: "Let me judge the reading first", onChange: (on) => { judging = on; called = null; changed(); } });
    // A tap on the battery, on resistor 2, or on the bottom wire puts the leads there
    canvas.elt.addEventListener("click", (e) => {
      const box = canvas.elt.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width, y = ((e.clientY - box.top) * W) / box.width;
      const left = narrow ? 70 : 200, right = W - left, bottom = H - (narrow ? 90 : 80);
      const place = Math.abs(x - left) < 50 ? "battery" : Math.abs(x - right) < 50 ? "resistor" : Math.abs(y - bottom) < 40 ? "loop" : null;
      if (!place) return;
      set.place = place;
      changed();
    });
    SimKit.checkbox(document.getElementById("controls"), { label: "Use an old needle meter (200 kΩ on volts) instead of a digital one (10 MΩ)", checked: false, onChange: (on) => { set.meter = on ? "needle" : "digital"; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 560 : 440;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  p.draw = () => {
    const result = M.read(set);
    p.scale(p.width / W);
    p.background(Chalk.board);
    const left = narrow ? 70 : 200;
    const right = W - (narrow ? 70 : 200);
    const top = narrow ? 80 : 70;
    const bottom = H - (narrow ? 90 : 80);
    const midX = (left + right) / 2;
    const midY = (top + bottom) / 2;
    const cut = set.place === "loop" ? 34 : 0; // half the gap in the bottom wire where the meter goes in

    // The loop: battery on the left, resistor 1 along the top, resistor 2 down the right
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    CircuitParts.battery(p, left, top, left, bottom); // the long line, the positive end, is at the top
    CircuitParts.resistor(p, left, top, right, top, narrow ? 70 : 90);
    CircuitParts.resistor(p, right, top, right, bottom, narrow ? 70 : 90);
    if (cut) {
      CircuitParts.wire(p, [[right, bottom], [midX + cut, bottom]]);
      CircuitParts.wire(p, [[midX - cut, bottom], [left, bottom]]);
    } else CircuitParts.wire(p, [[right, bottom], [left, bottom]]);
    words("9 V", left - (narrow ? 34 : 30), midY, Chalk.chalk, 13);
    words("+", left - (narrow ? 22 : 18), midY - (narrow ? 34 : 30), Chalk.chalk, 13);
    words(`resistor 1: ${M.tidy(set.ohms, "Ω")}`, midX, top - (narrow ? 28 : 22), Chalk.chalk, 13);
    words("resistor 2", right, bottom + (narrow ? 30 : 24), Chalk.chalk, 13);
    words(covered() ? "" : `current in the loop now: ${M.tidy(result.loop, "A")}`, midX, H - (narrow ? 22 : 18), Chalk.dim, 13);

    // The meter: a box with a screen, and two leads to where they were put
    const mw = narrow ? 190 : 210;
    const mh = narrow ? 120 : 110;
    const mx = midX - mw / 2;
    const my = midY - mh / 2 + (set.place === "loop" ? -18 : 0);
    const ends = set.place === "battery" ? [[left, top], [left, bottom]] : set.place === "resistor" ? [[right, top], [right, bottom]] : [[midX + cut, bottom], [midX - cut, bottom]];
    const sockets = set.place === "battery" ? [[mx, my + 30], [mx, my + mh - 30]] : set.place === "resistor" ? [[mx + mw, my + 30], [mx + mw, my + mh - 30]] : [[midX + 40, my + mh], [midX - 40, my + mh]];
    p.strokeWeight(3);
    p.stroke(Chalk.pink);
    p.line(sockets[0][0], sockets[0][1], ends[0][0], ends[0][1]);
    CircuitParts.dot(p, ends[0][0], ends[0][1], 5);
    p.stroke(Chalk.blue);
    p.line(sockets[1][0], sockets[1][1], ends[1][0], ends[1][1]);
    CircuitParts.dot(p, ends[1][0], ends[1][1], 5);
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.rect(mx, my, mw, mh, 10);
    words(covered() ? "?" : result.fuse ? "fuse blown" : M.tidy(result.reading, result.unit), midX, my + mh * 0.42, Chalk.yellow, narrow ? 18 : 22);
    words(`meter set to ${set.mode}`, midX, my + mh - (narrow ? 22 : 18), Chalk.dim, 12);
  };
});
