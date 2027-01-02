// story-graph/sketch.js - A level that moves as time does, beside the graph it draws.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 260;
const M = StoryGraph;
const NEXT = { rises: "flat", flat: "falls", falls: "rises" };
const LABELS = ["First part", "Middle part", "Last part"];
let key = "bath";
const mine = ["rises", "flat", "falls"];
let t = 0;
let readouts;
let storyBtns;
let partBtns;
let slider;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };
const story = () => (key === "own" ? M.own(mine) : M.STORIES.find((s) => s.key === key));

function refresh() {
  if (!readouts) return;
  storyBtns.forEach((b, i) => press(b, [...M.STORIES.map((s) => s.key), "own"][i] === key));
  partBtns.forEach((b, i) => { b.textContent = `${LABELS[i]}: ${mine[i]}`; b.hidden = key !== "own"; });
  const s = story();
  const now = t === 0 ? "Not started yet." : s.parts[M.partAt(s.points, t)];
  readouts.set("now", now);
  document.getElementById("stage").setAttribute("aria-label", `Graph of ${s.up} against time. ${now}`);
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
    document.getElementById("hint").textContent = "The bar on the left is the amount. The graph keeps where the bar has been.";
    storyBtns = [...M.STORIES, { key: "own", name: "Make your own" }].map((s) => SimKit.button(buttons, { label: s.name, onClick: () => { key = s.key; t = 0; slider.set(0); refresh(); } }));
    partBtns = LABELS.map((label, i) => SimKit.button(buttons, { label, onClick: () => { mine[i] = NEXT[mine[i]]; refresh(); } }));
    readouts = SimKit.readouts(readoutBox, { now: "Now" });
    slider = SimKit.slider(controls, { label: "Time", min: 0, max: 12, step: 0.5, value: 0, digits: 1, onChange: (v) => { t = v; refresh(); } });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const s = story();
    const x = (v) => 100 + v * 22;
    const y = (a) => 220 - a * 17;
    // The amount, as a level in a jar
    const level = M.height(s.points, t);
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.blue, 120));
    p.rect(20, y(level), 40, level * 17);
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.rect(20, y(10), 40, 170);
    p.line(x(0), y(0), x(12), y(0));
    p.line(x(0), y(0), x(0), y(10));
    words(s.up, x(0), 22, Chalk.yellow, p.LEFT);
    words("time", x(6), 243, Chalk.yellow);
    // The whole shape of a story, faint, then the part that has happened
    const line = (to, color, weight) => {
      p.noFill();
      p.stroke(color);
      p.strokeWeight(weight);
      p.beginShape();
      for (const [time, amount] of s.points) if (time <= to) p.vertex(x(time), y(amount));
      p.vertex(x(to), y(M.height(s.points, to)));
      p.endShape();
    };
    line(12, SimKit.fade(p, Chalk.dim, 110), 2);
    if (t > 0) line(t, Chalk.pink, 4);
    p.noStroke();
    p.fill(Chalk.pink);
    p.circle(x(t), y(level), 10);
  };
});
