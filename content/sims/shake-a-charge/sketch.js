// Shake a charge: a charge on the left, and the changing push it sends out. The physics is in model.js.

const S = ShakeModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REACH = 20; // squares from the charge to the right edge
const KEEP = REACH / S.SPEED + 1; // seconds of the charge's past worth remembering
const set = { hertz: 0.5, size: 1, shaking: false };
const run = { clock: 0, phase: 0, jerkAt: null, since: null };
let past = []; // what the charge was doing at each recent moment: { t, place, acceleration }
let readouts;
let shakeButton;
const hand = { on: false, want: 0, place: 0, speed: 0 }; // the learner's own finger on the charge

const say = (text) => (document.getElementById("say").textContent = text);

function describe() {
  readouts.set("f", set.shaking ? `${set.hertz.toFixed(2)} Hz` : "not shaking");
  readouts.set("w", set.shaking ? `${S.wavelength(set.hertz).toFixed(1)} squares` : "–");
  readouts.set("d", `${S.delay(REACH).toFixed(1)} s`);
}

// What the charge was doing a while ago. In motion it is read from memory; with reduced motion it is worked
// out for a frozen moment, 6 seconds after the shaking or the jerk began
function then(ago) {
  if (still) {
    const t = 6 - ago;
    if (set.shaking) return t >= 0 ? S.shaken(set.size, set.hertz, t) : { place: 0, acceleration: 0 };
    if (run.jerkAt !== null) return S.jerked(set.size, t - 3.4);
    return { place: 0, acceleration: 0 };
  }
  const want = run.clock - ago;
  for (let i = past.length - 1; i >= 0; i--) if (past[i].t <= want) return past[i];
  return { place: 0, acceleration: 0 };
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 380;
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

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A charge on the left that can be shaken up and down, a row of arrows to its right showing the changing push it sends out, and a second charge far to the right that the push moves. The words and numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Shaking at", w: "One wave is", d: "News reaches the far charge after" });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Give it one jerk", primary: true, onClick: () => {
      set.shaking = false;
      shakeButton.textContent = "Keep shaking it";
      run.jerkAt = run.clock + 0.5;
      say(still ? "One jerk, shown 3 seconds later: a single kink is on its way out. Beyond it, nothing has changed yet." : `One jerk. Watch the kink travel. The far charge will not move for ${S.delay(REACH).toFixed(1)} seconds.`);
      changed();
    } });
    shakeButton = SimKit.button(buttons, { label: "Keep shaking it", onClick: () => {
      set.shaking = !set.shaking;
      run.since = run.clock;
      run.jerkAt = null;
      shakeButton.textContent = set.shaking ? "Stop shaking" : "Keep shaking it";
      say(set.shaking ? (still ? "Steady shaking, shown 6 seconds in: the wave has filled the board." : "Steady shaking. Wave after wave leaves the charge, each one a copy of its motion.") : "Stopped. The waves already sent keep going. Nothing can call them back.");
      changed();
    } });
    // Grab the charge and move it: every wiggle of the hand goes out as a wave
    if (!still) {
      const el = canvas.elt;
      const at = (e) => {
        const box = el.getBoundingClientRect();
        return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width];
      };
      const onCharge = (e) => {
        const [x, y] = at(e);
        return Math.hypot(x - (narrow ? 34 : 60), y - (H / 2 - (narrow ? 14 : 6) - then(0).place * squareSize())) < 44;
      };
      const move = (e) => {
        const [, y] = at(e);
        hand.want = Math.max(-1.5, Math.min(1.5, (H / 2 - (narrow ? 14 : 6) - y) / squareSize()));
      };
      el.addEventListener("pointerdown", (e) => {
        if (!onCharge(e)) return;
        hand.on = true;
        hand.place = then(0).place;
        hand.speed = 0;
        set.shaking = false;
        run.jerkAt = null;
        shakeButton.textContent = "Keep shaking it";
        move(e);
        el.setPointerCapture(e.pointerId);
        say("Your hand is shaking it. Each move travels outward, and the far charge copies it later.");
        changed();
      });
      el.addEventListener("pointermove", (e) => hand.on && move(e));
      for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (hand.on) { hand.on = false; hand.want = 0; } });
      el.addEventListener("touchstart", (e) => onCharge(e.touches[0]) && e.preventDefault(), { passive: false });
      el.addEventListener("touchmove", (e) => hand.on && e.preventDefault(), { passive: false });
    }

    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "How fast to shake", min: 0.25, max: 1, step: 0.25, value: set.hertz, unit: "Hz", digits: 2, onChange: (v) => { set.hertz = v; changed(); } });
    SimKit.slider(controls, { label: "How far to shake", min: 0.5, max: 1.5, step: 0.5, value: set.size, unit: "squares", digits: 1, onChange: (v) => { set.size = v; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    say(still ? "The charge is at rest. Its push on the far charge is steady, so nothing out there is changing." : "The charge is at rest. Drag it up and down yourself, or use the buttons.");
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 420 : 380;
    SimKit.fit(p, stage, W / H);
    changed();
    p.redraw();
  };

  const squareSize = () => (W - (narrow ? 70 : 120)) / REACH;

  function tick() {
    const dt = Math.min(p.deltaTime, 100) / 1000;
    run.clock += dt;
    let now = { place: 0, acceleration: 0 };
    // A hand, or the charge settling back after the hand lets go: smoothed, so a jittery finger stays readable
    const held = hand.on || Math.abs(hand.place) > 0.01 || Math.abs(hand.speed) > 0.05;
    if (held && !set.shaking && run.jerkAt === null && dt > 0) {
      const step = Math.min(dt, 1 / 30);
      const pull = 120 * (hand.want - hand.place) - 22 * hand.speed;
      hand.speed += pull * step;
      hand.place += hand.speed * step;
      now = { place: hand.place, acceleration: Math.max(-60, Math.min(60, pull)) };
    } else if (set.shaking) {
      hand.place = hand.speed = 0;
      // The shake keeps its place in the swing when the speed changes, so the charge never jumps
      const w = 2 * Math.PI * set.hertz;
      run.phase += w * dt;
      now = { place: set.size * Math.sin(run.phase), acceleration: -set.size * w * w * Math.sin(run.phase) };
    } else {
      run.phase = 0;
      hand.place = hand.speed = 0;
      if (run.jerkAt !== null) now = S.jerked(set.size, run.clock - run.jerkAt);
    }
    past.push({ t: run.clock, place: now.place, acceleration: now.acceleration });
    while (past.length && past[0].t < run.clock - KEEP) past.shift();
    if (p.frameCount % 10 === 0) describe();
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    const square = squareSize();
    const x0 = narrow ? 34 : 60;
    const cy = H / 2 - (narrow ? 14 : 6);
    const tall = square * (narrow ? 4.2 : 3);

    // The squares
    p.stroke(Chalk.grid ?? Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.globalAlpha = 0.35;
    for (let k = 0; k <= REACH; k++) p.line(x0 + k * square, cy - tall, x0 + k * square, cy + tall);
    p.drawingContext.globalAlpha = 1;
    p.stroke(Chalk.dim);
    p.line(x0, cy, x0 + REACH * square, cy);

    // The traveling push at each spot along the line, set by what the charge was doing when the news left
    const long = (push) => Math.max(-tall, Math.min(tall, push * square * 0.87));
    const stepBy = narrow ? 1 : 0.5;
    for (let d = 3; d < REACH - 0.6; d += stepBy) {
      const len = long(S.push(then(S.delay(d)).acceleration, d));
      if (Math.abs(len) < 2.5) continue;
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, x0 + d * square, cy, 0, -len, Chalk.yellow);
      p.pop();
    }

    // The charge being shaken
    const here = then(0);
    p.stroke(Chalk.pink);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.circle(x0, cy - here.place * square, 26);
    p.line(x0 - 6, cy - here.place * square, x0 + 6, cy - here.place * square);
    p.line(x0, cy - here.place * square - 6, x0, cy - here.place * square + 6);

    // A charge far away, free to move: it goes where the push sends it
    const far = REACH;
    const moved = long(S.push(then(S.delay(far)).acceleration, far));
    p.stroke(Chalk.blue);
    p.fill(Chalk.board);
    p.circle(x0 + far * square, cy - moved, 22);
    p.line(x0 + far * square - 5, cy - moved, x0 + far * square + 5, cy - moved);
    p.line(x0 + far * square, cy - moved - 5, x0 + far * square, cy - moved + 5);

    words("the charge you shake", x0 - 10, cy + tall + (narrow ? 22 : 18), Chalk.pink, 13, p.LEFT);
    words("a charge far away", x0 + far * square + 10, cy + tall + (narrow ? 22 : 18), Chalk.blue, 13, p.RIGHT);
    words("arrows: the changing push, on its way out", W / 2, cy - tall - (narrow ? 22 : 18), Chalk.yellow, 13);
    if (set.shaking) {
      // One wavelength, marked out
      const span = S.wavelength(set.hertz);
      if (span <= REACH - 4) {
        const a = x0 + 3 * square;
        const b = a + span * square;
        const y = cy + tall + (narrow ? 52 : 40);
        p.stroke(Chalk.blue);
        p.strokeWeight(2);
        p.line(a, y, b, y);
        p.line(a, y - 5, a, y + 5);
        p.line(b, y - 5, b, y + 5);
        words("one wave", (a + b) / 2, y + (narrow ? 20 : 14), Chalk.blue, 12);
      }
    }
  };
});
