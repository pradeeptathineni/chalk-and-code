// code-breaker/break.js - The code breaker on the page: slide a chart of everyday English under a coded note's letter counts until they fit, then break a swapped-letter code by pressing letters. The rules are in model.js.

(() => {
  const { h } = SafeKit, M = CodeModel;
  const $ = (id) => document.getElementById(id);
  const ask = new URLSearchParams(location.search);
  const TABS = [{ id: "shift", name: "Slide to fit" }, { id: "swap", name: "Swapped letters" }];
  let tab = ask.get("mode") === "swap" ? "swap" : "shift";
  const whole = (name, most) => { const n = Number.parseInt(ask.get(name) || "", 10); return Number.isInteger(n) && n >= 0 && n <= most ? n : null; };

  // ---- Slide to fit: which note is on show (the last one is the long-key note), and how far the English chart has been slid
  const LONG = M.NOTES.length;
  let note = (whole("note", LONG + 1) || 1) - 1, key = whole("key", 25) || 0;
  const coded = () => (note === LONG ? M.longKey(M.NOTES[LONG - 1].plain) : M.shift(M.NOTES[note].plain, M.NOTES[note].key));

  // One chart of 26 columns. names are the letters under the bars, shares the bar heights (any unit), onPress makes the columns buttons.
  // floor is the least value that counts as a full-height bar, so a note with no tall pile draws low bars and not a stretched copy of them.
  function chart(kind, label, names, shares, onPress, floor = 0) {
    const most = Math.max(...shares, 1e-9), full = Math.max(most, floor);
    return h("div", { class: `chart ${kind}`, role: "group", "aria-label": label }, names.map((name, i) => {
      const inside = [h("span", { class: "bar", style: `block-size:${Math.round((shares[i] / full) * 60)}px` }), h("span", { class: "name" }, name)];
      const top = shares[i] === most ? " top" : "";
      return onPress ? h("button", { type: "button", class: `col${top}`, "aria-label": `${name}, ${shares[i]} times`, onclick: () => onPress(i) }, inside) : h("div", { class: `col${top}` }, inside);
    }));
  }
  function drawShift() {
    const text = coded(), count = M.counts(text), read = M.shift(text, -key);
    const right = note < LONG && key === M.NOTES[note].key;
    // Under coded letter c sits the plain letter it would be with this key, so a good fit puts tall bars over tall bars
    const under = M.LETTERS.map((_, c) => (c - key + 26) % 26);
    const slide = (by) => { key = (key + by + 26) % 26; draw(); };
    return [
      h("div", { class: "row" },
        h("p", {}, h("strong", {}, note === LONG ? "Long-key note" : `Note ${note + 1} of ${LONG}`), `, ${M.total(count)} letters`),
        h("button", { type: "button", onclick: () => { note = (note + 1) % (LONG + 1); key = 0; draw(); } }, "Next note")),
      note === LONG ? h("p", { class: "small" }, "This is note 6 again, locked another way: every letter gets its own shift, from a key as long as the note. Try to make the charts fit.") : null,
      h("div", { class: "card" }, h("h2", {}, "The coded note"), h("pre", { class: "note" }, text)),
      h("div", { class: "card" },
        h("h2", {}, "Letters in the coded note"), h("p", { class: "small" }, "Press a bar to say \"this letter is really E\", or drag the lower chart along."),
        // A full-height bar is at least E's share of everyday English, so the long-key note's flat counts look flat beside the chart below
        chart("coded", "Letters in the coded note", M.LETTERS, count, (c) => { key = (c - 4 + 26) % 26; draw(); }, (Math.max(...M.ENGLISH) / 100) * M.total(count)),
        h("h2", {}, "Letters in everyday English"),
        chart("usual", "Letters in everyday English, slid along", under.map((p) => M.LETTERS[p]), under.map((p) => M.ENGLISH[p])),
        h("div", { class: "slide" },
          h("button", { type: "button", onclick: () => slide(-1) }, "Slide left"),
          h("p", { id: "key" }, `Key ${key}: ${M.LETTERS[key]} is really A`),
          h("button", { type: "button", onclick: () => slide(1) }, "Slide right"))),
      h("div", { class: "card" }, h("h2", {}, `Read with key ${key}`), h("pre", { class: "note", id: "read" }, read),
        right ? h("p", { class: "good" }, `It reads. Every letter was moved ${key} places along the alphabet.`) : null),
    ];
  }

  // ---- Swapped letters: the puzzle on show, the guess so far, the coded letter picked, and how many letters were given away
  let puzzleAt = (whole("note", M.PUZZLES.length) || 1) - 1, game = null;
  function start() {
    const z = M.puzzle(puzzleAt);
    game = { ...z, guess: ask.get("solve") === "1" ? { ...z.answer } : {}, picked: null, word: -1, given: 0, said: "" };
  }
  start();
  function drawSwap() {
    const g = game, count = M.counts(g.cipher), clue = M.clues(g.cipher), state = M.mark(g.cipher, g.answer, g.guess);
    const used = new Set(Object.values(g.guess));
    const put = (plain) => {
            // One plain letter can sit under only one coded letter: placing it again moves it
      for (const [c, p] of Object.entries(g.guess)) if (p === plain) delete g.guess[c];
      g.guess[g.picked] = plain; g.said = ""; draw();
    };
    // The letter pad opens right under the word that was pressed, so a phone never has to scroll between the note and the pad
    const pad = () => h("div", { class: "pad", role: "group", "aria-label": `Coded ${g.picked} is really` },
      h("p", { class: "ask" }, `Coded ${g.picked} is really\u2026`),
      M.LETTERS.map((p) => h("button", { type: "button", class: used.has(p) ? "used" : "", "aria-label": used.has(p) ? `${p}, already placed` : p, onclick: () => put(p) }, p)));
    const cells = g.cipher.split(" ").flatMap((word, w) => [h("span", { class: "word" }, [...word].map((ch) => (ch >= "A" && ch <= "Z"
      ? h("button", { type: "button", class: `cell${g.picked === ch ? " picked" : ""}`, "aria-pressed": g.picked === ch ? "true" : "false",
        "aria-label": `Coded ${ch}, ${g.guess[ch] ? `read as ${g.guess[ch]}` : "not placed"}`, onclick: () => { g.picked = ch; g.word = w; g.said = ""; draw(); } },
        h("span", { class: "plain" }, g.guess[ch] || "\u00b7"), h("span", { class: "coded" }, ch))
      : h("span", { class: "mark" }, ch)))), g.picked && g.word === w ? pad() : null]);
    return [
      h("div", { class: "row" },
        h("p", {}, h("strong", {}, `Note ${puzzleAt + 1} of ${M.PUZZLES.length}`), `, ${M.total(count)} letters`),
        h("button", { type: "button", onclick: () => { puzzleAt = (puzzleAt + 1) % M.PUZZLES.length; start(); draw(); } }, "Next note")),
      h("div", { class: "card" }, h("h2", {}, "The coded note"),
        h("p", { class: "small" }, "Small letters are the code. Press one, then press what you think it really is. Every copy of it fills in."),
        h("div", { class: "words" }, cells)),
      h("div", { class: "card" },
        h("h2", {}, "Your letters"),
        h("div", { class: "row" },
          h("button", { type: "button", onclick: () => { if (g.picked) delete g.guess[g.picked]; draw(); } }, "Clear this letter"),
          h("button", { type: "button", onclick: () => { g.said = `${state.right} of the ${state.placed} letters you placed are right.`; draw(); } }, "Check my letters"),
          h("button", { type: "button", onclick: () => {
            const ch = M.nextHint(g.cipher, g.answer, g.guess);
            if (ch) { for (const [c, p] of Object.entries(g.guess)) if (p === g.answer[ch]) delete g.guess[c]; g.guess[ch] = g.answer[ch]; g.picked = ch; g.word = g.cipher.split(" ").findIndex((word) => word.includes(ch)); g.given++; g.said = `Coded ${ch} is really ${g.answer[ch]}.`; }
            draw();
          } }, "Give me a letter")),
        g.said ? h("p", { id: "said" }, g.said) : null,
        state.solved ? h("p", { class: "good", id: "solved" }, `Read. You found all ${state.need} letters${g.given ? `, ${g.given} of them given` : " with none given"}. Nobody told you the key.`) : null),
      h("div", { class: "card" }, h("h2", {}, "What to count"),
        h("p", { class: "tally" }, "Coded letters, most common first: ", M.ranked(g.cipher).map((ch) => `${ch} ${count[ch.charCodeAt(0) - 65]}`).join("  ")),
        h("p", { class: "tally" }, "Everyday English, most common first: ", [...M.ORDER.slice(0, 12)].join(" ")),
        h("ul", { class: "plain small" },
          clue.ones.length ? h("li", {}, `One-letter words here: ${clue.ones.join(" and ")}. In English a one-letter word is A or I.`) : null,
          clue.three ? h("li", {}, `${clue.three.word} appears ${clue.three.times} times. The most common three-letter word in English is THE.`) : null,
          clue.doubles.length ? h("li", {}, `Written twice in a row: ${clue.doubles.join(", ")}. Common doubles are LL, EE, SS, OO, and TT.`) : null)),
    ];
  }

  // A finger can drag the everyday-English chart: every column's width moved is one place of the key
  let from = null, pid = 0;
  $("stage").addEventListener("pointerdown", (e) => {
    const chartEl = e.target.closest(".chart.usual");
    if (!chartEl) return;
    from = { x: e.clientX, key, step: chartEl.getBoundingClientRect().width / 26 };
    pid = e.pointerId;
    $("stage").setPointerCapture(pid);
  });
  $("stage").addEventListener("pointermove", (e) => {
    if (!from || e.pointerId !== pid) return;
    // Dragging the chart right lays its letters under later coded letters, which is a larger key
    const next = (((from.key + Math.round((e.clientX - from.x) / from.step)) % 26) + 26) % 26;
    if (next !== key) { key = next; draw(); }
  });
  for (const name of ["pointerup", "pointercancel"]) $("stage").addEventListener(name, () => (from = null));

  function draw() {
    $("tabs").replaceChildren(...TABS.map((t) => h("button", { type: "button", "aria-pressed": tab === t.id ? "true" : "false", onclick: () => { tab = t.id; draw(); } }, t.name)));
    // Keep the pressed thing in reach after the page is drawn again
    const held = document.activeElement && document.activeElement.textContent;
    $("stage").replaceChildren(...(tab === "shift" ? drawShift() : drawSwap()).filter(Boolean));
    if (held) { const again = $("stage").querySelector(".pad button, .cell.picked") && tab === "swap" ? $("stage").querySelector(".cell.picked") : [...$("stage").querySelectorAll("button")].find((b) => b.textContent === held); if (again) again.focus({ preventScroll: true }); }
  }
  draw();
})();
