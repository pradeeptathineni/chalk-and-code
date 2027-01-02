// mean-gaps/sketch.js - Four dots on a number line, their mean, and a bar for each dot's gap.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 250;
const M = MeanGaps;
let values = [...M.START];
let showMean = false;
let showGaps = false;
let readouts;
let meanBtn;
let gapBtn;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };

function refresh() {
  if (!readouts) return;
  press(meanBtn, showMean);
  press(gapBtn, showGaps);
  readouts.set("mean", showMean ? M.say(M.mean(values)) : "hidden");
  readouts.set("sum", showGaps ? M.say(M.gaps(values).reduce((s, v) => s + v, 0)) : "hidden");
  readouts.set("avg", showGaps ? M.say(M.averageGap(values)) : "hidden");
  document.getElementById("stage").setAttribute("aria-label", `Dots at ${values.join(", ")}${showMean ? `. Mean ${M.say(M.mean(values))}` : ""}${showGaps ? `. Gaps ${M.gaps(values).map(M.say).join(", ")}` : ""}`);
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
    document.getElementById("hint").textContent = "Each dot is one number. Its gap is how far it sits from the mean.";
    meanBtn = SimKit.button(buttons, { label: "Show the mean", onClick: () => { showMean = !showMean; refresh(); } });
    gapBtn = SimKit.button(buttons, { label: "Show the gaps", onClick: () => { showGaps = !showGaps; if (showGaps) showMean = true; refresh(); } });
    readouts = SimKit.readouts(readoutBox, { mean: "Mean", sum: "Gaps added", avg: "Average gap" });
    ["First number", "Second number", "Third number", "Fourth number"].forEach((label, i) => {
      SimKit.slider(controls, { label, min: 0, max: 20, step: 1, value: values[i], digits: 0, onChange: (v) => { values[i] = Math.round(v); refresh(); } });
    });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const x = (v) => 20 + v * 17;
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x(0), 215, x(20), 215);
    for (let v = 0; v <= 20; v++) p.line(x(v), 215, x(v), v % 5 ? 219 : 223);
    for (let v = 0; v <= 20; v += 5) words(String(v), x(v), 236, Chalk.dim);
    const mean = M.mean(values);
    if (showMean) {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.line(x(mean), 30, x(mean), 210);
      words(`mean ${M.say(mean)}`, p.constrain(x(mean), 40, W - 40), 16, Chalk.yellow);
    }
    values.forEach((v, i) => {
      const y = 55 + i * 42;
      if (showGaps) {
        p.stroke(Chalk.pink);
        p.strokeWeight(5);
        p.line(x(mean), y, x(v), y);
        if (v !== mean) words(M.say(Math.abs(v - mean)), (x(mean) + x(v)) / 2, y - 17, Chalk.pink);
      }
      p.noStroke();
      p.fill(Chalk.blue);
      p.circle(x(v), y, 16);
    });
  };
});
