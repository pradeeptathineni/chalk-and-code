// memory-lab/model.js - A small model of forgetting and review, for the memory lab.
// It is built to follow three findings, not to predict a person: memory fades quickly at first and then slowly;
// a review does more when some has been forgotten (spacing), unless nearly all of it has gone;
// and recalling from memory does more than reading again, mostly at long delays (the testing effect).
// Sources for the pattern: Cepeda and others (2006, 2008); Roediger and Karpicke (2006). The numbers are ours.

(() => {
  const FIRST = 2;                       // how long the first learning lasts, in days, before a review
  const GAIN = { quiz: 6, reread: 2.5 }; // how much a review stretches memory when a lot had slipped
  const BASE = 1.3;                      // the stretch from a review when nothing had slipped yet
  const LOST = 0.3;                      // below this share remembered, a review is mostly learning it again
  const TESTS = [7, 14, 30], MOST = 4, AFTER = 30;

  // The share still recalled, t days after the last study, when memory lasts `strength` days
  const recall = (strength, t) => Math.exp(-t / strength);

  // Follow one plan. reviews: days after day 0, any order; sessions on the same day follow each other within the hour.
  // Returns the strength after each review and a function giving the share recalled on any day.
  function run(reviews, kind) {
    const days = reviews.filter((d) => Number.isFinite(d) && d > 0).sort((a, b) => a - b);
    const marks = [{ day: 0, strength: FIRST, before: 0 }];
    let strength = FIRST, last = 0;
    days.forEach((day, i) => {
      const at = day + (days.slice(0, i).filter((d) => d === day).length) * 0.03;
      const had = recall(strength, at - last);
      strength = Math.max(FIRST, strength * (BASE + GAIN[kind] * (1 - had)) * Math.min(1, had / LOST));
      last = at;
      marks.push({ day: at, strength, before: had });
    });
    const at = (day) => { const mark = [...marks].reverse().find((m) => m.day <= day) ?? marks[0]; return recall(mark.strength, day - mark.day); };
    return { marks, at };
  }
  // Out of 100 facts, on test day and a month after it
  function score(reviews, kind, test) {
    const { at } = run(reviews.filter((d) => d < test), kind);
    return { test: Math.round(100 * at(test)), later: Math.round(100 * at(test + AFTER)) };
  }
  const PLANS = {
    cram: (test, n) => Array.from({ length: n }, () => test - 1),
    even: (test, n) => Array.from({ length: n }, (_, i) => Math.max(1, Math.round(((i + 1) * (test - 1)) / n))),
    growing: (test, n) => { const steps = Array.from({ length: n }, (_, i) => 2 ** i), sum = steps.reduce((a, b) => a + b, 0); let day = 0; return steps.map((s) => (day = Math.min(test - 1, Math.max(day + 1, Math.round(day + (s * (test - 1)) / sum))))); },
  };
  // The plan with the most recalled a month after the test, by trying every set of days
  function best(test, n, kind) {
    let top = { later: -1, days: [] };
    const walk = (from, days) => {
      if (days.length === n) { const s = score(days, kind, test); if (s.later > top.later) top = { ...s, days: [...days] }; return; }
      for (let d = from; d < test; d++) walk(d + 1, [...days, d]);
    };
    walk(1, []);
    return top;
  }
  const clean = (state) => {
    const test = TESTS.includes(Number(state?.test)) ? Number(state.test) : 7;
    const kind = state?.kind === "reread" ? "reread" : "quiz";
    const days = String(state?.days ?? "").split(",").map(Number).filter((d) => Number.isInteger(d) && d >= 1 && d < test).slice(0, MOST);
    return { test, kind, days: days.length ? days : PLANS.cram(test, 3) };
  };
  globalThis.MemoryModel = { FIRST, GAIN, TESTS, MOST, AFTER, recall, run, score, PLANS, best, clean };
})();
