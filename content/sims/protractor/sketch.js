// protractor/sketch.js - A half-circle protractor with its two scales, and an angle laid on it.
//
// Two views:
//   ?mode=measure  read the size of an angle, then show it (default)
//   ?mode=draw     move the second side until the angle has the asked size, then check it
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 330;
const M = Protractor;
const CX = W / 2;
const CY = 282;

let view = "measure";
let fromLeft = false;
let shown = false;
let at = { measure: 0, draw: 0 };
let drawn = 0;
let readouts, viewBtns, slider, showBtn, checkBtn;

const target = () => (view === "measure" ? M.MEASURE[at.measure] : M.DRAW[at.draw]);
const turn = () => (view === "measure" ? target() : drawn);

function refresh() {
  if (!readouts) return;
  const measure = view === "measure";
  viewBtns.forEach((b, i) => {
    const on = (i === 0) === measure;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  slider.input.closest(".control").style.display = measure ? "none" : "";
  showBtn.style.display = measure ? "" : "none";
  checkBtn.style.display = measure ? "none" : "";
  document.getElementById("hint").textContent = measure
    ? "The protractor's center is on the corner, and one side lies along a zero. Read where the other side crosses."
    : "One side lies along a zero. Move the other side until the angle is the size asked for.";
  readouts.set("task", measure ? "measure this angle" : `draw an angle of ${target()}°`);
  readouts.set("size", !shown ? "hidden" : `${turn()}°`);
  readouts.set("kind", !shown ? "hidden" : turn() < 90 ? "narrower" : turn() === 90 ? "the same" : "wider");
  readouts.set("check", measure || !shown ? "not yet" : drawn === target() ? "yes, that is the size asked for" : `not yet, it is ${Math.abs(drawn - target())}° ${drawn < target() ? "too small" : "too big"}`);
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    viewBtns = [["measure", "Measure an angle"], ["draw", "Draw an angle"]].map(([name, label]) =>
      SimKit.button(document.getElementById("views"), { label, onClick: () => { view = name; shown = false; refresh(); } }),
    );
    readouts = SimKit.readouts(document.getElementById("readouts"), { task: "Your task", size: "Size of the angle", kind: "Next to a paper corner", check: "Check" });
    const controls = document.getElementById("controls");
    slider = SimKit.slider(controls, { label: "Move the second side", min: 0, max: 180, step: 5, value: 0, digits: 0, onChange: (v) => { drawn = Math.round(v); shown = false; refresh(); } });
    // The slider's own number would be the reading, so the protractor is the only place to read it
    slider.input.closest(".control").querySelector("output").style.display = "none";
    const left = SimKit.checkbox(controls, { label: "Start from the left side", onChange: (v) => { fromLeft = v; refresh(); } });
    const buttons = document.getElementById("buttons");
    const show = () => { shown = true; refresh(); };
    showBtn = SimKit.button(buttons, { label: "Show the size", primary: true, onClick: show });
    checkBtn = SimKit.button(buttons, { label: "Check my angle", primary: true, onClick: show });
    SimKit.button(buttons, { label: "Next angle", onClick: () => {
      at[view] = (at[view] + 1) % (view === "measure" ? M.MEASURE : M.DRAW).length;
      drawn = 0; slider.set(0); shown = false; refresh();
    } });

    const asked = new URLSearchParams(window.location.search);
    view = asked.get("mode") === "draw" ? "draw" : "measure";
    fromLeft = asked.get("left") === "1";
    left.input.checked = fromLeft;
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  const spot = (deg, r) => [CX + r * Math.cos((deg * Math.PI) / 180), CY - r * Math.sin((deg * Math.PI) / 180)];
  const side = (deg, color) => {
    p.stroke(color);
    p.strokeWeight(4);
    p.line(CX, CY, ...spot(deg, 262));
    // An arrowhead: the side goes on past what is drawn
    p.line(...spot(deg, 262), ...spot(deg + 2, 248));
    p.line(...spot(deg, 262), ...spot(deg - 2, 248));
  };

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    // The protractor: a half circle with a tick every 5 degrees and two scales
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.arc(CX, CY, 476, 476, p.PI, p.TWO_PI);
    p.line(CX - 238, CY, CX + 238, CY);
    for (let d = 0; d <= 180; d += 5) p.line(...spot(d, 238), ...spot(d, d % 10 ? 231 : 224));
    p.noStroke();
    p.fill(Chalk.yellow);
    p.textAlign(p.LEFT, p.TOP);
    p.text("outer scale", 14, CY + 12);
    p.fill(Chalk.blue);
    p.textAlign(p.RIGHT, p.TOP);
    p.text("inner scale", W - 14, CY + 12);
    const base = fromLeft ? 180 : 0;
    const other = M.direction(turn(), fromLeft);
    side(base, Chalk.chalk);
    side(other, Chalk.pink);
    p.noFill();
    p.stroke(Chalk.green);
    p.strokeWeight(3);
    if (turn() === 90) {
      p.rect(fromLeft ? CX - 34 : CX, CY - 34, 34, 34);
    } else if (turn() > 0) {
      const a = (Math.min(base, other) * Math.PI) / 180;
      const b = (Math.max(base, other) * Math.PI) / 180;
      p.arc(CX, CY, 84, 84, -b, -a);
    }
    // The scales go on after the sides, each number on a patch of board, so a side never strikes one out
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(13);
    const number = (value, deg, r, color) => {
      const [x, y] = spot(deg, r);
      p.noStroke();
      p.fill(Chalk.board);
      p.rect(x - p.textWidth(value) / 2 - 2, y - 8, p.textWidth(value) + 4, 16);
      p.fill(color);
      p.text(value, x, y);
    };
    for (let d = 0; d <= 180; d += 20) {
      // The numbers at the two ends sit just above the base line, clear of the sides
      const lift = d === 0 ? 4 : d === 180 ? 176 : d;
      number(String(180 - d), lift, 204, Chalk.yellow);
      number(String(d), lift, 156, Chalk.blue);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(CX, CY, 10);
    p.textAlign(p.CENTER, p.TOP);
    p.text("center", CX, CY + 12);
  };
});
