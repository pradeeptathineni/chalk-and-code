// Arrow parts: one arrow, its across part, and its up part. A second arrow can be added to it, part by part.
// The sums are in model.js.

const A = ArrowModel;
const set = { length: 5, degrees: 30, parts: true, second: false, length2: 4, degrees2: 120 };
let readouts;
const signed = (n, digits = 2) => `${n < -0.0005 ? "−" : ""}${Math.abs(n).toFixed(digits)}`;

function describe() {
  const one = A.parts(set.length, set.degrees);
  readouts.set("c", `${signed(A.cosine(set.degrees), 3)}`);
  readouts.set("s", `${signed(A.sine(set.degrees), 3)}`);
  readouts.set("x", `${set.length.toFixed(1)} × ${signed(A.cosine(set.degrees), 3)} = ${signed(one.across)}`);
  readouts.set("y", `${set.length.toFixed(1)} × ${signed(A.sine(set.degrees), 3)} = ${signed(one.up)}`);
  if (set.second) {
    const sum = A.add([{ length: set.length, degrees: set.degrees }, { length: set.length2, degrees: set.degrees2 }]);
    readouts.set("t", `${signed(sum.across)} across, ${signed(sum.up)} up: length ${sum.length.toFixed(2)}${sum.length < 0.005 ? ": the arrows cancel" : ` at ${sum.degrees.toFixed(0)}°`}`);
  } else readouts.set("t", "–");
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 560;
  let narrow = false;

  const words = (text, x, y, color, size = 13, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.4 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    const one = A.parts(set.length, set.degrees);
    const way = (n, plus, minus) => (Math.abs(n) < 0.005 ? "nothing" : `${Math.abs(n).toFixed(2)} ${n > 0 ? plus : minus}`);
    document.getElementById("say").textContent = `An arrow ${set.length.toFixed(1)} long at ${set.degrees}° is ${way(one.across, "to the right", "to the left")} and ${way(one.up, "up", "down")}.`;
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "An arrow drawn from the middle of a grid, with its across part along the bottom and its up part standing at the end. The readings under the picture give the numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { c: "Cosine of the angle", s: "Sine of the angle", x: "Across part", y: "Up part", t: "Both arrows together" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Length", min: 0, max: 8, step: 0.5, value: set.length, digits: 1, onChange: (n) => { set.length = n; changed(); } });
    SimKit.slider(controls, { label: "Angle", min: 0, max: 360, step: 5, value: set.degrees, unit: "°", digits: 0, onChange: (n) => { set.degrees = n; changed(); } });
    SimKit.checkbox(controls, { label: "Show the parts", checked: true, onChange: (on) => { set.parts = on; changed(); } });
    SimKit.checkbox(controls, { label: "Add a second arrow", onChange: (on) => { set.second = on; for (const s of extra) s.input.disabled = !on; changed(); } });
    const extra = [
      SimKit.slider(controls, { label: "Second length", min: 0, max: 8, step: 0.5, value: set.length2, digits: 1, onChange: (n) => { set.length2 = n; changed(); } }),
      SimKit.slider(controls, { label: "Second angle", min: 0, max: 360, step: 5, value: set.degrees2, unit: "°", digits: 0, onChange: (n) => { set.degrees2 = n; changed(); } }),
    ];
    for (const s of extra) s.input.disabled = true;
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    changed();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 520 : 560;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // The two parts of an arrow that starts at (x, y): across first, then up from where across ends
  function split(x, y, part, per, faint) {
    p.push();
    p.strokeWeight(2);
    p.drawingContext.setLineDash([6, 5]);
    if (Math.abs(part.across) > 0.01) SimKit.arrow(p, x, y, part.across * per, 0, faint ? SimKit.fade(p, Chalk.blue, 150) : Chalk.blue);
    if (Math.abs(part.up) > 0.01) SimKit.arrow(p, x + part.across * per, y, 0, -part.up * per, faint ? SimKit.fade(p, Chalk.pink, 150) : Chalk.pink);
    p.pop();
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const cx = W / 2;
    const cy = H / 2;
    // Room for 8 units upward, or 16 when two arrows can stack
    const first = A.parts(set.length, set.degrees);
    const both = A.parts(set.length2, set.degrees2);
    const far = set.second ? Math.max(Math.abs(first.across), Math.abs(first.up), Math.abs(first.across + both.across), Math.abs(first.up + both.up)) : 0;
    const reach = Math.max(8.5, 2 * Math.ceil(far / 2) + 0.5);
    const per = Math.min(W / 2 - 20, H / 2 - 20) / reach;
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    const each = reach > 9 ? 2 : 1;
    for (let i = -40; i <= 40; i += each) {
      p.line(cx + i * per, 0, cx + i * per, H);
      p.line(0, cy + i * per, W, cy + i * per);
    }
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(0, cy, W, cy);
    p.line(cx, 0, cx, H);
    words("across", W - 8, cy - (narrow ? 16 : 12), Chalk.dim, 11, p.RIGHT);
    words("up", cx + 8, narrow ? 16 : 12, Chalk.dim, 11, p.LEFT);
    for (let i = each * 2; i <= reach; i += each * 2) {
      words(String(i), cx + i * per, cy + (narrow ? 16 : 12), Chalk.dim, 10);
      words(String(i), cx - (narrow ? 14 : 10), cy - i * per, Chalk.dim, 10);
    }

    const one = A.parts(set.length, set.degrees);
    // The angle, as an arc from the across direction
    if (set.length > 0 && set.degrees > 0) {
      p.noFill();
      p.stroke(Chalk.yellow);
      p.strokeWeight(1.5);
      const r = Math.min(2 * per * each, 60);
      p.arc(cx, cy, r, r, -(set.degrees * Math.PI) / 180, 0);
    }
    if (set.parts) split(cx, cy, one, per, false);
    p.push();
    SimKit.arrow(p, cx, cy, one.across * per, -one.up * per, Chalk.chalk);
    p.pop();
    if (set.parts && set.length > 0) {
      if (Math.abs(one.across) > 0.3) words(`${signed(one.across)}`, cx + (one.across * per) / 2, cy + (one.up >= 0 ? 1 : -1) * (narrow ? 34 : 26), Chalk.blue, 12);
      if (Math.abs(one.up) > 0.3) words(`${signed(one.up)}`, cx + one.across * per + (one.across >= 0 ? 1 : -1) * (narrow ? 34 : 28), cy - (one.up * per) / 2, Chalk.pink, 12);
    }
    if (set.second) {
      const two = A.parts(set.length2, set.degrees2);
      const tx = cx + one.across * per;
      const ty = cy - one.up * per;
      if (set.parts) split(tx, ty, two, per, true);
      p.push();
      SimKit.arrow(p, tx, ty, two.across * per, -two.up * per, Chalk.green);
      SimKit.arrow(p, cx, cy, (one.across + two.across) * per, -(one.up + two.up) * per, Chalk.yellow);
      p.pop();
      words("second arrow, drawn from the tip of the first", narrow ? W / 2 : 190, H - (narrow ? 44 : 34), Chalk.green, 11);
      words("both together", narrow ? W / 2 : 190, H - (narrow ? 20 : 16), Chalk.yellow, 11);
    }
  };
});
