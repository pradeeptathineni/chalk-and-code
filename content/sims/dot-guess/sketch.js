// Guess, then count: a flash of dots to estimate, counting them by tens, and a basket to round before paying.

(() => {
  const M = GuessCountModel;
  const { text, dot } = Draw;
  const PURSE = 20;
  let many = 47, spots = [], guess = 40, shown = 0, answered = false, grouped = false, flash = 1, basket = 0, way = null, paid = false;
  const money = (c) => `$${(c / 100).toFixed(2)}`;
  const shopping = (ui) => ui.step === 2 || (ui.step === 3 && way !== null);

  function deal(ui) {
    if (ui.step === 3) many = 20 + Math.floor(Math.random() * 90);
    spots = M.dots(many);
    shown = 0; answered = grouped = false; way = null; paid = false;
    ui.say("Press Flash, look, then set your guess.");
    ui.rebuild();
  }

  function answer(ui) {
    if (answered) return;
    answered = true;
    const off = Math.abs(guess - many);
    ui.say(`There are ${many}. You said ${guess}, ${off === 0 ? "exactly right" : `${off} ${guess > many ? "too many" : "too few"}`}.`);
    ui.rebuild();
    if (ui.step === 0) ui.done();
  }

  function shop(ui, how) {
    way = how; paid = false;
    const guessed = M.estimate(M.BASKETS[basket], how);
    ui.say(`Rounding ${how === "near" ? "to the nearest dollar" : how}, the basket is about $${guessed}. ${guessed <= PURSE ? "That says you have enough." : "That says you might be short."}`);
    ui.rebuild();
  }

  function pay(ui) {
    paid = true;
    const real = M.total(M.BASKETS[basket]), said = M.estimate(M.BASKETS[basket], way);
    ui.say(`The till says ${money(real)}. ${real <= PURSE * 100 ? "You had enough." : "You are short."} ${said <= PURSE && real > PURSE * 100 ? "The estimate misled you: it said enough." : said > PURSE && real <= PURSE * 100 ? "The estimate was over, so you were safe, if cautious." : "The estimate told you the truth."}`);
    ui.rebuild();
    if (ui.step === 2 && way === "up") ui.done();
  }

  SimSteps({
    about: "A field of dots shown for a moment, and later a basket of prices to round and add.",
    steps: [
      { task: "Flash the dots for a moment. About how many were there?" },
      { task: "Flash, then group them in tens before you answer. How close can you get?" },
      { task: `You have $${PURSE}. Round the prices down, to the nearest, and up. Which one can you trust at the till?` },
      { task: "Everything together. New numbers of dots, longer or shorter looks, and other baskets.", name: "Everything", all: true },
    ],
    view: () => [340, 290],
    reset(ui) {
      many = ui.step === 1 ? 63 : 47;
      guess = 40; flash = 1; basket = 0;
      deal(ui);
    },
    controls(ui) {
      if (!shopping(ui)) {
        ui.button("Flash", () => { shown = flash; ui.say("Look."); }, { key: "flash" }).classList.add("primary");
        if (ui.has(1)) ui.button("Group in tens", () => { grouped = !grouped; shown = grouped ? Infinity : 0; ui.say(grouped ? `${Math.floor(many / 10)} full groups and some over. Now guess.` : "Groups hidden."); ui.rebuild(); if (ui.step === 1) ui.done(); }, { on: grouped, key: "group" });
        SimKit.slider(ui.controls, { label: "Your guess", min: 5, max: 120, step: 1, value: guess, digits: 0, onChange: (v) => (guess = v) });
        ui.button("Answer", () => answer(ui), { key: "answer" });
      }
      if (ui.step === 2 || ui.step === 3) {
        for (const [how, label] of [["down", "Round down"], ["near", "Round to nearest"], ["up", "Round up"]]) ui.button(label, () => shop(ui, how), { on: way === how, key: how });
        if (way) ui.button("Pay", () => pay(ui), { key: "pay" });
      }
      if (ui.step === 3) {
        ui.button("New dots", () => deal(ui), { key: "new" });
        ui.button("Next basket", () => { basket = (basket + 1) % M.BASKETS.length; shop(ui, way ?? "near"); }, { key: "basket" });
        SimKit.slider(ui.controls, { label: "Seconds a flash lasts", min: 0.5, max: 4, step: 0.5, value: flash, digits: 1, onChange: (v) => (flash = v) });
      }
    },
    tick(ui, dt) { if (shown > 0) shown -= dt; },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      if (shopping(ui)) {
        text(g, `You have $${PURSE}`, ui.W / 2, 26, Chalk.yellow, 17);
        M.BASKETS[basket].forEach((p, i) => {
          const y = 58 + i * 28;
          text(g, money(p), 120, y, Chalk.chalk, 16, "right");
          if (way) text(g, `about $${M.round(p, way)}`, 160, y, Chalk.blue, 15, "left");
        });
        if (way) text(g, `about $${M.estimate(M.BASKETS[basket], way)} in all`, ui.W / 2, 246, Chalk.blue, 17);
        if (paid) text(g, `till: ${money(M.total(M.BASKETS[basket]))}`, ui.W / 2, 274, M.total(M.BASKETS[basket]) <= PURSE * 100 ? Chalk.green : Chalk.pink, 17);
        return;
      }
      const visible = shown > 0 || answered;
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.strokeRect(14, 12, 312, 262);
      if (!visible) return text(g, "Hidden. Press Flash.", ui.W / 2, 144, Chalk.dim, 15);
      // Grouped, the same dots line up ten to a block
      spots.forEach((s, i) => {
        if (!grouped) return dot(g, 14 + s.x * 26, 14 + s.y * 26, 6, Chalk.chalk);
        const block = Math.floor(i / 10), n = i % 10;
        dot(g, 36 + (block % 4) * 76 + (n % 5) * 12, 32 + Math.floor(block / 4) * 42 + Math.floor(n / 5) * 14, 5, block % 2 ? Chalk.blue : Chalk.chalk);
      });
    },
  });
})();
