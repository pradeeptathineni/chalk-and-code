// Knights and knaves: choose what each islander is, and see whose sentence breaks. Each case tried is marked in a table,
// so trying every case is something the learner does and can see.

(() => {
  const M = KnightsModel;
  const { text } = Draw;
  const PUZZLES = [["me-knight"], ["me-knave"], ["all-knights", "ann-knave"], ["all-knaves", "one-knight", "ann-knight"]];
  let says = PUZZLES[0], kinds = [true], tried = new Set();

  const current = () => kinds.reduce((n, k) => n * 2 + (k ? 1 : 0), 0);
  const kindWord = (k) => (k ? "knight" : "knave");
  const rowTop = () => 14 + says.length * 62 + 22;
  const rowTall = () => (says.length === 3 ? 24 : 30);

  function tell(ui) {
    tried.add(current());
    const ok = M.checks(says, kinds);
    const broken = ok.findIndex((v) => !v);
    const found = [...tried].filter((n) => M.fits(says, M.caseAt(says.length, n)));
    const all = 2 ** says.length;
    let words = broken < 0
      ? "This case fits: every sentence matches its speaker."
      : `This case breaks: ${M.NAMES[broken]} would be a ${kindWord(kinds[broken])} saying something ${kinds[broken] ? "false" : "true"}.`;
    if (tried.size === all) {
      const total = M.solutions(says).length;
      words += ` All ${all} cases tried: ${total === 0 ? "none fits, so nobody here could have said that" : total === 1 ? "exactly one fits, so the puzzle is solved" : `${found.length} fit, so the words alone can't settle it`}.`;
      ui.done();
    }
    ui.say(words);
  }

  function setCase(ui, n) {
    kinds = M.caseAt(says.length, n);
    tell(ui);
    ui.rebuild();
  }

  // Free play: a changed sentence starts the table over
  function change(ui, next) {
    says = next;
    kinds = says.map((_, i) => kinds[i] ?? true);
    tried = new Set();
    tell(ui);
    ui.rebuild();
    ui.resize();
  }

  SimSteps({
    about: "Islanders with the sentence each one says, and a table of every case of who is a knight and who is a knave.",
    start: 0,
    steps: [
      { task: "Knights always tell the truth and knaves always lie. Try Ann both ways. Which can be true?" },
      { task: "Now Ben says this. Try him both ways." },
      { task: "Two speakers, so four cases. Find every one that fits." },
      { task: "Three speakers. How many cases are there? Try them all." },
      { task: "Write your own puzzle: change what people say and add speakers. Can you make one with exactly one answer?", name: "Everything", all: true },
    ],
    view: () => [340, rowTop() + 24 + 2 ** says.length * rowTall() + 6],
    reset(ui) {
      says = [...(PUZZLES[ui.step] ?? PUZZLES[2])];
      if (ui.step === 1) says = ["me-knave"];
      kinds = says.map(() => true);
      tried = new Set();
      tell(ui);
      ui.resize();
    },
    controls(ui) {
      const who = (i) => (ui.step === 1 ? "Ben" : M.NAMES[i]);
      kinds.forEach((k, i) => ui.button(`${who(i)} is a ${kindWord(k)}`, () => setCase(ui, current() ^ (1 << (says.length - 1 - i))), { key: `who${i}` }));
      if (!ui.has(4)) return;
      says.forEach((id, i) => ui.button(`Change what ${M.NAMES[i]} says`, () => {
        const open = M.CLAIMS.filter((c) => c.needs <= says.length);
        const next = open[(open.findIndex((c) => c.id === id) + 1) % open.length].id;
        change(ui, says.map((s, j) => (j === i ? next : s)));
      }, { key: `says${i}` }));
      if (says.length < 3) ui.button("Add a speaker", () => change(ui, [...says, "me-knight"]), { key: "add" });
      if (says.length > 1) ui.button("Remove a speaker", () => change(ui, says.slice(0, -1).map((s) => (M.claim(s).needs <= says.length - 1 ? s : "me-knight"))), { key: "remove" });
    },
    hit: (ui, at) => at.y > rowTop() + 24 && at.y < rowTop() + 24 + 2 ** says.length * rowTall(),
    down(ui, at) { setCase(ui, Math.max(0, Math.min(2 ** says.length - 1, Math.floor((at.y - rowTop() - 24) / rowTall())))); },
    key(ui, key) {
      if (key !== "ArrowUp" && key !== "ArrowDown") return false;
      const all = 2 ** says.length;
      setCase(ui, (current() + (key === "ArrowDown" ? 1 : all - 1)) % all);
      return true;
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const ok = M.checks(says, kinds);
      says.forEach((id, i) => {
        const y = 12 + i * 62, color = ok[i] ? Chalk.green : Chalk.pink;
        text(g, ui.step === 1 ? "Ben" : M.NAMES[i], 10, y + 22, Chalk.chalk, 15, "left");
        text(g, kindWord(kinds[i]), 10, y + 40, Chalk.yellow, 13, "left");
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.beginPath(); g.roundRect(66, y, 264, 52, 10); g.stroke();
        text(g, `"${M.claim(id).words}."`, 198, y + 22, Chalk.chalk, 13);
        text(g, `${M.claim(id).true(kinds, i) ? "true" : "false"} here: ${ok[i] ? "can be said" : "breaks the rule"}`, 198, y + 42, color, 12);
      });
      const top = rowTop(), tall = rowTall();
      const x = (i) => 30 + i * 60;
      says.forEach((_, i) => text(g, ui.step === 1 ? "Ben" : M.NAMES[i], x(i) + 10, top + 14, Chalk.dim, 12));
      text(g, "fits?", 270, top + 14, Chalk.dim, 12);
      for (let n = 0; n < 2 ** says.length; n++) {
        const y = top + 24 + n * tall;
        if (n === current()) { g.fillStyle = Chalk.grid; g.fillRect(6, y, 328, tall); }
        M.caseAt(says.length, n).forEach((k, i) => text(g, kindWord(k), x(i) + 10, y + tall / 2 + 5, Chalk.chalk, 13));
        const seen = tried.has(n), fit = M.fits(says, M.caseAt(says.length, n));
        text(g, !seen ? "not tried" : fit ? "yes" : "no", 270, y + tall / 2 + 5, !seen ? Chalk.dim : fit ? Chalk.green : Chalk.pink, 13);
      }
    },
  });
})();
