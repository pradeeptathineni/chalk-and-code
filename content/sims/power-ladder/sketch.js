// Up and down the powers: climb one rung to multiply by the base, go down one to divide. Below one copy of the base
// the same rule carries on to zero and negative exponents.

(() => {
  const M = PowerModel;
  const { dot, text } = Draw;
  const LOW = -4, HIGH = 6;
  let base = 2, n = 1, a = 2, b = 3, sign = 1, dragging = false, guess = null;

  const power = (x, k) => `${x}${[...String(k)].map((c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[c])).join("")}`;
  const yOf = (k) => 300 - (k - LOW) * 28;

  function tell(ui) {
    if (ui.step === 3) {
      const r = a + sign * b;
      return ui.say(`${power(base, a)} ${sign > 0 ? "×" : "÷"} ${power(base, b)} = ${power(base, r)}. Start ${a} rungs from 0, then go ${b} ${sign > 0 ? "up" : "down"}.`);
    }
    ui.say(`${base} to the power ${n} is ${M.words(base, n)}.`);
  }
  function go(ui, k) {
    const next = Math.max(LOW, Math.min(HIGH, Math.round(k)));
    if (next === n) return;
    const down = next < n;
    n = next;
    tell(ui);
    if (ui.step === 0 && n === 5) ui.done();
    if (ui.step === 1 && n === 0) { ui.say(`Down from ${power(base, 1)} = ${base} is one division: ${base} ÷ ${base} = 1. So ${power(base, 0)} is 1.`); ui.done(); }
    if (ui.step === 2 && n < 0 && down) { ui.say(`One more division: ${power(base, n)} = ${M.words(base, n)}. Small, and still above zero.`); ui.done(); }
    ui.rebuild();
  }

  SimSteps({
    about: "A ladder of exponents with the value at each rung. Drag up or down the ladder, or use the up and down arrows.",
    steps: [
      { task: "Climb to the power 5. What happens to the value at each rung?" },
      { task: "Go down instead. Before you reach 0, say what should be there." },
      { task: "Keep going below 0. Does the value ever reach zero?" },
      { task: "Multiply or divide two powers. Watch the rungs add or take away." },
      { task: "Everything together, with bases 2, 3, and 10.", name: "Everything", all: true },
    ],
    view: () => [340, 320],
    reset(ui) {
      base = 2;
      n = ui.step === 1 || ui.step === 2 ? 2 : 1;
      a = 2;
      b = 3;
      sign = 1;
      tell(ui);
    },
    controls(ui) {
      if (ui.step !== 3) {
        ui.button(`Up: × ${base}`, () => go(ui, n + 1), { key: "up" }).classList.add("primary");
        ui.button(`Down: ÷ ${base}`, () => go(ui, n - 1), { key: "down" });
      }
      if (ui.step >= 3) {
        const again = () => { tell(ui); ui.rebuild(); if (ui.step === 3) ui.done(); };
        ui.button(sign > 0 ? "Multiplying (tap to divide)" : "Dividing (tap to multiply)", () => { sign = -sign; again(); }, { key: "sign" });
        SimKit.slider(ui.controls, { label: "First exponent", min: 0, max: 3, step: 1, value: a, digits: 0, onChange: (v) => { a = v; n = a + sign * b; tell(ui); } });
        SimKit.slider(ui.controls, { label: "Second exponent", min: 0, max: 3, step: 1, value: b, digits: 0, onChange: (v) => { b = v; n = a + sign * b; tell(ui); if (ui.step === 3) ui.done(); } });
      }
      if (ui.has(4)) for (const x of [2, 3, 10]) ui.button(`Base ${x}`, () => { base = x; tell(ui); ui.rebuild(); }, { on: base === x, key: `base${x}` });
    },
    tick() {},
    hit: (ui, at) => ui.step !== 3 && at.x < 90,
    down(ui, at) { dragging = true; go(ui, LOW + (300 - at.y) / 28); },
    move(ui, at) { if (dragging) go(ui, LOW + (300 - at.y) / 28); },
    up() { dragging = false; },
    key(ui, key) {
      if (ui.step === 3 || (key !== "ArrowUp" && key !== "ArrowDown")) return false;
      go(ui, n + (key === "ArrowUp" ? 1 : -1));
      return true;
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const joining = ui.step === 3, at = joining ? a + sign * b : n;
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(44, yOf(HIGH)); g.lineTo(44, yOf(LOW)); g.stroke();
      for (let k = LOW; k <= HIGH; k++) {
        const on = k === at;
        dot(g, 44, yOf(k), on ? 10 : 4, on ? Chalk.yellow : Chalk.dim);
        text(g, power(base, k), 30, yOf(k) + 4, on ? Chalk.yellow : Chalk.dim, 11, "right");
        // On the way down past zero, rungs not yet visited keep their value to themselves at the second step
        const shown = !(ui.step === 1 && k <= 0 && k < n);
        text(g, shown ? M.words(base, k) : "?", 62, yOf(k) + 4, on ? Chalk.yellow : Chalk.chalk, 12, "left");
      }
      const right = 244;
      text(g, power(base, at), right, 40, Chalk.yellow, 26);
      text(g, "=", right, 66, Chalk.dim, 16);
      text(g, M.words(base, at), right, 94, Chalk.chalk, 22);
      const long = M.long(base, at);
      text(g, long.length > 26 ? `${long.slice(0, 25)}…` : long, right, 122, Chalk.blue, 11);
      if (joining) {
        const stack = (count, x, color, label) => {
          for (let i = 0; i < count; i++) { g.fillStyle = color; g.beginPath(); g.roundRect(x - 16, 250 - i * 22, 32, 18, 4); g.fill(); text(g, String(base), x, 263 - i * 22, Chalk.board, 12); }
          text(g, label, x, 286, color, 12);
        };
        stack(a, 210, Chalk.green, power(base, a));
        stack(b, 280, sign > 0 ? Chalk.blue : Chalk.pink, `${sign > 0 ? "×" : "÷"} ${power(base, b)}`);
      }
    },
  });
})();
