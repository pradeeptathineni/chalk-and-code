// The update race: let the days run with nobody updating, then with automatic updates, then with late restarts and devices too old to fix.

(() => {
  const M = PatchModel;
  const { text, dot } = Draw;
  let auto = 0, wait = null, isolate = false, day = 0, since = 0, running = false;
  const state = () => M.run({ auto, wait, isolate }, day);

  function tell(ui) {
    const s = state();
    ui.say(day === 0 ? "Day 0: the fix is published, and attackers now know where to look. One device is already taken." : `Day ${day}: ${M.count(s, "taken")} taken, ${M.count(s, "patched")} updated, ${M.count(s, "open")} still open.`);
  }
  function next(ui) {
    if (day >= 14) return;
    day++;
    tell(ui);
    if (day >= 8) { if (ui.step === 0 || (ui.step === 1 && auto >= 50) || (ui.step === 2 && wait !== null) || (ui.step === 3 && isolate)) ui.done(); }
  }

  SimSteps({
    about: "A grid of forty-eight devices. Each is open, updated, or taken over, and the taken ones spread to open neighbors as days pass.",
    steps: [
      { task: "Run the days with nobody updating. How far does it get?" },
      { task: "Turn automatic updates on for more devices, then run it again." },
      { task: "The rest restart when they get round to it. Does the day matter?" },
      { task: "Three devices are too old to update. Take them off the network." },
      { task: "Everything together. Keep as many devices safe as you can.", name: "Everything", all: true },
    ],
    view: () => [340, 262],
    reset(ui) {
      auto = 0; wait = null; isolate = false; day = 0; running = false;
      if (ui.step >= 2 && ui.step < 4) auto = 40;
      if (ui.step === 3) wait = 2;
      tell(ui);
    },
    controls(ui) {
      const again = () => { day = 0; running = false; tell(ui); ui.rebuild(); };
      ui.button("Next day", () => { running = false; next(ui); }, { key: "next" }).classList.add("primary");
      if (!ui.calm) ui.button(running ? "Stop" : "Run two weeks", () => { if (!running && day >= 14) day = 0; running = !running; since = 0; ui.rebuild(); }, { key: "run" });
      else ui.button("Jump two weeks", () => { day = 13; next(ui); }, { key: "run" });
      ui.button("Start over", again);
      if (ui.has(2)) for (const [name, w] of [["Restart the next day", 1], ["In 3 days", 3], ["In 10 days", 10], ["Never", null]]) ui.button(name, () => { wait = w; again(); }, { on: wait === w, key: name });
      if (ui.has(3)) ui.button("Old ones off the network", () => { isolate = !isolate; again(); }, { on: isolate, key: "old" });
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Update by themselves", min: 0, max: 100, step: 10, value: auto, unit: " %", digits: 0, onChange: (v) => { auto = v; day = 0; running = false; tell(ui); } });
    },
    tick(ui, dt) {
      if (!running) return;
      since += dt;
      if (since < 0.6) return;
      since = 0;
      next(ui);
      if (day >= 14) { running = false; ui.rebuild(); }
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const s = state();
      text(g, `day ${day}`, 170, 18, Chalk.chalk, 14);
      s.forEach((what, i) => {
        const x = 30 + (i % M.COLS) * 40, y = 46 + Math.floor(i / M.COLS) * 34, old = M.OLD.includes(i);
        g.fillStyle = what === "taken" ? Chalk.pink : what === "patched" ? Chalk.green : Chalk.grid;
        g.beginPath(); g.roundRect(x - 13, y - 12, 26, 24, 5); g.fill();
        if (what === "taken") text(g, "!", x, y + 5, Chalk.board, 15);
        if (what === "patched") text(g, "✓", x, y + 5, Chalk.board, 13);
        if (old) { g.strokeStyle = Chalk.yellow; g.lineWidth = 2; g.setLineDash(isolate ? [3, 3] : []); g.beginPath(); g.roundRect(x - 16, y - 15, 32, 30, 7); g.stroke(); g.setLineDash([]); }
      });
      dot(g, 30, 252, 5, Chalk.grid); text(g, "open", 40, 256, Chalk.dim, 11, "left");
      dot(g, 92, 252, 5, Chalk.green); text(g, "updated", 102, 256, Chalk.dim, 11, "left");
      dot(g, 174, 252, 5, Chalk.pink); text(g, "taken", 184, 256, Chalk.dim, 11, "left");
      text(g, "ring: too old", 320, 256, Chalk.yellow, 11, "right");
    },
  });
})();
