// week-planner/planner.js - The study planner on the page: a week, then the two-week plan in three steps. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, W = WeekModel;
  const $ = (id) => document.getElementById(id);
  const STEPS = [{ id: "week", name: "A week", about: "Plan one week: what you'll study, the free time each day really has, and where each 20-minute block goes. The page reads your plan against five checks." },
    { id: "goal", name: "1 Goal", about: "Choose one hard thing to learn in two weeks, say what you'll be able to do at the end, and split it into pieces." },
    { id: "plan", name: "2 Plan", about: "Give each of the 13 days a job. The page works out how much would be ready on day 14 and how much would still be there a month later, then runs your plan through four bad stretches." },
    { id: "teach", name: "3 Teach", about: "On day 14 you teach it. Get the teaching ready here: one sentence, an example, the common wrong idea, and three questions for your learner." }];
  const asked = new URLSearchParams(location.search).get("step");
  let step = STEPS.some((s) => s.id === asked) ? asked : "week";
  let s = W.fresh(), lostDay = "", trouble = "", note = "";
  const open = { week: "", goal: "", plan: "days", teach: "" };

  const keep = keeper({ name: "Study plan", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { const kept = W.unpack(state); if (!W.empty(kept)) { s = kept; draw(); $("status").textContent = "This is your plan from last time."; } } });
  let timer = 0;
  // Words typed into a box change the checks and the page in place, so the box keeps its cursor. Anything else draws the step again.
  function changed(redraw = true) {
    played = [];
    clearTimeout(timer);
    timer = setTimeout(() => { if (!W.empty(s)) keep.keep(W.pack(s), W.words(s)); }, 1500);
    if (redraw) draw(); else { $("checks")?.replaceWith(checks()); $("words") && ($("words").textContent = W.words(s) || "Nothing written yet."); }
  }

  const fold = (id, title, note2, body) => {
    const shown = open[step] === id;
    return h("section", { class: "card", id: `fold-${id}`, "aria-label": title },
      h("button", { type: "button", class: "fold", "aria-expanded": String(shown), onclick: () => { open[step] = shown ? "" : id; draw(); } }, h("b", {}, title), note2 ? h("span", { class: "small" }, ` ${note2}`) : null),
      shown ? body() : null);
  };
  const pick = (label, id, value, options, onPick) => h("label", { class: "field" }, label, h("select", { id, onchange: (event) => onPick(event.target.value) }, options.map(([v, say]) => h("option", { value: String(v), selected: String(v) === String(value) }, say))));
  const list = () => (step === "week" ? W.weekChecks(s.week) : step === "goal" ? W.goalChecks(s.project) : step === "plan" ? W.planChecks(s.project) : W.teachChecks(s.teach));
  function checks() {
    const all = list(), ok = all.filter((c) => c.ok).length, next = all.find((c) => !c.ok);
    return h("section", { class: "card", id: "checks", "aria-label": "Checks" },
      h("p", { id: "passed" }, h("b", {}, `Checks passed: ${ok} of ${all.length}.`), next ? "" : " This part is ready."),
      h("div", { class: "meter", "aria-hidden": "true" }, h("span", { style: `inline-size:${(100 * ok) / all.length}%` })),
      next ? h("p", { id: "next" }, h("b", {}, "Fix next: "), next.say) : null,
      all.length < 2 ? null : h("ul", { class: "plain checks small", id: "all-checks" }, all.map((c) => h("li", {}, h("span", { class: `mark ${c.ok ? "good" : "bad"}` }, c.ok ? "\u2713" : "\u2717"), h("span", {}, c.say)))));
  }
  const pageFold = () => fold("page", "The page", "your plan in plain words", () => [
    h("pre", { class: "page", id: "words" }, W.words(s) || "Nothing written yet."),
    h("button", { type: "button", id: "copy", onclick: () => { if (keep.framed) keep.keep(W.pack(s), W.words(s), true); else { const a = h("a", { href: URL.createObjectURL(new Blob([W.words(s)], { type: "text/plain" })), download: "study-plan.txt" }); a.click(); } } }, "Keep a copy")]);

  // ---- Playing the week: the plan itself is not changed
  let played = [];
  function play() {
    const w = s.week, d = played.length, last = played[d - 1];
    const roll = () => {
      const surprise = Math.floor(Math.random() * W.SURPRISES.length);
      played.push({ surprise, ...W.playDay(w, d, last ? last.carry : 0, surprise) });
      draw();
      $("play-next")?.focus();
    };
    const total = played.reduce((t, x) => t + x.done, 0), left = last ? last.carry : 0;
    return [
      h("p", { class: "small" }, "Live the week one day at a time. Blocks that don't fit slide to the next day. Your plan stays as you made it."),
      h("ul", { class: "plain", id: "played" }, played.map((x, i) => h("li", {}, h("b", {}, W.DAY_NAMES[i]), `: ${W.SURPRISES[x.surprise].say} ${x.due ? `Done ${x.done} of ${x.due} block${x.due === 1 ? "" : "s"}.` : "Nothing was due."}`, x.carry ? h("span", { class: "bad" }, ` ${x.carry} slide${x.carry === 1 ? "s" : ""} on.`) : null))),
      d < 7 ? h("button", { type: "button", class: "primary", id: "play-next", onclick: roll }, `Live ${W.DAY_NAMES[d]}`)
        : h("p", { id: "play-end", role: "status" }, h("b", {}, `${total} block${total === 1 ? "" : "s"} done. `), left ? h("span", { class: "bad" }, `${left} never found a day. More spare time, or an earlier start, might have saved them.`) : h("span", { class: "good" }, "Nothing was left over.")),
      d ? h("button", { type: "button", id: "play-again", onclick: () => { played = []; draw(); $("play-next")?.focus(); } }, "Start the week again") : null];
  }

  // ---- A week
  function weekStep() {
    const w = s.week, mine = W.named(w);
    const name = h("input", { type: "text", id: "thing", maxlength: "20", autocomplete: "off", placeholder: "Math" });
    const want = h("select", { id: "want", "aria-label": "Blocks this week" }, [1, 2, 3, 4, 5].map((n) => h("option", { value: String(n), selected: n === 3 }, `${n} block${n > 1 ? "s" : ""}`)));
    const add = () => { const words = W.clean(name.value, 20), at = w.things.indexOf(""); note = !words ? "Give it a name first." : at < 0 ? "Four things is the most a week here holds." : w.things.includes(words) ? "That is already on the list." : ""; if (!note) { w.things[at] = words; w.want[at] = Number(want.value); } changed(); $("thing")?.focus(); };
    name.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    const cycle = (i, d) => { w.grid[i][d] = (w.grid[i][d] + 1) % 3; changed(); $(`cell-${i}-${d}`)?.focus(); };
    const lost = lostDay === "" ? null : W.loseDay(w, Number(lostDay));
    return [
      h("div", { class: "card" }, h("h2", {}, "What I'll study"),
        mine.length ? h("ul", { class: "plain", id: "things" }, mine.map(({ name: n, i }) => h("li", { class: "piece" }, h("span", {}, h("b", {}, n), ` ${W.placed(w, i)} of ${w.want[i]} blocks placed`),
          h("button", { type: "button", "aria-label": `Take out ${n}`, onclick: () => { w.things[i] = ""; w.want[i] = 0; w.grid[i] = Array(7).fill(0); changed(); } }, "Take out")))) : null,
        mine.length < W.THINGS ? h("div", { class: "addrow" }, h("label", { class: "field" }, "A subject or task", name), want, h("button", { type: "button", class: "primary", id: "add-thing", onclick: add }, "Add")) : null,
        note ? h("p", { class: "warn small", id: "note", role: "status" }, note) : null),
      h("div", { class: "card" }, h("h2", {}, "Free time each day"), h("p", { class: "small" }, "The minutes you can really give, after school, meals, and everything else. Press a day to change it."),
        h("div", { class: "grid", id: "free" }, W.DAYS.map((day, d) => h("button", { type: "button", class: "free", id: `free-${d}`, "aria-label": `${W.DAY_NAMES[d]}: ${W.FREE[w.free[d]]} minutes free. Press to change.`, onclick: () => { w.free[d] = (w.free[d] + 1) % W.FREE.length; changed(); $(`free-${d}`)?.focus(); } }, day, h("br"), String(W.FREE[w.free[d]]))))),
      mine.length ? h("div", { class: "card" }, h("h2", {}, "Where the blocks go"), h("p", { class: "small" }, `Press a square to put a ${W.BLOCK}-minute block there. Press again for two, and again to clear it.`),
        mine.map(({ name: n, i }) => h("div", { class: "stack" }, h("b", {}, n), h("div", { class: "grid", role: "group", "aria-label": n }, W.DAYS.map((day, d) => h("button", { type: "button", id: `cell-${i}-${d}`, "aria-pressed": String(w.grid[i][d] > 0), "aria-label": `${n}, ${W.DAY_NAMES[d]}: ${w.grid[i][d]} blocks. Press to change.`, onclick: () => cycle(i, d) }, h("span", { class: "small" }, day), h("br"), w.grid[i][d] ? String(w.grid[i][d]) : "\u00b7"))))),
        h("div", { class: "grid", id: "sums", "aria-label": "Minutes planned of minutes free" }, W.DAYS.map((_, d) => { const used = W.dayMinutes(w, d), free = W.FREE[w.free[d]]; return h("span", { class: `sum ${used > free ? "bad" : ""}` }, `${used}/${free}`); })),
        h("p", { class: "small" }, "Under each day: minutes planned / minutes free.")) : null,
      checks(),
      mine.length ? fold("play", "Play the week", "with surprises", play) : null,
      mine.length ? fold("lose", "Lose a day", "does the week still hold?", () => [
        pick("The day that goes wrong", "lost-day", lostDay, [["", "Choose\u2026"], ...W.DAY_NAMES.map((n, d) => [d, n])], (v) => { lostDay = v; draw(); $("lost-day")?.focus(); }),
        lost ? h("p", { id: "lost" }, lost.need === 0 ? "Nothing was planned that day, so nothing is lost." : h("span", {}, h("b", {}, `${lost.need} block${lost.need > 1 ? "s" : ""} lost`), ` (${lost.lost.map((x) => `${x.name} ${x.blocks}`).join(", ")}). `,
          lost.dropped ? h("span", { class: "bad" }, `Later days have room for ${lost.room}. ${lost.dropped} block${lost.dropped > 1 ? "s have" : " has"} nowhere to go.`) : h("span", { class: "good" }, `Later days have room for ${lost.room}. The week holds.`))) : null]) : null,
      pageFold()];
  }

  // ---- Step 1: the goal and its pieces
  function goalStep() {
    const p = s.project;
    const piece = h("input", { type: "text", id: "piece", maxlength: "24", autocomplete: "off", placeholder: "One piece of it" });
    const add = () => { const words = W.clean(piece.value, 24); note = !words ? "Give the piece a name first." : p.pieces.length >= W.PIECES ? "Six pieces is the most. Join two, or choose a smaller hard thing." : p.pieces.includes(words) ? "That piece is already there." : ""; if (!note) p.pieces.push(words); changed(); $("piece")?.focus(); };
    piece.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    return [
      h("label", { class: "field" }, "The one hard thing", h("input", { type: "text", id: "topic", maxlength: "60", autocomplete: "off", value: p.topic, placeholder: "How fractions divide", oninput: (e) => { p.topic = W.clean(e.target.value, 60); changed(false); } })),
      h("label", { class: "field" }, "By day 14 I can\u2026", h("textarea", { id: "goal", maxlength: "120", rows: "2", placeholder: "solve any fraction division and show why the rule works", oninput: (e) => { p.goal = W.clean(e.target.value, 120); changed(false); } }, p.goal)),
      pick("I'll teach it to", "who", p.who, W.WHO.map((who, i) => [i, who]), (v) => { p.who = Number(v); changed(false); }),
      h("div", { class: "card" }, h("h2", {}, "Its pieces, in the order you'd learn them"),
        p.pieces.length ? h("ol", { id: "pieces", style: "margin:0;padding-inline-start:1.4rem;display:grid;gap:6px" }, p.pieces.map((n, i) => h("li", {}, h("span", { class: "piece" }, h("span", {}, n), h("button", { type: "button", "aria-label": `Take out ${n}`, onclick: () => { W.dropPiece(p, i); changed(); } }, "Take out"))))) : h("p", { class: "small" }, "A piece is small enough to learn in one sitting."),
        p.pieces.length < W.PIECES ? h("div", { class: "addrow", style: "grid-template-columns:minmax(0,1fr) auto" }, h("label", { class: "field" }, "A piece", piece), h("button", { type: "button", class: "primary", id: "add-piece", onclick: add }, "Add")) : null,
        note ? h("p", { class: "warn small", id: "note", role: "status" }, note) : null),
      checks(), pageFold()];
  }

  // ---- Step 2: the thirteen days, the two scores, and the bad stretches
  function planStep() {
    const p = s.project, ready = W.readyAll(p), later = W.keepsAll(p);
    if (p.pieces.length < 3) return [checks(), h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "to-goal", onclick: () => { step = "goal"; draw(); } }, "Go to step 1"),
      h("button", { type: "button", id: "example", onclick: () => { s.project = W.example(); changed(); } }, "Try it with an example"))];
    const blank = p.days.every((c) => c === "-");
    const hit = W.TROUBLES.find((t) => t.id === trouble), after = hit ? W.lose(p, hit.lost) : null;
    return [
      h("div", { class: "reads" }, h("div", { class: "card" }, h("span", { class: "small" }, "Ready on day 14"), h("b", { id: "ready" }, `${ready}%`)), h("div", { class: "card" }, h("span", { class: "small" }, "Still there a month later"), h("b", { id: "later" }, `${later}%`))),
      h("p", { class: "small" }, "Both numbers come from the memory lab's model. They compare plans. They don't measure you."),
      fold("days", "The days", p.topic || "", () => [
        blank ? h("button", { type: "button", class: "primary", id: "draft", onclick: () => { p.days = W.draft(p); changed(); } }, "Fill in a first draft") : null,
        h("div", { class: "stack", id: "days" }, p.days.map((code, i) => h("div", { class: "day" }, h("span", {}, `Day ${i + 1}`),
          h("select", { id: `day-${i + 1}`, "aria-label": `Day ${i + 1}`, onchange: (e) => { p.days[i] = e.target.value; changed(); $(`day-${i + 1}`)?.focus(); } }, W.options(p).map((c) => h("option", { value: c, selected: c === code }, W.label(p, c)))),
          h("input", { type: "checkbox", "aria-label": `Day ${i + 1} done`, checked: p.done[i], onchange: (e) => { p.done[i] = e.target.checked; changed(false); } }))),
          h("div", { class: "day" }, h("span", {}, "Day 14"), h("b", {}, `Teach it to ${W.WHO[p.who]}`), h("input", { type: "checkbox", "aria-label": "Day 14 done", checked: p.done[W.LAST - 1], onchange: (e) => { p.done[W.LAST - 1] = e.target.checked; changed(false); } }))),
        h("p", { class: "small" }, "Tick a day when you've done it."),
        blank ? null : h("button", { type: "button", id: "clear", onclick: () => { p.days = Array(W.LAST - 1).fill("-"); changed(); } }, "Clear the days")]),
      checks(),
      fold("each", "Each piece", "", () => [h("ul", { class: "plain", id: "each" }, p.pieces.map((n, i) => { const from = W.learnDay(p.days, i); return h("li", {}, h("b", {}, n), from ? `: learned day ${from}, comes back on ${W.recallDays(p.days, from).length ? `day${W.recallDays(p.days, from).length > 1 ? "s" : ""} ${W.recallDays(p.days, from).join(", ")}` : "no day"}. Ready ${W.ready(p.days, i)}%, a month later ${W.keeps(p.days, i)}%.` : ": not on any day yet."); }))]),
      fold("bad", "Bad days", "run the plan through four", () => [
        h("div", { class: "stack" }, W.TROUBLES.map((t) => h("button", { type: "button", id: `trouble-${t.id}`, "aria-pressed": String(trouble === t.id), onclick: () => { trouble = t.id; draw(); $(`trouble-${t.id}`)?.focus(); } }, h("b", {}, t.name), h("br"), h("span", { class: "small" }, t.say)))),
        after ? h("div", { class: "stack", id: "after", role: "status" },
          h("p", {}, h("b", {}, `Ready on day 14: ${after.ready}% (it was ${ready}%). A month later: ${after.keeps}% (it was ${later}%).`)),
          after.moved.length ? h("p", { class: "good" }, after.moved.map((m) => `Day ${m.from}'s work (${W.label(p, m.code)}) moves to the spare day, day ${m.to}.`).join(" ")) : null,
          after.dropped.length ? h("p", { class: "bad" }, after.dropped.map((m) => `Day ${m.from}'s work (${W.label(p, m.code)}) has nowhere to go.`).join(" ")) : null,
          after.each.some((e) => e.ready < 60) ? h("p", {}, `Not ready on day 14: ${after.each.filter((e) => e.ready < 60).map((e) => `"${e.name}" (${e.ready}%)`).join(", ")}.`) : h("p", {}, "Every piece is still ready on day 14.")) : h("p", { class: "small" }, "Lost work moves to the next spare day after it, new pieces first. With no spare day left, it is dropped.")]),
      pageFold()];
  }

  // ---- Step 3: the teaching
  function teachStep() {
    const t = s.teach, p = s.project;
    const box = (label, id, key, most, hint) => h("label", { class: "field" }, label, h("textarea", { id, maxlength: String(most), rows: "2", placeholder: hint, oninput: (e) => { t[key] = W.clean(e.target.value, most); changed(false); } }, t[key]));
    return [
      h("p", {}, p.topic ? h("span", {}, "Teaching ", h("b", {}, p.topic), ` to ${W.WHO[p.who]}.`) : "Name your hard thing in step 1 first, if you haven't."),
      box("What it is, in one plain sentence", "sentence", "sentence", 200, "No words your learner doesn't know yet"),
      box("An example your learner can picture", "example", "example", 200, "Use something from their day"),
      box("The wrong idea people usually have, and why it's wrong", "wrong", "wrong", 200, "Many people think\u2026 but\u2026"),
      h("div", { class: "card" }, h("h2", {}, "Three questions to ask your learner"), t.asks.map((a, i) => h("input", { type: "text", id: `ask-${i + 1}`, "aria-label": `Question ${i + 1}`, maxlength: "60", autocomplete: "off", value: a, placeholder: ["A fact to recall", "One to work out", "Why does it work?"][i], oninput: (e) => { t.asks[i] = W.clean(e.target.value, 60); changed(false); } }))),
      checks(),
      box("After you've taught it: what couldn't you explain?", "gaps", "gaps", 200, "This is your list for next week"),
      pageFold()];
  }

  function draw() {
    const now = STEPS.find((x) => x.id === step);
    $("about").textContent = now.about;
    $("steps").replaceChildren(...STEPS.map((x) => h("button", { type: "button", "aria-current": x.id === step ? "step" : null, onclick: () => { step = x.id; note = ""; draw(); } }, x.name)));
    $("stage").replaceChildren(...(step === "week" ? weekStep() : step === "goal" ? goalStep() : step === "plan" ? planStep() : teachStep()).flat().filter(Boolean));
  }
  draw();
})();
