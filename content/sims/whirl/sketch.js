// Whirl: a ball on a string going around a peg, seen from above. Cut the string and see where it goes.
// The sums are in model.js.

const Wh = WhirlModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const guesses = { out: "Straight out from the peg", tangent: "Straight on, along the circle's edge", curve: "On around in a curve" };
const set = { mass: 0.2, speed: 2, radius: 0.5, arrows: true, guess: null };
let state; // { t, cut: null | { angle, t }, snapped }
let readouts;

const say = (text) => (document.getElementById("say").textContent = text);

function reset() {
  state = { t: 0.4, cut: null, snapped: false };
}

// Seconds from the cut until the ball reaches the table's edge, 1.2 m from the peg
const edge = () => Math.sqrt(1.44 - set.radius * set.radius) / set.speed;

function describe() {
  const pull = Wh.pull(set.mass, set.speed, set.radius);
  readouts.set("f", state.cut ? "0 N (no string)" : `${pull.toFixed(1)} N`);
  readouts.set("a", state.cut ? "0" : `${Wh.inward(set.speed, set.radius).toFixed(1)} m/s per second`);
  readouts.set("l", state.cut ? "–" : `${Wh.lap(set.radius, set.speed).toFixed(2)} s`);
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

  function cut(snapped) {
    if (state.cut) return;
    state.cut = { angle: Wh.onCircle(set.radius, set.speed, state.t).angle, t: 0 };
    state.snapped = snapped;
    if (still) state.cut.t = edge();
    const verdict = set.guess === "tangent" ? "As you predicted. " : set.guess ? "Not what you predicted. " : "";
    say(`${snapped ? `The string snapped: it can take ${Wh.BREAKS} N. ` : "Cut. "}${verdict}With nothing pulling on it, the ball keeps the velocity it had at that instant: a straight line along the circle's edge, at ${set.speed.toFixed(1)} m/s.`);
    describe();
    p.loop();
  }

  function changed(note) {
    if (state.cut) reset();
    describe();
    if (Wh.snaps(set.mass, set.speed, set.radius)) cut(true);
    else if (note) say(note);
    if (still) p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Seen from above: a ball on a string circling a peg on a table. An arrow along the circle's edge shows its velocity and an arrow toward the peg shows the string's pull. The readings under the picture give the numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Pull in the string", a: "Velocity is turning at", l: "Time for one lap" });
    reset();
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Cut the string", primary: true, onClick: () => (state.cut ? say("The string is already cut. Tie it again first.") : cut(false)) });
    SimKit.button(go, { label: "Tie it again", onClick: () => { reset(); describe(); say(Wh.snaps(set.mass, set.speed, set.radius) ? "This speed would snap the string again. Slow down, lengthen the string, or use less mass." : "Whirling again."); if (Wh.snaps(set.mass, set.speed, set.radius)) { set.speed = 2; sliders.speed.set(2); describe(); } p.loop(); } });
    const made = {};
    for (const [key, label] of Object.entries(guesses)) {
      made[key] = SimKit.button(document.getElementById("guess"), { label, onClick: () => {
        set.guess = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        say("Prediction noted. Now cut the string.");
      } });
      made[key].setAttribute("aria-pressed", "false");
    }
    const controls = document.getElementById("controls");
    const sliders = {};
    sliders.speed = SimKit.slider(controls, { label: "Speed", min: 0.5, max: 6, step: 0.5, value: set.speed, unit: "m/s", digits: 1, onChange: (n) => { set.speed = n; changed(`Speed ${n.toFixed(1)} m/s.`); } });
    sliders.radius = SimKit.slider(controls, { label: "String length", min: 0.2, max: 1, step: 0.1, value: set.radius, unit: "m", digits: 1, onChange: (n) => { set.radius = n; changed(`String ${n.toFixed(1)} m long.`); } });
    sliders.mass = SimKit.slider(controls, { label: "Mass of the ball", min: 0.1, max: 0.5, step: 0.1, value: set.mass, unit: "kg", digits: 1, onChange: (n) => { set.mass = n; changed(`Ball of ${n.toFixed(1)} kg.`); } });
    SimKit.checkbox(controls, { label: "Show the arrows", checked: true, onChange: (on) => { set.arrows = on; p.redraw(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("The ball goes around at a steady 2 m/s. Its speed never changes. Is anything about its velocity changing?");
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 480 : 560;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    const dt = still ? 0 : Math.min(p.deltaTime, 50) / 1000;
    if (state.cut) {
      state.cut.t = Math.min(state.cut.t + dt, edge());
      if (state.cut.t >= edge()) p.noLoop();
    } else state.t += dt;
    p.scale(p.width / W);
    p.background(Chalk.board);
    const cx = W / 2;
    const cy = H / 2;
    const per = (Math.min(W, H) / 2 - 30) / 1.25; // pixels for each meter
    // Table edge and a faint circle where the ball runs
    p.noFill();
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let r = 0.25; r <= 1.26; r += 0.25) p.circle(cx, cy, 2 * r * per);
    p.stroke(Chalk.dim);
    p.drawingContext.setLineDash([4, 6]);
    p.circle(cx, cy, 2 * set.radius * per);
    p.drawingContext.setLineDash([]);
    words("each ring is 0.25 m", narrow ? cx : 90, narrow ? 16 : 20, Chalk.dim, 11);

    const at = state.cut ? Wh.afterCut(set.radius, set.speed, state.cut.angle, state.cut.t) : Wh.onCircle(set.radius, set.speed, state.t);
    const bx = cx + at.x * per;
    const by = cy - at.y * per;
    const angle = state.cut ? state.cut.angle : at.angle;
    if (state.cut) {
      // The path since the cut, and where the ball left the circle
      const from = Wh.afterCut(set.radius, set.speed, angle, 0);
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.line(cx + from.x * per, cy - from.y * per, bx, by);
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.line(cx, cy, cx + from.x * per * 0.55, cy - from.y * per * 0.55);
      if (state.cut.t >= edge()) words("stopped here for you: the table ends", narrow ? cx : W - 150, H - (narrow ? 18 : 20), Chalk.dim, 11);
      words(state.snapped ? "snapped" : "cut", cx + from.x * per * 0.3, cy - from.y * per * 0.3 - (narrow ? 18 : 14), Chalk.dim, 11);
    } else {
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.line(cx, cy, bx, by);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(cx, cy, 10);
    p.fill(Chalk.blue);
    p.circle(bx, by, 14 + 30 * set.mass);
    if (set.arrows) {
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, bx, by, -Math.sin(angle) * set.speed * 22, -Math.cos(angle) * set.speed * 22, Chalk.green, "velocity");
      if (!state.cut) {
        const f = Math.min(Wh.pull(set.mass, set.speed, set.radius), Wh.BREAKS) * 3 + 14;
        SimKit.arrow(p, bx, by, -Math.cos(angle) * f, Math.sin(angle) * f, Chalk.pink, "pull");
      }
      p.pop();
    }
  };
});
