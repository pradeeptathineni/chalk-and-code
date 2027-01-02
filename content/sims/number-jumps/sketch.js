// Jumps on a number line: reach the answer in as few jumps as you can.

(() => {
  const M = JumpsModel;
  const { text, dot } = Draw;
  let problem = M.PROBLEMS[0], jumps = [];
  const here = () => jumps.reduce((n, j) => n + j, problem.from);
  const signed = (n) => (n > 0 ? `+${n}` : `−${-n}`);

  function jump(ui, by) {
    if (jumps.length >= 30) return ui.say("That is a long road. Undo, or start over with bigger jumps.");
    jumps.push(by);
    const best = M.fewest(problem.to - problem.from, problem.sizes);
    if (here() !== problem.to) return ui.say(`${signed(by)} takes you to ${here()}. Target: ${problem.to}.`);
    const answer = problem.gap ? `The gap, and the answer, is ${problem.to - problem.from}.` : `The answer is ${problem.to}.`;
    ui.say(`There in ${jumps.length} ${jumps.length === 1 ? "jump" : "jumps"}. ${answer} ${jumps.length === best ? "That is the fewest possible." : `It can be done in ${best}.`}`);
    ui.done();
  }

  function fresh(ui, next) {
    problem = next;
    jumps = [];
    ui.say(`Start at ${problem.from}. Land on ${problem.to}.`);
  }

  SimSteps({
    about: "A number line with the start, the target, and an arc for each jump made.",
    steps: [
      { task: "38 + 25: you are at 38. Reach 63 in as few jumps as you can." },
      { task: "56 + 29, and now you may jump back. Is there a shorter way than tens and ones?" },
      { task: "72 − 48: count up from 48 to 72. What you jumped altogether is the answer." },
      { task: "300 − 298. Count up, and compare with borrowing on paper." },
      { task: "Everything together. New sums, every size of jump.", name: "Everything", all: true },
    ],
    view: () => [340, 220],
    reset(ui) { fresh(ui, M.PROBLEMS[ui.step] ?? M.random()); },
    controls(ui) {
      for (const s of problem.sizes) ui.button(signed(s), () => jump(ui, s), { key: `j${s}` });
      ui.button("Undo", () => { jumps.pop(); ui.say(`Back at ${here()}.`); }, { key: "undo" });
      ui.button("Start over", () => fresh(ui, problem), { key: "over" });
      if (ui.has(4)) ui.button("New sum", () => { fresh(ui, M.random()); ui.rebuild(); }, { key: "new" });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      text(g, problem.words, ui.W / 2, 24, Chalk.chalk, 17);
      text(g, jumps.length ? `${problem.from} ${jumps.map(signed).join(" ")} = ${here()}`.slice(-48) : "no jumps yet", ui.W / 2, 46, Chalk.dim, 12);
      const stops = jumps.reduce((a, j) => [...a, a[a.length - 1] + j], [problem.from]);
      const lo = Math.min(problem.from, problem.to, ...stops), hi = Math.max(problem.from, problem.to, ...stops);
      const pad = Math.max(2, (hi - lo) * 0.06);
      const x = (n) => 24 + ((n - lo + pad) / (hi - lo + 2 * pad)) * 292;
      const y = 160;
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(10, y); g.lineTo(330, y); g.stroke();
      jumps.forEach((j, i) => {
        const a = x(stops[i]), b = x(stops[i + 1]), tall = Math.min(70, 14 + Math.abs(b - a) * 0.5);
        g.strokeStyle = j > 0 ? Chalk.blue : Chalk.pink;
        g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y - tall * 2 + 10, b, y); g.stroke();
      });
      dot(g, x(problem.to), y, 8, Chalk.green);
      dot(g, x(here()), y, 5, Chalk.yellow);
      text(g, `start ${problem.from}`, Math.max(40, Math.min(300, x(problem.from))), y + 24, Chalk.chalk, 12);
      text(g, `target ${problem.to}`, Math.max(40, Math.min(300, x(problem.to))), y + 42, Chalk.green, 12);
    },
  });
})();
