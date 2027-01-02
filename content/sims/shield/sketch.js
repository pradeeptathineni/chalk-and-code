// Field lines and a metal shield: a charge near a hollow metal ball. Physics in model.js.
// Nothing moves by itself: the picture is redrawn when a setting changes.

const S = ShieldModel;
const set = { nano: 3, centimeters: 18, shell: true, lines: false };
let readouts;
let probe = null; // where the learner has put a small test charge, in meters
let chargeSlider = null, gapSlider = null;

const setup = () => ({ q: set.nano * 1e-9, d: set.centimeters / 100, shell: set.shell });
const strength = (v) => `${Math.round(S.size(v))} N/C`;

function describe() {
  const now = setup();
  readouts.set("m", strength(S.field(now, 0, 0)));
  readouts.set("n", strength(S.field(now, -S.R * 1.02, 0)));
  readouts.set("f", strength(S.field(now, S.R * 1.02, 0)));
  const say = document.getElementById("say");
  const text = S.say(now);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;
  let scale = 1500; // pixels for each meter
  let origin = { x: 600, y: 240 };

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // Words on a patch of board color, so arrows and lines behind them don't run through the letters
  const plate = (text, x, y, color, size = 13) => {
    p.textSize(narrow ? size * 1.5 : size);
    const wide = p.textWidth(text) + 10;
    const tall = (narrow ? size * 1.5 : size) + 6;
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(x - wide / 2, y - tall / 2, wide, tall, 4);
    words(text, x, y, color, size);
  };

  const px = (x, y) => ({ x: origin.x + x * scale, y: origin.y - y * scale });
  const meters = (x, y) => ({ x: (x - origin.x) / scale, y: (origin.y - y) / scale });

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
    canvas.elt.setAttribute("aria-label", "A charge on the left and a hollow metal ball on the right, drawn as a ring. Arrows or field lines show the push around them. With the ball in place there are no arrows and no lines inside it. The numbers below give the push at the middle of the ball and just outside it on each side.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { m: "Push at the middle of the ball", n: "Just outside, near side", f: "Just outside, far side" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Charge", min: -5, max: 5, step: 1, value: set.nano, unit: "nC", digits: 0, onChange: (v) => { set.nano = v; changed(); } });
    gapSlider = SimKit.slider(controls, { label: "Charge to the ball's middle", min: 12, max: 30, step: 1, value: set.centimeters, unit: "cm", digits: 0, onChange: (v) => { set.centimeters = v; changed(); } });
    SimKit.checkbox(controls, { label: "Metal ball in place", checked: true, onChange: (on) => { set.shell = on; changed(); } });
    SimKit.checkbox(controls, { label: "Draw field lines", checked: false, onChange: (on) => { set.lines = on; changed(); } });
    // Drag the charge nearer or farther. Touch anywhere else to put a test charge there and drag it about
    const el = canvas.elt;
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const onCharge = (e) => { const [x, y] = at(e), c = px(-set.centimeters / 100, 0); return Math.hypot(x - c.x, y - c.y) < 34; };
    const onProbe = (e) => { if (!probe) return false; const [x, y] = at(e), c = px(probe.x, probe.y); return Math.hypot(x - c.x, y - c.y) < 34; };
    const move = (e) => {
      const [x, y] = at(e);
      if (held === "charge") {
        const cm = Math.max(12, Math.min(30, Math.round(-meters(x, y).x * 100)));
        if (cm === set.centimeters) return;
        set.centimeters = cm;
        gapSlider.set(cm);
        changed();
      } else { probe = meters(x, y); p.redraw(); }
    };
    el.addEventListener("pointerdown", (e) => { held = onCharge(e) ? "charge" : onProbe(e) ? "probe" : null; if (!held) return; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("click", (e) => { if (onCharge(e)) return; probe = meters(...at(e)); p.redraw(); });
    el.addEventListener("touchstart", (e) => (onCharge(e.touches[0]) || onProbe(e.touches[0])) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 420 : 480;
    scale = narrow ? 1000 : 1500;
    origin = narrow ? { x: 360, y: 210 } : { x: 690, y: 240 };
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // Arrows on a grid: direction of the push, brighter where it is stronger
  function arrows(now) {
    const gap = narrow ? 40 : 44;
    const half = narrow ? 13 : 14;
    for (let x = gap / 2; x < W; x += gap) {
      for (let y = gap / 2; y < H; y += gap) {
        const at = meters(x, y);
        if (Math.hypot(at.x + now.d, at.y) * scale < 26) continue; // not on top of the charge
        if (now.shell && Math.abs(Math.hypot(at.x, at.y) - S.R) * scale < 12) continue; // not on the metal
        const push = S.field(now, at.x, at.y);
        const size = S.size(push);
        if (size < 1) {
          if (now.shell && Math.hypot(at.x, at.y) < S.R) { p.noStroke(); p.fill(Chalk.dim); p.circle(x, y, 4); }
          continue;
        }
        const ux = (push.x / size) * half;
        const uy = (-push.y / size) * half;
        SimKit.arrow(p, x - ux, y - uy, ux * 2, uy * 2, SimKit.fade(p, Chalk.yellow, Math.max(80, Math.min(255, 75 * Math.log10(size) - 20))));
      }
    }
  }

  // One field line from a starting point, followed along the push (or against it when `back`)
  function line(now, startX, startY, back) {
    let x = startX;
    let y = startY;
    const step = 1.5 / scale;
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(1.8);
    p.beginShape();
    let last = null;
    let landed = false;
    for (let k = 0; k < 3000; k++) {
      const at = px(x, y);
      p.vertex(at.x, at.y);
      if (at.x < -20 || at.x > W + 20 || at.y < -20 || at.y > H + 20) break;
      if (k > 4 && now.shell && Math.hypot(x, y) < S.R * 1.004) { landed = true; break; } // it ends on the metal
      if (k > 4 && Math.hypot(x + now.d, y) < 4 / scale) break; // it ends on the charge
      const push = S.field(now, x, y);
      const size = S.size(push);
      if (size === 0) break;
      const way = back ? -1 : 1;
      if (k % 90 === 45) last = { x: at.x, y: at.y, ux: (way * push.x) / size, uy: (-way * push.y) / size };
      x += ((way * push.x) / size) * step;
      y += ((way * push.y) / size) * step;
    }
    p.endShape();
    // An arrowhead part way along, always pointing the way a positive test charge would go
    if (last) {
      const dir = back ? -1 : 1;
      p.push();
      p.translate(last.x, last.y);
      p.rotate(Math.atan2(last.uy * dir, last.ux * dir));
      p.noStroke();
      p.fill(Chalk.yellow);
      p.triangle(7, 0, -5, -5, -5, 5);
      p.pop();
    }
    return landed;
  }

  function lines(now) {
    if (now.q === 0) return;
    const back = now.q < 0; // lines leave positive charge and arrive at negative, so trace backward from a negative one
    const count = 4 * Math.abs(set.nano); // four lines for each nanocoulomb, so the count is in step with the charge
    let onBall = 0;
    for (let k = 0; k < count; k++) {
      const angle = ((k + 0.5) / count) * 2 * Math.PI;
      if (line(now, -now.d + (Math.cos(angle) * 6) / scale, (Math.sin(angle) * 6) / scale, back)) onBall++;
    }
    if (!now.shell) return;
    // Lines that begin on the ball's far side, where its own charge has the same sign as the charge outside:
    // spaced so that more of them start where more charge sits
    const marks = [];
    let sum = 0;
    for (let k = 0; k < 720; k++) {
      const angle = ((k + 0.5) / 720) * 2 * Math.PI;
      const here = S.surface(now, angle) * Math.sign(now.q);
      if (here > 0) { sum += here; marks.push([angle, sum]); }
    }
    const far = onBall; // the ball has no charge of its own, so as many lines leave it as end on it
    for (let n = 0; n < far; n++) {
      const want = ((n + 0.5) / far) * sum;
      const [angle] = marks.find(([, upTo]) => upTo >= want);
      line(now, Math.cos(angle) * S.R * 1.01, Math.sin(angle) * S.R * 1.01, back);
    }
  }

  // The ball as a ring, with marks for the charge that has gathered on each part of it
  function ball(now) {
    const at = px(0, 0);
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(narrow ? 9 : 11);
    p.circle(at.x, at.y, S.R * 2 * scale);
    if (now.q !== 0) {
      const most = Math.abs(S.surface(now, Math.PI));
      for (let k = 0; k < 20; k++) {
        const angle = ((k + 0.5) / 20) * 2 * Math.PI;
        const here = S.surface(now, angle);
        const part = Math.abs(here) / most;
        if (part < 0.06) continue;
        const spot = px(Math.cos(angle) * S.R, Math.sin(angle) * S.R);
        const reach = 2.5 + 4.5 * Math.sqrt(part);
        p.stroke(here > 0 ? Chalk.pink : Chalk.blue);
        p.strokeWeight(2.5);
        p.line(spot.x - reach, spot.y, spot.x + reach, spot.y);
        if (here > 0) p.line(spot.x, spot.y - reach, spot.x, spot.y + reach);
      }
    }
    plate("metal ball", at.x, at.y + S.R * scale + (narrow ? 28 : 24), Chalk.chalk, 13);
    plate(narrow ? "no push" : "no push in here", at.x, at.y, Chalk.chalk, 12);
  }

  p.draw = () => {
    const now = setup();
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (set.lines) lines(now);
    else arrows(now);
    if (now.shell) ball(now);
    else {
      const at = px(0, 0);
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.drawingContext.setLineDash([5, 7]);
      p.circle(at.x, at.y, S.R * 2 * scale);
      p.drawingContext.setLineDash([]);
      plate("where the ball was", at.x, at.y + S.R * scale + (narrow ? 28 : 24), Chalk.dim, 13);
    }
    // The test charge, and the push it feels
    if (probe) {
      const at = px(probe.x, probe.y);
      const push = S.field(now, probe.x, probe.y), size = S.size(push);
      if (size >= 1) {
        const long = Math.min(70, 14 + 18 * Math.log10(size));
        SimKit.arrow(p, at.x, at.y, (push.x / size) * long, (-push.y / size) * long, Chalk.green);
      }
      p.noStroke();
      p.fill(Chalk.green);
      p.circle(at.x, at.y, narrow ? 18 : 14);
      plate(size >= 1 ? `test charge: ${Math.round(size)} N/C` : "test charge: no push", at.x, at.y - (narrow ? 30 : 24), Chalk.green, 12);
    }
    // The charge outside
    const c = px(-now.d, 0);
    const color = set.nano > 0 ? Chalk.pink : set.nano < 0 ? Chalk.blue : Chalk.dim;
    p.stroke(color);
    p.strokeWeight(3);
    p.fill(Chalk.board);
    p.circle(c.x, c.y, 36);
    words(set.nano > 0 ? "+" : set.nano < 0 ? "–" : "0", c.x, c.y - 1, color, 18);
    plate(`${set.nano > 0 ? "+" : set.nano < 0 ? "–" : ""}${Math.abs(set.nano)} nC`, c.x, c.y + (narrow ? 46 : 38), color, 13);
  };
});
