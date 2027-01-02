// Spend the exam clock: tap minutes into questions worth different marks, and see what skipping and checking are worth.

(() => {
  const M = ExamModel;
  const { text } = Draw;
  let spent = [], left = M.TOTAL, checked = 0, best = null;
  const LETTERS = "ABCDEF";

  const now = () => M.score(spent, checked);
  function fresh(ui) { spent = M.PAPER.map(() => 0); left = M.TOTAL; checked = 0; ui.say(`${M.TOTAL} minutes, ${M.full} marks. Where does the time go?`); }
  function work(ui, i) {
    const q = M.PAPER[i], t = Math.min(2, left, q.need - spent[i]);
    if (t <= 0) return ui.say(left <= 0 ? "Time is up." : `${LETTERS[i]} is finished.`);
    const before = M.earned(q, spent[i]);
    spent[i] += t;
    left -= t;
    const got = M.earned(q, spent[i]) - before;
    ui.say(spent[i] >= q.need ? `${LETTERS[i]} finished.` : `${t} more ${t === 1 ? "minute" : "minutes"} on ${LETTERS[i]}: ${got} more ${got === 1 ? "mark" : "marks"}.${ui.step >= 1 && spent[i] > M.share(q) ? " Past its share: skip and come back." : ""}`);
    if (left <= 0) {
      best = Math.max(best ?? 0, now());
      ui.say(`Time. ${now()} of ${M.full} marks.`);
      ui.done();
    }
    ui.rebuild();
  }
  function run(ui, name) {
    const r = M.plan(name);
    spent = [...r.spent]; left = r.left; checked = r.checked;
    best = Math.max(best ?? 0, r.score);
    ui.say(name === "order" ? `In order, finishing each: ${r.score} of ${M.full}. The sticking one ate the time.` : `Quick marks first, then check: ${r.score} of ${M.full}.`);
    ui.rebuild();
  }

  SimSteps({
    about: "Six exam questions with their marks, the minutes spent on each, the time left, and the marks earned.",
    steps: [
      { task: "Tap a question to work on it for 2 minutes." },
      { task: "Each now shows its share of the time. Skip and come back." },
      { task: "Keep some minutes to check for slips." },
      { task: "Beat the two plans with your own.", name: "Everything", all: true },
    ],
    view: () => [340, 276],
    reset(ui) { fresh(ui); },
    controls(ui) {
      M.PAPER.forEach((q, i) => ui.button(`${LETTERS[i]} (${q.marks})`, () => work(ui, i), { key: `q${i}` }));
      if (ui.has(2)) ui.button("Check answers", () => {
        const found = M.slips(spent);
        if (left < 2) return ui.say("No time left to check.");
        left -= 2;
        if (checked < found) { checked++; ui.say("Found a slip: 1 mark back."); } else ui.say("No slip found this time.");
        if (ui.step === 2) ui.done();
        ui.rebuild();
      }, { key: "check" });
      if (ui.step === 3) {
        ui.button("Plan: in order", () => run(ui, "order"), { key: "order" });
        ui.button("Plan: quick first", () => run(ui, "quick"), { key: "quick" });
      }
      ui.button("Start over", () => { fresh(ui); ui.rebuild(); }, { key: "over" });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      text(g, `${left} min left`, 12, 24, left ? Chalk.chalk : Chalk.pink, 16, "left");
      text(g, `${now()} / ${M.full} marks`, 328, 24, Chalk.green, 16, "right");
      const x = 52, unit = 13;
      M.PAPER.forEach((q, i) => {
        const y = 48 + i * 34;
        text(g, LETTERS[i], 16, y + 14, Chalk.chalk, 15);
        text(g, `${q.marks}m`, 38, y + 14, Chalk.dim, 11);
        g.fillStyle = Chalk.grid;
        g.fillRect(x, y, q.need * unit, 20);
        g.fillStyle = spent[i] >= q.need ? Chalk.green : Chalk.blue;
        g.fillRect(x, y, spent[i] * unit, 20);
        if (ui.step >= 1) {
          g.fillStyle = Chalk.yellow;
          g.fillRect(x + M.share(q) * unit - 1, y - 3, 3, 26);
        }
        text(g, `${M.earned(q, spent[i])}`, 322, y + 15, Chalk.chalk, 13);
      });
      text(g, best === null ? "bar length: minutes a full answer takes" : `your paper's best so far: ${best}`, 170, 264, Chalk.dim, 12);
    },
  });
})();
