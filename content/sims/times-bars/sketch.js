// times-bars/sketch.js - Ben's blocks, and Ana's as copies of them or as the same blocks with some added.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 250;
const M = TimesBars;
let ben = 4;
let n = 1;
let adding = false;
let hidden = false;
let readouts;
let moreBtn;
let hideBtn;
let count;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };
const total = () => (adding ? M.more(ben, n) : M.times(ben, n));
const sum = () => (adding ? `${ben} + ${n}` : `${n} × ${ben}`);

function refresh() {
  if (!readouts) return;
  press(moreBtn, adding);
  press(hideBtn, hidden);
  // The one number means copies or extra blocks, and its name says which
  count.input.closest("label").querySelector(".row span").textContent = adding ? "Extra blocks" : "Times";
  hideBtn.textContent = hidden ? "Show Ana's total" : "Hide Ana's total";
  readouts.set("said", adding ? `${n} more than ${ben}` : `${n} times as many as ${ben}`);
  readouts.set("total", hidden ? "hidden" : `${sum()} = ${total()}`);
  document.getElementById("stage").setAttribute("aria-label", `Ben has ${ben} blocks. Ana has ${adding ? `${n} more` : `${n} copies of Ben's`}${hidden ? "" : `, ${total()} blocks`}.`);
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
    document.getElementById("hint").textContent = "Blue is Ben's. Each group of pink blocks belongs to Ana.";
    moreBtn = SimKit.button(buttons, { label: 'Compare with "more"', onClick: () => { adding = !adding; refresh(); } });
    hideBtn = SimKit.button(buttons, { label: "Hide Ana's total", onClick: () => { hidden = !hidden; refresh(); } });
    readouts = SimKit.readouts(readoutBox, { said: "Ana has", total: "Ana's total" });
    SimKit.slider(controls, { label: "Ben's blocks", min: 1, max: 8, step: 1, value: ben, digits: 0, onChange: (v) => { ben = Math.round(v); refresh(); } });
    count = SimKit.slider(controls, { label: "Times", min: 1, max: 6, step: 1, value: n, digits: 0, onChange: (v) => { n = Math.round(v); refresh(); } });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const block = (x, y, color) => { p.noStroke(); p.fill(color); p.rect(x, y, 15, 22, 3); };
    words("Ben", 10, 25, Chalk.blue, p.LEFT);
    for (let i = 0; i < ben; i++) block(60 + i * 18, 14, Chalk.blue);
    words(adding ? `Ana: Ben's amount and ${n} more` : `Ana: ${n} ${n === 1 ? "copy" : "copies"} of Ben's amount`, 10, 62, Chalk.pink, p.LEFT);
    // One copy to a row, so the copies can be counted
    const rows = adding ? 1 : n;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < ben; i++) block(60 + i * 18, 78 + r * 27, Chalk.pink);
    }
    if (adding) for (let i = 0; i < n; i++) block(60 + ben * 18 + 6 + i * 18, 78, Chalk.yellow);
  };
});
