// Catch game: play the lesson's game next to its blocks, then take a block out or change it and play again.

(() => {
  const M = CatchModel;
  const { text, dot } = Draw;
  let game = M.start(), forever = true, fall = 5, step = 10, check = true, zero = true, keep = "change", miss = false;
  let held = 0, until = 0, wait = 0, clock = 0, caught = 0, ran = "", falling = true;

  const rules = (ui) => ({ fall: ui.has(1) ? fall : 0, check: ui.has(2) ? check : true, keep, miss: ui.has(4) && miss });
  // The drawing is the Scratch stage (480 by 360) with two arrow keys under it
  const sx = (x) => 170 + x * 0.68, sy = (y) => 130 - y * 0.68;
  const KEYS = [[-1, 60], [1, 280]];

  function press(ui, side) {
    held = side;
    // "when key pressed" moves once, waits, then repeats, the way a held key types
    if (!forever) { game = M.move(game, side * step); wait = 0.5; }
    if (ui.step === 0 && !forever) ui.done();
  }

  function green(ui) {
    const before = game.score;
    game = M.flag(game, ui.has(3) ? zero : true);
    falling = true;
    ui.rebuild();
    ran = ui.has(3) && before ? (zero ? "Green flag: score set back to 0." : `Green flag: nothing set the score, so it is still ${before}.`) : "";
    ui.say(ran || "Green flag clicked.");
    if (ui.step === 3 && !zero && before) ui.done();
  }

  SimSteps({
    about: "The catch game: a bowl at the bottom of the stage, a falling apple, the score, and two arrow keys to hold.",
    start: Number(new URLSearchParams(location.search).get("step")) || 0,
    steps: [
      { task: "Hold an arrow. Then switch how the bowl listens for the key and hold it again." },
      { task: "Now the apple falls. Change how far it drops each time round, and the bowl's step. What makes it unfair?" },
      { task: "Take the touching block out. What happens to an apple that lands in the bowl?" },
      { task: "Keeping score. Catch a few, then try set instead of change, and press the green flag without set to 0." },
      { task: "Everything together. Make a miss cost a point, and tune the game until it is fun.", name: "Everything", all: true },
    ],
    view: () => [340, 318],
    reset(ui) {
      game = M.start();
      forever = true; fall = 5; step = 10; check = true; zero = true; keep = "change"; miss = false;
      held = 0; caught = 0;
      // With reduced motion the apple waits to be asked
      falling = !ui.calm;
      ui.say("Hold an arrow under the stage, or use your arrow keys.");
    },
    controls(ui) {
      const set = (words) => { ui.say(words); ui.rebuild(); };
      ui.button("Green flag", () => green(ui), { key: "flag" });
      ui.button("Move in a forever loop", () => { forever = true; set("The loop asks about the key 30 times a second, so the bowl moves at once."); }, { on: forever, key: "forever" });
      ui.button("Move when key pressed", () => { forever = false; set("One move, a pause, then repeats. Hold an arrow and watch for the pause."); }, { on: !forever, key: "event" });
      if (ui.calm && ui.has(1)) ui.button(falling ? "Stop the apple" : "Start the apple", () => { falling = !falling; set(falling ? "The apple falls." : "The apple waits."); }, { key: "fall" });
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Apple: change y by minus", min: 2, max: 12, step: 1, value: fall, digits: 0, onChange: (v) => { fall = v; ui.say(`From top to floor takes ${(340 / v / M.RATE).toFixed(1)} seconds.`); if (ui.step === 1) ui.done(); } });
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Bowl: change x by", min: 2, max: 20, step: 1, value: step, digits: 0, onChange: (v) => { step = v; ui.say(`The bowl crosses ${v * M.RATE} steps of the stage each second.`); } });
      if (ui.has(2)) ui.button("if touching Bowl", () => { check = !check; set(check ? "The touch check is back." : "Block removed. Nothing ever asks whether the apple is touching the bowl."); if (ui.step === 2 && !check) ui.done(); }, { on: check, key: "check" });
      if (ui.has(3)) {
        ui.button("set score to 0 at the flag", () => { zero = !zero; set(zero ? "Each game starts at 0." : "Block removed. Press the green flag and look at the score."); }, { on: zero, key: "zero" });
        ui.button("change score by 1", () => { keep = "change"; set("Each catch adds 1 to what is there."); }, { on: keep === "change", key: "change" });
        ui.button("set score to 1", () => { keep = "set"; set("Each catch throws the old number away and puts in 1."); }, { on: keep === "set", key: "set" });
      }
      if (ui.has(4)) ui.button("A miss costs a point", () => { miss = !miss; set(miss ? "change score by -1 when the apple reaches the bottom." : "Misses are free."); }, { on: miss, key: "miss" });
    },
    hit: (ui, at) => at.y > 262,
    down(ui, at) { press(ui, at.x < ui.W / 2 ? -1 : 1); },
    up() { held = 0; },
    key(ui, key) {
      if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
      const side = key === "ArrowLeft" ? -1 : 1;
      // A keyboard repeats by itself, so each repeat counts as still held for a short while
      if (forever) { held = side; until = clock + 0.55; } else game = M.move(game, side * step);
      if (ui.step === 0 && !forever) ui.done();
      return true;
    },
    tick(ui, dt) {
      clock += dt;
      if (until && clock > until) { held = 0; until = 0; }
      if (!forever && held && !until) { wait -= dt; if (wait <= 0) { game = M.move(game, held * step); wait = 0.1; } }
      ui.acc = (ui.acc ?? 0) + dt;
      while (ui.acc >= 1 / M.RATE) {
        ui.acc -= 1 / M.RATE;
        if (forever && held) game = M.move(game, held * step);
        if (!ui.has(1) || !falling) continue;
        const was = game;
        game = M.tick(game, rules(ui));
        if (!check && ui.has(2) && M.touching(game) && !M.touching(was)) ui.say("The apple passed through the bowl. Nothing asked about touching.");
        if (game.last === "caught") { caught += 1; ui.say(ui.has(3) ? `Got it. ${caught} caught, and the score says ${game.score}.` : "Got it!"); }
        if (game.last === "missed" && check) ui.say("Missed. It starts again at the top.");
      }
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.strokeRect(sx(-240), sy(180), 480 * 0.68, 360 * 0.68);
      if (ui.has(1)) dot(g, sx(game.apple.x), sy(game.apple.y), 10, Chalk.pink);
      g.strokeStyle = Chalk.yellow;
      g.lineWidth = 4;
      g.beginPath(); g.arc(sx(game.bowl), sy(M.BOWL_Y) - 6, M.HALF * 0.68, 0.1, Math.PI - 0.1); g.stroke();
      if (ui.has(3)) text(g, `score ${game.score}`, sx(-232), sy(180) + 20, Chalk.chalk, 15, "left");
      for (const [side, x] of KEYS) {
        g.fillStyle = held === side ? Chalk.blue : Chalk.grid;
        g.beginPath(); g.roundRect(x - 50, 266, 100, 46, 8); g.fill();
        text(g, side < 0 ? "◀ left" : "right ▶", x, 294, Chalk.chalk, 15);
      }
    },
  });
})();
