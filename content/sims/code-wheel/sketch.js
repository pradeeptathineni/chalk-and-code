// Code wheel: turn the inner ring to set a key, lock a note, open one without being told the key, lock twice, and count the keys friends need.

(() => {
  const M = WheelModel;
  const { text, dot } = Draw;
  const CX = 170, CY = 130, LOCKED = { words: M.shift("SEE YOU BY THE OLD OAK", 11), key: 11 };
  let key = 3, note = 0, second = 0, friends = 4, opening = false, tried = new Set(), from = 0;

  const angle = (pt) => Math.atan2(pt.y - CY, pt.x - CX);
  const turn = (ui, next) => {
    key = ((next % 26) + 26) % 26;
    if (opening) {
      tried.add(key);
      const out = M.shift(LOCKED.words, -key);
      if (key === LOCKED.key) { ui.say(`Key ${key}: ${out}. You broke it with ${tried.size} ${tried.size === 1 ? "try" : "tries"}. There are only 25 useful keys.`); if (ui.step === 1 || ui.step === 3) ui.done(); }
      else ui.say(`Key ${key}: ${out}. Not words yet.`);
      return;
    }
    ui.say(second ? `Locked with ${key}, then with ${second}. That is the same as one shift of ${M.both(key, second)}.` : `Key ${key}: A becomes ${M.shift("A", key)}.`);
    if (ui.step === 0 && key !== 3) ui.done();
  };

  SimSteps({
    about: "Two rings of the alphabet, one inside the other. Turning the inner ring sets which letter stands for which, and a note under the wheel changes with it.",
    steps: [
      { task: "Drag the wheel or press the buttons to set a key. Read your locked note." },
      { task: "A note arrived and you were not told the key. Open it." },
      { task: "Lock a note twice. Is it twice as hard to open?" },
      { task: "Try every key in turn. How many can there be?" },
      { task: "Everything together. Give every pair of friends their own key. How many is that?", name: "Everything", all: true },
    ],
    view: () => [340, 330],
    reset(ui) {
      key = 3; note = 0; second = 0; friends = 4; tried = new Set();
      opening = ui.step === 1 || ui.step === 3;
      if (opening) { key = 0; ui.say(`The note says ${LOCKED.words}.`); } else turn(ui, 3);
    },
    controls(ui) {
      const again = () => ui.rebuild();
      ui.button("Key down", () => turn(ui, key - 1), { key: "down" });
      ui.button("Key up", () => turn(ui, key + 1), { key: "up" }).classList.add("primary");
      if (!opening) M.NOTES.forEach((words, i) => ui.button(words, () => { note = i; again(); }, { on: note === i, key: `note${i}` }));
      if (ui.has(2) && !opening) SimKit.slider(ui.controls, { label: "Second key", min: 0, max: 25, step: 1, value: second, digits: 0, onChange: (v) => { second = v; turn(ui, key); if (ui.step === 2 && v) ui.done(); } });
      if (ui.has(3)) ui.button("Try all 25", () => { opening = true; for (let i = 1; i <= LOCKED.key; i++) tried.add(i); turn(ui, LOCKED.key); again(); });
      if (ui.has(4)) {
        ui.button(opening ? "Write a note" : "Open a locked note", () => { opening = !opening; tried = new Set(); second = 0; turn(ui, opening ? 0 : 3); again(); }, { key: "mode" });
        SimKit.slider(ui.controls, { label: "Friends", min: 2, max: 30, step: 1, value: friends, digits: 0, onChange: (v) => { friends = v; ui.say(`${v} friends need ${M.keys(v)} keys, one for each pair. Handing them all out safely is the hard part.`); } });
      }
    },
    hit: (ui, pt) => Math.hypot(pt.x - CX, pt.y - CY) < 125 && Math.hypot(pt.x - CX, pt.y - CY) > 45,
    down(ui, pt) { from = angle(pt) - (key * Math.PI * 2) / 26; },
    move(ui, pt) { const next = ((Math.round(((angle(pt) - from) * 26) / (Math.PI * 2)) % 26) + 26) % 26; if (next !== key) turn(ui, next); },
    key(ui, k) { if (k !== "ArrowLeft" && k !== "ArrowRight") return false; turn(ui, key + (k === "ArrowRight" ? 1 : -1)); return true; },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.strokeStyle = Chalk.dim;
      g.lineWidth = 1.5;
      for (const r of [122, 100, 78]) { g.beginPath(); g.arc(CX, CY, r, 0, 7); g.stroke(); }
      for (let i = 0; i < 26; i++) {
        const a = (i * Math.PI * 2) / 26 - Math.PI / 2, at = (r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r + 4];
        const plain = String.fromCharCode(65 + i);
        text(g, plain, ...at(111), Chalk.chalk, 13);
        text(g, M.shift(plain, key), ...at(89), Chalk.yellow, 13);
      }
      text(g, `key ${key}`, CX, CY - 4, Chalk.yellow, 20);
      text(g, "outer: plain", CX, CY + 16, Chalk.dim, 11);
      text(g, "inner: locked", CX, CY + 32, Chalk.dim, 11);
      if (ui.has(4) && friends > 1) {
        const shown = Math.min(friends, 30);
        const pts = Array.from({ length: shown }, (_, i) => { const a = (i * Math.PI * 2) / shown; return [38 + Math.cos(a) * 30, 36 + Math.sin(a) * 30]; });
        g.strokeStyle = Chalk.grid;
        g.lineWidth = 0.7;
        for (let i = 0; i < shown; i++) for (let j = i + 1; j < shown; j++) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[j]); g.stroke(); }
        for (const [x, y] of pts) dot(g, x, y, 2.5, Chalk.blue);
        text(g, `${M.keys(friends)} keys`, 38, 82, Chalk.blue, 12);
      }
      if (opening) {
        text(g, LOCKED.words, CX, 278, Chalk.pink, 16);
        text(g, M.shift(LOCKED.words, -key), CX, 304, key === LOCKED.key ? Chalk.green : Chalk.chalk, 16);
        text(g, `keys tried: ${tried.size} of 25`, CX, 324, Chalk.dim, 12);
      } else {
        text(g, M.NOTES[note], CX, 278, Chalk.chalk, 16);
        text(g, M.shift(M.NOTES[note], M.both(key, second)), CX, 304, Chalk.yellow, 16);
        if (second) text(g, `same as key ${M.both(key, second)}`, CX, 324, Chalk.dim, 12);
      }
    },
  });
})();
