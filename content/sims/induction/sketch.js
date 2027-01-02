// Magnet and coil: move a magnet through a coil and read the voltage. The physics is in model.js.

const F = InductionModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REACH = 0.15; // meters the magnet can go either side of the coil
const WINDOW = 3; // seconds across the chart
const set = { turns: 200, flipped: false, goal: -0.12 };
const run = { x: -0.12, speed: 0, volts: 0, clock: 0, passing: null };
let trace = [];
let ghost = null, record = null; // the last push, kept faint, and the one being recorded
let readouts;
let place;

const moment = () => (set.flipped ? -F.MOMENT : F.MOMENT);
// The end of the meter's scale: a little more than a fast push makes with the most turns. It stays put, so more turns
// draw a taller trace
const full = () => Math.ceil(F.peak(0.8, 500) * 1.15 * 20) / 20;
const say = (text) => (document.getElementById("say").textContent = text);

function describe() {
  const flux = F.flux(run.x, moment());
  readouts.set("f", `${(flux * 1e6).toFixed(1)} µWb`);
  readouts.set("r", `${(F.slope(run.x, moment()) * run.speed * 1e6).toFixed(0)} µWb each second`);
  readouts.set("v", `${(run.volts * 1000).toFixed(0)} mV`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    if (still) p.redraw();
  }

  // A steady push from whichever side the magnet is on to the other side
  function push(speed, name) {
    const from = run.x <= 0 ? -REACH : REACH;
    const to = -from;
    if (still) {
      // With reduced motion the whole pass is drawn at once and the magnet is shown at the far side
      trace = F.pass(speed, set.turns, from, to, 300, moment()).map((s) => ({ t: s.t, flux: s.flux, volts: s.volts }));
      run.x = to;
      run.speed = 0;
      run.volts = 0;
      set.goal = to;
      place.set(to * 100);
      say(`${name}: the whole pass is drawn below. The biggest voltage was ${(F.peak(speed, set.turns) * 1000).toFixed(0)} mV.`);
      changed();
      return;
    }
    run.x = from;
    trace = [];
    if (record?.points.length > 20) ghost = record.points;
    record = { start: run.clock, points: [] };
    run.passing = { to, speed: Math.sign(to - from) * speed, name, top: 0 };
    say(`${name}, at ${(speed * 100).toFixed(0)} cm each second.`);
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A bar magnet on the center line of a coil, a meter joined to the coil, and a chart of the field through the coil and the voltage across it. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Field through each turn", r: "How fast that is changing", v: "Voltage across the coil" });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Push it through slowly", primary: true, onClick: () => push(0.2, "A slow push") });
    SimKit.button(buttons, { label: "Push it through fast", onClick: () => push(0.8, "A fast push") });
    const controls = document.getElementById("controls");
    place = SimKit.slider(controls, { label: "Move the magnet by hand", min: -15, max: 15, step: 0.5, value: set.goal * 100, unit: "cm", digits: 1, onChange: (v) => {
      set.goal = v / 100;
      run.passing = null;
      if (still) {
        run.x = set.goal;
        say("Motion is reduced, so a move by hand shows no voltage. Use the two buttons to see a whole pass.");
      }
      changed();
    } });
    SimKit.slider(controls, { label: "Turns on the coil", min: 50, max: 500, step: 50, value: set.turns, unit: "turns", digits: 0, onChange: (v) => { set.turns = v; changed(); } });
    SimKit.checkbox(document.getElementById("parts"), { label: "Turn the magnet around", checked: false, onChange: (on) => { set.flipped = on; changed(); } });
    hands(canvas.elt);
    window.addEventListener("chalk-theme-change", () => p.redraw());
    say("The magnet is at rest outside the coil. The meter reads zero.");
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 860 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
    p.redraw();
  };

  function tick() {
    const dt = Math.min(p.deltaTime, 100) / 1000;
    const before = run.x;
    if (run.passing) {
      run.x += run.passing.speed * dt;
      if ((run.passing.to - run.x) * run.passing.speed <= 0) {
        run.x = run.passing.to;
        say(`${run.passing.name}: the biggest voltage was ${(F.peak(Math.abs(run.passing.speed), set.turns) * 1000).toFixed(0)} mV.`);
        run.passing = null;
      }
      set.goal = run.x;
      place.set(Math.round(run.x * 200) / 2);
    } else {
      // By hand: the magnet glides to where the slider says, as a hand would move it
      run.x += (set.goal - run.x) * Math.min(1, dt * 10);
    }
    run.speed = (run.x - before) / dt;
    run.volts = F.voltage((run.x + before) / 2, run.speed, set.turns, moment());
    if (run.passing) run.passing.top = Math.max(run.passing.top, Math.abs(run.volts));
    run.clock += dt;
    trace.push({ t: run.clock, flux: F.flux(run.x, moment()), volts: run.volts });
    if (record && run.clock - record.start < WINDOW) record.points.push({ t: run.clock - record.start, volts: run.volts });
    while (trace.length && trace[0].t < run.clock - WINDOW) trace.shift();
    if (p.frameCount % 6 === 0) describe();
  }

  // Take hold of the magnet in the drawing
  function hands(canvas) {
    let held = false;
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const across = () => (narrow ? W : 620);
    const scale = () => (across() - 60) / (2 * REACH + 0.06);
    const takes = (e) => Math.abs(at(e).x - (across() / 2 + run.x * scale())) < 70 && Math.abs(at(e).y - ((narrow ? 240 : 230) / 2 + 6)) < 70;
    const move = (e) => {
      const to = Math.max(-REACH, Math.min(REACH, (at(e).x - across() / 2) / scale()));
      set.goal = to;
      place.set(Math.round(to * 200) / 2);
      if (still) run.x = to;
      changed();
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !takes(e)) return;
      held = true;
      run.passing = null;
      if (record?.points.length > 20) ghost = record.points;
      record = { start: run.clock, points: [] };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => { if (held) move(e); });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (held = false));
  }

  function scene(x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2 + 6;
    const scale = (w - 60) / (2 * REACH + 0.06);
    const radius = F.RADIUS * scale * 1.5; // drawn a little large so the magnet fits through
    const mx = cx + run.x * scale;
    const long = 0.05 * scale;
    const thick = radius * 0.8;
    const ring = (start, stop) => {
      p.noFill();
      p.stroke(Chalk.yellow);
      p.strokeWeight(3);
      for (let i = -2; i <= 2; i++) p.arc(cx + i * 7, cy, radius * 0.7, radius * 2, start, stop);
    };
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([4, 6]);
    p.line(x + 20, cy, x + w - 20, cy);
    p.drawingContext.setLineDash([]);
    ring(p.HALF_PI, p.PI + p.HALF_PI); // the far side of the coil, behind the magnet
    p.noStroke();
    p.fill(set.flipped ? Chalk.blue : Chalk.pink);
    p.rect(mx, cy - thick / 2, long / 2, thick, 0, 5, 5, 0);
    p.fill(set.flipped ? Chalk.pink : Chalk.blue);
    p.rect(mx - long / 2, cy - thick / 2, long / 2, thick, 5, 0, 0, 5);
    words(set.flipped ? "S" : "N", mx + long / 4, cy, Chalk.board, 15);
    words(set.flipped ? "N" : "S", mx - long / 4, cy, Chalk.board, 15);
    ring(-p.HALF_PI, p.HALF_PI); // the near side, in front
    words(`coil, ${set.turns} turns`, cx, cy + radius + (narrow ? 26 : 20), Chalk.yellow, 13);
  }

  function meter(x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h - (narrow ? 44 : 36);
    const reach = Math.min(w / 2 - 30, h - (narrow ? 90 : 70));
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.arc(cx, cy, reach * 2, reach * 2, p.PI + 0.5, p.TWO_PI - 0.5);
    for (let i = -3; i <= 3; i++) {
      const a = -p.HALF_PI + (i / 3) * (p.HALF_PI - 0.5);
      p.line(cx + Math.cos(a) * reach, cy + Math.sin(a) * reach, cx + Math.cos(a) * (reach - (i === 0 ? 14 : 8)), cy + Math.sin(a) * (reach - (i === 0 ? 14 : 8)));
    }
    const part = Math.max(-1.08, Math.min(1.08, run.volts / full()));
    const a = -p.HALF_PI + part * (p.HALF_PI - 0.5);
    p.stroke(Chalk.pink);
    p.strokeWeight(3.5);
    p.line(cx, cy, cx + Math.cos(a) * (reach - 6), cy + Math.sin(a) * (reach - 6));
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(cx, cy, 10);
    words(`–${(full() * 1000).toFixed(0)}`, cx - reach * 0.78, cy - reach * 0.22, Chalk.dim, 12);
    words(`+${(full() * 1000).toFixed(0)}`, cx + reach * 0.78, cy - reach * 0.22, Chalk.dim, 12);
    words("0", cx, cy - reach - (narrow ? 16 : 12), Chalk.dim, 12);
    words(`${(run.volts * 1000).toFixed(0)} mV`, cx, cy + (narrow ? 26 : 20), Chalk.pink, 15);
  }

  function chart(x, y, w, h) {
    const left = x + 20;
    const right = x + w - 20;
    const top = y + (narrow ? 62 : 34);
    const bottom = y + h - 14;
    const mid = (top + bottom) / 2;
    const span = still && trace.length ? trace[trace.length - 1].t : WINDOW;
    const start = still ? 0 : run.clock - WINDOW;
    const tx = (t) => left + ((t - start) / span) * (right - left);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, mid, right, mid);
    p.line(left, top, left, bottom);
    const draw = (key, full, color) => {
      p.noFill();
      p.stroke(color);
      p.strokeWeight(2.5);
      p.beginShape();
      for (const point of trace) p.vertex(tx(point.t), mid - Math.max(-1.05, Math.min(1.05, point[key] / full)) * (mid - top));
      p.endShape();
    };
    // The push before this one, lined up with it, on the same fixed scale
    if (ghost && record && !still) {
      p.noFill();
      p.stroke(SimKit.fade(p, Chalk.chalk, 110));
      p.strokeWeight(2);
      p.beginShape();
      for (const point of ghost) { const t = record.start + point.t; if (t >= start && t <= run.clock) p.vertex(tx(t), mid - Math.max(-1.05, Math.min(1.05, point.volts / full())) * (mid - top)); }
      p.endShape();
      words("faint: the push before", right, bottom, Chalk.dim, 11, p.RIGHT);
    }
    draw("flux", F.flux(0) * 1.05, Chalk.blue);
    draw("volts", full(), Chalk.yellow);
    if (narrow) {
      words("field through the coil", left, y + 14, Chalk.blue, 13, p.LEFT);
      words("voltage across the coil", left, y + 40, Chalk.yellow, 13, p.LEFT);
    } else {
      words("field through the coil", left, y + 12, Chalk.blue, 13, p.LEFT);
      words("voltage across the coil", left + 190, y + 12, Chalk.yellow, 13, p.LEFT);
      words(still ? "one whole pass" : `the last ${WINDOW} seconds`, right, y + 12, Chalk.dim, 13, p.RIGHT);
    }
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      scene(0, 0, W, 240);
      meter(0, 250, W, 250);
      chart(0, 520, W, 340);
    } else {
      scene(0, 0, 620, 230);
      meter(630, 0, 320, 230);
      chart(0, 240, W, 240);
    }
  };
});
