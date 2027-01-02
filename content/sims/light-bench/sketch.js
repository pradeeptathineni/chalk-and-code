// The light bench: a ray crossing a surface, one lens, two lenses in a row, or a telescope pointed at two stars. The sums are in model.js.

const L = LightBenchModel;
const ask = new URLSearchParams(location.search);
const mode = ["bend", "lens", "two", "far"].includes(ask.get("mode")) ? ask.get("mode") : "lens";
const $ = (id) => document.getElementById(id);
const say = (text) => ($("say").textContent = text);
const set = { angle: 40, from: "air", to: "water", f: 10, object: 30, f1: 2, object1: 2.5, f2: 5, gap: 14, front: 60, eye: 5, width: 7 };
const tilt = 0.02; // how steeply the second star's light slants on the drawing (cm down per cm along)
const one = (n) => (Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1));
let readouts, sketch, guess, thing;
let axis = null; // where the one-lens drawing put the lens and how many pixels a centimeter takes
let held = null; // the same, frozen while a finger drags the thing

const hints = {
  bend: "A thin beam of light meets the flat surface between two clear materials. Change the angle and the materials, and watch which way the beam turns.",
  lens: "A lens, a thing to look at (the arrow), and the image the lens makes of it. Slide the thing toward the lens and watch the image.",
  far: "A telescope pointed at two stars. Each star is so far away that its light arrives as rays side by side. The front lens gathers them. The eyepiece hands them to your eye.",
  two: "Two lenses in a row, the way a microscope is built. The first lens makes an image inside the tube. The second lens is a magnifier pointed at that image.",
};

function describe() {
  if (mode === "bend") {
    const out = L.bend(set.angle, set.from, set.to);
    readouts.set("in", `${set.angle}°`);
    readouts.set("out", out === null ? "none gets through" : `${out.toFixed(1)}°`);
    const limit = L.critical(set.from, set.to);
    say(out === null ? `Past ${limit.toFixed(1)}° no light escapes ${L.materials[set.from].name.toLowerCase()}: all of it bounces back inside.` : set.from === set.to ? "Same material on both sides: the beam goes straight on." : set.angle === 0 ? "Straight in: the beam slows down or speeds up but does not turn." : `${L.materials[set.to].index > L.materials[set.from].index ? "Into a slower material: the beam turns toward the dashed line." : "Into a faster material: the beam turns away from the dashed line."}`);
  } else if (mode === "lens") {
    const img = L.lens(set.f, set.object);
    readouts.set("where", img.none ? "no image" : `${one(Math.abs(img.distance))} cm ${img.real ? "behind the lens" : "on the thing's side"}`);
    readouts.set("times", img.none ? "–" : `${one(Math.abs(img.times))} times the thing's`);
    readouts.set("looks", img.none || img.real ? "–" : Math.abs(img.distance) < 25 ? "image too close for most eyes to focus" : `about ${one(L.looks(set.object))} times bigger, to an eye at the lens`);
    readouts.set("way", img.none ? "–" : img.upright ? "upright" : "upside down");
    readouts.set("screen", img.none ? "–" : img.real ? "yes" : "no, only by looking through the lens");
    guess.sync();
    if (guess.covered()) {
      for (const key of ["where", "times", "looks", "way", "screen"]) readouts.set(key, "?");
      say("Where will the image land? Type how far from the lens, then check.");
      if (sketch) sketch.redraw();
      return;
    }
    say(img.none ? "The thing is exactly one focal length away. The rays leave side by side and never meet: no image." : img.real ? "Farther than the focal length: the rays cross behind the lens and make an upside-down image you could catch on paper." : "Closer than the focal length: the rays spread apart. Your eye follows them back to a bigger, upright image. This is a magnifier.");
  } else if (mode === "far") {
    const scope = L.telescope(set.front, set.eye), light = L.bucket(set.width);
    readouts.set("times", `${one(scope.times)} times`);
    readouts.set("length", `${one(scope.length)} cm`);
    readouts.set("light", `${light >= 100 ? Math.round(light).toLocaleString("en-US") : one(light)} times the bare eye`);
    readouts.set("apart", `${one(0.1 * scope.times)}° apart`);
    say(`The front lens brings each star's light to a point ${one(set.front)} cm behind it. The eyepiece, ${one(set.eye)} cm past that point, sends the rays on side by side again, slanting ${one(scope.times)} times more steeply. A wider front lens makes each star brighter, not bigger.`);
  } else {
    const m = L.pair(set.f1, set.object1, set.f2, set.gap);
    const inside = m.second && m.first.real && set.gap - m.first.distance > 0 && set.gap - m.first.distance <= set.f2 + 1e-9;
    const eyepiece = L.magnifier(set.f2);
    readouts.set("first", m.first.none || !m.first.real ? "no image in the tube" : `${one(Math.abs(m.first.times))} times, ${one(m.first.distance)} cm behind the first lens`);
    readouts.set("second", inside ? `${one(eyepiece)} times` : "not a magnifier here");
    readouts.set("all", inside ? `${one(Math.abs(m.first.times) * eyepiece)} times` : "–");
    say(m.first.none || !m.first.real ? "The thing is inside the first lens's focal length, so no image forms in the tube. Slide it a little farther out." : inside ? `The first image sits ${one(set.gap - m.first.distance)} cm in front of the eyepiece, inside its focal length, so the eyepiece magnifies it. The two magnifications multiply.` : "The first image is not inside the eyepiece's focal length. Slide the eyepiece until the image sits just inside it.");
  }
  if (sketch) sketch.redraw();
}

function choice(id, value, onPick) {
  const el = $(id);
  el.hidden = false;
  const made = {};
  for (const [key, m] of Object.entries(L.materials)) {
    made[key] = SimKit.button(el, { label: m.name, onClick: () => { for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key)); onPick(key); describe(); } });
    made[key].setAttribute("aria-pressed", String(key === value));
  }
}

new p5((p) => {
  sketch = p;
  let stage, W = 960, H = 440, narrow = false;
  const words = (text, x, y, size = 14, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const dashed = (on) => p.drawingContext.setLineDash(on ? [6, 6] : []);

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", mode === "bend" ? "A beam of light meeting the surface between two materials. The angles are in the readings below." : mode === "far" ? "A side view of a telescope. Light from two stars comes in from the left, passes the wide front lens, comes to two points, and leaves the eyepiece toward the eye. How much it magnifies and how much light it gathers are in the readings below." : "A side view of a bench with a lens, an arrow to look at, and the image of the arrow. Where the image is and how big are in the readings below.");
    $("hint").textContent = hints[mode];
    const controls = $("controls");
    const slide = (key, label, min, max, step, unit, digits = 1) => SimKit.slider(controls, { label, min, max, step, value: set[key], unit, digits, onChange: (v) => { set[key] = v; describe(); } });
    if (mode === "bend") {
      $("title").textContent = "The light bench: bending";
      readouts = SimKit.readouts($("readouts"), { in: "Angle going in", out: "Angle coming out" });
      slide("angle", "Angle of the beam", 0, 85, 1, "°", 0);
      choice("from", set.from, (k) => (set.from = k));
      choice("to", set.to, (k) => (set.to = k));
    } else if (mode === "lens") {
      $("title").textContent = "The light bench: one lens";
      readouts = SimKit.readouts($("readouts"), { where: "Image", times: "Image height", looks: "Looks", way: "Which way up", screen: "Catch it on paper?" });
      thing = slide("object", "Thing's distance from the lens", 2, 40, 0.5, "cm");
      slide("f", "Focal length of the lens", 4, 20, 0.5, "cm");
      hints.lens = "Drag the arrow, or use the sliders, and watch the image the lens makes of it.";
      $("hint").textContent = hints.lens;
      guess = SimGuess({
        parent: $("say"),
        near: 1,
        truth: () => { const img = L.lens(set.f, set.object); return img.none ? NaN : Math.abs(img.distance); },
        answer: () => { const img = L.lens(set.f, set.object); return img.none ? "nowhere: the rays never meet" : `${one(Math.abs(img.distance))} cm from the lens, ${img.real ? "behind it" : "on the thing's side"}`; },
        question: () => `${set.f} ${set.object}`,
        change: () => describe(),
      });
      const el = stage.querySelector("canvas");
      const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
      const onThing = (e) => { if (!axis) return false; const [x, y] = at(e); return Math.abs(x - (axis.origin - set.object * axis.S)) < 30 && y > H * 0.2 && y < H * 0.75; };
      const move = (e) => {
        const value = Math.max(2, Math.min(40, Math.round(((held.origin - at(e)[0]) / held.S) * 2) / 2));
        if (value === set.object) return;
        const input = thing.input;
        input.value = value;
        input.dispatchEvent(new Event("input"));
      };
      el.addEventListener("pointerdown", (e) => { if (!onThing(e)) return; held = { ...axis }; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", (e) => held && move(e));
      for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held) { held = null; sketch.redraw(); } });
      el.addEventListener("touchstart", (e) => onThing(e.touches[0]) && e.preventDefault(), { passive: false });
      el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    } else if (mode === "far") {
      $("title").textContent = "The light bench: far things";
      readouts = SimKit.readouts($("readouts"), { times: "Magnifies", length: "Tube length", light: "Light gathered", apart: "Two stars 0.1° apart look" });
      slide("front", "Focal length of the front lens", 20, 100, 5, "cm", 0);
      slide("eye", "Focal length of the eyepiece", 2, 10, 0.5, "cm");
      slide("width", "Width of the front lens", 2, 30, 0.5, "cm");
    } else {
      $("title").textContent = "The light bench: two lenses";
      readouts = SimKit.readouts($("readouts"), { first: "First image", second: "Eyepiece magnifies it", all: "Altogether" });
      slide("object1", "Thing's distance from the first lens", 2.1, 6, 0.1, "cm");
      slide("gap", "Eyepiece's distance from the first lens", 6, 30, 0.5, "cm");
      slide("f1", "Focal length of the first lens", 1, 4, 0.5, "cm");
      slide("f2", "Focal length of the eyepiece", 3, 10, 0.5, "cm");
    }
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
    describe();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 340 : 440;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    (mode === "bend" ? bending : mode === "far" ? faraway : benches)();
    dashed(false);
  };

  function bending() {
    const cx = W / 2, cy = H / 2, reach = Math.min(W, H) * 0.62;
    const tint = (key) => SimKit.fade(p, Chalk.blue, Math.round((L.materials[key].index - 1) * 90));
    p.noStroke(); p.fill(tint(set.from)); p.rect(0, 0, W, cy); p.fill(tint(set.to)); p.rect(0, cy, W, H - cy);
    p.stroke(Chalk.dim); p.strokeWeight(2); p.line(0, cy, W, cy);
    dashed(true); p.strokeWeight(1); p.line(cx, 20, cx, H - 20); dashed(false);
    words(L.materials[set.from].name, 16, 28, 16, Chalk.chalk); words(L.materials[set.to].name, 16, H - 16, 16, Chalk.chalk);
    const a = (set.angle * Math.PI) / 180, out = L.bend(set.angle, set.from, set.to);
    p.stroke(Chalk.yellow); p.strokeWeight(4); p.line(cx - reach * Math.sin(a), cy - reach * Math.cos(a), cx, cy);
    // Some light always bounces off the surface; when none gets through, all of it does
    p.stroke(SimKit.fade(p, Chalk.yellow, out === null ? 255 : 70)); p.strokeWeight(out === null ? 4 : 2); p.line(cx, cy, cx + reach * Math.sin(a), cy - reach * Math.cos(a));
    if (out !== null) { const b = (out * Math.PI) / 180; p.stroke(Chalk.yellow); p.strokeWeight(4); p.line(cx, cy, cx + reach * Math.sin(b), cy + reach * Math.cos(b)); words(`${out.toFixed(1)}°`, cx + 84 * Math.sin(b / 2), cy + 84 * Math.cos(b / 2) + 5, 15, Chalk.chalk, p.CENTER); }
    words(`${set.angle}°`, cx - 84 * Math.sin(a / 2), cy - 84 * Math.cos(a / 2) + 5, 15, Chalk.chalk, p.CENTER);
  }

  // One lens: draws the lens, its focal points, the arrow at (xo, h), two rays, and returns where the image is
  function through(X, S, xL, f, xo, h, until, name) {
    const base = H / 2, Y = (cm) => base - cm * S;
    p.stroke(Chalk.blue); p.strokeWeight(3); p.noFill();
    const tall = H * 0.36;
    p.line(X(xL), base - tall, X(xL), base + tall);
    p.line(X(xL) - 6, base - tall + 8, X(xL), base - tall); p.line(X(xL) + 6, base - tall + 8, X(xL), base - tall);
    p.line(X(xL) - 6, base + tall - 8, X(xL), base + tall); p.line(X(xL) + 6, base + tall - 8, X(xL), base + tall);
    words(name, X(xL), base - tall - 8, 13, Chalk.blue, p.CENTER);
    for (const side of [-1, 1]) { p.noStroke(); p.fill(Chalk.blue); p.circle(X(xL + side * f), base, 7); }
    const img = L.lens(f, xL - xo);
    if (img.none) return null;
    const xi = xL + img.distance, hi = h * img.times;
    p.strokeWeight(2);
    // Ray 1 arrives level and leaves through the far focal point. Ray 2 goes straight through the middle.
    for (const [yAt, slope, color] of [[h, -h / f, Chalk.yellow], [0, -h / (xL - xo), Chalk.pink]]) {
      p.stroke(color); dashed(false);
      p.line(X(xo), Y(h), X(xL), Y(yAt));
      p.line(X(xL), Y(yAt), X(until), Y(yAt + slope * (until - xL)));
      if (!img.real) { dashed(true); p.stroke(SimKit.fade(p, color, 150)); p.line(X(xL), Y(yAt), X(xi), Y(hi)); dashed(false); }
    }
    return { x: xi, h: hi, real: img.real };
  }
  function arrow(X, S, x, h, color, faint) {
    const base = H / 2, y = base - h * S;
    p.stroke(faint ? SimKit.fade(p, color, 170) : color); p.strokeWeight(4); dashed(faint);
    p.line(X(x), base, X(x), y); dashed(false);
    const d = h >= 0 ? 9 : -9;
    p.line(X(x) - 7, y + d, X(x), y); p.line(X(x) + 7, y + d, X(x), y);
  }

  // The telescope: two bundles of side-by-side rays, one from a star dead ahead (pink) and one from a star a
  // little above it (yellow), followed through the front lens and the eyepiece
  function faraway() {
    const base = H / 2, S = (W * 0.8) / 110, VS = (H * 0.36) / 15, X = (cm) => W * 0.09 + cm * S, Y = (cm) => base - cm * VS;
    const size = narrow ? 16 : 13, start = -9, at = set.front + set.eye, end = (W - X(0)) / S, half = set.width / 2;
    p.stroke(Chalk.dim); p.strokeWeight(1); p.line(0, base, W, base);
    const glass = (x, reach, name) => {
      p.stroke(Chalk.blue); p.strokeWeight(3);
      p.line(X(x), base - reach, X(x), base + reach);
      for (const way of [-1, 1]) { p.line(X(x) - 6, base + way * (reach - 8), X(x), base + way * reach); p.line(X(x) + 6, base + way * (reach - 8), X(x), base + way * reach); }
      words(name, X(x), base - reach - 8, size, Chalk.blue, p.CENTER);
    };
    for (const [slope, color] of [[0, Chalk.pink], [-tilt, Chalk.yellow]]) {
      p.stroke(color); p.strokeWeight(2);
      for (const y of [half * 0.92, 0, -half * 0.92]) {
        const met = L.turn({ y, slope }, set.front), reached = L.carry(met, at), left = L.turn(reached, set.eye), out = L.carry(left, end - at);
        p.line(X(start), Y(y - slope * (0 - start)), X(0), Y(y));
        p.line(X(0), Y(y), X(at), Y(reached.y));
        p.line(X(at), Y(reached.y), X(end), Y(out.y));
      }
      p.noStroke(); p.fill(color); p.circle(X(set.front), Y(slope * set.front), 8);
    }
    glass(0, Math.max(14, half * VS), "front lens");
    glass(at, H * 0.2, "eyepiece");
    words("light from two stars", 10, 22, size, Chalk.dim);
    words("each star's light meets at a point here", X(set.front), base + H * 0.3, size, Chalk.dim, p.CENTER);
    words("eye", W - 12, base - 10, size, Chalk.dim, p.RIGHT);
  }

  function benches() {
    const base = H / 2;
    p.stroke(Chalk.dim); p.strokeWeight(1); p.line(0, base, W, base);
    if (mode === "lens") {
      const h = narrow ? 14 : 8, S0 = narrow ? 4.6 : 9, VS0 = narrow ? 5 : 9, made = L.lens(set.f, set.object);
      // Near the focal point the image is far off and tall, so each direction shrinks until it fits, down to a limit
      const far = made.none ? 0 : made.distance, tall = made.none ? 0 : Math.abs(h * made.times);
      const across = Math.max(0.2, Math.min(1, far > 0 ? (W * 0.58 - 30) / (far * S0) : 1, (W * 0.42 - 30) / (Math.max(set.object, set.f, -far) * S0)));
      const up = Math.max(0.12, Math.min(1, (H / 2 - 30) / (Math.max(h, tall) * VS0)));
      const S = held ? held.S : S0 * across, X = (cm) => W * 0.42 + cm * S, VS = VS0 * up;
      axis = { origin: W * 0.42, S };
      const hidden = guess && guess.covered();
      if (!hidden && !made.none && (far * S > W * 0.58 || -far * S > W * 0.42 || tall * VS > H / 2)) words("The image is too far or too tall to draw. Its size and place are below.", 12, 20, 13, Chalk.yellow);
      arrow(X, VS, -set.object, h, Chalk.green, false);
      // While a guess is open the rays and the image stay hidden: only the lens and the thing are drawn
      if (hidden) p.drawingContext.save(), p.drawingContext.globalAlpha = 0;
      const img = through(X, VS, 0, set.f, -set.object, h, (W - X(0)) / S + 0, "lens");
      if (hidden) {
        p.drawingContext.restore();
        const tall = H * 0.36;
        p.stroke(Chalk.blue); p.strokeWeight(3); p.line(X(0), base - tall, X(0), base + tall);
        words("lens", X(0), base - tall - 8, 13, Chalk.blue, p.CENTER);
        for (const side of [-1, 1]) { p.noStroke(); p.fill(Chalk.blue); p.circle(X(side * set.f), base, 7); }
      }
      if (img && !hidden) { arrow(X, VS, img.x, img.h, Chalk.green, !img.real); if (X(img.x) > 0 && X(img.x) < W) words(img.real ? "image" : "image (seen through the lens)", Math.max(100, Math.min(W - 100, X(img.x))), img.real ? base - 10 : Math.max(16, base - img.h * VS - 10), 13, Chalk.green, p.CENTER); }
      words("thing", X(-set.object), base + 20, 13, Chalk.green, p.CENTER);
      words("Dots mark one focal length each side of the lens.", W - 12, H - 12, 13, Chalk.dim, p.RIGHT);
    } else {
      const S = narrow ? 11 : 22, X = (cm) => W * 0.2 + cm * S, VS = narrow ? 16 : 26, h = 0.8;
      arrow(X, VS, -set.object1, h, Chalk.green, false);
      const first = through(X, VS, 0, set.f1, -set.object1, h, set.gap, "first lens");
      const eyepiece = (inImage) => through(X, VS, set.gap, set.f2, inImage ? inImage.x : -1000, inImage ? inImage.h : 0, (W - X(0)) / S, "eyepiece");
      if (first && first.real && first.x < set.gap) {
        arrow(X, VS, first.x, first.h, Chalk.green, false);
        words("first image", X(first.x), base - 10, 13, Chalk.green, p.CENTER);
        const last = eyepiece(first);
        if (last && !last.real) { arrow(X, VS, last.x, last.h, Chalk.green, true); if (X(last.x) > 0) words("what the eye sees", Math.max(70, X(last.x)), H - 12, 13, Chalk.green, p.CENTER); }
      } else eyepiece(null);
      words("thing", X(-set.object1), base + 20, 13, Chalk.green, p.CENTER);
      words("eye", W - 14, base - 12, 13, Chalk.dim, p.RIGHT);
    }
  }
});
