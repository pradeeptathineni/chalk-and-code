// Bouncing ball: the same two updates a game uses, done once per frame.
//
//     velocity = velocity - gravity × dt     (gravity changes the velocity)
//     height   = height   + velocity × dt    (velocity changes the height)
//
// Height is measured up from the floor, so up is positive. dt is the time between
// frames. At the floor the velocity flips and is multiplied by the bounciness.
// Stepping like this is close to, but not exactly, the true motion:
//     height = start − ½ × gravity × time²
// and the gap shrinks as the frames get shorter.

const W = 640;
const H = 600;
const FLOOR = 540; // screen y of the floor
const PX_PER_M = 120; // 4 metres fits above the floor
const GRAPH_X = 230;
const GRAPH_W = 390;
const SPAN = 6; // seconds shown on the graph

let gravity, drop, bounciness, fps, readouts, pauseBtn;
let s; // the ball's state
let running = false;
let waiting = 0; // real time not yet turned into frames

function reset() {
  s = { t: 0, h: drop.value(), v: 0, bounces: 0, resting: false, trail: [[0, drop.value()]] };
  waiting = 0;
}

// Advance the ball by one frame
function step() {
  if (s.resting) return;
  const dt = 1 / fps.value();
  const g = gravity.value();
  s.v -= g * dt;
  s.h += s.v * dt;
  s.t += dt;
  if (s.h <= 0) {
    s.h = 0;
    s.v = -s.v * bounciness.value();
    s.bounces += 1;
    // too slow to rise for even one frame: stop
    if (s.v < g * dt * 1.5) {
      s.v = 0;
      s.resting = true;
    }
  }
  s.trail.push([s.t, s.h]);
  while (s.trail[0][0] < s.t - SPAN) s.trail.shift();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  function setRunning(on) {
    running = on;
    pauseBtn.textContent = on ? "Pause" : "Play";
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const controls = document.getElementById("controls");
    const restart = () => {
      reset();
      setRunning(false);
    };
    gravity = SimKit.slider(controls, { label: "Gravity", min: 1, max: 25, step: 0.1, value: 9.8, unit: "m/s²", onChange: () => (s.resting = false) });
    drop = SimKit.slider(controls, { label: "Drop height", min: 0.5, max: 4, step: 0.1, value: 3, unit: "m", onChange: restart });
    bounciness = SimKit.slider(controls, { label: "Bounciness", min: 0, max: 1, step: 0.05, value: 0.8, digits: 2 });
    fps = SimKit.slider(controls, { label: "Frames per second", min: 10, max: 120, step: 10, value: 60, digits: 0, onChange: restart });

    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Drop", primary: true, onClick: () => { reset(); setRunning(true); } });
    pauseBtn = SimKit.button(buttons, { label: "Play", onClick: () => setRunning(!running) });
    SimKit.button(buttons, { label: "One frame", onClick: () => { setRunning(false); step(); } });
    for (const [name, g] of [["Moon", 1.6], ["Earth", 9.8], ["Jupiter", 24.8]]) {
      SimKit.button(buttons, { label: name, onClick: () => { gravity.set(g); reset(); setRunning(true); } });
    }

    readouts = SimKit.readouts(document.getElementById("readouts"), { t: "Time", h: "Height", v: "Velocity", b: "Bounces", x: "Exact height before first bounce" });
    reset();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  const screenY = (h) => FLOOR - h * PX_PER_M;

  p.draw = () => {
    if (running) {
      waiting += Math.min(p.deltaTime / 1000, 0.1);
      while (waiting >= 1 / fps.value()) {
        step();
        waiting -= 1 / fps.value();
      }
    }

    SimKit.grid(p, (60 * p.width) / W); // drawn in screen pixels, before scaling
    p.scale(p.width / W);

    // Floor and metre lines shared by the ball and the graph
    p.textSize(20);
    for (let m = 0; m <= 4; m++) {
      p.stroke(m === 0 ? Chalk.chalk : Chalk.grid);
      p.strokeWeight(m === 0 ? 3 : 2);
      p.line(10, screenY(m), W - 10, screenY(m));
      p.noStroke();
      p.fill(Chalk.dim);
      p.textAlign(p.LEFT, p.BOTTOM);
      p.text(`${m} m`, 14, screenY(m) - 3);
    }

    // Ball: its bottom edge is its height
    p.noStroke();
    p.fill(Chalk.pink);
    p.circle(120, screenY(s.h) - 18, 36);
    // Velocity arrow, up is positive
    SimKit.arrow(p, 180, screenY(s.h) - 18, 0, -s.v * 6, Chalk.yellow);

    // Height against time
    const start = Math.max(0, s.t - SPAN);
    const gx = (t) => GRAPH_X + ((t - start) / SPAN) * GRAPH_W;
    p.noFill();
    p.stroke(Chalk.blue);
    p.strokeWeight(3);
    p.beginShape();
    for (const [t, h] of s.trail) p.vertex(gx(t), screenY(h));
    p.endShape();

    // Exact free fall until the ball first reaches the floor
    const g = gravity.value();
    const fall = Math.sqrt((2 * drop.value()) / g);
    if (start === 0) {
      p.stroke(Chalk.green);
      p.strokeWeight(2);
      p.drawingContext.setLineDash([6, 6]);
      p.beginShape();
      for (let i = 0; i <= 30; i++) {
        const t = (fall * i) / 30;
        p.vertex(gx(t), screenY(drop.value() - 0.5 * g * t * t));
      }
      p.endShape();
      p.drawingContext.setLineDash([]);
    }

    p.noStroke();
    p.textAlign(p.LEFT, p.TOP);
    p.fill(Chalk.blue);
    p.text("height, frame by frame", GRAPH_X, FLOOR + 14);
    p.fill(Chalk.green);
    p.text("exact fall (dashed)", GRAPH_X + 240 - 20, FLOOR + 38);
    p.fill(Chalk.yellow);
    p.text("arrow: velocity", 20, FLOOR + 14);

    readouts.set("t", `${s.t.toFixed(2)} s`);
    readouts.set("h", `${s.h.toFixed(2)} m`);
    readouts.set("v", `${s.v.toFixed(2)} m/s`);
    readouts.set("b", `${s.bounces}${s.resting ? " (at rest)" : ""}`);
    readouts.set("x", s.bounces === 0 ? `${Math.max(0, drop.value() - 0.5 * g * s.t * s.t).toFixed(2)} m` : "–");
  };
});
