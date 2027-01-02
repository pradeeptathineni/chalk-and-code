// The jiggle watch: a speck under a microscope, its path, and (when asked for) the molecules knocking it.
// Every knock is worked out in model.js.

const J = JiggleModel;
const $ = (id) => document.getElementById(id);
const set = { celsius: 20, radius: 12, show: false, trace: true, fast: false, running: true };
const go = 5; // seconds in one go: how far the speck gets in this time is what is averaged
let world, path, from, goes, readouts, sketch, startButton;
let mark = null; // where the learner says the speck will be, and when to look
const microns = (units) => (units / 10).toFixed(1);

function fresh() {
  world = J.make({ seed: Math.floor(Math.random() * 1e9), celsius: set.celsius, radius: set.radius });
  path = [[world.speck.x, world.speck.y]];
  from = { x: world.speck.x, y: world.speck.y, time: 0 };
  goes = [];
  mark = null;
  tell();
}

function tell() {
  const here = Math.hypot(world.speck.x - from.x, world.speck.y - from.y);
  readouts.set("time", `${world.time.toFixed(1)} s`);
  readouts.set("hits", world.hits.toLocaleString("en-US"));
  readouts.set("now", `${microns(here)} µm`);
  readouts.set("mean", goes.length ? `${microns(goes.reduce((a, b) => a + b, 0) / goes.length)} µm (${goes.length} ${goes.length === 1 ? "go" : "goes"})` : "–");
  $("say").textContent = mark && mark.off !== null
    ? `After ${go} seconds it was ${microns(mark.off)} µm from your mark. Nobody can do much better: each lurch is chance.`
    : set.show
    ? "Each dot is an air molecule, drawn far bigger than life. None is aimed at the speck. At any moment a few more happen to strike one side than the other, and the speck lurches."
    : "The speck never settles. Every 5 seconds the watch notes how far it got and starts a new go from where it is. One go tells you little: the average of many is the measurement.";
}

new p5((p) => {
  sketch = p;
  let stage, W = 960, H = 576, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A microscope's view of one speck of smoke jiggling in still air, with the crooked path it has taken. How far it has wandered is in the readings below.");
    readouts = SimKit.readouts($("readouts"), { time: "Time", hits: "Knocks so far", now: "This go", mean: "Average wander in 5 s" });
    const controls = $("controls");
    SimKit.slider(controls, { label: "Temperature of the air", min: -150, max: 450, step: 10, value: set.celsius, unit: "°C", digits: 0, onChange: (v) => { set.celsius = v; fresh(); } });
    SimKit.slider(controls, { label: "Width of the speck", min: 1.2, max: 4.8, step: 0.2, value: (2 * set.radius) / 10, unit: "µm", onChange: (v) => { set.radius = (v * 10) / 2; fresh(); } });
    SimKit.checkbox(controls, { label: "Show the molecules", onChange: (on) => { set.show = on; tell(); } });
    SimKit.checkbox(controls, { label: "Trace the path", checked: true, onChange: (on) => (set.trace = on) });
    SimKit.checkbox(controls, { label: "Run 4 times faster", onChange: (on) => (set.fast = on) });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    startButton = SimKit.button(buttons, { label: "Pause", primary: true, onClick: () => { set.running = !set.running; startButton.textContent = set.running ? "Pause" : "Carry on"; } });
    SimKit.button(buttons, { label: "Start again", onClick: fresh });
    canvas.elt.addEventListener("click", (e) => {
      const box = canvas.elt.getBoundingClientRect(), S = J.box.wide / box.width;
      mark = { x: (e.clientX - box.left) * S, y: (e.clientY - box.top) * S, at: world.time + go, off: null };
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    fresh();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    if (set.running) {
      for (let n = 0; n < (set.fast ? 8 : 2); n += 1) {
        J.step(world, 1 / 120);
        if (mark && mark.off === null && world.time >= mark.at) {
          mark.off = Math.hypot(world.speck.x - mark.x, world.speck.y - mark.y);
          tell();
        }
        if (world.time - from.time >= go) {
          goes.push(Math.hypot(world.speck.x - from.x, world.speck.y - from.y));
          from = { x: world.speck.x, y: world.speck.y, time: world.time };
        }
      }
      const last = path[path.length - 1];
      if (Math.hypot(world.speck.x - last[0], world.speck.y - last[1]) > 1.5) path.push([world.speck.x, world.speck.y]);
      if (path.length > 4000) path.splice(0, path.length - 4000);
      if (p.frameCount % 6 === 0) tell();
    }
    const S = W / J.box.wide, size = narrow ? 30 : 15;
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (set.show) {
      p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 200));
      for (const m of world.molecules) p.rect(m.x * S - 1.5, m.y * S - 1.5, 3.5, 3.5);
    }
    if (set.trace && path.length > 1) {
      p.noFill(); p.stroke(Chalk.pink); p.strokeWeight(narrow ? 3 : 1.6);
      p.beginShape(); for (const [x, y] of path) p.vertex(x * S, y * S); p.endShape();
    }
    if (mark) {
      p.noFill(); p.stroke(Chalk.green); p.strokeWeight(narrow ? 4 : 2.5);
      p.circle(mark.x * S, mark.y * S, narrow ? 30 : 18);
    }
    // Where this go began
    p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(narrow ? 3 : 1.5);
    p.line(from.x * S - 9, from.y * S, from.x * S + 9, from.y * S); p.line(from.x * S, from.y * S - 9, from.x * S, from.y * S + 9);
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.fill(SimKit.fade(p, Chalk.yellow, 235));
    p.circle(world.speck.x * S, world.speck.y * S, 2 * world.speck.radius * S);
    // A scale bar: 10 micrometers
    const bar = 100 * S, bx = W - bar - 18, by = H - 18;
    p.stroke(Chalk.dim); p.strokeWeight(2); p.line(bx, by, bx + bar, by); p.line(bx, by - 6, bx, by + 6); p.line(bx + bar, by - 6, bx + bar, by + 6);
    words("10 µm", bx + bar / 2, by - 10, size, Chalk.dim, p.CENTER);
    words("+ where this go began", 14, H - 14, size, Chalk.dim);
  };
});
