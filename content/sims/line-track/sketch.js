// line-track/sketch.js - Draws a robot following a line from above, and charts how far the line is from the middle of
// its sensor row.
//
// Two views, picked with the buttons or the page address:
//   ?mode=line  one gain and the speed, with the two-sensor on-off rule to compare (default)
//   ?mode=pid   three gains, a heavy robot, and one weak motor
// For pictures: ?p=20&i=10&d=4&speed=20&heavy=1&weak=1&onoff=1&end=1 sets the controls and jumps to the end of the run.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const M = LineTrack;
const VIEWS = ["line", "pid"];
const TITLES = { line: "Follow a line", pid: "Three terms: P, I, and D" };
const HINTS = {
  line: "The sensor row under the robot's nose reports how far the line is from its middle. The turn is the gain times that error. Set the gain and the speed, then press Run. Change a gain or nudge the robot while it drives.",
  pid: "P answers the error now, I answers error that stays, and D answers how fast the error is changing. Set the three gains, then press Run. Change them or nudge the robot while it drives.",
};
const MAP = { top: 8, height: 300 };
const CHART = { top: 350, height: 150, left: 46, right: 528 };
const START = {
  line: { p: 10, i: 0, d: 0, speed: 20, heavy: false, weak: false, onOff: false },
  pid: { p: 20, i: 0, d: 0, speed: 20, heavy: true, weak: true, onOff: false },
};

let view = "line";
let set = { ...START.line };
let result = null; // the whole run, worked out when a control changes
let shown = 0; // how many samples of it are drawn so far
let playing = false;
let changes = []; // what the learner changed while the robot was driving
let readouts, viewBtns, btns;
const sliders = {};
const boxes = {};

// A change made while the robot drives counts from where it is now, and what it has already done stays
function now(change) {
  changes.push({ t: result.samples[Math.max(0, shown - 1)].t, ...change });
  result = M.run({ ...first, changes });
  shown = Math.min(shown, result.samples.length);
  refresh();
}
let first = null; // the settings the run started with
function work() {
  changes = [];
  first = { ...set };
  result = M.run(set);
  shown = 0;
  playing = false;
  refresh();
}
function setView(v) {
  view = VIEWS.includes(v) ? v : "line";
  set = { ...START[view] };
  for (const k of ["p", "i", "d", "speed"]) sliders[k].set(set[k]);
  for (const k of ["heavy", "weak", "onOff"]) boxes[k].input.checked = set[k];
  work();
}
function ending() {
  if (result.lost !== null) return `Lost the line in ${M.NAMES[result.lostIn - 1]}`;
  return result.done ? "Followed the whole line" : "Ran out of time";
}

function refresh() {
  if (!btns) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, k) => {
    const on = VIEWS[k] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const pid = view === "pid";
  sliders.i.input.closest("label").style.display = pid ? "" : "none";
  sliders.d.input.closest("label").style.display = pid ? "" : "none";
  boxes.heavy.input.closest("label").style.display = pid ? "" : "none";
  boxes.weak.input.closest("label").style.display = pid ? "" : "none";
  boxes.onOff.input.closest("label").style.display = pid ? "none" : "";
  btns.run.textContent = playing ? "Pause" : shown > 0 && shown < result.samples.length ? "Carry on" : "Run";
  const ended = shown >= result.samples.length;
  const now = result.samples[Math.max(0, Math.min(shown, result.samples.length) - 1)];
  readouts.set("time", shown ? `${(ended ? result.time : now.t).toFixed(1)} s` : "0.0 s");
  readouts.set("error", shown ? `${now.error.toFixed(1)} cm` : "not started");
  readouts.set("worst", ended ? `${result.worst.toFixed(1)} cm` : "at the end");
  readouts.set("swings", ended ? String(result.swings) : "at the end");
  const off = result.offCenter;
  readouts.set("off", !ended ? "at the end" : off === null ? "never got there" : Math.abs(off) < 0.005 ? "0.00 cm" : `${Math.abs(off).toFixed(2)} cm to the ${off < 0 ? "left" : "right"} of the line`);
  // The one-gain view has no steady push, so its robot is never off-center: that readout shows in the other view only
  document.querySelectorAll("#readouts > span")[4].style.display = pid ? "" : "none";
  readouts.set("end", ended ? ending() : shown ? "running" : "press Run");
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    p.resizeCanvas(w, Math.round((w * 540) / W));
  };
  // The track's box, so the map can be scaled to fit
  const pts = M.track.points;
  const box = pts.reduce((b, q) => ({ x0: Math.min(b.x0, q.x), x1: Math.max(b.x1, q.x), y0: Math.min(b.y0, q.y), y1: Math.max(b.y1, q.y) }), { x0: 0, x1: 0, y0: 0, y1: 0 });
  const zoom = Math.min((W - 60) / (box.x1 - box.x0), (MAP.height - 50) / (box.y1 - box.y0));
  const sx = (x) => (W - (box.x1 - box.x0) * zoom) / 2 + (x - box.x0) * zoom;
  const sy = (y) => MAP.top + MAP.height - 25 - (y - box.y0) * zoom; // left of the robot is up the screen at the start

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, 540).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(20);

    const views = document.getElementById("views");
    viewBtns = VIEWS.map((v) => SimKit.button(views, { label: v === "line" ? "One gain" : "Three gains", onClick: () => setView(v) }));
    readouts = SimKit.readouts(document.getElementById("readouts"), { time: "Time", error: "Error now", worst: "Biggest error", swings: "Swings", off: "Off-center before the first bend", end: "Result" });
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      if (playing) now({ [k]: v });
      else work();
    };
    sliders.p = SimKit.slider(controls, { label: "Gain P", min: 0, max: 60, step: 1, value: 10, digits: 0, onChange: change("p") });
    sliders.i = SimKit.slider(controls, { label: "Gain I", min: 0, max: 40, step: 1, value: 0, digits: 0, onChange: change("i") });
    sliders.d = SimKit.slider(controls, { label: "Gain D", min: 0, max: 8, step: 0.5, value: 0, digits: 1, onChange: change("d") });
    sliders.speed = SimKit.slider(controls, { label: "Speed", min: 10, max: 40, step: 5, value: 20, digits: 0, unit: "cm/s", onChange: change("speed") });
    boxes.onOff = SimKit.checkbox(controls, { label: "On-off steering", onChange: change("onOff") });
    boxes.heavy = SimKit.checkbox(controls, { label: "Heavy robot", onChange: change("heavy") });
    boxes.weak = SimKit.checkbox(controls, { label: "One weak motor", onChange: change("weak") });
    const buttons = document.getElementById("buttons");
    btns = {
      run: SimKit.button(buttons, {
        label: "Run",
        primary: true,
        onClick: () => {
          if (shown >= result.samples.length) shown = 0;
          playing = !playing;
          refresh();
        },
      }),
      end: SimKit.button(buttons, {
        label: "Skip to the end",
        onClick: () => {
          shown = result.samples.length;
          playing = false;
          refresh();
        },
      }),
      nudge: SimKit.button(buttons, { label: "Nudge the robot", onClick: () => {
        if (!playing) playing = true, shown = Math.max(1, shown >= result.samples.length ? 1 : shown);
        now({ nudge: 3 });
      } }),
      again: SimKit.button(buttons, { label: "Back to the start", onClick: () => work() }),
    };

    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    setView(wanted || "line");
    for (const k of ["p", "i", "d", "speed"]) {
      if (asked.has(k)) {
        set[k] = Number(asked.get(k));
        sliders[k].set(set[k]);
      }
    }
    for (const [k, name] of [["heavy", "heavy"], ["weak", "weak"], ["onOff", "onoff"]]) {
      if (asked.has(name)) {
        set[k] = asked.get(name) === "1";
        boxes[k].input.checked = set[k];
      }
    }
    work();
    if (asked.get("end")) {
      shown = result.samples.length;
      refresh();
    }
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };

  function drawMap() {
    // The line itself
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(5);
    p.beginShape();
    for (let k = 0; k < pts.length; k += 4) p.vertex(sx(pts[k].x), sy(pts[k].y));
    p.vertex(sx(pts[pts.length - 1].x), sy(pts[pts.length - 1].y));
    p.endShape();
    words("start", sx(0) + 2, sy(0) + 20, 18, Chalk.dim);
    words("end", sx(pts[pts.length - 1].x) - 2, sy(pts[pts.length - 1].y) + 20, 18, Chalk.dim, p.RIGHT);
    // Where the robot's wheels have been
    const upTo = Math.min(shown, result.samples.length);
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.beginShape();
    for (let k = 0; k < upTo; k++) p.vertex(sx(result.samples[k].x), sy(result.samples[k].y));
    p.endShape();
    // The robot: a body, and the sensor row across its nose
    const ended = shown >= result.samples.length;
    const at = ended ? result : result.samples[Math.max(0, upTo - 1)];
    p.push();
    p.translate(sx(at.x), sy(at.y));
    p.rotate(-at.heading);
    p.scale(zoom);
    p.noStroke();
    p.fill(ended && result.lost !== null ? Chalk.pink : Chalk.blue);
    p.rect(-4, -5, 12, 10, 2);
    p.stroke(Chalk.yellow);
    p.strokeWeight(1.6);
    p.line(M.NOSE, -M.REACH, M.NOSE, M.REACH);
    p.pop();
    if (ended) words(ending(), W / 2, MAP.top + 16, 19, result.lost !== null ? Chalk.pink : Chalk.green, p.CENTER);
  }

  function drawChart() {
    const { top, height, left, right } = CHART;
    const mid = top + height / 2;
    const span = Math.max(20, Math.ceil(result.time / 5) * 5);
    const tx = (t) => left + ((right - left) * t) / span;
    const ey = (e) => mid - (e / M.REACH) * (height / 2);
    words("Error: how far off-center the line is", 12, top - 20, 18, Chalk.chalk);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(left, top, left, top + height);
    p.line(left, mid, right, mid);
    p.drawingContext.setLineDash([4, 5]);
    p.line(left, top, right, top);
    p.line(left, top + height, right, top + height);
    p.drawingContext.setLineDash([]);
    words("+7", left - 6, top + 2, 18, Chalk.dim, p.RIGHT);
    words("0", left - 6, mid, 18, Chalk.dim, p.RIGHT);
    words("-7", left - 6, top + height - 2, 18, Chalk.dim, p.RIGHT);
    for (let t = 5; t <= span; t += 5) words(`${t} s`, tx(t), top + height + 14, 18, Chalk.dim, p.CENTER);
    words("line to the left", right, top + 14, 18, Chalk.dim, p.RIGHT);
    words("line to the right", right, top + height - 14, 18, Chalk.dim, p.RIGHT);
    const upTo = Math.min(shown, result.samples.length);
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    for (let k = 0; k < upTo; k++) p.vertex(tx(result.samples[k].t), ey(result.samples[k].error));
    p.endShape();
    if (upTo >= result.samples.length && result.lost !== null) {
      p.noStroke();
      p.fill(Chalk.pink);
      p.circle(tx(result.lost), ey(Math.sign(result.samples[result.samples.length - 1].error) * M.REACH), 12);
    }
  }

  p.draw = () => {
    if (playing) {
      // Two samples a frame at 20 frames a second is twice real time
      shown = Math.min(result.samples.length, shown + 2);
      if (shown >= result.samples.length) playing = false;
      refresh();
    }
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    drawMap();
    drawChart();
    p.pop();
  };
});
