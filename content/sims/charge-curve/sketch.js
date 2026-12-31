// A charge crossing a magnetic field: it is pushed sideways and goes in a circle. Physics in model.js.
// With reduced motion nothing moves: the whole path is drawn with the particle part way along it.

const M = ChargeModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { fast: 30, milli: 2, sign: -1 }; // speed in thousands of km/s, field in millitesla
const now = () => ({ speed: set.fast * 1e6, tesla: set.milli / 1000, sign: set.sign });
let readouts;
let clock = 0; // seconds of the particle's own time since it was fired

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
    if (restart) clock = 0;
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
    for (const [sign, label] of [[-1, "An electron"], [1, "Its positive twin"]]) buttons.push([sign, SimKit.button(document.getElementById("modes"), { label, onClick: () => { set.sign = sign; changed(); } })]);
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Speed, thousands of km each second", min: 20, max: 50, step: 5, value: set.fast, unit: "", digits: 0, onChange: (v) => { set.fast = v; changed(); } });
    SimKit.slider(controls, { label: "Field (minus points into the screen)", min: -4, max: 4, step: 0.5, value: set.milli, unit: "mT", digits: 1, onChange: (v) => { set.milli = v; changed(); } });
    if (!still) SimKit.button(document.getElementById("modes"), { label: "Fire again", onClick: () => changed() });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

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

    // The whole path, faint
    const r = M.radius(s.speed, s.tesla);
    const way = M.turn(s.sign, s.tesla);
    p.noFill();
    p.stroke(SimKit.fade(p, Chalk.chalk, 90));
    p.strokeWeight(1.5);
    p.drawingContext.setLineDash([5, 6]);
    if (way === 0) p.line(x0, y0, W, y0);
    else { const c = px(0, way * r); p.circle(c.x, c.y, 2 * r * scale); }
    p.drawingContext.setLineDash([]);

    // Where it is now
    const period = M.period(s.tesla);
    if (still) clock = way === 0 ? 0.12 / s.speed : period * 0.125;
    else {
      clock += (Math.min(p.deltaTime, 100) / 1000) * SLOW;
      if (way === 0 && s.speed * clock * scale > W - x0 + 30) clock = 0; // off the edge: fire it again
    }
    // The part already traveled, bright
    const upTo = way === 0 ? clock : Math.min(clock, period);
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.noFill();
    p.beginShape();
    for (let k = 0; k <= 80; k++) { const at = M.at(s, (k / 80) * upTo); const q = px(at.x, at.y); p.vertex(q.x, q.y); }
    p.endShape();
    const here = M.at(s, clock);
    const spot = px(here.x, here.y);
    // Arrows: the way it is going, and the push on it
    const ux = here.vx / s.speed;
    const uy = -here.vy / s.speed;
    SimKit.arrow(p, spot.x, spot.y, ux * 52, uy * 52, Chalk.yellow);
    if (way !== 0) {
      const c = px(0, way * r);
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
    // Where it was fired from
    p.noStroke();
    p.fill(Chalk.dim);
    p.circle(x0, y0, 7);
    plate("fired from here, to the right", x0 - (narrow ? 90 : 110), y0 + (way > 0 ? 1 : -1) * (narrow ? 44 : 36), Chalk.dim, 11);
    // Key
    const ky = H - (narrow ? 26 : 18);
    words("yellow arrow: the way it is going", narrow ? W / 2 : W * 0.27, narrow ? ky - 30 : ky, Chalk.yellow, 11);
    words("pink arrow: the push on it", narrow ? W / 2 : W * 0.75, ky, Chalk.pink, 11);
  };
});
