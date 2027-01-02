// Time, distance, and shielding: drag the person away from a small source, choose how long to stay, and put
// something in the way.

(() => {
  const M = StandBackModel;
  const { dot, text } = Draw;
  const LIMIT = 30;
  let meters = 1, minutes = 10, shield = "none", kind = "gamma", dragging = false, seen = new Set();

  const X0 = 40, PER = 56; // where the source sits, and drawing units for a meter
  const xOf = (m) => X0 + m * PER;
  const dose = () => M.dose(kind, shield, meters, minutes);
  const words = (n) => (n >= 10 ? Math.round(n).toString() : n.toFixed(1));

  function tell(ui) {
    const name = M.KINDS.find((k) => k.id === kind).name.toLowerCase();
    if (meters > M.KINDS.find((k) => k.id === kind).range) return ui.say(`No ${name} reaches ${meters.toFixed(1)} m: the air itself stops it.`);
    ui.say(`${meters.toFixed(1)} m for ${minutes} minutes: dose ${words(dose())}. ${dose() <= LIMIT ? "Under the limit." : "Over the limit."}`);
  }

  function move(ui, m) {
    const was = meters;
    meters = Math.round(Math.max(0.5, Math.min(5, m)) * 10) / 10;
    tell(ui);
    if (was !== meters && Math.abs(meters - 2) < 0.15 && ui.step === 0) { ui.say(`At 2 m you get ${words(dose())}, a quarter of the ${words(dose() * (meters / 1) ** 2)} at 1 m.`); ui.done(); }
  }

  SimSteps({
    about: "A small radioactive source on the left and a person you can drag away from it, with a meter showing the dose. With the keyboard, the left and right arrows move the person.",
    steps: [
      { task: "Drag the person from 1 meter to 2 meters. Is the dose halved?" },
      { task: "Now time. Stay longer and shorter. How does the dose change?" },
      { task: "Put something in the way. Which shield stops which kind?" },
      { task: "A job needs 20 minutes. Keep the dose at 30 or under." },
      { task: "Everything together. Find three different ways to get under 30.", name: "Everything", all: true },
    ],
    view: () => [340, 190],
    reset(ui) {
      meters = 1;
      minutes = ui.step === 3 ? 20 : 10;
      shield = "none";
      kind = "gamma";
      seen = new Set();
      tell(ui);
    },
    controls(ui) {
      const after = () => {
        tell(ui);
        ui.rebuild();
        if (ui.step === 3 && minutes === 20 && dose() <= LIMIT) ui.done();
      };
      if (ui.has(1) && ui.step !== 3) SimKit.slider(ui.controls, { label: "Time near it", min: 1, max: 30, step: 1, value: minutes, unit: "min", digits: 0, onChange: (v) => { minutes = v; tell(ui); if (ui.step === 1 && v !== 10) ui.done(); } });
      if (ui.has(2)) {
        for (const s of M.SHIELDS) ui.button(s.name, () => { shield = s.id; seen.add(`${kind} ${s.id}`); after(); if (ui.step === 2 && seen.size >= 3) ui.done(); }, { on: shield === s.id, key: s.id });
        for (const k of M.KINDS) ui.button(k.name, () => { kind = k.id; after(); }, { on: kind === k.id, key: k.id });
      }
    },
    tick() {},
    hit: (ui, at) => Math.abs(at.x - xOf(meters)) < 30 && at.y > 30 && at.y < 140,
    down() { dragging = true; },
    move(ui, at) { if (dragging) move(ui, (at.x - X0) / PER); },
    up(ui) {
      if (!dragging) return;
      dragging = false;
      if (ui.step === 3 && dose() <= LIMIT) ui.done();
    },
    key(ui, key) {
      if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
      move(ui, meters + (key === "ArrowLeft" ? -0.5 : 0.5));
      if (ui.step === 3 && dose() <= LIMIT) ui.done();
      return true;
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(X0, 134); g.lineTo(xOf(5), 134); g.stroke();
      for (let m = 1; m <= 5; m++) text(g, `${m} m`, xOf(m), 150, Chalk.dim, 11);
      // Rays spread out: the further away, the fewer of them meet the person
      const reach = Math.min(M.KINDS.find((k) => k.id === kind).range, 5.4), blocked = shield === "none" ? Infinity : 0.35;
      const through = M.SHIELDS.find((s) => s.id === shield).through[kind];
      g.lineWidth = 1.5;
      g.save();
      g.beginPath(); g.rect(0, 40, ui.W, 92); g.clip();
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.11, passes = shield === "none" || (through > 0 && (i + 6) % Math.round(1 / through) === 0);
        const far = passes ? reach : Math.min(reach, blocked);
        g.strokeStyle = Chalk.yellow;
        g.beginPath(); g.moveTo(X0, 86); g.lineTo(X0 + Math.cos(a) * Math.max(0.12, far) * PER, 86 + Math.sin(a) * Math.max(0.12, far) * PER); g.stroke();
      }
      g.restore();
      dot(g, X0, 86, 11, Chalk.pink);
      text(g, "source", X0, 124, Chalk.pink, 11);
      if (shield !== "none") {
        g.fillStyle = shield === "paper" ? Chalk.chalk : shield === "metal" ? Chalk.blue : Chalk.dim;
        g.fillRect(xOf(0.35), 48, shield === "lead" ? 12 : shield === "metal" ? 6 : 2, 76);
      }
      const x = xOf(meters), ok = dose() <= LIMIT;
      dot(g, x, 62, 10, ok ? Chalk.green : Chalk.pink);
      g.fillStyle = ok ? Chalk.green : Chalk.pink;
      g.beginPath(); g.roundRect(x - 11, 74, 22, 40, 8); g.fill();
      g.fillRect(x - 9, 112, 7, 20);
      g.fillRect(x + 2, 112, 7, 20);
      text(g, "drag", x, 46, Chalk.chalk, 11);
      // The dose meter, with the limit marked
      text(g, `dose ${words(dose())}`, 12, 22, ok ? Chalk.green : Chalk.pink, 16, "left");
      g.fillStyle = Chalk.grid;
      g.fillRect(12, 166, 316, 14);
      const across = (n) => 12 + Math.min(1, Math.sqrt(n / 1800)) * 316;
      g.fillStyle = ok ? Chalk.green : Chalk.pink;
      g.fillRect(12, 166, across(dose()) - 12, 14);
      g.fillStyle = Chalk.chalk;
      g.fillRect(across(LIMIT) - 1, 162, 3, 22);
      text(g, "limit 30", across(LIMIT) + 6, 162, Chalk.chalk, 11, "left");
    },
  });
})();
