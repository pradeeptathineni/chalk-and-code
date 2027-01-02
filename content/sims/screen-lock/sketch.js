// Lock and lost: choose a screen lock and see what a thief faces, then set up (or skip) what you need before the phone goes missing.

(() => {
  const M = LockModel;
  const { text } = Draw;
  let pin = 1, waits = false, erase = false, set = [], lost = false, done = [];

  function time(s) {
    for (const [size, one] of [[60, "second"], [60, "minute"], [24, "hour"], [365, "day"]]) {
      if (s < size) { const n = Math.max(1, Math.round(s)); return `${n} ${n === 1 ? one : `${one}s`}`; }
      s /= size;
    }
    return `${Math.round(s).toLocaleString("en-US")} ${Math.round(s) === 1 ? "year" : "years"}`;
  }
  function tell(ui) {
    const p = M.PINS[pin];
    const odds = p.first ? "The thief gets in on the first try." : erase ? `It erases after ten wrong tries: a ${(M.beforeErase(p) * 100).toPrecision(1)} in 100 chance of getting in.` : `Half the codes take ${time(M.seconds(p, waits))}.`;
    ui.say(p.first ? `${p.name} is ${p.note}. ${odds}` : `${M.space(p).toLocaleString("en-US")} codes. ${odds}`);
  }

  SimSteps({
    about: "A locked phone with the time a thief would need to guess its code, and a list of what can still be done after it is lost.",
    steps: [
      { task: "Pick a screen lock. How long does a thief need?" },
      { task: "Make the phone wait after wrong tries. What changes?" },
      { task: "Set up what you want before the phone goes missing." },
      { task: "It is gone. Work through the steps. Which ones can you still do?" },
      { task: "Everything together. Prepare, lose it, and get back what you can.", name: "Everything", all: true },
    ],
    view: () => [340, 288],
    reset(ui) {
      pin = 1; waits = false; erase = false; set = []; done = []; lost = ui.step === 3;
      if (ui.step === 3) set = ["find"];
      if (lost) ui.say("The phone is gone. Only find-my-device was turned on."); else tell(ui);
    },
    controls(ui) {
      const again = () => { tell(ui); ui.rebuild(); };
      if ((ui.step < 2 || ui.step === 4) && !lost) M.PINS.forEach((p, i) => ui.button(p.name, () => { pin = i; again(); if (ui.step === 0 && i >= 2) ui.done(); }, { on: pin === i, key: p.id }));
      if (ui.has(1) && (ui.step === 1 || ui.step === 4) && !lost) {
        ui.button("Wait after wrong tries", () => { waits = !waits; again(); if (ui.step === 1) ui.done(); }, { on: waits, key: "waits" });
        ui.button("Erase after ten", () => { erase = !erase; again(); }, { on: erase, key: "erase" });
      }
      if ((ui.step === 2 || ui.step === 4) && !lost) for (const [id, name] of [["find", "Find-my-device"], ["backup", "Backups"]]) ui.button(name, () => {
        if (lost) return ui.say("Too late to set it up now. That had to be done before.");
        set = set.includes(id) ? set.filter((x) => x !== id) : [...set, id];
        ui.say(set.includes(id) ? `${name} is on.` : `${name} is off.`);
        ui.rebuild();
        if (ui.step === 2 && set.length === 2) ui.done();
      }, { on: set.includes(id), key: id });
      if (ui.step === 4) ui.button(lost ? "Found it" : "Lose the phone", () => { lost = !lost; done = []; ui.say(lost ? "The phone is gone. Work through the steps." : "You have it back."); ui.rebuild(); }, { on: lost, key: "lost" });
      if (ui.step >= 3 && lost) M.STEPS.forEach((s) => ui.button(s.name, () => {
        if (!M.can(s, set)) return ui.say(s.needs === "find" ? "You can't: find-my-device was never turned on." : "You can't: there is no backup to restore.");
        if (!done.includes(s.id)) done.push(s.id);
        ui.say(s.id === "erase" ? "Erased. Do this only if it won't come back, and keep it in your account so nobody else can set it up." : `Done: ${s.name.toLowerCase()}.`);
        if (ui.step === 3 && done.length >= 3) ui.done();
      }, { key: s.id }));
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      if (!lost) {
        const p = M.PINS[pin];
        g.strokeStyle = Chalk.blue;
        g.lineWidth = 2.5;
        g.beginPath(); g.roundRect(112, 8, 116, 186, 16); g.stroke();
        text(g, "locked", 170, 40, Chalk.dim, 12);
        for (let i = 0; i < p.digits; i++) Draw.dot(g, 170 + (i - (p.digits - 1) / 2) * 13, 62, 4, Chalk.chalk);
        for (let k = 0; k < 9; k++) Draw.dot(g, 140 + (k % 3) * 30, 98 + Math.floor(k / 3) * 30, 9, Chalk.grid);
        const words = p.first ? "first try" : time(M.seconds(p, waits));
        text(g, "a thief needs about", 170, 220, Chalk.dim, 13);
        text(g, words, 170, 244, p.first || M.seconds(p, waits) < 86400 ? Chalk.pink : Chalk.green, 20);
        text(g, waits ? "with a wait after wrong tries" : "with nothing slowing the guesses", 170, 268, Chalk.dim, 12);
      } else {
        text(g, "phone lost", 170, 28, Chalk.pink, 18);
        M.STEPS.forEach((s, i) => {
          const y = 66 + i * 40, ok = M.can(s, set), did = done.includes(s.id);
          text(g, did ? "✓" : ok ? "·" : "✗", 26, y, did ? Chalk.green : ok ? Chalk.dim : Chalk.pink, 18);
          text(g, s.name, 44, y, ok ? Chalk.chalk : Chalk.dim, 14, "left");
        });
      }
    },
  });
})();
