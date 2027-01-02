// week-planner/model.js - The rules behind the week planner and the two-week study plan: what a plan holds, the checks it is read against,
// what a lost day does to it, how much of each piece the plan leaves ready on teaching day, and what is kept.
// "Ready" comes from the memory lab's model (../memory-lab/model.js), so the two tools agree.

(() => {
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const FREE = [0, 20, 40, 60, 90], BLOCK = 20, THINGS = 4, PIECES = 6, LAST = 14;
  const WHO = ["a friend", "someone at home", "a younger learner", "my tutor or teacher", "my class or team"];
  const clean = (words, most) => String(words ?? "").replace(/[\u0000-\u001f\u007f|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, most).trim();
  const digits = (code, length, most, fill = 0) => Array.from({ length }, (_, i) => { const n = Number(String(code ?? "")[i]); return Number.isInteger(n) && n <= most ? n : fill; });

  // ---- A week: up to four things to study, the blocks wanted for each, the free time on each day, and where the blocks go
  const week = () => ({ things: ["", "", "", ""], want: [0, 0, 0, 0], free: [2, 2, 2, 2, 2, 3, 0], grid: Array.from({ length: THINGS }, () => Array(7).fill(0)) });
  const named = (w) => w.things.map((name, i) => ({ name, i })).filter((t) => t.name);
  const placed = (w, i) => w.grid[i].reduce((a, b) => a + b, 0);
  const dayMinutes = (w, d) => named(w).reduce((t, { i }) => t + w.grid[i][d] * BLOCK, 0);
  const spare = (w) => DAYS.reduce((t, _, d) => t + Math.max(0, FREE[w.free[d]] - dayMinutes(w, d)), 0);
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

  // Each check is { id, ok, say }. They are read top to bottom: the first that fails is the one to fix.
  function weekChecks(w) {
    const mine = named(w);
    if (!mine.length) return [{ id: "things", ok: false, say: "Name at least one thing to study, and how many blocks it needs." }];
    const short = mine.filter(({ i }) => placed(w, i) < w.want[i] || w.want[i] === 0);
    const over = DAYS.map((_, d) => d).filter((d) => dayMinutes(w, d) > FREE[w.free[d]]);
    const bunched = mine.filter(({ i }) => { const days = w.grid[i].filter((n) => n > 0).length, blocks = placed(w, i); return blocks >= 2 && days < Math.min(blocks, 3); });
    const firstFree = DAYS.map((_, d) => d).filter((d) => w.free[d] > 0).slice(0, 2);
    const total = mine.reduce((t, { i }) => t + placed(w, i), 0);
    return [
      { id: "placed", ok: !short.length, say: short.length ? short.map(({ name, i }) => (w.want[i] === 0 ? `${name}: say how many blocks it needs.` : `${name}: ${placed(w, i)} of ${w.want[i]} blocks placed.`)).join(" ") : "Every block has a day." },
      { id: "fits", ok: !over.length, say: over.length ? `${list(over.map((d) => DAY_NAMES[d]))} ${over.length > 1 ? "hold" : "holds"} more than the free time you gave ${over.length > 1 ? "them" : "it"}.` : "No day holds more than its free time." },
      { id: "spread", ok: !bunched.length, say: bunched.length ? `${list(bunched.map((t) => t.name))}: spread the blocks over more days. The same minutes on separate days are remembered longer.` : "Each thing is spread over separate days." },
      { id: "early", ok: total > 0 && firstFree.some((d) => dayMinutes(w, d) > 0), say: total > 0 && firstFree.some((d) => dayMinutes(w, d) > 0) ? "The week starts early." : "Put a block on one of your first two free days. A week that starts late has no room to slip." },
      { id: "spare", ok: spare(w) >= 2 * BLOCK, say: spare(w) >= 2 * BLOCK ? `${Math.floor(spare(w) / BLOCK)} spare blocks are left for what overruns.` : "Leave two blocks of free time unplanned. Things take longer than planned, nearly every time." },
    ];
  }
  // Lose one day: its blocks need a home in the spare time left on the other days. Earlier days are gone by then, so only later ones count,
  // and a week that loses Sunday has nowhere left.
  function loseDay(w, d) {
    const lost = named(w).map(({ name, i }) => ({ name, blocks: w.grid[i][d] })).filter((t) => t.blocks);
    const need = lost.reduce((t, x) => t + x.blocks, 0);
    const room = DAYS.reduce((t, _, e) => t + (e > d ? Math.floor(Math.max(0, FREE[w.free[e]] - dayMinutes(w, e)) / BLOCK) : 0), 0);
    return { lost, need, room, dropped: Math.max(0, need - room) };
  }

  // Play the week one day at a time. Each day brings a surprise that leaves all, half, or none of the free time. Blocks that don't
  // fit are carried to the next day, and what is still carried after Sunday is missed
  const SURPRISES = [{ share: 1, say: "The day goes as planned." }, { share: 1, say: "The day goes as planned." }, { share: 0.5, say: "Something runs long. Half the free time is gone." }, { share: 0, say: "Something comes up. No study time at all." }];
  function playDay(w, d, carry, surprise) {
    const room = Math.floor((FREE[w.free[d]] * SURPRISES[surprise].share) / BLOCK), due = dayMinutes(w, d) / BLOCK + carry, done = Math.min(due, room);
    return { room, due, done, carry: due - done };
  }

  // ---- The two-week plan. Each day holds one code: "-" nothing, "r" a spare day, "a" to "f" learn a piece,
  // "q" quiz from memory on everything learned so far, "m" mixed practice on all of it, "t" a practice run of the teaching. Day 14 is the teaching.
  const project = () => ({ topic: "", goal: "", who: 0, pieces: [], days: Array(LAST - 1).fill("-"), done: Array(LAST).fill(false) });
  const LETTERS = "abcdef", RECALLS = "qmt";
  const label = (p, code) => (code === "-" ? "Nothing planned" : code === "r" ? "Spare day" : code === "q" ? "Quiz from memory" : code === "m" ? "Mixed practice" : code === "t" ? "Practice teaching it" : `Learn: ${p.pieces[LETTERS.indexOf(code)] ?? "?"}`);
  const options = (p) => ["-", ...p.pieces.map((_, i) => LETTERS[i]), "q", "m", "t", "r"];
  const learnDay = (days, i) => { const at = days.indexOf(LETTERS[i]); return at < 0 ? 0 : at + 1; };
  const recallDays = (days, from) => days.map((code, at) => (RECALLS.includes(code) && at + 1 > from ? at + 1 : 0)).filter(Boolean);
  // Out of 100, how much of a piece the plan leaves ready on day 14
  function ready(days, i) {
    const from = learnDay(days, i);
    if (!from) return 0;
    return Math.round(100 * globalThis.MemoryModel.run(recallDays(days, from).map((d) => d - from), "quiz").at(LAST - from));
  }
  // The same, a month after day 14: what the two weeks leave behind
  function keeps(days, i) {
    const from = learnDay(days, i);
    if (!from) return 0;
    return Math.round(100 * globalThis.MemoryModel.run(recallDays(days, from).map((d) => d - from), "quiz").at(LAST + 30 - from));
  }
  const average = (p, of, days) => (p.pieces.length ? Math.round(p.pieces.reduce((t, _, i) => t + of(days, i), 0) / p.pieces.length) : 0);
  const readyAll = (p, days = p.days) => average(p, ready, days);
  const keepsAll = (p, days = p.days) => average(p, keeps, days);

  function goalChecks(p) {
    return [
      { id: "topic", ok: Boolean(p.topic), say: p.topic ? "The hard thing has a name." : "Name the one hard thing." },
      { id: "goal", ok: p.goal.split(" ").length >= 4, say: p.goal.split(" ").length >= 4 ? "The goal says what you'll be able to do." : "Write what you'll be able to do on day 14, as something a person could watch you do." },
      { id: "pieces", ok: p.pieces.length >= 3, say: p.pieces.length >= 3 ? `It is split into ${p.pieces.length} pieces.` : `Split it into at least 3 pieces. You have ${p.pieces.length}.` },
    ];
  }
  function planChecks(p) {
    if (p.pieces.length < 3) return [{ id: "pieces", ok: false, say: "Finish step 1 first: the plan needs at least 3 pieces." }];
    const learned = p.pieces.map((name, i) => ({ name, i, from: learnDay(p.days, i) }));
    const never = learned.filter((x) => !x.from), have = learned.filter((x) => x.from);
    const twice = p.pieces.map((name, i) => p.days.filter((c) => c === LETTERS[i]).length > 1 ? name : "").filter(Boolean);
    const late = have.filter((x) => x.from > 10);
    const few = have.filter((x) => recallDays(p.days, x.from).length < 2);
    const slow = have.filter((x) => { const first = recallDays(p.days, x.from)[0]; return first && first - x.from > 2; });
    const q = (names) => list(names.map((n) => `"${n}"`));
    return [
      { id: "learn", ok: !never.length && !twice.length, say: never.length ? `No day learns ${q(never.map((x) => x.name))}.` : twice.length ? `${q(twice)} ${twice.length > 1 ? "are" : "is"} learned on two days. Make the second one a quiz.` : "Every piece has its day." },
      { id: "late", ok: !late.length, say: late.length ? `${q(late.map((x) => x.name))} ${late.length > 1 ? "are" : "is"} first met after day 10. That leaves too few days to come back to ${late.length > 1 ? "them" : "it"}.` : "Nothing new after day 10." },
      { id: "twice", ok: have.length > 0 && !few.length, say: few.length ? `${q(few.map((x) => x.name))} ${few.length > 1 ? "come" : "comes"} back fewer than twice. Add a quiz or mixed practice after ${few.length > 1 ? "them" : "it"}.` : "Every piece comes back at least twice." },
      { id: "soon", ok: have.length > 0 && !slow.length, say: slow.length ? `${q(slow.map((x) => x.name))}: the first quiz comes more than two days after learning. By then more than half of it has slipped.` : "Each first quiz comes within two days." },
      { id: "mixed", ok: p.days.slice(6).includes("m"), say: p.days.slice(6).includes("m") ? "The second week has mixed practice." : "Put mixed practice in the second week, so the pieces meet each other." },
      { id: "rehearse", ok: p.days.includes("t"), say: p.days.includes("t") ? "There is a practice run of the teaching." : "Add a practice run of the teaching before day 14." },
      { id: "spare", ok: p.days.includes("r"), say: p.days.includes("r") ? "There is a spare day." : "Leave one spare day. Two weeks never go exactly to plan." },
    ];
  }
  // A first draft for any number of pieces: learn, quiz the next day, mixed practice and a spare day near the end, a practice run on day 13
  function draft(p) {
    const n = p.pieces.length, days = Array(LAST - 1).fill("q");
    const at = n <= 5 ? [1, 3, 5, 7, 9] : [1, 2, 4, 5, 7, 8];
    for (let i = 0; i < n; i++) days[at[i] - 1] = LETTERS[i];
    days[10] = "m"; days[11] = "r"; days[12] = "t";
    const last = at[n - 1];
    for (let d = last + 2; d <= 10; d++) days[d - 1] = (d - last) % 2 ? "q" : "-";
    return days;
  }
  // Bad stretches the plan is run against. A lost day's work moves to the next spare day after it, which is then used up, or is dropped.
  const TROUBLES = [
    { id: "day4", name: "Day 4 is lost", lost: [4], say: "A cold, a late bus, a bad day." },
    { id: "start", name: "A slow start", lost: [1, 2], say: "You don't begin until day 3." },
    { id: "weekend", name: "A lost weekend", lost: [6, 7], say: "A trip you forgot about." },
    { id: "eve", name: "The day before", lost: [13], say: "Day 13 goes to something urgent." },
  ];
  function lose(p, lost) {
    const days = [...p.days], moved = [], dropped = [];
    // A new piece is moved before a quiz is: a quiz missed costs a little, a piece never learned costs all of it
    const work = [...lost].sort((a, b) => a - b).map((d) => ({ d, code: days[d - 1] }));
    for (const d of lost) days[d - 1] = "-";
    for (const { d, code } of [...work.filter((x) => LETTERS.includes(x.code)), ...work.filter((x) => !LETTERS.includes(x.code))]) {
      if (code === "-" || code === "r") continue;
      const to = days.findIndex((c, at) => c === "r" && at + 1 > d && !lost.includes(at + 1));
      if (to >= 0) { days[to] = code; moved.push({ code, from: d, to: to + 1 }); } else dropped.push({ code, from: d });
    }
    return { days, moved, dropped, ready: readyAll(p, days), keeps: keepsAll(p, days), each: p.pieces.map((name, i) => ({ name, ready: ready(days, i), keeps: keeps(days, i) })) };
  }

  // ---- The teaching piece
  const teach = () => ({ sentence: "", example: "", wrong: "", asks: ["", "", ""], gaps: "" });
  function teachChecks(t) {
    const words = t.sentence.split(" ").filter(Boolean).length, asks = t.asks.filter(Boolean);
    return [
      { id: "sentence", ok: words >= 5 && words <= 30, say: words < 5 ? "Say what it is in one plain sentence." : words > 30 ? `Your sentence has ${words} words. Cut it to 30 or fewer: if it can't be said shortly, it isn't clear yet.` : "It is said in one sentence." },
      { id: "example", ok: t.example.length >= 20, say: t.example.length >= 20 ? "There is an example." : "Give one example your learner can picture." },
      { id: "wrong", ok: t.wrong.length >= 20, say: t.wrong.length >= 20 ? "The common wrong idea is named." : "Name the wrong idea people usually have, and why it is wrong." },
      { id: "asks", ok: asks.length === 3 && asks.every((a) => a.endsWith("?")), say: asks.length === 3 && asks.every((a) => a.endsWith("?")) ? "Three questions are ready for your learner." : "Write three questions to ask your learner, each ending in a question mark. Their answers show what got through." },
    ];
  }

  // ---- Keeping. Everything is packed into short strings and unpacked piece by piece, so nothing else can come back in.
  const fresh = () => ({ week: week(), project: project(), teach: teach() });
  function pack(s) {
    return { wt: s.week.things.join("|"), wn: s.week.want.join(""), wf: s.week.free.join(""), wk: s.week.grid.map((row) => row.join("")).join(""),
      pt: s.project.topic, pg: s.project.goal, pw: s.project.who, pp: s.project.pieces.join("|"), pd: s.project.days.join(""), pk: s.project.done.map((d) => (d ? "1" : "0")).join(""),
      t1: s.teach.sentence, t2: s.teach.example, t3: s.teach.wrong, tq: s.teach.asks.join("|"), t5: s.teach.gaps };
  }
  function unpack(state) {
    const s = fresh(), get = (key) => (typeof state?.[key] === "string" || typeof state?.[key] === "number" ? String(state[key]) : "");
    const names = get("wt").split("|").slice(0, THINGS).map((n) => clean(n, 20));
    s.week.things = Array.from({ length: THINGS }, (_, i) => names[i] ?? "");
    s.week.want = digits(get("wn"), THINGS, 5);
    s.week.free = get("wf") ? digits(get("wf"), 7, FREE.length - 1) : s.week.free;
    const grid = digits(get("wk"), THINGS * 7, 2);
    s.week.grid = Array.from({ length: THINGS }, (_, i) => grid.slice(i * 7, i * 7 + 7));
    s.project.topic = clean(get("pt"), 60);
    s.project.goal = clean(get("pg"), 120);
    s.project.who = digits(get("pw"), 1, WHO.length - 1)[0];
    s.project.pieces = get("pp").split("|").map((n) => clean(n, 24)).filter(Boolean).slice(0, PIECES);
    const allowed = options(s.project);
    s.project.days = Array.from({ length: LAST - 1 }, (_, i) => (allowed.includes(get("pd")[i]) ? get("pd")[i] : "-"));
    s.project.done = Array.from({ length: LAST }, (_, i) => get("pk")[i] === "1");
    s.teach.sentence = clean(get("t1"), 200); s.teach.example = clean(get("t2"), 200); s.teach.wrong = clean(get("t3"), 200); s.teach.gaps = clean(get("t5"), 200);
    const asks = get("tq").split("|").slice(0, 3).map((a) => clean(a, 60));
    s.teach.asks = Array.from({ length: 3 }, (_, i) => asks[i] ?? "");
    return s;
  }
  // Taking a piece out moves the later pieces' letters down, so each day still names the piece it did
  function dropPiece(p, i) {
    p.pieces.splice(i, 1);
    p.days = p.days.map((code) => { const at = LETTERS.indexOf(code); return at < 0 ? code : at === i ? "-" : at > i ? LETTERS[at - 1] : code; });
  }
  // A ready-made goal, so steps 2 and 3 can be tried before step 1 is done
  const example = () => ({ ...project(), topic: "How to divide by a fraction", goal: "divide any number by a fraction and show why the rule works", pieces: ["What dividing means", "Flip and multiply", "Why the rule works", "Word problems"] });
  const empty = (s) => !named(s.week).length && !s.project.topic && !s.project.pieces.length && !s.teach.sentence;

  // The plan in plain words: what is kept as text, and what "Keep a copy" hands over
  function words(s) {
    const out = [], w = s.week, p = s.project, t = s.teach;
    if (named(w).length) {
      out.push("MY WEEK");
      for (const { name, i } of named(w)) out.push(`${name}: ${DAYS.filter((_, d) => w.grid[i][d]).map((day, _, all) => { const d = DAYS.indexOf(day); return w.grid[i][d] > 1 ? `${day} x${w.grid[i][d]}` : day; }).join(", ") || "no blocks yet"} (blocks of ${BLOCK} minutes)`);
      out.push(`Spare blocks: ${Math.floor(spare(w) / BLOCK)}`, "");
    }
    if (p.topic || p.pieces.length) {
      out.push(`TWO WEEKS: ${p.topic || "(no name yet)"}`, `By day 14 I can: ${p.goal || "(not written yet)"}`, `I will teach it to ${WHO[p.who]}.`);
      p.days.forEach((code, i) => out.push(`Day ${i + 1}: ${label(p, code)}${p.done[i] ? " (done)" : ""}`));
      out.push(`Day 14: Teach it${p.done[LAST - 1] ? " (done)" : ""}`, "");
    }
    if (t.sentence || t.example || t.wrong || t.asks.some(Boolean)) {
      out.push("TEACHING IT", `In one sentence: ${t.sentence}`, `An example: ${t.example}`, `The common wrong idea: ${t.wrong}`, ...t.asks.filter(Boolean).map((a, i) => `Question ${i + 1}: ${a}`));
      if (t.gaps) out.push(`What I couldn't explain yet: ${t.gaps}`);
    }
    return out.join("\n").trim();
  }

  globalThis.WeekModel = { SURPRISES, playDay, DAYS, DAY_NAMES, FREE, BLOCK, THINGS, PIECES, LAST, WHO, LETTERS, TROUBLES, clean, week, named, placed, dayMinutes, spare, weekChecks, loseDay,
    project, label, options, learnDay, recallDays, ready, readyAll, keeps, keepsAll, goalChecks, planChecks, draft, lose, teach, teachChecks, fresh, pack, unpack, dropPiece, example, empty, words };
})();
