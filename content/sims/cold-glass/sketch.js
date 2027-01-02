// The cold glass: the wall of a glass, molecules landing and leaving, drops, and two bars that compare them.
// Every number comes from model.js.

const M = ColdGlassModel;
const $ = (id) => document.getElementById(id);
const set = { damp: 50, glass: M.room, dew: false, running: true };
let water = 0, readouts, glassSlider, pauseButton, last = null, guess;
let chill = null; // the glass's temperature, to a fraction, while ice is warming back up

function tell() {
  const land = M.landing(set.damp), can = M.leaving(set.glass), gap = land - can;
  readouts.set("land", `${Math.round(land)}`);
  readouts.set("leave", `${Math.round(can)}`);
  readouts.set("water", water === 0 ? "none, dry glass" : gap > 0.5 ? "drops growing" : gap < -0.5 ? "drops drying" : "holding steady");
  guess.sync();
  readouts.set("dew", guess.covered() ? "guess it first" : set.dew ? `${M.dewPoint(set.damp).toFixed(0)} °C` : "not shown");
  const say = gap > 0.5 ? "More land than leave, so water is collecting on the glass. It came out of the air."
    : gap < -0.5 ? water > 0 ? "More leave than land, so the drops are drying up: evaporation."
      : "The glass stays dry. A molecule that lands here soon leaves again, before drops can build up."
    : "As many land as leave. The water on the glass neither grows nor shrinks.";
  if (say !== $("say").textContent) $("say").textContent = say;
}

function glassTo(t) {
  set.glass = t;
  glassSlider.set(t);
  tell();
}

new p5((p) => {
  let stage, W = 960, H = 430, narrow = false, size = 16;
  const words = (text, x, y, color = Chalk.chalk, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const spots = Array.from({ length: 100 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.7548) % 1, t: (i * 0.4142) % 1 }));
  // Each molecule goes from the air to the glass, or back, over one cycle
  let clock = 0;

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    SimKit.keepWords(p, 11);
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "The wall of a glass with room air beside it. Blue dots are water molecules landing on the glass, yellow dots are water molecules leaving it. Drops grow on the glass when more land than leave. Two bars compare the two. The readings are below.");
    readouts = SimKit.readouts($("readouts"), { land: "Landing each moment", leave: "Able to leave each moment", water: "On the glass", dew: "Dew point" });
    const controls = $("controls");
    SimKit.slider(controls, { label: "Dampness of the room", min: 10, max: 100, step: 5, value: set.damp, unit: "%", digits: 0, onChange: (v) => { set.damp = v; tell(); } });
    glassSlider = SimKit.slider(controls, { label: "Temperature of the glass", min: 0, max: M.room, step: 1, value: set.glass, unit: "°C", digits: 0, onChange: (v) => { set.glass = v; chill = null; tell(); } });
    SimKit.checkbox(controls, { label: "Show the dew point", onChange: (on) => { set.dew = on; tell(); } });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    SimKit.button(buttons, { label: "Add ice", primary: true, onClick: () => glassTo(2) });
    SimKit.button(buttons, { label: "Room temperature", onClick: () => { chill = null; glassTo(M.room); } });
    SimKit.button(buttons, { label: "One ice cube", onClick: () => { chill = Math.max(0, (chill ?? set.glass) - 8); glassTo(Math.round(chill)); } });
    guess = SimGuess({
      parent: $("readouts"),
      truth: () => Math.round(M.dewPoint(set.damp)),
      answer: () => `${M.dewPoint(set.damp).toFixed(0)} °C`,
      question: () => `${set.damp}`,
      change: () => tell(),
      near: 2,
    });
    pauseButton = SimKit.button(buttons, { label: "Pause", onClick: () => { set.running = !set.running; pauseButton.textContent = set.running ? "Pause" : "Carry on"; } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    tell();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 520 : 430;
    size = narrow ? 18 : 16;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    const now = p.millis(), dt = last === null ? 0 : Math.min(0.25, (now - last) / 1000);
    last = now;
    if (set.running) { water = M.step(water, set.damp, set.glass, dt); clock += dt; }
    // A chilled glass takes up heat from the room
    if (set.running && chill !== null) {
      chill = Math.min(M.room, chill + 0.02 * (M.room - chill) * dt + 0.15 * dt);
      if (Math.round(chill) !== set.glass) { set.glass = Math.round(chill); glassSlider.set(set.glass); tell(); }
      if (chill >= M.room) chill = null;
    }
    if (p.frameCount % 5 === 0) tell();
    const land = M.landing(set.damp), can = M.leaving(set.glass);
    // Off a dry glass, no more can leave than land
    const off = water > 0 ? can : Math.min(can, land);

    p.scale(p.width / W);
    p.background(Chalk.board);
    const top = 40, wall = narrow ? 120 : 220, face = wall + 24, tall = H - 170, right = W - 14;
    // The glass, bluer when colder
    p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 30 + 5 * (M.room - set.glass))); p.rect(14, top, wall - 14, tall);
    p.fill(SimKit.fade(p, Chalk.chalk, 110)); p.rect(wall, top, 24, tall);
    words("in the glass", 20, top + 24, Chalk.chalk);
    words(`${set.glass} °C`, 20, top + 50, Chalk.chalk);
    words("room air, 22 °C", right, 26, Chalk.dim, p.RIGHT);

    // Drops on the outside, growing with the water there
    p.stroke(Chalk.blue); p.strokeWeight(1.5); p.fill(SimKit.fade(p, Chalk.blue, 160));
    for (const s of spots.slice(0, Math.ceil(water * 30))) {
      const d = 6 + 20 * water * (0.4 + 0.6 * s.t);
      p.ellipse(face + d / 2 - 2, top + 14 + ((s.x * 7.31) % 1) * (tall - 28), d, d * 1.15);
    }
    // Molecules in flight: as many of each as the rate says
    p.noStroke();
    for (const [count, coming, color] of [[land, true, Chalk.blue], [off, false, Chalk.yellow]]) {
      p.fill(color);
      spots.slice(0, Math.round(count * 0.4)).forEach((s, i) => {
        const along = (clock * 0.4 + s.t + (coming ? 0 : 0.37)) % 1, away = coming ? 1 - along : along;
        const y = top + 10 + ((s.y + (coming ? 0 : 0.5) + i * 0.013) % 1) * (tall - 20) + 10 * Math.sin(along * 6 + s.x * 9);
        p.circle(face + 8 + away * (right - face - 20), y, 9);
      });
    }

    // The two rates
    const bx = narrow ? 190 : 230, full = W - bx - 70, y = H - 104;
    for (const [i, label, n, color] of [[0, "landing", land, Chalk.blue], [1, "able to leave", can, Chalk.yellow]]) {
      const at = y + i * 36;
      words(label, bx - 10, at + 18, color, p.RIGHT);
      p.noStroke(); p.fill(color); p.rect(bx, at, (n / 100) * full, 24, 4);
      words(`${Math.round(n)}`, bx + (n / 100) * full + 8, at + 18, Chalk.chalk);
    }
    if (set.dew && !guess.covered()) words(`Drops start below ${M.dewPoint(set.damp).toFixed(0)} °C`, bx, y + 88, Chalk.chalk);
  };
});
