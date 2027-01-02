// Line plotter: points and straight lines on the coordinate plane.
//
// A point (x, y) is x steps across and y steps up from the origin (0, 0).
// A straight line is every point that obeys
//     y = m × x + b
// where m is the slope (rise ÷ run) and b is the value of y when x is 0.

const RANGE = 10; // the grid runs from -10 to 10 both ways

let W = 960;
let H = 540;

const num = (v) => String(+v.toFixed(2)).replace("-", "−");
const yOnLine = (m, b, x) => m * x + b;

// "y = 2x − 3", written the way it appears on the board
function equation(m, b) {
  const slope = m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : `${num(m)}x`;
  if (!slope) return `y = ${num(b)}`;
  return `y = ${slope}${b ? (b > 0 ? " + " : " − ") + num(Math.abs(b)) : ""}`;
}

// Two stars on one hidden line, both on grid points inside the picture.
function makeStars() {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  for (;;) {
    const m = pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]);
    const b = pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
    const first = pick([-4, -2]);
    const second = pick([2, 4]);
    const stars = [first, second].map((x) => [x, yOnLine(m, b, x)]);
    if (stars.every(([, y]) => Math.abs(y) <= RANGE)) return stars;
  }
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, canvas, readouts;
  let mode = "points";
  let stars = null;
  let dragging = false;
  let px, py, slope, start, hide;
  const modeButtons = {};

  function fit() {
    const narrow = stage.clientWidth < 560;
    W = narrow ? 420 : 960;
    H = narrow ? 420 : 540;
    SimKit.fit(p, stage, W / H);
  }

  // The square grid: its size and where the origin sits
  const unit = () => (H - 40) / (2 * RANGE);
  const sx = (x) => W / 2 + x * unit();
  const sy = (y) => H / 2 - y * unit();

  // Grid coordinates under the pointer, snapped to whole numbers
  function gridAt(e) {
    const r = canvas.getBoundingClientRect();
    const x = (((e.clientX - r.left) / r.width) * W - W / 2) / unit();
    const y = (H / 2 - ((e.clientY - r.top) / r.height) * H) / unit();
    return [Math.round(x), Math.round(y)];
  }
  const inside = ([x, y]) => Math.abs(x) <= RANGE && Math.abs(y) <= RANGE;
  const onPoint = (e) => {
    const [x, y] = gridAt(e);
    return Math.abs(x - px.value()) <= 1 && Math.abs(y - py.value()) <= 1;
  };
  function place(e) {
    const [x, y] = gridAt(e);
    if (!inside([x, y])) return;
    px.set(x);
    py.set(y);
  }

  function setMode(next) {
    mode = next === "stars" || next === "line" ? next : "points";
    stars = mode === "stars" ? makeStars() : null;
    const points = mode === "points";
    for (const s of [px, py]) s.input.parentElement.style.display = points ? "" : "none";
    for (const s of [slope, start]) s.input.parentElement.style.display = points ? "none" : "";
    for (const [key, b] of Object.entries(modeButtons)) b.className = key === mode ? "primary" : "";
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    canvas = p.createCanvas(960, 540).parent(stage).elt;
    p.textFont("Helvetica");

    // A tap places the point. Dragging starts on the point itself, so a swipe elsewhere still scrolls.
    canvas.addEventListener("click", (e) => mode === "points" && place(e));
    canvas.addEventListener("pointerdown", (e) => {
      if (mode !== "points" || !onPoint(e)) return;
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => dragging && place(e));
    for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => (dragging = false));
    canvas.addEventListener("touchstart", (e) => mode === "points" && onPoint(e.touches[0]) && e.preventDefault(), { passive: false });
    canvas.addEventListener("touchmove", (e) => dragging && e.preventDefault(), { passive: false });

    const controls = document.getElementById("controls");
    px = SimKit.slider(controls, { label: "x (across)", min: -RANGE, max: RANGE, step: 1, value: 3, digits: 0 });
    py = SimKit.slider(controls, { label: "y (up)", min: -RANGE, max: RANGE, step: 1, value: 2, digits: 0 });
    slope = SimKit.slider(controls, { label: "Slope m", min: -4, max: 4, step: 0.5, value: 1 });
    start = SimKit.slider(controls, { label: "Starting value b", min: -8, max: 8, step: 1, value: 0, digits: 0 });
    hide = SimKit.checkbox(controls, { label: "Hide the answers (predict first)" });

    const buttons = document.getElementById("buttons");
    modeButtons.points = SimKit.button(buttons, { label: "Points", onClick: () => setMode("points") });
    modeButtons.line = SimKit.button(buttons, { label: "Lines", onClick: () => setMode("line") });
    modeButtons.stars = SimKit.button(buttons, { label: "New pair of stars", onClick: () => setMode("stars") });

    readouts = SimKit.readouts(document.getElementById("readouts"), { main: "Now", table: "Table", note: "Note" });
    setMode(new URLSearchParams(location.search).get("mode"));
    fit();
  };

  p.windowResized = fit;

  function drawPlane() {
    const u = unit();
    p.strokeWeight(1);
    p.stroke(Chalk.grid);
    for (let n = -RANGE; n <= RANGE; n++) {
      p.line(sx(n), sy(-RANGE), sx(n), sy(RANGE));
      p.line(sx(-RANGE), sy(n), sx(RANGE), sy(n));
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(sx(-RANGE), sy(0), sx(RANGE), sy(0));
    p.line(sx(0), sy(-RANGE), sx(0), sy(RANGE));
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(u < 20 ? 11 : 13);
    p.textAlign(p.CENTER, p.CENTER);
    for (let n = -RANGE; n <= RANGE; n += 2) {
      if (n === 0) continue;
      p.text(num(n), sx(n), sy(0) + 12);
      p.text(num(n), sx(0) - 14, sy(n));
    }
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.text("x", sx(RANGE) + 12, sy(0));
    p.text("y", sx(0), sy(RANGE) - 10);
  }

  function star(x, y, hit) {
    p.noStroke();
    p.fill(hit ? Chalk.green : Chalk.pink);
    p.beginShape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 14;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      p.vertex(sx(x) + r * Math.cos(a), sy(y) + r * Math.sin(a));
    }
    p.endShape(p.CLOSE);
  }

  function tag(text, x, y, color) {
    p.textSize(15);
    const w = p.textWidth(text) + 12;
    const cx = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x));
    // Under a point at the very top, where there is no room above it
    if (y < 12) y += 48;
    p.noStroke();
    p.fill(Chalk.board);
    p.rectMode(p.CENTER);
    p.rect(cx, y, w, 24, 6);
    p.fill(color);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(text, cx, y);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    drawPlane();
    const secret = hide.value();
    // The numbers beside the sliders would give the answer away
    for (const s of [px, py, slope, start]) s.input.parentElement.querySelector("output").style.visibility = secret ? "hidden" : "";

    if (mode === "points") {
      const x = px.value();
      const y = py.value();
      // Walk across first, then up or down
      p.strokeWeight(4);
      p.stroke(Chalk.blue);
      p.line(sx(0), sy(0), sx(x), sy(0));
      p.stroke(Chalk.green);
      p.line(sx(x), sy(0), sx(x), sy(y));
      p.noStroke();
      p.fill(Chalk.yellow);
      p.circle(sx(x), sy(y), 18);
      tag(secret ? "(?, ?)" : `(${num(x)}, ${num(y)})`, sx(x), sy(y) - 24, Chalk.yellow);
      const where = x === 0 && y === 0 ? "the origin" : x === 0 ? "on the y-axis" : y === 0 ? "on the x-axis" : `quadrant ${x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III"}`;
      readouts.set("main", secret ? "(?, ?)" : `(${num(x)}, ${num(y)})`);
      readouts.set("table", secret ? "?" : `across ${num(x)}, up ${num(y)}`);
      readouts.set("note", secret ? "Count the squares, then untick to check." : where);
      return;
    }

    const m = slope.value();
    const b = start.value();

    // The line, clipped to the grid
    p.drawingContext.save();
    p.drawingContext.beginPath();
    p.drawingContext.rect(sx(-RANGE), sy(RANGE), 2 * RANGE * unit(), 2 * RANGE * unit());
    p.drawingContext.clip();
    p.stroke(Chalk.yellow);
    p.strokeWeight(4);
    p.line(sx(-RANGE), sy(yOnLine(m, b, -RANGE)), sx(RANGE), sy(yOnLine(m, b, RANGE)));
    // Slope triangle: run 2 to the right, then rise 2m
    if (!secret) {
      p.strokeWeight(3);
      p.stroke(Chalk.blue);
      p.line(sx(0), sy(b), sx(2), sy(b));
      p.stroke(Chalk.green);
      p.line(sx(2), sy(b), sx(2), sy(b + 2 * m));
    }
    p.drawingContext.restore();

    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(sx(0), sy(b), 13);
    if (!secret) tag(`run 2, rise ${num(2 * m)}`, sx(2) + 64, sy(b + m), Chalk.green);
    tag(secret ? "y = ?" : equation(m, b), sx(-6), 14, Chalk.yellow);

    let note = "The line crosses the y-axis at b.";
    if (stars) {
      const hits = stars.map(([x, y]) => Math.abs(yOnLine(m, b, x) - y) < 1e-9);
      // The miss is straight up or down: how far off the line's y is at the star's x
      const misses = stars.map(([x, y]) => +(yOnLine(m, b, x) - y).toFixed(2));
      stars.forEach(([x, y], i) => {
        const at = yOnLine(m, b, x);
        if (!secret && !hits[i] && Math.abs(at) <= RANGE) {
          p.stroke(Chalk.pink);
          p.strokeWeight(2);
          p.drawingContext.setLineDash([4, 4]);
          p.line(sx(x), sy(y), sx(x), sy(at));
          p.drawingContext.setLineDash([]);
        }
        star(x, y, hits[i]);
      });
      note = hits.every(Boolean) ? "You threaded both stars!" : `Thread both stars at (${num(stars[0][0])}, ${num(stars[0][1])}) and (${num(stars[1][0])}, ${num(stars[1][1])}).${secret ? "" : ` The line is ${misses.map((d, i) => (d ? `${num(Math.abs(d))} too ${d > 0 ? "high" : "low"} at x = ${num(stars[i][0])}` : `on the star at x = ${num(stars[i][0])}`)).join(", ")}.`}`;
    }
    readouts.set("main", secret ? "Predict the equation" : equation(m, b));
    readouts.set("table", secret ? "?" : [-2, -1, 0, 1, 2].map((x) => `(${num(x)}, ${num(yOnLine(m, b, x))})`).join(" "));
    readouts.set("note", note);
  };
});
