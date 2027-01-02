// Events and scripts: make something happen and watch which stacks wake up. Moving the stacks around changes nothing.

(() => {
  const M = EventsModel;
  const { text } = Draw;
  const SHOWN = [["flag", "jump"], ["flag", "jump", "hi"], ["flag", "jump", "hi", "sound"], ["flag", "jump", "hi", "sound", "loose"]];
  let order = [], at = { x: 0, y: 0 }, saying = "", sayFor = 0, jump = 0, sound = 0, lit = {};

  function happen(ui, event) {
    const ran = M.runs(event, order);
    lit = Object.fromEntries(ran.map((id) => [id, 1.2]));
    if (ran.includes("flag")) { at = { x: 0, y: 0 }; saying = "Ready"; sayFor = 2; jump = 0; }
    if (ran.includes("jump")) jump = 0.3;
    if (ran.includes("hi")) { saying = "Hi"; sayFor = 2; }
    if (ran.includes("sound")) sound = 0.8;
    const name = { flag: "The green flag", space: "Space", click: "A click on the cat" }[event];
    ui.say(ran.length === 0 ? `${name}: no stack is waiting for that.` : ran.length === 1 ? `${name}: one stack ran.` : `${name}: ${ran.length} stacks started together.`);
    if ((ui.step === 0 && ran.includes("jump")) || (ui.step === 1 && ran.includes("hi")) || (ui.step === 2 && ran.length > 1)) ui.done();
  }

  const stage = { x: 20, y: 8, w: 300, h: 150 };
  const cat = () => ({ x: stage.x + 150 + at.x * 0.6, y: stage.y + 95 - (at.y + (jump > 0 ? 50 : 0)) * 0.6 });

  SimSteps({
    about: "A stage with a cat, and under it the stacks of blocks. A stack lights up when it runs.",
    steps: [
      { task: "Click the green flag, then press space. Which stack runs each time?" },
      { task: "A third stack waits for a click on the cat. Tap the cat." },
      { task: "Now two stacks wait for space. Do they take turns, or happen together?" },
      { task: "One stack has no event block. Try everything. Does it ever run? Does moving stacks matter?" },
      { task: "Everything together. Move the stacks around, then predict what each event does.", name: "Everything", all: true },
    ],
    view: () => [340, 396],
    reset(ui) {
      order = [...SHOWN[Math.min(ui.step, 3)]];
      at = { x: 0, y: 0 };
      saying = ""; jump = sound = sayFor = 0; lit = {};
      ui.say("Nothing runs until something happens.");
    },
    controls(ui) {
      ui.button("Green flag", () => happen(ui, "flag"), { key: "flag" });
      ui.button("Press space", () => happen(ui, "space"), { key: "space" });
      ui.button("Click the cat", () => happen(ui, "click"), { key: "click" });
      if (ui.has(3)) ui.button("Move the stacks", () => { order.push(order.shift()); ui.say("The stacks moved. What each one waits for has not changed."); }, { key: "move" });
    },
    hit: (ui, p) => Math.hypot(p.x - cat().x, p.y - cat().y) < 28,
    down(ui) { happen(ui, "click"); },
    key(ui, key) {
      if (key !== " ") return false;
      happen(ui, "space");
      return true;
    },
    tick(ui, dt) {
      jump -= dt; sound -= dt; sayFor -= dt;
      if (sayFor <= 0) saying = "";
      for (const id in lit) lit[id] -= dt;
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.strokeRect(stage.x, stage.y, stage.w, stage.h);
      const c = cat();
      g.fillStyle = Chalk.yellow;
      g.beginPath(); g.arc(c.x, c.y, 20, 0, 7); g.fill();
      for (const side of [-1, 1]) { g.beginPath(); g.moveTo(c.x + side * 6, c.y - 18); g.lineTo(c.x + side * 18, c.y - 30); g.lineTo(c.x + side * 19, c.y - 8); g.fill(); }
      Draw.dot(g, c.x - 7, c.y - 4, 3, Chalk.board);
      Draw.dot(g, c.x + 7, c.y - 4, 3, Chalk.board);
      if (saying) text(g, saying, c.x + 30, c.y - 20, Chalk.chalk, 15, "left");
      if (sound > 0) text(g, "♪ Meow", c.x - 30, c.y - 20, Chalk.blue, 15, "right");
      // Two columns of stacks, in whatever order they have been left
      const tops = [172, 172];
      order.forEach((id, i) => {
        const s = M.STACKS.find((x) => x.id === id), col = i % 2, x = 6 + col * 166, y = tops[col], h = 24 + s.blocks.length * 19;
        g.fillStyle = lit[id] > 0 ? Chalk.grid : Chalk.board;
        g.strokeStyle = lit[id] > 0 ? Chalk.green : s.on ? Chalk.blue : Chalk.pink;
        g.lineWidth = lit[id] > 0 ? 3 : 1.5;
        g.beginPath(); g.roundRect(x, y, 162, h, 7); g.fill(); g.stroke();
        text(g, s.top, x + 8, y + 17, s.on ? Chalk.yellow : Chalk.pink, 11, "left");
        s.blocks.forEach((b, k) => text(g, b, x + 18, y + 37 + k * 19, Chalk.chalk, 11, "left"));
        tops[col] += h + 10;
      });
    },
  });
})();
