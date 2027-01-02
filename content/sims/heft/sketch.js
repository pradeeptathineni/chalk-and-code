// heft/sketch.js - Guess first, then see what a scale or a measuring jug says.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 230;
const M = Heft;
let kind = "weights";
let which = 0;
let guess = 0;
let shown = false;
let readouts;
let kindBtns;
let slider;
let guessed;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };
const set = () => M.KINDS[kind];

// The slider is made again for each kind, because grams and liters count differently
function makeSlider(controls) {
  controls.textContent = "";
  const { max, step, unit } = set();
  guess = 0;
  slider = SimKit.slider(controls, { label: "Your guess", min: 0, max, step, value: 0, digits: kind === "weights" ? 0 : 2, unit, onChange: (v) => { guess = v; shown = false; refresh(); } });
}

function refresh() {
  if (!readouts) return;
  kindBtns.forEach((b, i) => press(b, ["weights", "liquids"][i] === kind));
  const [name, real] = set().things[which];
  readouts.set("thing", name);
  readouts.set("real", shown ? `about ${real} ${set().unit}` : "not checked");
  readouts.set("verdict", shown ? M.verdict(guess, real) : "guess first");
  document.getElementById("stage").setAttribute("aria-label", `${kind === "weights" ? "A scale" : "A measuring jug"} for ${name}${shown ? `, showing about ${real} ${set().unit}` : ""}`);
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 560);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };
  const words = (said, x, y, color, across = p.CENTER, size = 15) => {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
    p.textAlign(across, p.CENTER);
    p.text(said, x, y);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    const buttons = document.getElementById("buttons");
    const controls = document.getElementById("controls");
    const readoutBox = document.getElementById("readouts");
    document.getElementById("hint").textContent = "Guess with the slider, then press Check.";
    const go = (to) => { kind = to; which = 0; shown = false; makeSlider(controls); refresh(); };
    kindBtns = [["weights", "Weights"], ["liquids", "Liquids"]].map(([to, label]) => SimKit.button(buttons, { label, onClick: () => go(to) }));
    SimKit.button(buttons, { label: "Check", onClick: () => { shown = true; refresh(); } });
    SimKit.button(buttons, { label: "Next thing", onClick: () => { which = (which + 1) % set().things.length; shown = false; makeSlider(controls); refresh(); } });
    readouts = SimKit.readouts(readoutBox, { thing: "Thing", real: "It is", verdict: "Your guess" });
    makeSlider(controls);
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const [name, real] = set().things[which];
    const { max, unit } = set();
    words(name, W / 2, 22, Chalk.chalk, p.CENTER, 18);
    // Two bars to one scale: the guess, and the measured amount once checked
    const bar = (x, amount, color) => {
      p.noStroke();
      p.fill(SimKit.fade(p, color, 140));
      p.rect(x, 190 - (140 * amount) / max, 70, (140 * amount) / max);
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.rect(x, 50, 70, 140);
    };
    bar(75, guess, Chalk.blue);
    bar(235, shown ? real : 0, Chalk.pink);
    words(`Guess: ${guess}`, 110, 210, Chalk.blue);
    words(shown ? `${kind === "weights" ? "Scale" : "Jug"}: ${real}` : `${kind === "weights" ? "Scale" : "Jug"}: ?`, 270, 210, Chalk.pink);
    words(unit, W / 2, 125, Chalk.dim);
  };
});
