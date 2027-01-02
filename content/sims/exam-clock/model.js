// Spend the exam clock: a made-up paper, what each minute on a question earns, and what checking wins back.
// No drawing in here. Real questions don't pay out this evenly; the point is what the order of work costs.

(() => {
  const TOTAL = 30;
  // marks it is worth, minutes a full answer takes this learner
  const PAPER = [
    { marks: 2, need: 3 },
    { marks: 4, need: 16 }, // the sticking one
    { marks: 3, need: 4 },
    { marks: 8, need: 10 },
    { marks: 5, need: 5 },
    { marks: 8, need: 9 },
  ];
  const full = PAPER.reduce((n, q) => n + q.marks, 0);
  // Part answers earn part marks, in whole marks
  const earned = (q, minutes) => Math.floor((q.marks * Math.min(minutes, q.need)) / q.need + 1e-9);
  // Slips: one mark lost on each of the first three finished answers, won back two minutes of checking at a time
  const slips = (spent) => Math.min(3, PAPER.filter((q, i) => spent[i] >= q.need).length);
  const score = (spent, checked) => PAPER.reduce((n, q, i) => n + earned(q, spent[i]), 0) - slips(spent) + Math.min(checked, slips(spent));
  // A question's share of the time, by its marks, once some minutes are saved for checking
  const share = (q, save = 4) => ((TOTAL - save) * q.marks) / full;
  function plan(name) {
    const spent = PAPER.map(() => 0);
    let left = TOTAL, checked = 0;
    const give = (i, m) => { const t = Math.max(0, Math.min(m, left, PAPER[i].need - spent[i])); spent[i] += t; left -= t; };
    if (name === "order") PAPER.forEach((q, i) => give(i, q.need));
    else {
      left -= 6;
      // Quickest marks first, then the rest of the time on what is left
      const order = PAPER.map((_, i) => i).sort((a, b) => PAPER[b].marks / PAPER[b].need - PAPER[a].marks / PAPER[a].need);
      order.forEach((i) => give(i, PAPER[i].need));
      left += 6;
      while (checked < slips(spent) && left >= 2) { checked++; left -= 2; }
    }
    return { spent, checked, left, score: score(spent, checked) };
  }
  globalThis.ExamModel = { TOTAL, PAPER, full, earned, slips, score, share, plan };
})();
