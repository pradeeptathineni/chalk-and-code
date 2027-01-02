// repeat-cancel/sketch.js - The steps that turn a repeating decimal into a fraction, one at a time.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 290;
const M = RepeatCancel;
const PICKS = [["0.333…", "", "3"], ["0.272727…", "", "27"], ["0.1666…", "1", "6"]];
let lead = "";
let block = "3";
let step = 0;
let readouts;
let pickBtns;
let nextBtn;
const digits = [2, 7];
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };

function refresh() {
  if (!readouts) return;
  pickBtns.forEach((b, i) => press(b, PICKS[i][1] === lead && PICKS[i][2] === block));
  nextBtn.disabled = step >= 4;
  const w = M.work(lead, block);
  readouts.set("number", M.times(lead, block, 1));
  readouts.set("answer", step >= 4 ? `${w.lowTop}/${w.lowBottom}` : "not yet");
  document.getElementById("stage").setAttribute("aria-label", said().join(". "));
}

// The lines shown so far
function said() {
  const w = M.work(lead, block);
  const name = (k) => (k === 1 ? "x" : `${k}x`);
  const lines = [`${name(1)} = ${M.times(lead, block, 1)}`];
  if (step >= 1) lines.unshift(`${name(w.big)} = ${M.times(lead, block, w.big)}`);
  // A number with digits that come once needs a second multiple, whose tail matches
  if (step >= 2 && w.small > 1) lines[1] = `${name(w.small)} = ${M.times(lead, block, w.small)}`;
  if (step >= 3) lines.push(`${name(w.bottom)} = ${w.top}`);
  if (step >= 4) lines.push(w.top === w.lowTop ? `x = ${w.top}/${w.bottom}` : `x = ${w.top}/${w.bottom} = ${w.lowTop}/${w.lowBottom}`);
  return lines;
}

const TOLD = ["Give the number a name: x.", "Take enough of it to move one whole block past the point.", "Now both lines end in the same tail.", "Subtract the lower line from the upper one. The tails cancel.", "Divide to find x."];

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
    pickBtns = PICKS.map(([label, l, b]) => SimKit.button(buttons, { label, onClick: () => { lead = l; block = b; step = 0; refresh(); } }));
    nextBtn = SimKit.button(buttons, { label: "Next step", onClick: () => { step = Math.min(4, step + 1); refresh(); } });
    SimKit.button(buttons, { label: "Start again", onClick: () => { step = 0; refresh(); } });
    readouts = SimKit.readouts(readoutBox, { number: "The number", answer: "As a fraction" });
    const mine = () => { lead = ""; block = M.own(digits[0], digits[1]); step = 0; refresh(); };
    SimKit.slider(controls, { label: "First digit", min: 0, max: 8, step: 1, value: digits[0], digits: 0, onChange: (v) => { digits[0] = Math.round(v); mine(); } });
    SimKit.slider(controls, { label: "Second digit", min: 1, max: 8, step: 1, value: digits[1], digits: 0, onChange: (v) => { digits[1] = Math.round(v); mine(); } });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    document.getElementById("hint").textContent = TOLD[step];
    const lines = said();
    // Multiples above, then the difference and the answer under a rule
    const above = step >= 3 ? lines.length - (step >= 4 ? 2 : 1) : lines.length;
    lines.forEach((line, i) => {
      const y = 40 + i * 50 + (i >= above ? 20 : 0);
      const parts = line.split(" = ");
      const color = i >= above ? Chalk.yellow : Chalk.chalk;
      words(parts[0], 92, y, color, p.RIGHT, 22);
      words(`= ${parts.slice(1).join(" = ")}`, 104, y, color, p.LEFT, 22);
    });
    if (step >= 3) {
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.line(40, 40 + above * 50 - 15, 340, 40 + above * 50 - 15);
    }
  };
});
