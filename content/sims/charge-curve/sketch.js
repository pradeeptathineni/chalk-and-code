// A charge crossing a magnetic field: it is pushed sideways and goes in a circle. Physics in model.js.
// With reduced motion nothing moves: the whole path is drawn with the particle part way along it.

const M = ChargeModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { fast: 30, milli: 2, sign: -1 }; // speed in thousands of km/s, field in millitesla
const now = () => ({ speed: set.fast * 1e6, tesla: set.milli / 1000, sign: set.sign });
let readouts;
let clock = 0; // seconds of the particle's own time since the field or charge last changed
const launch = { x: 0, y: 0, angle: 0 }; // where it is fired from, in meters, and which way, in radians
let from = { ...launch }; // where the present stretch of path began
let trail = []; // where it has been since it was fired
let target = null; // a ring to steer into
let tries = 0, hit = false;
let aim = null; // an arrow being pulled

// Where it is now: the model's path starts at zero heading right, so turn it and move it to where this stretch began
function where(s, time) {
  const a = M.at(s, time);
  const cos = Math.cos(from.angle), sin = Math.sin(from.angle);
  return { x: from.x + a.x * cos - a.y * sin, y: from.y + a.x * sin + a.y * cos, vx: a.vx * cos - a.vy * sin, vy: a.vx * sin + a.vy * cos };
}

function describe() {
  const s = now();
  readouts.set("r", M.tidy(M.radius(s.speed, s.tesla), "m"));
  readouts.set("t", M.tidy(M.period(s.tesla), "s"));
  readouts.set("f", s.tesla === 0 ? "none" : M.tidy(M.force(s.speed, s.tesla), "N"));
  const say = document.getElementById("say");
  const text = M.say(s);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;
  const buttons = [];
  const SLOW = 6e-9; // seconds of the particle's time shown in each second on screen

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function plate(text, x, y, color, size = 13) {
    p.textSize(narrow ? size * 1.5 : size);
    const w = p.textWidth(text) + 10;
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(x - w / 2, y - (narrow ? 14 : 10), w, narrow ? 28 : 20);
    words(text, x, y, color, size);
  }

  function changed(restart = true) {
    if (restart) { clock = 0; from = { ...launch }; trail = []; hit = false; }
    describe();
    buttons.forEach(([sign, button]) => { button.className = set.sign === sign ? "primary" : ""; button.setAttribute("aria-pressed", set.sign === sign); });
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A particle fired from the left across a magnetic field, which is drawn as rows of dots or crosses. Its path is a circle, or a straight line with no field. One arrow on the particle shows the way it is going and another shows the sideways push toward the middle of the circle. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { r: "Radius of the circle", t: "Once around takes", f: "Sideways push" });
    for (const [sign, label] of [[-1, "An electron"], [1, "Its positive twin"]]) buttons.push([sign, SimKit.button(document.getElementById("modes"), { label, onClick: () => { turnTo(() => (set.sign = sign)); } })]);
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Speed, thousands of km each second", min: 20, max: 50, step: 5, value: set.fast, unit: "", digits: 0, onChange: (v) => { set.fast = v; changed(); } });
    SimKit.slider(controls, { label: "Field (minus points into the screen)", min: -4, max: 4, step: 0.5, value: set.milli, unit: "mT", digits: 1, onChange: (v) => { turnTo(() => (set.milli = v)); } });
    SimKit.slider(controls, { label: "Aim, degrees up from the right", min: -180, max: 180, step: 5, value: 0, unit: "°", digits: 0, onChange: (v) => { launch.angle = (v * Math.PI) / 180; changed(); } });
    if (!still) SimKit.button(document.getElementById("modes"), { label: "Fire again", onClick: () => changed() });
    SimKit.button(document.getElementById("modes"), { label: "Give me a target", onClick: () => {
      const side = () => (Math.random() < 0.5 ? -1 : 1);
      target = { x: side() * (0.05 + Math.random() * 0.12), y: side() * (0.04 + Math.random() * 0.12), r: 0.018 };
      tries = 0;
      changed();
      document.getElementById("say").textContent = "Send it through the ring. Change the field or the speed, aim, or pull a new arrow from the launcher.";
    } });
    pull(canvas.elt);
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  // A new field or charge takes hold where the particle is now, so a flight can be steered
  function turnTo(change) {
    if (still) { change(); return changed(); }
    const here = where(now(), clock);
    change();
    from = { x: here.x, y: here.y, angle: Math.atan2(here.vy, here.vx) };
    clock = 0;
    changed(false);
  }

  const scaleNow = () => (narrow ? 800 : 1000);

  // Pull an arrow out of the launcher to fire. A tap anywhere else moves the launcher there
  function pull(canvas) {
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height };
    };
    const home = () => ({ x: W / 2 + launch.x * scaleNow(), y: H / 2 - launch.y * scaleNow() });
    const near = (pt) => Math.hypot(pt.x - home().x, pt.y - home().y) < (narrow ? 60 : 44);
    let moved = false;
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && near(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !near(at(e))) return; aim = at(e); moved = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => {
      if (!aim) return;
      aim = at(e);
      moved ||= !near(aim);
      p.redraw();
    });
    canvas.addEventListener("pointercancel", () => { aim = null; p.redraw(); });
    canvas.addEventListener("pointerup", () => {
      if (!aim) return;
      const dx = aim.x - home().x, dy = home().y - aim.y;
      aim = null;
      if (!moved) return p.redraw();
      launch.angle = Math.atan2(dy, dx);
      tries++;
      changed();
    });
    canvas.addEventListener("click", (e) => {
      const pt = at(e);
      if (moved || near(pt)) { moved = false; return; }
      launch.x = (pt.x - W / 2) / scaleNow();
      launch.y = (H / 2 - pt.y) / scaleNow();
      changed();
    });
  }

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 600 : 480;
    SimKit.fit(p, stage, W / H);
    changed(false);
  };

  p.draw = () => {
    const s = now();
    p.scale(p.width / W);
    p.background(Chalk.board);
    const scale = narrow ? 800 : 1000; // pixels for each meter
    const x0 = W * 0.5;
    const y0 = H / 2;
    const px = (x, y) => ({ x: x0 + x * scale, y: y0 - y * scale });

    // The field: dots where it comes out of the screen toward you, crosses where it goes in
    if (s.tesla !== 0) {
      const gap = narrow ? 60 : 64;
      const mark = SimKit.fade(p, Chalk.blue, 60 + 30 * Math.abs(set.milli));
      for (let x = gap / 2; x < W; x += gap) {
        for (let y = gap / 2 + 20; y < H - 10; y += gap) {
          if (s.tesla > 0) { p.noStroke(); p.fill(mark); p.circle(x, y, 6); } else { p.stroke(mark); p.strokeWeight(2); p.line(x - 5, y - 5, x + 5, y + 5); p.line(x - 5, y + 5, x + 5, y - 5); }
        }
      }
    }
    plate(s.tesla === 0 ? "no magnetic field" : s.tesla > 0 ? "dots: the field points out of the screen, toward you" : "crosses: the field points into the screen, away from you", W / 2, narrow ? 22 : 18, Chalk.blue, 12);

    // The path it will take if nothing changes, faint
    const r = M.radius(s.speed, s.tesla);
    const way = M.turn(s.sign, s.tesla);
    const period = M.period(s.tesla);
    p.noFill();
    p.stroke(SimKit.fade(p, Chalk.chalk, 90));
    p.strokeWeight(1.5);
    p.drawingContext.setLineDash([5, 6]);
    p.beginShape();
    for (let k = 0; k <= 90; k++) { const at = where(s, (k / 90) * (way === 0 ? 1 / s.speed : period)); const q = px(at.x, at.y); p.vertex(q.x, q.y); }
    p.endShape();
    p.drawingContext.setLineDash([]);

    // Where it is now
    if (still) clock = way === 0 ? 0.12 / s.speed : period * 0.125;
    else {
      clock += (Math.min(p.deltaTime, 100) / 1000) * SLOW;
    }
    const here = where(s, clock);
    const spot = px(here.x, here.y);
    // Gone off the edge on a straight line: fire it again
    if (way === 0 && (spot.x < -30 || spot.x > W + 30 || spot.y < -30 || spot.y > H + 30)) { clock = 0; from = { ...launch }; trail = []; }
    if (!still) trail.push({ x: here.x, y: here.y });
    if (trail.length > 420) trail.shift();
    // The ring: reached by the flight, or, with nothing moving, by the path drawn
    if (target && !hit) {
      const reached = (at) => Math.hypot(at.x - target.x, at.y - target.y) < target.r;
      const path = still ? Array.from({ length: 181 }, (_, k) => where(s, (k / 180) * (way === 0 ? 0.5 / s.speed : period))) : [here];
      if (path.some(reached)) {
        hit = true;
        document.getElementById("say").textContent = `Through the ring${tries ? ` after ${tries} pull${tries === 1 ? "" : "s"} of the arrow` : ""}. Ask for another target.`;
      }
    }
    if (target) {
      const q = px(target.x, target.y);
      p.noFill();
      p.stroke(hit ? Chalk.green : Chalk.yellow);
      p.strokeWeight(3);
      p.circle(q.x, q.y, 2 * target.r * scale);
    }
    // The part already traveled, bright
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.noFill();
    p.beginShape();
    if (still) for (let k = 0; k <= 40; k++) { const at = where(s, (k / 40) * clock); const q = px(at.x, at.y); p.vertex(q.x, q.y); }
    else for (const at of trail) { const q = px(at.x, at.y); p.vertex(q.x, q.y); }
    p.endShape();
    // Arrows: the way it is going, and the push on it
    const ux = here.vx / s.speed;
    const uy = -here.vy / s.speed;
    SimKit.arrow(p, spot.x, spot.y, ux * 52, uy * 52, Chalk.yellow);
    if (way !== 0) {
      // The push points to the middle of the circle, a quarter turn from the way it is going
      const c = { x: spot.x + way * uy * r * scale, y: spot.y - way * ux * r * scale };
      const d = Math.hypot(c.x - spot.x, c.y - spot.y) || 1;
      const reach = 20 + 5 * Math.abs(set.milli) * (set.fast / 30);
      SimKit.arrow(p, spot.x, spot.y, ((c.x - spot.x) / d) * reach, ((c.y - spot.y) / d) * reach, Chalk.pink);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(s.sign < 0 ? Chalk.blue : Chalk.pink);
    p.circle(spot.x, spot.y, narrow ? 16 : 14);
    words(s.sign < 0 ? "–" : "+", spot.x, spot.y - 1, Chalk.board, 11);
    if (spot.x < -10 || spot.x > W + 10 || spot.y < -10 || spot.y > H + 10) plate("off the screen: it will come back around", W / 2, H / 2 + (way > 0 ? 70 : -70), Chalk.yellow, 12);
    // Where it is fired from
    const start = px(launch.x, launch.y);
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.circle(start.x, start.y, narrow ? 44 : 34);
    p.noStroke();
    p.fill(Chalk.dim);
    p.circle(start.x, start.y, 7);
    plate("pull an arrow from here", start.x, start.y + (way > 0 ? 1 : -1) * (narrow ? 44 : 36), Chalk.dim, 11);
    if (aim) SimKit.arrow(p, start.x, start.y, aim.x - start.x, aim.y - start.y, Chalk.green);
    // Key
    const ky = H - (narrow ? 26 : 18);
    words("yellow arrow: the way it is going", narrow ? W / 2 : W * 0.27, narrow ? ky - 30 : ky, Chalk.yellow, 11);
    words("pink arrow: the push on it", narrow ? W / 2 : W * 0.75, ky, Chalk.pink, 11);
  };
});
