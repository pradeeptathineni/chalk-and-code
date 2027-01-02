// How long to guess it?: roll words by chance and watch the time to guess them climb a ladder from seconds to ages.
// The words are a small practice list of our own, and the page says never to use one it printed.

(() => {
  const M = GuessModel;
  const { dot, text } = Draw;
  const SHOWN = ["otter", "lamp", "violin", "pebble", "comet", "ladder", "mango", "anchor", "pillow", "kettle", "maple", "rocket", "button", "cactus", "harbor", "pencil", "tiger", "cloud", "spoon", "garden", "nickel", "bridge", "walnut", "candle", "parrot", "shovel", "island", "mitten", "quartz", "saddle", "tunnel", "wagon", "yarn", "zipper", "acorn", "beacon"];
  // What people tend to choose, which guessers try before anything else
  const CHOSEN = [["password1", "on every list of common passwords"], ["Summer2026!", "a season, a year, and a mark"], ["ilovemydog", "a common phrase"]];
  let phrase = [], list = 2, speed = 1, accounts = 5, chosen = null;

  const pick = () => SHOWN[Math.floor(Math.random() * SHOWN.length)];
  const time = () => (chosen !== null ? 0.5 : M.seconds(M.LISTS[list].words, phrase.length, M.SPEEDS[speed].rate));

  function tell(ui) {
    if (chosen !== null) return ui.say(`${CHOSEN[chosen][0]} is ${CHOSEN[chosen][1]}. It is tried in the first moments, however clever it looks.`);
    if (!phrase.length) return ui.say("No words yet.");
    ui.say(`${phrase.length} ${phrase.length === 1 ? "word" : "words"}: ${M.choices(M.LISTS[list].words, phrase.length).toLocaleString("en-US")} possibilities. ${M.words(time())} to guess, on average.`);
  }

  SimSteps({
    about: "A passphrase, and a ladder of times from one second to longer than the universe, with a marker at the time it would take to guess.",
    steps: [
      { task: "Roll words one at a time. How far does each one move the marker?" },
      { task: "Change the size of the word list. Which helps more: a bigger list, or one more word?" },
      { task: "Try what people usually choose. Where does the marker land?" },
      { task: "Now change how fast the guesser can guess." },
      { task: "Everything together. Reuse one passphrase on several accounts and see what one leak opens.", name: "Everything", all: true },
    ],
    view: () => [340, 318],
    reset(ui) {
      phrase = [];
      chosen = null;
      if (ui.step < 2) list = 2;
      if (ui.step < 3) speed = 1;
      accounts = 5;
      tell(ui);
    },
    controls(ui) {
      const again = () => { tell(ui); ui.rebuild(); };
      ui.button("Roll a word", () => { chosen = null; if (phrase.length < 7) phrase.push(pick()); again(); if (ui.step === 0 && phrase.length >= 4) ui.done(); }, { key: "roll" }).classList.add("primary");
      ui.button("Start over", () => { phrase = []; chosen = null; again(); });
      if (ui.has(1)) M.LISTS.forEach((l, i) => ui.button(l.name, () => { list = i; again(); if (ui.step === 1 && phrase.length) ui.done(); }, { on: list === i, key: `list${i}` }));
      if (ui.has(2)) CHOSEN.forEach(([word], i) => ui.button(word, () => { chosen = i; again(); if (ui.step === 2) ui.done(); }, { on: chosen === i }));
      if (ui.has(3)) M.SPEEDS.forEach((s, i) => ui.button(s.name, () => { speed = i; again(); ui.say(`${s.name}: ${s.each}. ${chosen !== null || phrase.length ? `${M.words(time())} to guess.` : "Roll some words."}`); if (ui.step === 3) ui.done(); }, { on: speed === i, key: s.id }));
      if (ui.has(4)) SimKit.slider(ui.controls, { label: "Accounts sharing this passphrase", min: 1, max: 5, step: 1, value: accounts, digits: 0, onChange: (v) => { accounts = v; ui.say(v === 1 ? "A leak at one site opens that account only." : `One leak at any of them opens all ${v}. Length does not help once it has leaked.`); } });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const shown = chosen !== null ? [CHOSEN[chosen][0]] : phrase;
      if (!shown.length) text(g, "Roll to build a passphrase", ui.W / 2, 30, Chalk.dim, 14);
      shown.forEach((word, i) => {
        const x = 46 + (i % 4) * 82, y = 24 + Math.floor(i / 4) * 30;
        g.strokeStyle = chosen !== null ? Chalk.pink : Chalk.blue;
        g.lineWidth = 2;
        g.beginPath(); g.roundRect(chosen !== null ? x - 34 : x - 38, y - 15, chosen !== null ? 110 : 76, 24, 6); g.stroke();
        text(g, word, chosen !== null ? x + 21 : x, y + 2, Chalk.chalk, 13);
      });
      // The ladder: each rung is a longer time, placed by its number of digits
      const rungs = [["1 second", 1], ["1 minute", 60], ["1 day", 86400], ["1 year", M.YEAR], ["a lifetime", 80 * M.YEAR], ["a million years", 1e6 * M.YEAR], ["age of the universe", 1.4e10 * M.YEAR]];
      const top = 88, bottom = 296, most = Math.log10(1.4e10 * M.YEAR);
      const at = (s) => bottom - (Math.max(0, Math.min(most, Math.log10(Math.max(1, s)))) / most) * (bottom - top);
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(40, top - 8); g.lineTo(40, bottom); g.stroke();
      for (const [name, s] of rungs) {
        g.beginPath(); g.moveTo(34, at(s)); g.lineTo(46, at(s)); g.stroke();
        text(g, name, 54, at(s) + 4, Chalk.dim, 11, "left");
      }
      if (shown.length) {
        const y = at(time()), color = time() < 80 * M.YEAR ? Chalk.pink : Chalk.green;
        dot(g, 40, y, 8, color);
        g.strokeStyle = color;
        g.setLineDash([3, 5]);
        g.beginPath(); g.moveTo(168, y); g.lineTo(240, y); g.stroke();
        g.setLineDash([]);
        const words = M.words(time());
        text(g, words.length > 20 ? "past the universe's age" : words, 330, Math.max(top + 4, Math.min(bottom, y - 6)), color, 13, "right");
      }
      if (ui.has(4)) for (let i = 0; i < 5; i++) {
        const x = 200 + i * 28, mine = i < accounts;
        g.fillStyle = mine ? Chalk.yellow : Chalk.grid;
        g.beginPath(); g.roundRect(x, 306, 20, 10, 3); g.fill();
      }
    },
  });
})();
