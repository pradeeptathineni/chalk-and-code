// two-groups/sketch.js - Two rows of dots on one number line. The difference and the average gap move apart from each other.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 240;
const M = TwoGroups;
let gap = 1;
let apart = 3;
let showMeans = false;
let showCount = false;
let readouts;
let meanBtn;
let countBtn;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };

function refresh() {
  if (!readouts) return;
  press(meanBtn, showMeans);
  press(countBtn, showCount);
  readouts.set("means", showMeans ? `${10} and ${10 + apart}` : "hidden");
  readouts.set("count", showCount ? `${apart} ÷ ${gap} = ${M.say(M.count(gap, apart))}` : "hidden");
  document.getElementById("stage").setAttribute("aria-label", `Shade: ${M.shade(gap).join(", ")}. Sun: ${M.sun(gap, apart).join(", ")}.`);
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
    document.getElementById("hint").textContent = "Blue plants grew in shade and pink plants in sun. Heights are in centimeters.";
    meanBtn = SimKit.button(buttons, { label: "Show the means", onClick: () => { showMeans = !showMeans; refresh(); } });
    countBtn = SimKit.button(buttons, { label: "Show the count", onClick: () => { showCount = !showCount; refresh(); } });
    readouts = SimKit.readouts(readoutBox, { means: "Means", count: "Average gaps apart" });
    SimKit.slider(controls, { label: "Average gap", min: 1, max: 6, step: 1, value: gap, digits: 0, unit: "cm", onChange: (v) => { gap = Math.round(v); refresh(); } });
    SimKit.slider(controls, { label: "Difference between means", min: 0, max: 12, step: 1, value: apart, digits: 0, unit: "cm", onChange: (v) => { apart = Math.round(v); refresh(); } });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const x = (v) => 22 + v * 11.9;
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x(0), 200, x(28), 200);
    for (let v = 0; v <= 28; v++) p.line(x(v), 200, x(v), v % 4 ? 203 : 208);
    for (let v = 0; v <= 28; v += 4) words(String(v), x(v), 222, Chalk.dim);
    const rows = [["Shade", M.shade(gap), Chalk.blue, 70, 10], ["Sun", M.sun(gap, apart), Chalk.pink, 150, 10 + apart]];
    for (const [name, values, color, y, mean] of rows) {
      words(name, 8, y - 40, color, p.LEFT);
      if (showMeans) {
        p.stroke(color);
        p.strokeWeight(2);
        p.line(x(mean), y - 26, x(mean), y + 24);
        words(`mean ${mean}`, x(mean), y - 40, color);
      }
      p.noStroke();
      p.fill(color);
      // Two plants share a height, so they are stacked
      values.forEach((v, i) => p.circle(x(v), y + (i % 2 ? 8 : -8), 13));
    }
  };
});
