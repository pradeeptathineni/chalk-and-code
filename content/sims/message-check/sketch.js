// Stop or tap?: choose what to do with a message or a call, name what pushes on you, and see where each choice leads.

(() => {
  const M = MessageModel;
  const { text } = Draw;
  let at = 0, picked = [], chosen = null, tried = {}, order = [];
  const FIRST = { 0: 0, 1: 1, 2: 2, 3: 0 };
  const AFTER_MIXED = [2, 0, 3, 1];

  function go(ui, n) { at = n; picked = []; chosen = null; ui.say("What do you do?"); ui.rebuild(); }
  function choose(ui, id) {
    const o = M.outcome(M.ITEMS[at], id);
    chosen = { id, ...o };
    tried[`${at}-${id}`] = o.bad;
    ui.say(o.text);
    ui.rebuild();
    if (ui.step === 0 && !o.bad) ui.done();
  }
  function pick(ui, i) {
    const item = M.ITEMS[at];
    if (!item.levers.includes(i)) return ui.say(`${M.LEVERS[i]}: not in this one.`);
    if (!picked.includes(i)) picked.push(i);
    const left = item.levers.length - picked.length;
    ui.say(left ? `Yes. ${left} more to find.` : `All of it: ${item.way}`);
    ui.rebuild();
    if (!left && ui.step === 1) ui.done();
  }

  SimSteps({
    about: "A made-up message or call, the choices you have with it, and what each choice leads to.",
    steps: [
      { task: "Read it. What do you do?" },
      { task: "Find every push on you in this one." },
      { task: "A caller asks. Try each choice and compare." },
      { task: "Too late: you typed your password. Tap the steps in order." },
      { task: "Some are real. Find one choice that is never a loss.", name: "Everything", all: true },
    ],
    view: () => [340, 250],
    reset(ui) {
      at = FIRST[ui.step] ?? 0; picked = []; chosen = null; order = [];
      if (ui.step === 4) tried = {};
      ui.say(ui.step === 3 ? "It happens to anyone. Speed helps." : ui.step === 1 ? "Which pushes does it use?" : "What do you do?");
    },
    controls(ui) {
      if (ui.step === 3) {
        AFTER_MIXED.forEach((i) => ui.button(M.AFTER[i], () => {
          if (order.includes(i)) return;
          if (i !== order.length) return ui.say("Something else comes before that.");
          order.push(i);
          ui.say(order.length === M.AFTER.length ? "Done. Each step shut one door." : `Done: ${M.AFTER[i].toLowerCase()}.`);
          ui.rebuild();
          if (order.length === M.AFTER.length) ui.done();
        }, { on: order.includes(i), key: `after-${i}` }));
        return;
      }
      if (ui.step === 4) {
        ui.button("Previous", () => go(ui, (at + M.ITEMS.length - 1) % M.ITEMS.length), { key: "prev" });
        ui.button("Next", () => go(ui, (at + 1) % M.ITEMS.length), { key: "next" });
      }
      if (ui.step !== 1) M.CHOICES.forEach((c) => ui.button(c.name, () => choose(ui, c.id), { on: chosen?.id === c.id, key: c.id }));
      if (ui.step === 1 || ui.step === 4) M.LEVERS.forEach((l, i) => ui.button(l, () => pick(ui, i), { on: picked.includes(i), key: `lever-${i}` }));
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      if (ui.step === 3) {
        M.AFTER.forEach((words, i) => {
          const y = 50 + i * 48, done = order.length > i;
          Draw.dot(g, 24, y - 5, 13, done ? Chalk.green : Chalk.grid);
          text(g, String(i + 1), 24, y, done ? Chalk.board : Chalk.dim, 13);
          text(g, done ? words : "?", 46, y, done ? Chalk.chalk : Chalk.dim, 13, "left");
        });
        return;
      }
      const item = M.ITEMS[at];
      g.strokeStyle = Chalk.blue;
      g.lineWidth = 2;
      g.beginPath(); g.roundRect(10, 10, 320, 88, 12); g.stroke();
      text(g, item.from, 24, 32, Chalk.blue, 12, "left");
      item.says.forEach((line, i) => text(g, line, 24, 58 + i * 22, Chalk.chalk, 15, "left"));
      // Where each choice led, for the ones tried on this message
      M.CHOICES.forEach((c, i) => {
        const y = 128 + i * 30, bad = tried[`${at}-${c.id}`], now = chosen?.id === c.id;
        g.strokeStyle = bad === undefined ? Chalk.grid : bad ? Chalk.pink : Chalk.green;
        g.lineWidth = now ? 4 : 2;
        g.beginPath(); g.moveTo(24, 98); g.quadraticCurveTo(24, y - 4, 60, y - 4); g.stroke();
        text(g, c.name, 68, y, now ? Chalk.chalk : Chalk.dim, 13, "left");
        if (bad !== undefined) text(g, bad ? "✗ loss" : "✓ no loss", 318, y, bad ? Chalk.pink : Chalk.green, 13, "right");
      });
      if (ui.step === 4) text(g, `${at + 1} of ${M.ITEMS.length}`, 318, 32, Chalk.dim, 12, "right");
    },
  });
})();
