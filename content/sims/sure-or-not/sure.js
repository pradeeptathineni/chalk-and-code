// sure-or-not/sure.js - "Sure or not" on the page: a guess, twelve statements, and the result. The statements and sums are in model.js.

(() => {
  const { h, keeper } = SafeKit, S = SureModel;
  const $ = (id) => document.getElementById(id);
  let seed = (Date.now() % 100000) + 1, seen = [], set = [], at = 0, guess = 8, said = null, answers = [], stage = "ready", log = [];

  const keep = keeper({ name: "Sure or not", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state, text) => { const kept = S.cleanLog(text); if (kept.length) { log = kept; if (stage === "ready") draw(); } } });

  const begin = () => { set = S.round(seed, seen); seed += 1; at = 0; said = null; answers = []; stage = "play"; draw(); $("say-true")?.focus(); };
  function sure(level) {
    answers.push({ id: set[at].id, said, sure: level });
    said = null;
    at += 1;
    if (at >= set.length) {
      stage = "done";
      seen = [...seen, ...set.map((s) => s.id)].slice(-24);
      log = [...log, S.line(log.length + 1, guess, S.result(answers))].slice(-S.MOST);
      keep.keep({ rounds: log.length }, log.join("\n"));
    }
    draw();
    (stage === "done" ? $("again") : $("say-true"))?.focus();
  }

  // Felt sure against right, one pair of bars for each round kept
  function history() {
    const rounds = log.map((l) => /Felt (\d+)% sure, right (\d+)%/.exec(l)).filter(Boolean).map((m) => [Number(m[1]), Number(m[2])]);
    if (rounds.length < 2) return null;
    const bar = (pct, label, dim) => h("div", { class: "meter", role: "img", "aria-label": `${label} ${pct}%` }, h("span", { style: `inline-size:${pct}%;${dim ? "opacity:0.5" : ""}` }));
    return h("div", { class: "card" }, h("h3", {}, "Your gap, round by round"), h("p", { class: "small" }, "Faded bar: how sure you felt. Solid bar: how often you were right."),
      h("div", { class: "stack" }, rounds.slice(-6).map(([felt, right], i, all) => h("div", { class: "level" }, h("span", { class: "small" }, `Round ${rounds.length - all.length + i + 1}: felt ${felt}%, right ${right}%`), bar(felt, "felt sure", true), bar(right, "right", false)))));
  }

  function draw() {
    const stageEl = $("stage");
    const put = (...kids) => stageEl.replaceChildren(...kids.flat().filter(Boolean)); // a missing part is left out, never printed as "null"
    if (stage === "ready") {
      put(
        h("label", { class: "field" }, `Before you start: how many of the ${S.SIZE} will you get right?`, h("select", { id: "guess", onchange: (e) => { guess = Number(e.target.value); } }, Array.from({ length: S.SIZE + 1 }, (_, n) => h("option", { value: String(n), selected: n === guess }, String(n))))),
        h("button", { type: "button", class: "primary", id: "start", onclick: begin }, "Start"),
        log.length ? h("div", { class: "card" }, h("h3", {}, "Your rounds so far"), h("ul", { class: "plain", id: "log" }, log.map((l) => h("li", { class: "small" }, l)))) : null);
      return;
    }
    if (stage === "play") {
      put(h("p", { class: "small", id: "count" }, `Statement ${at + 1} of ${set.length}`), h("p", { class: "ask", id: "statement" }, set[at].words),
        said === null
          ? h("div", { class: "two", role: "group", "aria-label": "Your answer" }, h("button", { type: "button", id: "say-true", onclick: () => { said = true; draw(); $("sure-75")?.focus(); } }, "True"), h("button", { type: "button", id: "say-false", onclick: () => { said = false; draw(); $("sure-75")?.focus(); } }, "False"))
          : h("div", { class: "stack" }, h("p", {}, `You said ${said ? "true" : "false"}. How sure are you?`),
            h("div", { class: "three", role: "group", "aria-label": "How sure" }, S.LEVELS.map((l) => h("button", { type: "button", id: `sure-${l.id}`, onclick: () => sure(l.id) }, l.name))),
            h("button", { type: "button", id: "back", onclick: () => { said = null; draw(); $("say-true")?.focus(); } }, "Change my answer")),
        h("p", { class: "small" }, "A guess: it could go either way. Fairly sure: you'd bet on it, but not much. Certain: you'd be shocked to be wrong. Answers come at the end."));
      return;
    }
    const r = S.result(answers);
    put(h("h2", {}, "How it went"),
      h("p", { id: "score" }, h("b", {}, `${r.right} of ${r.of} right.`), ` You guessed ${guess}.`),
      h("p", { id: "verdict" }, S.verdict(r)),
      h("div", { class: "stack", id: "levels" }, r.levels.map((l) => h("div", { class: "level" }, h("span", {}, h("b", {}, l.name), l.said ? `: right ${l.right} of ${l.said}` : ": not used"), l.said ? h("span", { class: "small" }, `${l.pct}% right`) : null,
        l.said ? h("div", { class: "meter", role: "img", "aria-label": `${l.pct}% right` }, h("span", { style: `inline-size:${l.pct}%` })) : null))),
      h("p", { class: "small" }, "If your feeling matched your knowledge, a guess would be right about half the time, fairly sure about three times in four, and certain every time."),
      r.sureWrong.length ? h("div", { class: "card" }, h("h3", {}, `Certain, and wrong (${r.sureWrong.length})`), h("p", { class: "small" }, "These are the ones worth most. You would never have checked them."),
        h("ul", { class: "plain missed", id: "sure-wrong" }, r.sureWrong.map((s) => h("li", {}, h("b", {}, s.words), " ", h("span", { class: "mark bad" }, s.truth ? "True." : "False."), ` ${s.why}`)))) : h("p", { class: "good", id: "none-wrong" }, "Nothing you were certain of was wrong."),
      r.wrong.length > r.sureWrong.length ? h("div", { class: "card" }, h("h3", {}, "The other misses"), h("ul", { class: "plain missed" }, r.wrong.filter((s) => !r.sureWrong.includes(s)).map((s) => h("li", {}, h("b", {}, s.words), " ", h("span", { class: "mark" }, s.truth ? "True." : "False."), ` ${s.why}`)))) : null,
      history(),
      h("p", { class: "small" }, "Twelve statements is a small sample. Play three rounds before you trust the pattern."),
      h("button", { type: "button", class: "primary", id: "again", onclick: () => { stage = "ready"; draw(); $("start")?.focus(); } }, "Another round"));
  }
  draw();
})();
