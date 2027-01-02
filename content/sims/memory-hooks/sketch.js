// Make it stick: take in a list plainly, by a walk, or by a story; do something else; then tap it back in order.

(() => {
  const M = HookModel;
  const { text } = Draw;
  const WAYS = [["plain", "Just read"], ["walk", "Walk"], ["story", "Story"]];
  let way = "plain", length = 6, turn = 0, phase = "ready", at = 0, which = [], answer = [], sums = [], results = [];
  const list = () => M.LISTS[turn % M.LISTS.length].slice(0, length);

  function ready(ui, say = "Press Start when you are ready.") { phase = "ready"; at = 0; which = []; answer = []; ui.say(say); ui.rebuild(); }
  function show(ui) {
    const words = list();
    if (way === "plain") ui.say("Read the words in order. Then press Hide.");
    else if (way === "walk") ui.say(`Stop ${at + 1}, the ${M.STOPS[at][0]}. See it happen.`);
    else ui.say("Play each line in your head like a film.");
    ui.rebuild();
    return words;
  }
  // A few small sums, so the list has to come back from memory
  function distract(ui) {
    phase = "sums";
    sums = [[7, 5], [9, 6], [8, 4]];
    ui.say("Something else first: three sums.");
    ui.rebuild();
  }

  SimSteps({
    about: "A list of words shown plainly, along a walk through a house, or as a story, and then recalled in order.",
    steps: [
      { task: "Read the list once. How much comes back?" },
      { task: "Walk it: one odd picture at each stop of a house." },
      { task: "Chain it into one story." },
      { task: "Longer lists too. Where does each way break?", name: "Everything", all: true },
    ],
    view: (ui) => [340, ui.step === 3 ? 330 : 268],
    reset(ui) {
      way = ["plain", "walk", "story", "walk"][ui.step]; length = 6; turn = ui.step;
      phase = "ready"; at = 0; which = []; answer = [];
      ui.say("Press Start when you are ready.");
    },
    controls(ui) {
      if (ui.step === 3) {
        WAYS.forEach(([id, name]) => ui.button(name, () => { way = id; turn++; ready(ui); }, { on: way === id, key: id }));
        if (phase === "ready" || phase === "done") SimKit.slider(ui.controls, { label: "Words", min: 4, max: 9, step: 1, value: length, digits: 0, onChange: (v) => { length = v; if (phase === "done") ready(ui); } });
      }
      if (phase === "ready") ui.button("Start", () => { phase = "study"; show(ui); }, { key: "go" });
      if (phase === "study") {
        const last = way === "plain" || at >= length - (way === "walk" ? 1 : 2);
        if (way !== "plain") ui.button("Other picture", () => { which[at] = (which[at] ?? 0) + 1; ui.rebuild(); }, { key: "other" });
        ui.button(last ? "Hide" : "Next", () => { if (last) return distract(ui); at++; show(ui); }, { key: "go" });
      }
      if (phase === "sums") {
        const [a, b] = sums[0];
        [a + b - 1, a + b, a + b + 2].forEach((n) => ui.button(String(n), () => {
          if (n !== a + b) return ui.say("Try again.");
          sums.shift();
          if (!sums.length) { phase = "recall"; ui.say("Now tap the words in order."); }
          ui.rebuild();
        }, { key: `sum-${n}` }));
      }
      if (phase === "recall") M.mixed(list()).forEach((w) => ui.button(w, () => {
        if (answer.includes(w)) return;
        answer.push(w);
        if (answer.length === length) {
          phase = "done";
          const right = M.score(list(), answer);
          results = [...results, { way, right, length }].slice(-4);
          ui.say(`${right} of ${length} in their places. ${right === length ? "All of it." : "Try a new list another way and compare."}`);
          ui.done();
        }
        ui.rebuild();
      }, { on: answer.includes(w), key: w }));
      if (phase === "done") ui.button("New list", () => { turn++; ready(ui); }, { key: "go" });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const words = list(), row = Math.min(26, 220 / length);
      const line = (words, y, color, size = 14) => text(g, words, 170, y, color, size);
      if (phase === "ready") {
        line(`${length} words`, 110, Chalk.chalk, 22);
        line(WAYS.find(([id]) => id === way)[1], 142, Chalk.blue);
      } else if (phase === "study" && way === "plain") {
        words.forEach((w, i) => line(`${i + 1}. ${w}`, 32 + i * row, Chalk.chalk, 15));
      } else if (phase === "study") {
        const said = way === "walk" ? M.picture(at, words[at], which[at]) : M.link(words[at], words[at + 1], at, which[at]);
        line(way === "walk" ? M.STOPS[at][0] : `${at + 1} of ${length - 1}`, 34, Chalk.dim, 13);
        line(way === "walk" ? words[at] : `${words[at]} → ${words[at + 1]}`, 88, Chalk.yellow, 28);
        const parts = said.split(" "), lines = [""];
        for (const part of parts) (lines.at(-1) + part).length > 36 ? lines.push(`${part} `) : (lines[lines.length - 1] += `${part} `);
        lines.forEach((l, i) => line(l.trim(), 140 + i * 24, Chalk.chalk, 16));
        for (let i = 0; i < (way === "walk" ? length : length - 1); i++) Draw.dot(g, 170 + (i - (length - 1) / 2) * 18, 236, 5, i <= at ? Chalk.blue : Chalk.grid);
      } else if (phase === "sums") {
        line(`${sums[0][0]} + ${sums[0][1]} = ?`, 130, Chalk.chalk, 30);
      } else {
        words.forEach((w, i) => {
          const y = 28 + i * row, mine = answer[i], done = phase === "done";
          text(g, way === "walk" ? `${M.STOPS[i][0]}:` : `${i + 1}.`, 130, y, Chalk.dim, 13, "right");
          text(g, mine ?? "…", 142, y, !done ? Chalk.chalk : mine === w ? Chalk.green : Chalk.pink, 15, "left");
          if (done && mine !== w) text(g, w, 250, y, Chalk.dim, 13, "left");
        });
      }
      if (ui.step === 3) results.forEach((r, i) => {
        const y = 270 + i * 16;
        text(g, WAYS.find(([id]) => id === r.way)[1], 84, y, Chalk.dim, 11, "right");
        g.fillStyle = Chalk.blue;
        g.fillRect(92, y - 9, (r.right / r.length) * 170, 10);
        text(g, `${r.right}/${r.length}`, 272, y, Chalk.dim, 11, "left");
      });
    },
  });
})();
