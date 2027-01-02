// How it catches on: start something in one dot and watch how far it gets. Change the chance it passes, how many each one
// meets, whether they meet neighbors or anyone, and how many cannot catch it.

(() => {
  const M = SpreadModel;
  const { text, dot } = Draw;
  const CELL = 20, GAP = 0.6;
  let f, passes, clock, chance, meets, anyone, safe, cursor, seed = 3, begun, ui_;

  const where = (i) => [CELL / 2 + (i % M.COLS) * CELL, CELL / 2 + Math.floor(i / M.COLS) * CELL];
  const options = () => ({ chance: chance / 100, meets, anyone, safe: safe / 100 });

  function fresh(ui) {
    f = M.field({ safe: safe / 100, seed });
    passes = []; clock = 0; begun = false;
    ui.say("Tap any dot to start it there.");
  }

  function begin(ui, i) {
    if (f.state[i] === M.SAFE) return ui.say("That one cannot catch it. Pick another.");
    if (f.state.some((s) => s === M.HAD) && !f.state.includes(M.HAS)) { f = M.field({ safe: safe / 100, seed }); passes = []; }
    M.start(f, i);
    begun = true; clock = 0;
    ui.say("Started. Each one who has it tries the others once.");
  }

  function finished(ui) {
    const n = M.reached(f), could = M.N - M.count(f, M.SAFE);
    const big = n * 2 > could;
    ui.say(`${big ? "It took over" : n <= could / 10 ? "It fizzled out" : "It spread a while, then stopped"}: ${n} of ${could} reached in ${f.day} day${f.day === 1 ? "" : "s"}.`);
    if (ui.step === 0 && big) ui.done();
    if (ui.step === 1 && meets === 8) ui.done();
    if (ui.step === 2 && anyone) ui.done();
    if (ui.step === 3 && safe > 0 && !big) ui.done();
  }

  SimSteps({
    about: "A field of 255 dots. Start something in one and watch which others catch it, day by day. Arrow keys move the pointer and Enter starts it.",
    start: Number(new URLSearchParams(location.search).get("step")) || 0,
    steps: [
      { task: "Find the smallest chance of passing it on that still lets it take over." },
      { task: "Let each one meet 8 instead of 4. Does the chance you found still matter?" },
      { task: "Let them meet anyone, not only neighbors. Same number of meetings. What changes?" },
      { task: "Some cannot catch it. How many does it take to protect the rest?" },
      { task: "Everything together. Find settings where it usually dies, then try it 100 times.", name: "Everything", all: true },
    ],
    view: () => [M.COLS * CELL, M.ROWS * CELL + 26],
    reset(ui) {
      ui_ = ui;
      chance = 30; meets = 4; anyone = false; safe = 0;
      cursor = Math.floor(M.N / 2);
      fresh(ui);
    },
    controls(ui) {
      const change = (words) => { fresh(ui); if (words) ui.say(words); ui.rebuild(); };
      ui.button("Start in the middle", () => begin(ui, Math.floor(M.N / 2)), { key: "middle" });
      ui.time();
      if (ui.has(1)) {
        ui.button("Meets 4", () => { meets = 4; change(); }, { on: meets === 4, key: "four" });
        ui.button("Meets 8", () => { meets = 8; change(); }, { on: meets === 8, key: "eight" });
      }
      if (ui.has(2)) {
        ui.button("Neighbors", () => { anyone = false; change("Each one meets only the dots next to it."); }, { on: !anyone, key: "near" });
        ui.button("Anyone", () => { anyone = true; change("Each one meets dots picked at random from the whole field."); }, { on: anyone, key: "any" });
      }
      if (ui.has(4)) ui.button("Try it 100 times", () => {
        const n = M.tries(options(), 100, seed);
        ui.say(`Out of 100 starts in the middle, it took over ${n} times.`);
        ui.done();
      }, { key: "tries" });
      SimKit.slider(ui.controls, { label: "Chance it passes", min: 0, max: 100, step: 5, value: chance, unit: "%", digits: 0, onChange: (v) => { chance = v; } });
      if (ui.has(3)) SimKit.slider(ui.controls, { label: "Cannot catch it", min: 0, max: 90, step: 5, value: safe, unit: "%", digits: 0, onChange: (v) => { safe = v; fresh(ui); } });
    },
    key(ui, key) {
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -M.COLS, ArrowDown: M.COLS };
      if (moves[key]) { cursor = (cursor + moves[key] + M.N) % M.N; ui.say(`Row ${Math.floor(cursor / M.COLS) + 1}, place ${(cursor % M.COLS) + 1}.`); return true; }
      if (key !== "Enter" && key !== " ") return false;
      begin(ui, cursor);
      return true;
    },
    tick(ui, dt) {
      if (!f.state.includes(M.HAS)) return;
      clock += dt;
      if (clock < GAP) return;
      clock = 0;
      passes = M.day(f, options());
      if (!f.state.includes(M.HAS)) { passes = []; finished(ui); }
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.lineWidth = 1.5; g.strokeStyle = Chalk.pink; g.globalAlpha = 0.5;
      for (const [a, b] of passes) { g.beginPath(); g.moveTo(...where(a)); g.lineTo(...where(b)); g.stroke(); }
      g.globalAlpha = 1;
      f.state.forEach((s, i) => {
        const [x, y] = where(i);
        if (s === M.SAFE) { g.strokeStyle = Chalk.blue; g.lineWidth = 2; g.strokeRect(x - 5, y - 5, 10, 10); }
        else if (s === M.HAS) dot(g, x, y, 8, Chalk.yellow);
        else if (s === M.HAD) dot(g, x, y, 6, Chalk.pink);
        else dot(g, x, y, 4, Chalk.dim);
      });
      if (document.activeElement?.tagName === "CANVAS") {
        const [x, y] = where(cursor);
        g.strokeStyle = Chalk.chalk; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.stroke();
      }
      text(g, begun ? `Day ${f.day}: ${M.reached(f)} reached` : "Yellow has it now. Pink had it. Squares cannot.", ui.W / 2, ui.H - 8, Chalk.chalk, 12);
    },
  });

  // A tap starts it. A tap is not a drag, so a finger can still scroll the page across the field.
  document.querySelector(".stage").addEventListener("click", (e) => {
    const box = e.target.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) * ui_.W) / box.width / CELL);
    const y = Math.floor(((e.clientY - box.top) * ui_.W) / box.width / CELL);
    if (x >= 0 && x < M.COLS && y >= 0 && y < M.ROWS) begin(ui_, (cursor = y * M.COLS + x));
  });
})();
