// Collision track: two carts, three kinds of bumper, and a spring. The physics is in model.js.

const C = CollisionModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask = new URLSearchParams(location.search);

const TRACK = 4; // meters
const CART = 0.3; // meters long
const SPRING = 3; // joules in the squeezed spring
const kinds = {
  springy: { name: "Springy", bounce: 1, told: "Springy bumpers: the carts part as fast as they closed." },
  half: { name: "Half springy", bounce: 0.5, told: "Half-springy bumpers: the carts part at half the speed they closed." },
  sticky: { name: "Sticky", bounce: 0, told: "Sticky pads: the carts stay together after they meet." },
  sprung: { name: "Sprung apart", bounce: 0, told: `Both carts start at rest with a squeezed spring between them, holding ${SPRING} J. Go lets it loose.` },
};
const set = { m1: 1, m2: 1, u1: 1.5, u2: 0, kind: ask.get("kind") in kinds ? ask.get("kind") : "springy" };
const start = { x1: 0.5, x2: 2.4 }; // where the carts are put down
let paused = false, slow = false;
let run; // { x1, x2, v1, v2, met, t, going }
let readouts;
let sliders = {};

const say = (text) => (document.getElementById("say").textContent = text);
const sprung = () => set.kind === "sprung";
const startSpeeds = () => (sprung() ? { u1: 0, u2: 0 } : { u1: set.u1, u2: set.u2 });
const signed = (n, unit) => `${n < -0.005 ? "−" : ""}${Math.abs(n).toFixed(2)} ${unit}`;

function reset() {
  const { u1, u2 } = startSpeeds();
  run = sprung()
    ? { x1: TRACK / 2 - CART, x2: TRACK / 2, v1: 0, v2: 0, met: false, t: 0, going: false }
    : { x1: start.x1, x2: start.x2, v1: u1, v2: u2, met: false, t: 0, going: false };
}

function meet() {
  const { u1, u2 } = startSpeeds();
  const after = sprung() ? C.springApart(set.m1, set.m2, SPRING) : C.collide(set.m1, u1, set.m2, u2, kinds[set.kind].bounce);
  run.v1 = after.v1;
  run.v2 = after.v2;
  run.met = true;
  const before = C.momentum(set.m1, u1) + C.momentum(set.m2, u2);
  const lost = C.energy(set.m1, u1) + C.energy(set.m2, u2) - C.energy(set.m1, after.v1) - C.energy(set.m2, after.v2);
  say(sprung()
    ? `The spring let go. A left at ${signed(after.v1, "m/s")} and B at ${signed(after.v2, "m/s")}. Total momentum was 0 and is still 0.`
    : `They met. Total momentum was ${signed(before, "kg·m/s")} before and is ${signed(before, "kg·m/s")} after. ${lost > 0.005 ? `${lost.toFixed(2)} J of motion energy became heat, sound, and bent bumpers.` : "No motion energy was lost."}`);
}

function advance(dt) {
  if (!run.going) return;
  if (sprung() && !run.met) meet();
  run.x1 += run.v1 * dt;
  run.x2 += run.v2 * dt;
  run.t += dt;
  if (!run.met && run.x1 + CART >= run.x2) {
    run.x1 = run.x2 - CART;
    meet();
  }
  const off = run.x1 < 0 || run.x2 + CART > TRACK || run.x1 + CART > TRACK || run.x2 < 0;
  const never = !run.met && run.v1 <= run.v2 && run.t > 2.5;
  if (off || never || run.t > 12) {
    run.going = false;
    if (never) say("The carts never meet: neither is catching the other. Change a speed.");
  }
}

function describe() {
  const { u1, u2 } = startSpeeds();
  readouts.set("a", `${signed(u1, "")}→ ${signed(run.v1, "m/s")}`);
  readouts.set("b", `${signed(u2, "")}→ ${signed(run.v2, "m/s")}`);
  readouts.set("p", `${signed(C.momentum(set.m1, u1) + C.momentum(set.m2, u2), "")}→ ${signed(C.momentum(set.m1, run.v1) + C.momentum(set.m2, run.v2), "kg·m/s")}`);
  const stored = sprung() && !run.met ? SPRING : 0;
  readouts.set("e", `${(C.energy(set.m1, u1) + C.energy(set.m2, u2)).toFixed(2)} → ${(C.energy(set.m1, run.v1) + C.energy(set.m2, run.v2)).toFixed(2)} J${sprung() ? ` (spring: ${stored} J)` : ""}`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 400;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    reset();
    describe();
    for (const key of ["u1", "u2"]) sliders[key].input.disabled = sprung();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two carts, A and B, on a level track. Below them, arrows show each cart's momentum and the total, before and now. The readings under the picture give the same numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "A's velocity", b: "B's velocity", p: "Total momentum", e: "Motion energy" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Go", primary: true, onClick: () => {
      reset();
      paused = false;
      run.going = true;
      say(sprung() ? "Letting the spring go…" : "Rolling…");
      if (still) {
        for (let i = 0; i < 6000 && run.going; i++) advance(0.002);
        describe();
        p.redraw();
      }
    } });
    SimKit.button(go, { label: "Back to the start", onClick: () => { changed(); say("Back at the start."); } });
    const toggle = (label, flip) => { const b = SimKit.button(go, { label, onClick: () => b.setAttribute("aria-pressed", String(flip())) }); b.setAttribute("aria-pressed", "false"); };
    toggle("Pause", () => (paused = !paused));
    toggle("Slow", () => (slow = !slow));
    hands(canvas.elt);
    const bumpers = document.getElementById("bumpers");
    const made = {};
    for (const [key, kind] of Object.entries(kinds)) {
      made[key] = SimKit.button(bumpers, { label: kind.name, onClick: () => {
        set.kind = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        changed();
        say(kind.told);
      } });
      made[key].setAttribute("aria-pressed", String(key === set.kind));
    }
    const controls = document.getElementById("controls");
    sliders.m1 = SimKit.slider(controls, { label: "Mass of cart A", min: 0.5, max: 3, step: 0.5, value: set.m1, unit: "kg", digits: 1, onChange: (n) => { set.m1 = n; changed(); } });
    sliders.u1 = SimKit.slider(controls, { label: "A starts at", min: 0, max: 2, step: 0.1, value: set.u1, unit: "m/s", digits: 1, onChange: (n) => { set.u1 = n; changed(); } });
    sliders.m2 = SimKit.slider(controls, { label: "Mass of cart B", min: 0.5, max: 3, step: 0.5, value: set.m2, unit: "kg", digits: 1, onChange: (n) => { set.m2 = n; changed(); } });
    sliders.u2 = SimKit.slider(controls, { label: "B starts at (minus is leftward)", min: -2, max: 1, step: 0.1, value: set.u2, unit: "m/s", digits: 1, onChange: (n) => { set.u2 = n; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("Cart A rolls toward cart B, which is at rest.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 520 : 400;
    SimKit.fit(p, stage, W / H);
    // A resize must not throw away a finished run
    if (!run) changed();
    else p.redraw();
  };

  // Put a cart down anywhere, or flick it to set its speed
  function hands(canvas) {
    let held = null;
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const scale = () => (W - (narrow ? 30 : 80)) / TRACK;
    const meters = (e) => (at(e).x - (narrow ? 15 : 40)) / scale();
    const rail = () => (narrow ? 170 : 150);
    const which = (e) => {
      if (sprung() || Math.abs(at(e).y - (rail() - 30)) > 60) return null;
      return ["x1", "x2"].find((k) => meters(e) > run[k] - 0.1 && meters(e) < run[k] + CART + 0.1) ?? null;
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && which(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      const key = which(e);
      if (e.button > 0 || !key) return;
      changed();
      held = { key, grip: meters(e) - run[key], path: [{ t: e.timeStamp, x: meters(e) }] };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!held) return;
      const to = meters(e) - held.grip;
      start[held.key] = held.key === "x1" ? Math.max(0, Math.min(start.x2 - CART - 0.05, to)) : Math.max(start.x1 + CART + 0.05, Math.min(TRACK - CART, to));
      held.path.push({ t: e.timeStamp, x: meters(e) });
      changed();
    });
    canvas.addEventListener("pointercancel", () => (held = null));
    canvas.addEventListener("pointerup", (e) => {
      if (!held) return;
      const recent = held.path.filter((s) => e.timeStamp - s.t < 120);
      const v = recent.length > 1 ? (recent[recent.length - 1].x - recent[0].x) / Math.max((recent[recent.length - 1].t - recent[0].t) / 1000, 0.02) : 0;
      const first = held.key === "x1", key = first ? "u1" : "u2", name = first ? "A" : "B";
      held = null;
      if (Math.abs(v) < 0.3) return say(`Cart ${name} is put down. Flick it to give it a speed, then press Go.`);
      set[key] = Math.round(Math.max(first ? 0 : -2, Math.min(first ? 2 : 1, v)) * 10) / 10;
      sliders[key].set(set[key]);
      changed();
      say(`Cart ${name} will start at ${signed(set[key], "m/s")}. Press Go.`);
    });
  }

  function cart(x, y, scale, mass, name, color, velocity) {
    const w = CART * scale;
    const h = 22 + 10 * mass; // a heavier cart is drawn taller
    p.noStroke();
    p.fill(SimKit.fade(p, color, 90));
    p.rect(x, y - h - 8, w, h, 3);
    p.stroke(color);
    p.strokeWeight(2);
    p.noFill();
    p.rect(x, y - h - 8, w, h, 3);
    p.fill(Chalk.board);
    p.circle(x + w * 0.25, y - 5, 10);
    p.circle(x + w * 0.75, y - 5, 10);
    words(name, x + w / 2, y - h / 2 - 8, color, 14);
    // On a phone the two labels would meet when the carts touch, so each keeps to its own cart's outer side
    if (narrow) words(`${mass.toFixed(1)} kg`, name === "A" ? x + w - 4 : x + 4, y - h - 26, color, 12, name === "A" ? p.RIGHT : p.LEFT);
    else words(`${mass.toFixed(1)} kg`, x + w / 2, y - h - 20, color, 12);
    if (Math.abs(velocity) > 0.01) {
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, x + w / 2, y - h - (narrow ? 52 : 40), velocity * (narrow ? 22 : 34), 0, color);
      p.pop();
    }
  }

  // One row of the momentum picture: a faint arrow for before and a solid one for now, from a shared zero line
  function row(name, y, zero, per, before, now, color) {
    words(name, narrow ? 12 : 30, y, color, 13, p.LEFT);
    p.push();
    p.strokeWeight(2);
    if (Math.abs(before) > 0.005) SimKit.arrow(p, zero, y - 7, before * per, 0, SimKit.fade(p, color, 110));
    if (Math.abs(now) > 0.005) SimKit.arrow(p, zero, y + 7, now * per, 0, color);
    p.pop();
  }

  p.draw = () => {
    if (!still && run.going && !paused) {
      let left = Math.min(p.deltaTime, 50) / 1000 / (slow ? 4 : 1);
      while (left > 0 && run.going) {
        advance(Math.min(left, 0.002));
        left -= 0.002;
      }
      describe();
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const scale = (W - (narrow ? 30 : 80)) / TRACK;
    const x0 = narrow ? 15 : 40;
    const rail = narrow ? 170 : 150;
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(x0, rail, x0 + TRACK * scale, rail);
    p.strokeWeight(1.5);
    for (let m = 0; m <= TRACK; m++) {
      p.stroke(Chalk.dim);
      p.line(x0 + m * scale, rail, x0 + m * scale, rail + 7);
      words(`${m} m`, x0 + m * scale, rail + (narrow ? 26 : 20), Chalk.dim, 11);
    }
    if (sprung() && !run.met) {
      // The squeezed spring between the carts
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.line(x0 + (run.x1 + CART) * scale - 3, rail - 26, x0 + run.x2 * scale + 3, rail - 26);
    }
    cart(x0 + run.x1 * scale, rail, scale, set.m1, "A", Chalk.blue, run.v1);
    cart(x0 + run.x2 * scale, rail, scale, set.m2, "B", Chalk.pink, run.v2);

    // Momentum: before (faint) and now (solid). Six units of momentum fit each side of zero
    const { u1, u2 } = startSpeeds();
    const zero = W / 2;
    const per = (W / 2 - (narrow ? 50 : 110)) / 6;
    const top = rail + (narrow ? 86 : 70);
    const gap = narrow ? 76 : 50;
    words("momentum: faint is before, solid is now", zero, top - (narrow ? 34 : 28), Chalk.dim, 12);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(zero, top - 14, zero, top + 2 * gap + 16);
    row("A", top, zero, per, C.momentum(set.m1, u1), C.momentum(set.m1, run.v1), Chalk.blue);
    row("B", top + gap, zero, per, C.momentum(set.m2, u2), C.momentum(set.m2, run.v2), Chalk.pink);
    row("Both", top + 2 * gap, zero, per, C.momentum(set.m1, u1) + C.momentum(set.m2, u2), C.momentum(set.m1, run.v1) + C.momentum(set.m2, run.v2), Chalk.yellow);
  };
});
