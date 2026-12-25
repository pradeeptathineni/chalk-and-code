// Walk the number line: adding and subtracting with negative numbers.
//
// The walker follows two rules:
//     the operation says which way to FACE:  add → face right, subtract → face left
//     the number says how to STEP:           positive → forwards, negative → backwards
// So the direction of travel is (facing) × (sign of the number), and
//     end = start + b   or   end = start − b
// which is why subtracting a negative moves to the right.
// Open with ?mode=subtract to start on subtraction.

let op = new URLSearchParams(location.search).get("mode") === "subtract" ? -1 : 1;
let start, change, readouts;
let progress = 0, walking = false;

const MIN = -20, MAX = 20; // start and change are each within ±10
const signed = (n) => (n < 0 ? `(${n})` : `${n}`).replace("-", "−");
const show = (n) => `${n}`.replace("-", "−");

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const opButtons = {};

  const reset = () => { progress = 0; walking = false; };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 320).parent(stage);
    fit();
    p.textFont("Helvetica");

    const modes = document.getElementById("modes");
    opButtons[1] = SimKit.button(modes, { label: "Add", onClick: () => { op = 1; reset(); } });
    opButtons[-1] = SimKit.button(modes, { label: "Subtract", onClick: () => { op = -1; reset(); } });

    const controls = document.getElementById("controls");
    start = SimKit.slider(controls, { label: "Start at", min: -10, max: 10, step: 1, value: -3, digits: 0, onChange: reset });
    change = SimKit.slider(controls, { label: "Number to add or subtract", min: -10, max: 10, step: 1, value: 5, digits: 0, onChange: reset });

    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Walk", primary: true, onClick: () => { progress = 0; walking = true; } });
    SimKit.button(buttons, { label: "Back to the start", onClick: reset });

    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Sum", b: "Walker faces", c: "Steps" });
  };

  function fit() {
    const narrow = (stage.clientWidth || 800) < 600;
    SimKit.fit(p, stage, narrow ? 1.15 : 2.2);
  }
  p.windowResized = fit;

  p.draw = () => {
    SimKit.grid(p, 40);
    for (const key in opButtons) opButtons[key].className = Number(key) === op ? "primary" : "";

    const a = start.value(), b = change.value();
    const end = a + op * b;
    const travel = end - a; // signed number of steps
    if (walking) {
      progress += Math.min(p.deltaTime, 50) / 1000 * 4; // four steps a second
      if (progress >= Math.abs(travel)) { progress = Math.abs(travel); walking = false; }
    }
    const done = progress === Math.abs(travel);
    const pos = a + Math.sign(travel) * progress;

    const left = 24, right = p.width - 24;
    const X = (v) => left + ((v - MIN) / (MAX - MIN)) * (right - left);
    const y = p.height * 0.66;

    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(left, y, right, y);
    for (let v = MIN; v <= MAX; v++) {
      const major = v % 5 === 0;
      p.stroke(v === 0 ? Chalk.yellow : Chalk.chalk);
      p.strokeWeight(v === 0 ? 3 : 1);
      p.line(X(v), y - (major ? 9 : 4), X(v), y + (major ? 9 : 4));
      // Label every number when there is room, otherwise every fifth.
      if (major || p.width > 700) {
        p.noStroke();
        p.fill(v === 0 ? Chalk.yellow : Chalk.dim);
        p.textSize(12);
        p.textAlign(p.CENTER, p.TOP);
        p.text(show(v), X(v), y + 14);
      }
    }

    // Start mark and the path walked so far
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(X(a), y, 11);
    if (progress > 0) SimKit.arrow(p, X(a), y - 16, X(pos) - X(a), 0, travel > 0 ? Chalk.green : Chalk.pink);

    // The walker: a head, a body and a nose that shows which way it faces.
    const wx = X(pos), wy = y - 46;
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(wx, wy + 8, wx, wy + 24);
    p.line(wx, wy + 24, wx - 7, wy + 34);
    p.line(wx, wy + 24, wx + 7, wy + 34);
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(wx, wy, 18);
    p.triangle(wx + op * 8, wy - 6, wx + op * 19, wy, wx + op * 8, wy + 6);

    const sum = `${show(a)} ${op === 1 ? "+" : "−"} ${signed(b)} = ${done ? show(end) : "?"}`;
    p.fill(Chalk.chalk);
    p.textSize(22);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(sum, p.width / 2, p.height * 0.18);
    p.fill(Chalk.dim);
    p.textSize(14);
    p.text("Warmer and money you have: right. Colder and money owed: left.", p.width * 0.05, p.height * 0.84, p.width * 0.9, p.height * 0.14);

    readouts.set("a", sum);
    readouts.set("b", op === 1 ? "right (add)" : "left (subtract)");
    readouts.set("c", b === 0 ? "none" : `${Math.abs(b)} ${b > 0 ? "forwards" : "backwards"}`);
  };
});
