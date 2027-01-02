// String lab: flick or shake one end of a string and watch what the far end does with it. The physics is in model.js.

const S = StringModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask = new URLSearchParams(location.search);

const set = { tension: 10, hertz: 1, damping: 0.3, end: ask.get("end") || "fixed", slow: false, showSpeed: false, shaking: false };
let string = S.make();
let pulseAt = null; // when the last flick began, on the string's own clock
let shakeFrom = 0;
let readouts;
let buttons = {};
let finger = null; // where the learner is holding the end, in meters up or down
let rest = 0; // the end settling back after it is let go

const v = () => S.speed(set.tension);
const say = (text) => (document.getElementById("say").textContent = text);
const ends = { fixed: "Held fast", loose: "Loose ring", none: "No end" };

function hand(t) {
  if (finger !== null) return finger;
  let y = rest;
  if (pulseAt !== null) y += S.bump(t - pulseAt, 0.3, 0.25);
  if (set.shaking) y += 0.03 * Math.sin(2 * Math.PI * set.hertz * (t - shakeFrom));
  return y;
}

function advance(seconds) {
  const steps = Math.round(seconds / S.DT);
  for (let i = 0; i < steps; i++) rest *= 0.97, S.step(string, { v: v(), damping: set.damping, end: set.end, hand: hand(string.t + S.DT) });
}

function describe() {
  readouts.set("clock", pulseAt === null ? "–" : `${(string.t - pulseAt).toFixed(2)} s`);
  readouts.set("speed", set.showSpeed ? `${v().toFixed(1)} m/s` : "hidden: measure it");
  readouts.set("big", `${(Math.abs(S.peak(string).y) * 100).toFixed(0)} cm`);
}

function calm() {
  string = S.make();
  finger = null;
  rest = 0;
  pulseAt = null;
  set.shaking = false;
  if (buttons.shake) buttons.shake.textContent = "Shake steadily";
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
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A six meter string seen from the side, with a hand on its left end and a ruler below it. The far end is held fast, loose on a pole, or carries on with no end. The readings below give the clock and the biggest swing.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { clock: "Clock since the flick", big: "Biggest swing now", speed: "Wave speed" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Flick the end once", primary: true, onClick: () => {
      pulseAt = string.t;
      say(still ? "Flicked. Press Move on to follow the pulse along the string." : "One pulse is on its way. Watch the far end, and the clock.");
      changed();
    } });
    buttons.shake = SimKit.button(go, { label: "Shake steadily", onClick: () => {
      set.shaking = !set.shaking;
      shakeFrom = string.t;
      buttons.shake.textContent = set.shaking ? "Stop shaking" : "Shake steadily";
      say(set.shaking ? `Shaking ${set.hertz.toFixed(2)} times a second. Change the rate slowly and watch the size of the swing.` : "The hand is still. What is on the string dies away.");
      changed();
    } });
    SimKit.button(go, { label: "Still the string", onClick: () => { calm(); say("The string is flat and at rest."); changed(); } });
    buttons.move = SimKit.button(go, { label: "Move on 0.1 s", onClick: () => { advance(0.1); changed(); } });
    buttons.move.hidden = !still;
    const end = document.getElementById("end");
    const made = {};
    const told = {
      fixed: "The far end is clamped. It can't move at all.",
      loose: "The far end is a light ring on a smooth pole. It can slide up and down freely.",
      none: "The string carries on for a very long way. Nothing is there to send a wave back.",
    };
    for (const [key, label] of Object.entries(ends)) {
      made[key] = SimKit.button(end, { label, onClick: () => {
        set.end = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        calm();
        say(told[key]);
        changed();
      } });
      made[key].setAttribute("aria-pressed", String(key === set.end));
    }
    // Take hold of the end and move it: any flick or wave you make travels along the string
    if (!still) {
      const el = canvas.elt;
      const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
      const onHand = (e) => { const [x, y] = at(e); return Math.abs(x - (narrow ? 36 : 70)) < 45 && Math.abs(y - H * 0.44) < 90; };
      const move = (e) => { finger = Math.max(-0.5, Math.min(0.5, (H * 0.44 - at(e)[1]) / (narrow ? 170 : 210))); };
      el.addEventListener("pointerdown", (e) => {
        if (!onHand(e)) return;
        el.setPointerCapture(e.pointerId);
        set.shaking = false;
        buttons.shake.textContent = "Shake steadily";
        pulseAt = string.t;
        say("Your hand has the end. Flick it, or wave it at a steady rate and look for loops.");
        move(e);
      });
      el.addEventListener("pointermove", (e) => finger !== null && move(e));
      for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (finger !== null) { rest = finger; finger = null; } });
      el.addEventListener("touchstart", (e) => onHand(e.touches[0]) && e.preventDefault(), { passive: false });
      el.addEventListener("touchmove", (e) => finger !== null && e.preventDefault(), { passive: false });
    }
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Tension", min: 2, max: 20, step: 0.5, value: set.tension, unit: "N", digits: 1, onChange: (n) => { set.tension = n; changed(); } });
    buttons.rate = SimKit.slider(controls, { label: "Shakes each second", min: 0.2, max: 5, step: 0.01, value: set.hertz, unit: "Hz", digits: 2, onChange: (n) => {
      // Carry on from the same point in the hand's swing, so changing the rate doesn't jerk the string
      const phase = set.hertz * (string.t - shakeFrom);
      set.hertz = n;
      shakeFrom = string.t - phase / n;
      changed();
      if (set.shaking) say(`Shaking ${n.toFixed(2)} times a second. Change the rate slowly and watch the size of the swing.`);
    } });
    SimKit.slider(controls, { label: "Damping", min: 0, max: 2, step: 0.1, value: set.damping, unit: "", digits: 1, onChange: (n) => { set.damping = n; changed(); } });
    SimKit.checkbox(controls, { label: "Slow motion", checked: false, onChange: (on) => { set.slow = on; } });
    SimKit.checkbox(controls, { label: "Show the wave speed", checked: false, onChange: (on) => { set.showSpeed = on; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say(still ? "The string is flat and at rest." : "The string is flat and at rest. Take the blue hand and move it, or use the buttons.");
    p.windowResized();
    if (ask.get("shake")) { set.hertz = Number(ask.get("shake")); buttons.rate.set(set.hertz); buttons.shake.click(); if (still) { advance(12); changed(); } }
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 400 : 380;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  p.draw = () => {
    if (!still) {
      advance((Math.min(p.deltaTime, 50) / 1000) * (set.slow ? 0.25 : 1));
      if (p.frameCount % 4 === 0) describe();
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const left = narrow ? 36 : 70;
    const right = W - (narrow ? 44 : 90);
    const mid = H * 0.44;
    const up = narrow ? 170 : 210; // pixels to a meter, up and down
    const X = (m) => left + (m / S.LENGTH) * (right - left);
    const Y = (m) => mid - Math.max(-0.75, Math.min(0.75, m)) * up;

    // Rest line and the ruler under the string
    p.drawingContext.setLineDash([4, 7]);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(left, mid, right, mid);
    p.drawingContext.setLineDash([]);
    const ruler = H - (narrow ? 64 : 50);
    p.strokeWeight(1.5);
    p.line(left, ruler, right, ruler);
    for (let m = 0; m <= S.LENGTH; m++) {
      p.stroke(Chalk.dim);
      p.line(X(m), ruler, X(m), ruler + 7);
      words(`${m}`, X(m), ruler + (narrow ? 24 : 20), Chalk.dim, 12);
    }
    words("meters along the string", (left + right) / 2, ruler + (narrow ? 50 : 40), Chalk.dim, 12);

    // The far end
    const ex = X(S.LENGTH);
    const ey = Y(string.y[S.POINTS - 1]);
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    if (set.end === "fixed") {
      p.line(ex + 4, mid - 46, ex + 4, mid + 46);
      for (let k = -40; k <= 40; k += 16) p.line(ex + 4, mid + k, ex + 14, mid + k - 8);
    } else if (set.end === "loose") {
      p.line(ex, mid - 140, ex, mid + 140);
      p.noFill();
      p.stroke(Chalk.pink);
      p.circle(ex, ey, 14);
    } else {
      p.drawingContext.setLineDash([3, 6]);
      p.line(ex, ey, W, ey);
      p.drawingContext.setLineDash([]);
    }

    // The string
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.beginShape();
    for (let i = 0; i < S.POINTS; i++) p.vertex(X(i * S.DX), Y(string.y[i]));
    p.endShape();

    // The hand
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(X(0), Y(string.y[0]), narrow ? 16 : 18);
    words("hand", X(0), mid + (narrow ? 150 : 150), Chalk.blue, 12);
    words(ends[set.end].toLowerCase(), Math.min(ex, W - (narrow ? 60 : 50)), mid - (narrow ? 158 : 156), Chalk.dim, 12);
  };
});
