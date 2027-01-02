// Who gets in?: send one attack after another at an account, and change what protects it.

(() => {
  const M = SignInModel;
  const { dot, text, arrow } = Draw;
  let guard = "password", habit = "reused", attack = null, t = 0, guess = null;
  const tried = new Set();

  const result = () => (attack ? M.attempt(attack, guard, habit) : null);

  function send(ui, id) {
    attack = id;
    t = ui.calm ? 1 : 0;
    const r = result();
    tried.add(`${id} ${guard}`);
    const called = guess === null ? "" : guess === r.gets ? " You called it." : " Not what you guessed.";
    guess = null;
    ui.say(`${r.gets ? "They get in." : "Stopped."} ${r.why}${called}`);
    if (ui.step === 0 && r.gets) ui.done();
    if (ui.step === 1 && !r.gets) ui.done();
    if (ui.step === 2 && id === "fake" && r.gets && guard !== "password") ui.done();
    if (ui.step === 3 && guard === "passkey" && !r.gets) ui.done();
    ui.rebuild();
  }

  SimSteps({
    about: "An attacker on the left, your account on the right, and the protection between them. The buttons send an attack.",
    steps: [
      { task: "Your password is short and used on other sites too. Send an attack." },
      { task: "Add something. Use a long password of its own, or a code. What stops them now?" },
      { task: "Codes help. Now try the fake page against a code. Guess first." },
      { task: "A passkey is a key held by your device for one site. Try every attack on it." },
      { task: "Everything together. Which protection survives all four?", name: "Everything", all: true },
    ],
    view: () => [340, 236],
    reset(ui) {
      attack = guess = null;
      t = 0;
      habit = "reused";
      guard = ["password", "password", "app", "passkey", guard][ui.step];
      if (ui.step === 4) tried.clear();
      ui.say("Nobody has tried yet.");
    },
    controls(ui) {
      const guards = M.GUARDS.filter((g, i) => (ui.step === 0 ? i === 0 : ui.step < 3 ? i < 3 : true));
      const group = (label) => {
        const row = ui.controls.appendChild(Object.assign(document.createElement("div"), { className: "buttons" }));
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", label);
        row.append(`${label}:`);
        return row;
      };
      for (const a of M.ATTACKS.filter((_, i) => ui.step >= 2 || i < 2)) ui.button(a.name, () => send(ui, a.id), { key: a.id, on: attack === a.id });
      if (ui.has(1)) {
        const row = group("Protected by");
        for (const g of guards) ui.button(g.name, () => { guard = g.id; attack = null; ui.say(`Now protected by: ${g.name.toLowerCase()}. Send an attack.`); ui.rebuild(); }, { on: guard === g.id, key: g.id, parent: row });
        const mine = group("Your password");
        for (const [id, name] of [["reused", "Short, reused"], ["unique", "Long, only here"]]) ui.button(name, () => { habit = id; attack = null; ui.say(guard === "passkey" ? "A passkey sign-in does not ask for the password." : `Password changed. Send an attack.`); ui.rebuild(); }, { on: habit === id, key: id, parent: mine });
      }
      if (ui.has(2)) {
        const row = group("My guess");
        for (const [gets, name] of [[true, "They get in"], [false, "Stopped"]]) ui.button(name, () => { guess = gets; attack = null; ui.say("Guess noted. Now send the attack."); ui.rebuild(); }, { on: guess === gets, key: `guess${gets}`, parent: row });
      }
    },
    tick(ui, dt) {
      t = Math.min(1, t + dt * 1.4);
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const r = result(), y = 86, wall = 170, open = r?.gets && t >= 1;
      // The attacker
      dot(g, 34, y - 18, 12, Chalk.pink);
      g.fillStyle = Chalk.pink;
      g.beginPath(); g.roundRect(18, y - 4, 32, 34, 10); g.fill();
      text(g, "attacker", 34, y + 48, Chalk.pink, 12);
      // The protection
      g.strokeStyle = guard === "passkey" ? Chalk.green : Chalk.blue;
      g.lineWidth = 4;
      g.beginPath(); g.roundRect(wall - 14, 34, 28, 104, 8); g.stroke();
      text(g, M.GUARDS.find((x) => x.id === guard).name, wall, 24, Chalk.chalk, 13);
      // The account
      g.fillStyle = open ? Chalk.pink : Chalk.green;
      g.beginPath(); g.roundRect(280, y - 14, 44, 38, 7); g.fill();
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 5;
      g.beginPath(); g.arc(open ? 316 : 302, y - 16, 13, Math.PI, 0); g.stroke();
      text(g, "your account", 298, y + 48, Chalk.chalk, 12);
      if (!r) return text(g, "Pick an attack below.", ui.W / 2, 184, Chalk.dim, 13);
      const end = r.gets ? 272 : wall - 20, x = 56 + (end - 56) * t;
      arrow(g, 56, y + 4, x, y + 4, Chalk.pink, 4);
      if (t >= 1 && !r.gets) text(g, "✕", wall - 26, y - 8, Chalk.pink, 22);
      text(g, M.ATTACKS.find((a) => a.id === attack).name, ui.W / 2, 168, Chalk.yellow, 13);
      if (t >= 1) text(g, r.gets ? "THEY GET IN" : "STOPPED", ui.W / 2, 196, r.gets ? Chalk.pink : Chalk.green, 20);
      if (ui.step === 4) text(g, `tried ${tried.size} of ${M.ATTACKS.length * M.GUARDS.length} pairs`, ui.W / 2, 222, Chalk.dim, 11);
    },
  });
})();
