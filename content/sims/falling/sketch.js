// Drop two things: pick a pair, guess which lands first, and let go. Take the air away and drop them again.

(() => {
  const M = FallingModel;
  const { dot, text } = Draw;
  const HIGH = 10;
  let pair = [0, 4], world = 0, air = true, t = 0, falling = false, guess = null;

  const where = () => ({ ...M.WORLDS[world], air: air ? M.WORLDS[world].air : 0 });
  const land = (i) => M.landing(M.THINGS[pair[i]], where(), HIGH);

  function ready(ui) {
    t = 0;
    falling = false;
    ui.say(`${M.THINGS[pair[0]].name} and ${M.THINGS[pair[1]].name.toLowerCase()}, ${HIGH} m up. Which lands first?`);
  }
  function landed(ui) {
    const [a, b] = [land(0), land(1)];
    const result = Math.abs(a - b) < 0.05 ? 2 : a < b ? 0 : 1;
    const called = guess === null ? "" : guess === result ? " You called it." : " Not what you guessed.";
    ui.say(`${M.THINGS[pair[0]].name}: ${a.toFixed(2)} s. ${M.THINGS[pair[1]].name}: ${b.toFixed(2)} s.${result === 2 ? " Together." : ""}${called}`);
    if (ui.step === 0) ui.done();
    if (ui.step === 1 && !where().air && result === 2) ui.done();
    if (ui.step === 2 && result !== 2) ui.done();
  }
  function drop(ui) {
    t = 0;
    falling = true;
    ui.paused = false;
    // With reduced motion nothing is drawn falling: both are shown landed, with their times
    if (ui.calm) { t = Math.max(land(0), land(1)); falling = false; landed(ui); } else ui.say("Falling.");
  }

  SimSteps({
    about: "Two things held at the same height over the ground, with the time each takes to land.",
    steps: [
      { task: "A steel ball and a feather. Guess, then drop them." },
      { task: "Take the air away and drop them again." },
      { task: "Same paper, flat and crumpled: same weight. What makes the difference?" },
      { task: "Everything together. Any two things, on the Earth, the Moon, or Mars.", name: "Everything", all: true },
    ],
    view: () => [340, 316],
    reset(ui) {
      pair = ui.step === 2 ? [2, 3] : [0, 4];
      world = 0;
      air = true;
      guess = null;
      ready(ui);
    },
    controls(ui) {
      const again = () => { ready(ui); ui.rebuild(); };
      ui.button(falling ? "Catch them" : "Drop them", () => { if (falling) ready(ui); else drop(ui); ui.rebuild(); }, { key: "drop" }).classList.add("primary");
      [`${M.THINGS[pair[0]].name} first`, `${M.THINGS[pair[1]].name} first`, "Together"].forEach((name, i) => ui.button(name, () => { guess = i; ui.rebuild(); }, { on: guess === i, key: `guess${i}` }));
      if (ui.has(1)) SimKit.checkbox(ui.controls, { label: "Air", checked: air, onChange: (on) => { air = on; again(); } });
      if (ui.has(3)) {
        M.WORLDS.forEach((w, i) => ui.button(w.name, () => { world = i; again(); }, { on: world === i, key: w.id }));
        pair.forEach((now, side) => ui.button(`Change the ${side ? "right" : "left"}: ${M.THINGS[now].name.toLowerCase()}`, () => { pair[side] = (now + 1) % M.THINGS.length; guess = null; again(); }, { key: `thing${side}` }));
      }
      ui.time();
    },
    tick(ui, dt) {
      if (!falling) return;
      t += dt;
      if (t >= Math.max(land(0), land(1))) {
        t = Math.max(land(0), land(1));
        falling = false;
        landed(ui);
        ui.rebuild();
      }
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const top = 40, ground = 262;
      g.fillStyle = Chalk.dim;
      g.fillRect(20, ground + 8, 300, 4);
      text(g, `${HIGH} m`, 10, top + 4, Chalk.dim, 11, "left");
      text(g, "0 m", 10, ground + 4, Chalk.dim, 11, "left");
      text(g, `${M.WORLDS[world].name}, ${where().air ? "with air" : "no air"}`, ui.W / 2, 16, Chalk.chalk, 13);
      pair.forEach((k, i) => {
        const thing = M.THINGS[k], x = i ? 240 : 100, done = t >= land(i);
        const y = top + (Math.min(HIGH, M.fall(thing, where(), Math.min(t, land(i))).d) / HIGH) * (ground - top);
        if (thing.id === "paper") { g.fillStyle = Chalk.chalk; g.fillRect(x - 18, y, 36, 3); }
        else if (thing.id === "feather") { g.strokeStyle = Chalk.blue; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 12, y + 6); g.quadraticCurveTo(x, y - 10, x + 14, y - 4); g.quadraticCurveTo(x + 2, y + 6, x - 12, y + 6); g.stroke(); }
        else dot(g, x, y, thing.id === "ball" ? 9 : thing.id === "pebble" ? 6 : 8, thing.id === "wad" ? Chalk.chalk : Chalk.yellow);
        text(g, thing.name, x, 310, Chalk.chalk, 12);
        text(g, done && t > 0 ? `${land(i).toFixed(2)} s` : `${t.toFixed(2)} s`, x, 292, done && t > 0 ? Chalk.green : Chalk.dim, 12);
      });
    },
  });
})();
