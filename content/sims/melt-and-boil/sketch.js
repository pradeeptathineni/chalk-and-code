// Melt and boil: the pot, its thermometer, a close-up of the particles, and the graph of temperature against heat.
// Every number comes from model.js.

const M = MeltAndBoilModel;
const $ = (id) => document.getElementById(id);
const set = { watts: 500, grams: 100, fast: false, running: true };
const rate = 10; // seconds of heating shown in each real second
let heat, time, trail, readouts, startButton, amount;
const kj = (joules) => `${(joules / 1000).toFixed(1)} kJ`;
const clock = (seconds) => `${Math.floor(seconds / 60)} min ${String(Math.floor(seconds % 60)).padStart(2, "0")} s`;
const names = { ice: "ice", melting: "ice and water", water: "water", boiling: "water and steam", steam: "steam" };
const sayings = {
  ice: "The ice is warming. Every joule makes its molecules jiggle harder in their places, so the thermometer climbs.",
  melting: "The thermometer has stopped at 0 °C, though the heater is still on. Every joule now goes into pulling molecules out of the ice's pattern, and none into making them faster.",
  water: "All water now. Heat makes the molecules move faster again, and the thermometer climbs.",
  boiling: "Stuck again, at 100 °C. Every joule goes into pulling molecules right away from their neighbors to make steam. Notice how much longer this takes than melting did.",
  steam: "All steam. With nothing left to pull apart, the heat makes the molecules faster and the thermometer climbs again.",
};

function fresh() {
  set.grams = amount ? amount.value() : set.grams;
  heat = 0; time = 0; trail = [[0, M.start]];
  tell();
}

function tell() {
  const now = M.state(heat, set.grams);
  readouts.set("temp", `${now.temp.toFixed(1)} °C`);
  readouts.set("state", now.stage === "melting" ? `${names.melting}, ${Math.round(now.liquid * 100)}% melted` : now.stage === "boiling" ? `${names.boiling}, ${Math.round(now.gas * 100)}% boiled` : names[now.stage]);
  readouts.set("heat", kj(heat));
  readouts.set("time", clock(time));
  const stuck = heat <= M.least * set.grams + 1 || heat >= M.most * set.grams - 1;
  $("say").textContent = set.watts === 0 ? "The heater is off. Nothing goes in or out, so nothing changes." : stuck ? (set.watts > 0 ? "The pot has reached 140 °C, as hot as this heater takes it. Slide the heater below zero to take heat out and run the whole thing backward." : "The pot is down to −40 °C, as cold as this freezer takes it.") : set.watts < 0 ? `Heat is being taken out. ${now.stage === "boiling" ? "The steam is turning back to water, and the thermometer holds at 100 °C while it does." : now.stage === "melting" ? "The water is freezing, and the thermometer holds at 0 °C until the last of it is ice." : "The molecules are slowing, and the thermometer falls."}` : sayings[now.stage];
}

new p5((p) => {
  let stage, W = 960, H = 470, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  // Fixed places for the close-up's particles, the same on every visit
  const spots = Array.from({ length: 36 }, (_, i) => ({ a: (i * 2.399) % 6.283, b: (i * 1.618) % 1, c: (i * 0.731) % 1 }));

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A pot on a heater with a thermometer in it, a close-up of its particles, and a graph of temperature against heat put in. The graph climbs, runs flat at 0 degrees while ice melts, climbs, runs flat for much longer at 100 degrees while water boils, then climbs again. The readings are below.");
    readouts = SimKit.readouts($("readouts"), { temp: "Thermometer", state: "In the pot", heat: "Heat put in", time: "Time" });
    const controls = $("controls");
    SimKit.slider(controls, { label: "Heater", min: -1000, max: 1000, step: 100, value: set.watts, unit: "joules a second", digits: 0, onChange: (v) => { set.watts = v; tell(); } });
    amount = SimKit.slider(controls, { label: "Amount in the pot at the start", min: 50, max: 200, step: 50, value: set.grams, unit: "g", digits: 0, onChange: () => fresh() });
    SimKit.checkbox(controls, { label: "Run 4 times faster", onChange: (on) => (set.fast = on) });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    // Heat is counted from ice at the start temperature, so ice at that temperature brings none and boiling water brings a lot
    const add = (grams, each) => {
      if (set.grams + grams > 300) return ($("say").textContent = "The pot is full. Start again to empty it.");
      set.grams += grams;
      heat += each * grams;
      trail = [[heat, M.state(heat, set.grams).temp]];
      tell();
      p.redraw();
    };
    SimKit.button(buttons, { label: "Drop in 25 g of ice", onClick: () => add(25, 0) });
    SimKit.button(buttons, { label: "Pour in 25 g of boiling water", onClick: () => add(25, M.marks.c) });
    startButton = SimKit.button(buttons, { label: "Pause", primary: true, onClick: () => { set.running = !set.running; startButton.textContent = set.running ? "Pause" : "Carry on"; } });
    SimKit.button(buttons, { label: "Start again", onClick: fresh });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    fresh();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 640 : 470;
    SimKit.fit(p, stage, W / H);
  };

  function pot(x, y, wide, tall, now, size) {
    // Steam above, water, and ice floating in it
    const inside = tall - 14, level = y + tall - 6 - inside * 0.62 * (now.solid + now.liquid);
    p.noStroke();
    if (now.liquid > 0) { p.fill(SimKit.fade(p, Chalk.blue, 150)); p.rect(x + 6, level + (now.solid > 0 ? inside * 0.62 * now.solid * 0.1 : 0), wide - 12, y + tall - 6 - level - (now.solid > 0 ? inside * 0.62 * now.solid * 0.1 : 0)); }
    if (now.solid > 0) {
      p.fill(SimKit.fade(p, Chalk.chalk, 230)); p.stroke(Chalk.dim); p.strokeWeight(1);
      const rows = Math.max(1, Math.round(now.solid * 4)), each = (inside * 0.62 * now.solid) / rows;
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < 4; c += 1) p.rect(x + 10 + c * ((wide - 20) / 4) + 2, (now.liquid > 0 ? level : y + tall - 6 - inside * 0.62 * now.solid) + r * each + 1, (wide - 20) / 4 - 4, each - 2, 4);
    }
    if (now.gas > 0) {
      p.noStroke(); p.fill(SimKit.fade(p, Chalk.chalk, 60 + 80 * now.gas));
      for (const s of spots.slice(0, 6 + Math.round(now.gas * 24))) p.circle(x + 14 + s.b * (wide - 28) + 5 * Math.sin(p.frameCount / 20 + s.a), y + 10 + s.c * (level - y - 14) + 4 * Math.cos(p.frameCount / 17 + s.a), 9);
    }
    p.noFill(); p.stroke(Chalk.chalk); p.strokeWeight(4);
    p.line(x, y, x, y + tall); p.line(x, y + tall, x + wide, y + tall); p.line(x + wide, y + tall, x + wide, y);
    p.strokeWeight(3); p.line(x - 6, y, x + wide + 6, y);
    // The heater
    const glow = Math.abs(set.watts) / 1000;
    p.stroke(set.watts > 0 ? SimKit.fade(p, Chalk.pink, 90 + 165 * glow) : set.watts < 0 ? SimKit.fade(p, Chalk.blue, 90 + 165 * glow) : Chalk.dim); p.strokeWeight(6);
    p.line(x + 8, y + tall + 14, x + wide - 8, y + tall + 14);
    words(set.watts > 0 ? "heater" : set.watts < 0 ? "freezer plate" : "heater off", x + wide / 2, y + tall + 14 + size + 6, size, Chalk.dim, p.CENTER);
  }

  function thermometer(x, y, tall, temp, size) {
    const span = M.hottest - M.coldest, at = (t) => y + tall - ((t - M.coldest) / span) * tall;
    p.stroke(Chalk.dim); p.strokeWeight(1); p.noFill(); p.rect(x - 5, y - 4, 10, tall + 8, 5);
    p.noStroke(); p.fill(Chalk.pink); p.rect(x - 3, at(temp), 6, y + tall - at(temp) + 2, 3);
    for (const t of [0, 100]) { p.stroke(Chalk.dim); p.line(x + 6, at(t), x + 13, at(t)); words(`${t}`, x + 16, at(t) + size * 0.35, size, Chalk.dim); }
  }

  function closeUp(x, y, wide, tall, now, size) {
    p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(1); p.rect(x, y, wide, tall, 8);
    words("close-up", x + 8, y + size + 4, size, Chalk.dim);
    const n = spots.length, solid = Math.round(now.solid * n), gas = Math.round(now.gas * n), shake = 1 + Math.max(0, now.temp + 40) / 30, f = p.frameCount;
    const d = Math.min(wide, tall) / 9;
    spots.forEach((s, i) => {
      let px, py, color;
      if (i < solid) { // in a pattern, shaking on the spot
        const col = i % 6, row = Math.floor(i / 6);
        px = x + wide * 0.2 + col * d * 1.25 + (row % 2) * d * 0.6 + shake * 0.6 * Math.sin(f / 3 + s.a * 5);
        py = y + tall - d - row * d * 1.1 + shake * 0.6 * Math.cos(f / 3.3 + s.a * 7);
        color = Chalk.chalk;
      } else if (i >= n - gas) { // flying free
        px = x + d + (wide - 2 * d) * (0.5 + 0.5 * Math.sin(f / (24 - shake * 2) + s.a * 3));
        py = y + size + 10 + (tall - size - 10 - d) * (0.5 + 0.5 * Math.cos(f / (19 - shake * 2) + s.a * 9));
        color = Chalk.yellow;
      } else { // touching, sliding past each other
        const col = i % 6, row = Math.floor(i / 6);
        px = x + wide * 0.2 + col * d * 1.3 + d * 0.8 * Math.sin(f / (40 - shake * 3) + s.a * 2) + shake * 0.5 * Math.sin(f / 3 + s.a);
        py = y + tall - d - row * d * 1.15 + d * 0.35 * Math.cos(f / (33 - shake * 3) + s.a * 4);
        color = Chalk.blue;
      }
      p.noStroke(); p.fill(color); p.circle(Math.max(x + d / 2, Math.min(x + wide - d / 2, px)), Math.max(y + d / 2, Math.min(y + tall - d / 2, py)), d * 0.8);
    });
  }

  function graph(x, y, wide, tall, size) {
    const top = M.most * set.grams, X = (h) => x + (Math.max(0, h) / top) * wide, Y = (t) => y + tall - ((t - M.coldest) / (M.hottest - M.coldest)) * tall;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(x, y, x, y + tall); p.line(x, y + tall, x + wide, y + tall);
    p.drawingContext.setLineDash([5, 6]);
    for (const t of [0, 100]) p.line(x, Y(t), x + wide, Y(t));
    p.drawingContext.setLineDash([]);
    words("100 °C", x - 6, Y(100) + size * 0.35, size, Chalk.dim, p.RIGHT); words("0 °C", x - 6, Y(0) + size * 0.35, size, Chalk.dim, p.RIGHT);
    words("temperature", x + 6, y + size, size, Chalk.dim);
    words("heat put in", x + wide, y + tall + size + 6, size, Chalk.dim, p.RIGHT);
    words("0", x, y + tall + size + 6, size, Chalk.dim, p.CENTER);
    p.noFill(); p.stroke(Chalk.yellow); p.strokeWeight(narrow ? 4 : 3);
    p.beginShape(); for (const [h, t] of trail) p.vertex(X(h), Y(t)); p.endShape();
    const now = M.state(heat, set.grams);
    p.noStroke(); p.fill(Chalk.pink); p.circle(X(heat), Y(now.temp), narrow ? 16 : 12);
  }

  p.draw = () => {
    if (set.running && set.watts !== 0) {
      const dt = (rate * (set.fast ? 4 : 1)) / 60;
      const before = heat;
      heat = M.heatAfter(heat, set.grams, set.watts, dt);
      if (heat !== before) time += dt;
      const now = M.state(heat, set.grams), last = trail[trail.length - 1];
      if (Math.abs(heat - last[0]) > (M.most * set.grams) / 600) trail.push([heat, now.temp]);
      if (trail.length > 6000) trail.splice(0, 1000);
      if (p.frameCount % 5 === 0) tell();
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const now = M.state(heat, set.grams), size = narrow ? 17 : 14;
    if (narrow) {
      pot(40, 40, 150, 150, now, size); thermometer(222, 44, 140, now.temp, size); closeUp(282, 34, 180, 170, now, size);
      graph(64, 270, W - 84, H - 270 - 34, size);
    } else {
      pot(40, 60, 190, 200, now, size); thermometer(262, 64, 190, now.temp, size); closeUp(40, 320, 250, 130, now, size);
      graph(400, 30, W - 430, H - 74, size);
    }
  };
});
