// The flat mirror: a room from above, two people looking at an arrow in a mirror, and their lines of sight traced back.
// Every place and angle comes from model.js. Nothing moves by itself, so the picture is drawn again only when something changes.

const M = FlatMirrorModel;
const $ = (id) => document.getElementById(id);
const ana = { out: 1.8, along: 1 }, ben = { out: 0.9, along: 1.6 };
const thing = { out: 1, along: 0 };
const ways = { at: { out: -1, along: 0 }, side: { out: 0, along: 1 } };
const set = { way: "at", trace: false, guess: null };
const meters = (n) => `${n.toFixed(2)} m`;
let readouts, sketch;

function tell() {
  const image = M.trace(thing, ana, ben), spot = M.bounce(thing, ana);
  readouts.set("front", meters(thing.out));
  readouts.set("behind", set.trace ? meters(-image.out) : "not traced yet");
  readouts.set("in", `${M.tilt(spot, thing).toFixed(0)}°`);
  readouts.set("off", `${M.tilt(spot, ana).toFixed(0)}°`);
  readouts.set("way", !set.trace ? "not traced yet" : set.way === "at" ? "the opposite way" : "the same way");
  $("say").textContent = !set.trace
    ? "Light from the arrow bounces off the mirror to Ana and Ben. None of it goes behind the mirror. Tick the box to run their light straight back."
    : `Both dashed lines meet at one spot, ${meters(-image.out)} behind the mirror. That is where Ana and Ben both see the arrow. ${set.way === "at" ? "Its image points back out at the room." : "Its image points the same way it does."}`;
  if (set.guess && set.trace) {
    const miss = Math.hypot(set.guess.out - image.out, set.guess.along - image.along);
    $("say").textContent += ` Your mark was ${miss < 0.25 ? "right on it" : `${miss.toFixed(1)} m away`}.`;
  } else if (set.guess) $("say").textContent = "Your mark is placed. Now tick the box and see.";
  if (sketch) sketch.redraw();
}

new p5((p) => {
  sketch = p;
  let stage, W = 960, H = 460, narrow = false, size = 16, scale = 190;
  // On a wide screen the room is on the left of the mirror. On a phone it is below the mirror.
  const at = ({ out, along }) => (narrow ? [140 + along * scale, H / 2 + out * scale] : [W / 2 - out * scale, 100 + along * scale]);
  const words = (text, x, y, color = Chalk.chalk, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const dashes = (on) => p.drawingContext.setLineDash(on ? [7, 7] : []);
  const join = (a, b) => p.line(...at(a), ...at(b));

  // A line with an arrowhead halfway, showing which way the light goes
  function light(a, b, color) {
    p.stroke(color); p.strokeWeight(2.5); join(a, b);
    const [x1, y1] = at(a), [x2, y2] = at(b);
    p.push(); p.translate((x1 + x2) / 2, (y1 + y2) / 2); p.rotate(Math.atan2(y2 - y1, x2 - x1));
    p.noStroke(); p.fill(color); p.triangle(8, 0, -6, 6, -6, -6); p.pop();
  }

  function pointer(place, way, color) {
    const half = 0.17, [x1, y1] = at({ out: place.out - way.out * half, along: place.along - way.along * half });
    const [x2, y2] = at({ out: place.out + way.out * half, along: place.along + way.along * half });
    p.stroke(color); p.strokeWeight(7); p.line(x1, y1, x2, y2);
    p.push(); p.translate(x2, y2); p.rotate(Math.atan2(y2 - y1, x2 - x1));
    p.noStroke(); p.fill(color); p.triangle(14, 0, -8, 13, -8, -13); p.pop();
  }

  function person(place, name, color) {
    const [x, y] = at(place);
    p.stroke(Chalk.board); p.strokeWeight(2); p.fill(color); p.circle(x, y, 26);
    words(name, x, y + 34, color, p.CENTER);
  }

  // The wedge between a path and the line straight out of the mirror
  function wedge(spot, place, color) {
    const [x, y] = at(spot), [sx, sy] = at({ out: 1, along: spot.along }), [px, py] = at(place);
    let a = Math.atan2(sy - y, sx - x), b = Math.atan2(py - y, px - x);
    if (b - a > Math.PI) b -= 2 * Math.PI;
    if (a - b > Math.PI) b += 2 * Math.PI;
    p.noStroke(); p.fill(SimKit.fade(p, color, 90));
    p.arc(x, y, 110, 110, Math.min(a, b), Math.max(a, b), p.PIE);
  }

  // How far a place is from the mirror, drawn beside it
  function measure(place, color) {
    const beside = { out: place.out, along: -0.36 }, wall = { out: 0, along: -0.36 };
    p.stroke(color); p.strokeWeight(1.5); join(beside, wall);
    const [x, y] = at(beside), [u, v] = at(wall), tick = 6;
    if (narrow) p.line(x - tick, y, x + tick, y); else p.line(x, y - tick, x, y + tick);
    if (narrow) words(meters(Math.abs(place.out)), x - 10, (y + v) / 2 + 6, color, p.RIGHT);
    else words(meters(Math.abs(place.out)), (x + u) / 2, y - 9, color, p.CENTER);
  }

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.noLoop();
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    SimKit.keepWords(p, 11);
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A room from above with a mirror on one wall. Light goes from an arrow to the mirror and bounces to two people, Ana and Ben. When traced back, dashed lines behind the mirror meet at the arrow's image. The readings are below.");
    readouts = SimKit.readouts($("readouts"), { front: "Arrow in front of the mirror", behind: "Image behind the mirror", in: "Ana's light arrives tilted", off: "Ana's light leaves tilted", way: "Image points" });
    const controls = $("controls");
    const far = SimKit.slider(controls, { label: "Arrow to mirror", min: 0.5, max: 2, step: 0.25, value: thing.out, unit: "m", digits: 2, onChange: (v) => { thing.out = v; tell(); } });
    const place = SimKit.slider(controls, { label: "Ana's place", min: 0.4, max: 1.6, step: 0.2, value: ana.along, unit: "m", digits: 1, onChange: (v) => { ana.along = v; tell(); } });
    SimKit.checkbox(controls, { label: "Trace the light back", onChange: (on) => { set.trace = on; tell(); } });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    const choices = Object.entries({ at: "Point at the mirror", side: "Point along the mirror" }).map(([way, label]) => {
      const button = SimKit.button(buttons, { label, onClick: () => choose(way) });
      return [way, button];
    });
    const choose = (way) => {
      set.way = way;
      for (const [name, button] of choices) button.setAttribute("aria-pressed", String(name === way));
      tell();
    };
    // Drag Ana, Ben, or the arrow. Tap behind the mirror to say where the image is
    const metersAt = (x, y) => (narrow ? { out: (y - H / 2) / scale, along: (x - 140) / scale } : { out: (W / 2 - x) / scale, along: (y - 100) / scale });
    const el = canvas.elt;
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => {
      const [x, y] = at_(e);
      return [thing, ana, ben].find((q) => Math.hypot(at(q)[0] - x, at(q)[1] - y) < 30) || null;
    };
    const move = (e) => {
      const m = metersAt(...at_(e)), clamp = (v, lo, hi) => Math.round(Math.max(lo, Math.min(hi, v)) * 20) / 20;
      held.out = clamp(m.out, 0.4, 2);
      held.along = clamp(m.along, 0, 1.8);
      if (held === thing) { far.set(thing.out); set.guess = null; }
      if (held === ana) place.set(ana.along);
      tell();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    canvas.elt.addEventListener("click", (e) => {
      const m = metersAt(...at_(e));
      if (m.out < -0.15 && !set.trace) { set.guess = m; tell(); }
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    choose("at");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 640 : 460;
    scale = narrow ? 130 : 190;
    size = narrow ? 18 : 16;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    const image = M.trace(thing, ana, ben);
    p.scale(p.width / W);
    p.background(Chalk.board);

    // The mirror: everything past it is the far side of a wall, where no light goes
    p.noStroke(); p.fill(SimKit.fade(p, Chalk.chalk, 16));
    if (narrow) p.rect(0, 0, W, H / 2); else p.rect(W / 2, 0, W / 2, H);
    p.stroke(Chalk.chalk); p.strokeWeight(5);
    if (narrow) p.line(0, H / 2, W, H / 2); else p.line(W / 2, 0, W / 2, H);
    words("mirror", narrow ? W - 10 : W / 2 + 12, narrow ? H / 2 - 10 : H - 14, Chalk.chalk, narrow ? p.RIGHT : p.LEFT);
    words("the room", narrow ? W - 10 : 14, H - 14, Chalk.dim, narrow ? p.RIGHT : p.LEFT);
    words("behind the mirror", W - (narrow ? 10 : 14), narrow ? 24 : H - 14, Chalk.dim, p.RIGHT);

    // Ana's two tilts, each from the dashed line straight out of the mirror
    const spot = M.bounce(thing, ana);
    wedge(spot, thing, Chalk.green); wedge(spot, ana, Chalk.green);
    p.stroke(Chalk.dim); p.strokeWeight(1.5); dashes(true); join(spot, { out: 0.6, along: spot.along }); dashes(false);

    for (const [who, color] of [[ana, Chalk.yellow], [ben, Chalk.blue]]) {
      const hit = M.bounce(thing, who);
      light(thing, hit, color);
      light(hit, who, color);
      if (set.trace) { p.stroke(color); p.strokeWeight(2); dashes(true); join(hit, image); dashes(false); }
    }
    if (set.guess) {
      const [gx, gy] = at(set.guess);
      p.stroke(Chalk.green); p.strokeWeight(3); p.line(gx - 9, gy - 9, gx + 9, gy + 9); p.line(gx - 9, gy + 9, gx + 9, gy - 9);
    }
    pointer(thing, ways[set.way], Chalk.pink);
    measure(thing, Chalk.pink);
    if (set.trace) {
      pointer(image, M.reflect(ways[set.way]), p.lerpColor(p.color(Chalk.board), p.color(Chalk.pink), 0.7));
      measure(image, Chalk.pink);
    }
    person(ana, "Ana", Chalk.yellow);
    person(ben, "Ben", Chalk.blue);
  };
});
