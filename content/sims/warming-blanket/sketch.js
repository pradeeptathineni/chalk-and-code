// Warming blanket: sunlight, the ground, a layer of heat-trapping gas, and a thermometer.
// Every number comes from model.js.

const M = WarmingBlanketModel;
const $ = (id) => document.getElementById(id);
const set = { share: M.today, running: true };
let temp = M.settled(M.today), readouts, slider, pauseButton, last = null, guess;
const trace = []; // the thermometer over the last while

function tell() {
  const f = M.flows(temp, set.share), gap = f.sun - f.out;
  readouts.set("temp", `${Math.round(temp)} °C`);
  readouts.set("sun", "100 parts");
  readouts.set("out", `${Math.round(f.out)} parts`);
  guess.sync();
  const say = guess.covered() ? "Where will the thermometer settle? Type your guess." : gap > 0.5 ? "Less is leaving than coming in, so the ground is warming. Watch the energy leaving grow."
    : gap < -0.5 ? "More is leaving than coming in, so the ground is cooling. Watch the energy leaving shrink."
    : set.share === 0 ? "Balanced. With nothing catching the infrared, the ground only has to send out what the Sun gives it, and it settles far below freezing."
    : "Balanced: as much leaves for space as comes in, so the thermometer holds still.";
  if (say !== $("say").textContent) $("say").textContent = say;
}

function choose(share) {
  set.share = share;
  slider.set(Math.round(share * 100));
  tell();
}

new p5((p) => {
  let stage, W = 960, H = 520, narrow = false, size = 16;
  const words = (text, x, y, color = Chalk.chalk, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const dots = Array.from({ length: 60 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.4142) % 1 }));

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    SimKit.keepWords(p, 11);
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "The Sun, a layer of air holding heat-trapping gas, and the ground, with a thermometer. Arrows show sunlight passing down through the gas to the ground, infrared rising from the ground, part of it caught by the gas and sent both up to space and back down. Two bars compare the energy coming in with the energy leaving. The readings are below.");
    readouts = SimKit.readouts($("readouts"), { temp: "Thermometer", sun: "Sunlight soaked in", out: "Leaving for space" });
    const controls = $("controls");
    slider = SimKit.slider(controls, { label: "Infrared caught by gas", min: 0, max: 100, step: 1, value: set.share * 100, unit: "%", digits: 0, onChange: (v) => { set.share = v / 100; tell(); } });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    SimKit.button(buttons, { label: "No gas", onClick: () => choose(0) });
    SimKit.button(buttons, { label: "Today", primary: true, onClick: () => choose(M.today) });
    pauseButton = SimKit.button(buttons, { label: "Pause", onClick: () => { set.running = !set.running; pauseButton.textContent = set.running ? "Pause" : "Carry on"; } });
    guess = SimGuess({
      parent: $("readouts"),
      truth: () => Math.round(M.settled(set.share)),
      answer: () => `${Math.round(M.settled(set.share))} °C`,
      question: () => `${set.share}`,
      change: () => tell(),
      near: 3,
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    tell();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 620 : 550;
    size = narrow ? 18 : 16;
    SimKit.fit(p, stage, W / H);
  };

  // A fat arrow whose width follows the energy it carries
  function flow(x, y1, y2, parts, color) {
    const wide = Math.max(0, parts) * (narrow ? 0.22 : 0.4);
    if (wide < 0.5) return;
    const dir = Math.sign(y2 - y1), head = 12;
    p.noStroke(); p.fill(color);
    p.rect(x - wide / 2, Math.min(y1, y2 - dir * head), wide, Math.abs(y2 - y1) - head);
    p.triangle(x - wide / 2 - 6, y2 - dir * head, x + wide / 2 + 6, y2 - dir * head, x, y2);
  }

  p.draw = () => {
    const now = p.millis(), dt = last === null ? 0 : Math.min(0.25, (now - last) / 1000);
    last = now;
    // Nothing moves while a guess is awaited, so the answer can't be read off the thermometer
    if (set.running && !guess.covered()) temp = M.step(temp, set.share, dt);
    const end = M.settled(set.share);
    if (Math.abs(end - temp) < 0.05 && !guess.covered()) temp = end;
    if (set.running && !guess.covered() && p.frameCount % 6 === 0) { trace.push(temp); if (trace.length > 90) trace.shift(); }
    if (p.frameCount % 5 === 0) tell();

    const f = M.flows(temp, set.share);
    p.scale(p.width / W);
    p.background(Chalk.board);

    const skyW = narrow ? 384 : 700, airTop = 190, airH = 84, ground = narrow ? 432 : 420;
    // On a phone each arrow keeps clear room beside it for its words
    const xSun = narrow ? 34 : skyW * 0.16, xPast = narrow ? 150 : skyW * 0.42, xCaught = narrow ? 246 : skyW * 0.74 - 30;
    const xUp = narrow ? 262 : skyW * 0.74, xBack = narrow ? 304 : skyW * 0.74 + 34;
    // The layer of air and the gas in it
    p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 38)); p.rect(8, airTop, skyW - 16, airH, 10);
    p.fill(SimKit.fade(p, Chalk.green, 200));
    for (const d of dots.slice(0, Math.round(set.share * dots.length))) p.circle(16 + d.x * (skyW - 32), airTop + 8 + d.y * (airH - 16), 7);
    // The ground
    p.fill(SimKit.fade(p, Chalk.green, 70)); p.rect(8, ground, skyW - 16, 34, 6);
    words("ground", skyW / 2, ground + 23, Chalk.chalk, p.CENTER);
    // Sun and its light
    p.noStroke(); p.fill(Chalk.yellow); p.circle(xSun, 30, 40);
    flow(xSun, 56, ground, f.sun, SimKit.fade(p, Chalk.yellow, 220));
    // Ground's infrared: past the gas straight to space, and into the gas
    flow(xPast, ground, 60, f.past, SimKit.fade(p, Chalk.pink, 220));
    flow(xCaught, ground, airTop + airH, f.caught, SimKit.fade(p, Chalk.pink, 220));
    flow(xUp, airTop, 60, f.outFromAir, SimKit.fade(p, Chalk.pink, 220));
    flow(xBack, airTop + airH, ground, f.back, SimKit.fade(p, Chalk.pink, 140));

    words("space", skyW - 10, 26, Chalk.dim, p.RIGHT);
    words("sunlight", xSun + (narrow ? 18 : 28), 100, Chalk.yellow);
    words("100", xSun + (narrow ? 18 : 28), 100 + size + 4, Chalk.yellow);
    words(`past the gas ${Math.round(f.past)}`, xPast, 52, Chalk.pink, p.CENTER);
    words("gas in air", skyW - 14, airTop - 8, Chalk.green, p.RIGHT);
    const left = xCaught - (f.caught * (narrow ? 0.22 : 0.4)) / 2 - 8;
    words("caught", left, ground - 20 - size, Chalk.pink, p.RIGHT);
    words(`${Math.round(f.caught)}`, left, ground - 16, Chalk.pink, p.RIGHT);
    words(`up ${Math.round(f.outFromAir)}`, xUp + (narrow ? 20 : 24), 130, Chalk.pink);
    if (narrow) {
      words("down", xBack + 22, ground - 56, Chalk.pink);
      words(`${Math.round(f.back)}`, xBack + 22, ground - 56 + size + 4, Chalk.pink);
    } else words(`down ${Math.round(f.back)}`, skyW - 10, ground - 56, Chalk.pink, p.RIGHT);

    // Thermometer
    const tx = narrow ? 420 : 760, ty = 60, th = ground - 60, lo = -40, hi = 40;
    const at = (t) => ty + th - ((Math.max(lo, Math.min(hi, t)) - lo) / (hi - lo)) * th;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.noFill(); p.rect(tx - 7, ty - 6, 14, th + 12, 7);
    p.noStroke(); p.fill(Chalk.pink); p.rect(tx - 4, at(temp), 8, ty + th - at(temp) + 4, 4);
    for (const t of [-18, 0, 15, 30]) { p.stroke(Chalk.dim); p.line(tx + 8, at(t), tx + 14, at(t)); words(`${t}°`, tx + 18, at(t) + 6, Chalk.dim); }
    words("°C", tx, ty - 16, Chalk.dim, p.CENTER);

    // The thermometer over time, in a small box under the Sun
    if (trace.length > 1) {
      const gx = narrow ? 58 : 170, gy = 300, gw = narrow ? 74 : 100, gh = 80;
      p.noStroke(); p.fill(Chalk.board); p.rect(gx, gy, gw, gh, 6);
      p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(1); p.rect(gx, gy, gw, gh, 6);
      p.stroke(Chalk.pink); p.strokeWeight(2.5); p.beginShape();
      trace.forEach((t, i) => p.vertex(gx + 4 + (i / 89) * (gw - 8), gy + gh - 4 - ((Math.max(-40, Math.min(40, t)) + 40) / 80) * (gh - 8)));
      p.endShape();
      words("over time", gx + 4, gy + gh + size + 2, Chalk.dim);
    }

    // In and out, side by side
    const bx = 130, full = W - bx - 70, scale = full / 180, y = H - 66;
    for (const [i, label, parts, color] of [[0, "coming in", 100, Chalk.yellow], [1, "leaving", f.out, Chalk.pink]]) {
      const top = y + i * 30;
      words(label, bx - 10, top + 16, Chalk.chalk, p.RIGHT);
      p.noStroke(); p.fill(color); p.rect(bx, top, Math.min(parts, 180) * scale, 20, 4);
      words(`${Math.round(parts)}`, bx + Math.min(parts, 180) * scale + 8, top + 16, Chalk.chalk);
    }
    p.stroke(Chalk.dim); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]); p.line(bx + 100 * scale, y - 6, bx + 100 * scale, y + 54); p.drawingContext.setLineDash([]);
  };
});
