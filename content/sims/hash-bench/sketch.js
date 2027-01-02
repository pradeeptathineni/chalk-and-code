// Fingerprints for words: tap letters to make a word and watch its fingerprint change. No typing: letters are tapped,
// so nobody is tempted to put a real password in.

(() => {
  const M = HashModel;
  const { text } = Draw;
  const LETTERS = "abcdefghijklmnopqrstuvwxyz";
  let word = "cat", before = "", salted = false;
  const found = new Set();

  const group = (hex) => hex.slice(0, 32).replace(/(.{8})/g, "$1 ").trim();

  function tell(ui) {
    if (ui.step === 3) return ui.say(salted ? "Each account has its own salt, so one password gives two different fingerprints." : "Same password, same fingerprint. A thief sees at once who shares one.");
    if (!word) return ui.say("No letters yet.");
    if (ui.step === 1 && word !== "dog" && M.toy(word) === M.toy("dog")) {
      found.add(word);
      ui.done();
      return ui.say(`Collision: "${word}" and "dog" both give ${M.toy("dog")}. Found ${found.size} so far.`);
    }
    if (ui.step === 2 || ui.step === 4) return ui.say(before ? `One letter changed ${M.changed(M.sha256(word), M.sha256(before))} of the 256 bits.` : "Change one letter and count what changes.");
    ui.say(`"${word}" gives ${M.toy(word)}.${before && M.toy(before) === M.toy(word) && before !== word ? ` So did "${before}".` : ""}`);
  }

  function set(ui, next) {
    before = word;
    word = next;
    tell(ui);
    ui.rebuild();
    if (ui.step === 0 && word !== "cat") ui.done();
    if (ui.step === 2 && before) ui.done();
  }

  SimSteps({
    about: "A word, each letter's number, their sum, and the fingerprint made from them.",
    steps: [
      { task: "Tap letters to change the word. Can two words share a fingerprint? Try the same letters in another order." },
      { task: "This toy keeps one digit. Find words with the same fingerprint as dog." },
      { task: "A real one, SHA-256. Change one letter. How much of the fingerprint moves?" },
      { task: "A site stores fingerprints, not passwords. Two people pick the same one. Then add salt." },
      { task: "Everything together: both hashes, side by side.", name: "Everything", all: true },
    ],
    view: () => [340, 190],
    reset(ui) {
      word = "cat";
      before = "";
      salted = false;
      found.clear();
      tell(ui);
    },
    controls(ui) {
      if (ui.step === 3) {
        ui.button(salted ? "Take the salt away" : "Add salt", () => { salted = !salted; tell(ui); ui.rebuild(); if (salted) ui.done(); }, { key: "salt" }).classList.add("primary");
        return;
      }
      ui.button("Rub out a letter", () => set(ui, word.slice(0, -1)), { key: "back" });
      ui.button("Turn it round", () => set(ui, [...word].reverse().join("")), { key: "turn" });
      ui.button("Capital first", () => set(ui, word && (word[0] === word[0].toUpperCase() ? word[0].toLowerCase() : word[0].toUpperCase()) + word.slice(1)), { key: "cap" });
      const keys = ui.controls.appendChild(Object.assign(document.createElement("div"), { className: "buttons" }));
      keys.setAttribute("role", "group");
      keys.setAttribute("aria-label", "Add a letter");
      keys.style.cssText = "display:grid;grid-template-columns:repeat(7,1fr);gap:4px;width:100%;flex:1 1 100%";
      for (const c of LETTERS) {
        const b = SimKit.button(keys, { label: c, onClick: () => { if (word.length < 8) set(ui, word + c); ui.controls.querySelector(`[data-letter="${c}"]`)?.focus(); } });
        b.dataset.letter = c;
        b.style.cssText = "min-width:0;padding:6px 0";
      }
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      if (ui.step === 3) {
        ["Ana", "Ben"].forEach((name, i) => {
          const y = 36 + i * 84, salt = salted ? ["q7x2", "m0fk"][i] : "";
          text(g, `${name}'s password: sunshine`, 12, y, Chalk.chalk, 13, "left");
          text(g, salted ? `salt: ${salt}` : "no salt", 12, y + 20, salted ? Chalk.blue : Chalk.dim, 12, "left");
          g.font = "600 12px monospace";
          g.textAlign = "left";
          g.fillStyle = salted ? Chalk.green : Chalk.pink;
          g.fillText(group(M.sha256(salt + "sunshine")), 12, y + 42);
        });
        return;
      }
      const letters = [...word];
      letters.forEach((c, i) => {
        const x = 26 + i * 40, n = c.toLowerCase().charCodeAt(0) - 96;
        g.strokeStyle = Chalk.blue;
        g.lineWidth = 2;
        g.beginPath(); g.roundRect(x - 16, 10, 32, 34, 6); g.stroke();
        text(g, c, x, 33, Chalk.chalk, 18);
        if (ui.step !== 2) text(g, String(n), x, 60, Chalk.dim, 12);
      });
      if (ui.step !== 2 && letters.length) {
        const sum = letters.reduce((a, c) => a + c.toLowerCase().charCodeAt(0) - 96, 0);
        text(g, `sum ${sum}, keep the last digit`, 12, 88, Chalk.chalk, 13, "left");
        text(g, String(M.toy(word)), 320, 94, Chalk.yellow, 30, "right");
        if (ui.step === 1) text(g, `dog gives ${M.toy("dog")}`, 12, 108, Chalk.blue, 13, "left");
      }
      if (ui.step === 2 || ui.step === 4) {
        const now = M.sha256(word), was = before ? M.sha256(before) : "";
        text(g, "SHA-256, first half", 12, 128, Chalk.dim, 12, "left");
        g.font = "600 13px monospace";
        g.textAlign = "left";
        [...now.slice(0, 32)].forEach((c, i) => {
          g.fillStyle = was && was[i] !== c ? Chalk.yellow : Chalk.chalk;
          g.fillText(c, 12 + (i % 16) * 20, 152 + Math.floor(i / 16) * 22);
        });
      }
    },
  });
})();
