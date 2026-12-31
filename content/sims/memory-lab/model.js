// memory-lab/model.js - A small model of forgetting and review, for the memory lab.
// It is built to follow four findings, not to predict a person: memory fades quickly at first and then slowly, with a long tail;
// a review does more when some has been forgotten (spacing); repeats in one sitting add little after the first;
// and recalling from memory does more than reading again, mostly at long delays (the testing effect).
// It is set to one study: a week after one reading, students who read once more at once recalled 42% and students who recalled
// at once 56% (Roediger and Karpicke 2006). Pattern of spacing: Cepeda and others (2006, 2008). The other numbers are ours.

(() => {
  const FIRST = 0.7;                        // how strong the first learning is: half is left after about two days
  const POWER = 0.5;                        // the shape of forgetting: a fast start and a long tail
  const BASE = { quiz: 3.9, reread: 1.15 }; // what a review adds when nothing had slipped yet
  const GAIN = { quiz: 6, reread: 1.5 };    // what it adds on top for each part that had slipped
  const SAME = 0.15;                        // a repeat in the same sitting adds this share of the one before
  const ROOM = 5;                           // a memory this strong gains half as much from a review
  const LOST = 0.3;                         // below this share remembered, a review is partly learning it again
  const TESTS = [7, 14, 30], MOST = 4, AFTER = 30;

  // The share still recalled, t days after the last study, for a memory of this strength
  const recall = (strength, t) => (1 + t / strength) ** -POWER;

  // Follow one plan. reviews: days after day 0, any order; sessions on the same day follow each other within the hour.
  // Returns the strength after each review and a function giving the share recalled on any day.
  function run(reviews, kind) {
    const days = reviews.filter((d) => Number.isFinite(d) && d > 0).sort((a, b) => a - b);
    const marks = [{ day: 0, strength: FIRST, before: 0 }];
    let strength = FIRST, last = 0;
    days.forEach((day, i) => {
      const sitting = days.slice(0, i).filter((d) => d === day).length, at = day + sitting * 0.03;
      const had = recall(strength, at - last);
      strength *= 1 + ((BASE[kind] * SAME ** sitting + GAIN[kind] * (1 - had)) * Math.min(1, had / LOST)) / (1 + strength / ROOM);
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
  globalThis.MemoryModel = { FIRST, POWER, BASE, GAIN, TESTS, MOST, AFTER, recall, run, score, PLANS, best, clean };
})();
