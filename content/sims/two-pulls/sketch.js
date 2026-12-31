// Two pulls: gravity between two bodies, drawn as one arrow on each. The physics is in model.js.

const P = PullModel;
// Masses are set in Earth masses and Moon masses, and the distance in thousands of kilometers
const set = { a: 1, b: 1, far: 384, effect: false };
let readouts;

const force = () => P.pull(set.a * P.EARTH, set.b * P.MOON, set.far * 1e6);
const say = (text) => (document.getElementById("say").textContent = text);
// Big and small numbers written as "1.98 × 10^20"
function sci(n, unit) {
  const power = Math.floor(Math.log10(Math.abs(n)));
  return `${(n / 10 ** power).toFixed(2)} × 10^${power} ${unit}`;
}

function describe() {
  const f = force();
  readouts.set("onA", sci(f, "N"));
  readouts.set("onB", sci(f, "N"));
  readouts.set("upA", `${(P.speedingUp(f, set.a * P.EARTH) * 1000).toFixed(3)} mm/s²`);
  readouts.set("upB", `${(P.speedingUp(f, set.b * P.MOON) * 1000).toFixed(3)} mm/s²`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 340;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed(note) {
    describe();
    if (note) say(note);
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two round bodies, A on the left and B on the right, each with an arrow pointing at the other. The two arrows are always the same length. The readings below give the pull on each and how fast each speeds up.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { onA: "Pull on A", onB: "Pull on B", upA: "A speeds up by", upB: "B speeds up by" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Earth and Moon", primary: true, onClick: () => {
      set.a = 1; set.b = 1; set.far = 384;
      sliders.a.set(1); sliders.b.set(1); sliders.far.set(384);
      changed("A is the Earth and B is the Moon, 384 thousand kilometers apart, as they really are.");
    } });
    const controls = document.getElementById("controls");
    const sliders = {};
    // What the picture holds now, so the words never describe a setting that has gone
    const told = () => (set.a === 1 && set.b === 1 && set.far === 384 ? "A is the Earth and B is the Moon, 384 thousand kilometers apart, as they really are." : `A has ${set.a} times the Earth's mass and B has ${set.b} times the Moon's, ${set.far} thousand kilometers apart.`);
    sliders.a = SimKit.slider(controls, { label: "Mass of A, in Earths", min: 0.5, max: 5, step: 0.5, value: set.a, digits: 1, onChange: (n) => { set.a = n; changed(told()); } });
    sliders.b = SimKit.slider(controls, { label: "Mass of B, in Moons", min: 0.5, max: 10, step: 0.5, value: set.b, digits: 1, onChange: (n) => { set.b = n; changed(told()); } });
    sliders.far = SimKit.slider(controls, { label: "Centers apart, in thousand km", min: 96, max: 768, step: 96, value: set.far, digits: 0, onChange: (n) => { set.far = n; changed(told()); } });
    SimKit.checkbox(controls, { label: "Show what the pull does to each", checked: false, onChange: (on) => {
      set.effect = on;
      changed(on ? "The short green arrows show how quickly each body's motion changes. The pulls are equal. The effects are not." : "");
    } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    say("A is the Earth and B is the Moon, 384 thousand kilometers apart, as they really are.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 360 : 340;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const mid = H * 0.46;
    const reach = (W - (narrow ? 120 : 260)) * (set.far / 768);
    const ax = W / 2 - reach / 2;
    const bx = W / 2 + reach / 2;
    const ra = (narrow ? 15 : 24) * Math.cbrt(set.a);
    const rb = (narrow ? 6 : 9) * Math.cbrt(set.b);
    // The distance, center to center
    p.drawingContext.setLineDash([4, 6]);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(ax, mid, bx, mid);
    p.drawingContext.setLineDash([]);
    words(`${set.far} thousand km`, W / 2, mid + (narrow ? 64 : 58), Chalk.dim, 12);
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(ax, mid, ra * 2);
    p.fill(Chalk.chalk);
    p.circle(bx, mid, rb * 2);
    words("A", ax, mid - ra - (narrow ? 18 : 14), Chalk.blue, 14);
    words("B", bx, mid - rb - (narrow ? 18 : 14), Chalk.chalk, 14);
    // The two pulls: one arrow on each, drawn to the same scale. The Earth-Moon pull is 60 pixels long
    const len = Math.min(reach * 0.46, (force() / 1.98e20) * (narrow ? 34 : 60));
    p.push();
    p.strokeWeight(3);
    SimKit.arrow(p, ax, mid - 2, len, 0, Chalk.pink);
    SimKit.arrow(p, bx, mid - 2, -len, 0, Chalk.pink);
    p.pop();
    if (set.effect) {
      const f = force();
      const big = P.speedingUp(f, set.b * P.MOON);
      const scale = (narrow ? 40 : 70) / Math.max(big, P.speedingUp(f, set.a * P.EARTH));
      p.push();
      p.strokeWeight(2.5);
      SimKit.arrow(p, ax, mid + (narrow ? 30 : 26), Math.max(2, P.speedingUp(f, set.a * P.EARTH) * scale), 0, Chalk.green);
      SimKit.arrow(p, bx, mid + (narrow ? 30 : 26), -big * scale, 0, Chalk.green);
      p.pop();
    }
    words("pink: the pull on each", W / 2, H - (narrow ? 58 : 44), Chalk.pink, 12);
    if (set.effect) words("green: how fast each one's motion changes", W / 2, H - (narrow ? 26 : 20), Chalk.green, 12);
  };
});
