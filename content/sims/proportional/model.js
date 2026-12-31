// proportional/model.js - A tap fills a bucket: is the water in step with the time, or not?
// No drawing in here, so every number can be tested in Node (tools/tests/proportional-model.test.mjs).
//
// Two amounts are proportional when one is always the same number times the other. Then the second divided by
// the first never changes, nothing goes with nothing, and the graph is a straight line through zero.

function proportionalModel() {
  const START = { rate: 2, already: 0 };
  const MINUTES = [0, 1, 2, 3, 5, 10]; // the table's rows: uneven steps on purpose
  const LAST = 10; // the graph's last minute
  const TOP = 40; // the graph's top, in liters: fixed, so a faster tap looks steeper

  // Up to two decimal places, with no zeros trailing: 2.5, 3, 2.33
  const tidy = (n) => String(Math.round(n * 100) / 100);
  const liters = (set, minutes) => set.rate * minutes + set.already;
  const rows = (set) => MINUTES.map((minutes) => ({ minutes, liters: liters(set, minutes), each: minutes === 0 ? null : liters(set, minutes) / minutes }));

  // Pairs are proportional when every second amount divided by its first is the same, and a first amount of 0 gives 0
  function judge(pairs) {
    const each = pairs.filter(([x]) => x !== 0).map(([x, y]) => y / x);
    const steady = each.every((k) => Math.abs(k - each[0]) < 1e-9);
    const zero = pairs.every(([x, y]) => x !== 0 || y === 0);
    return { proportional: steady && zero, each, constant: steady && zero ? each[0] : null };
  }

  const rule = (set) => (set.already === 0 ? `liters = ${tidy(set.rate)} × minutes` : `liters = ${tidy(set.rate)} × minutes + ${set.already}`);
  function verdict(set) {
    const found = judge(rows(set).map((r) => [r.minutes, r.liters]));
    return found.proportional
      ? { proportional: true, each: `${tidy(found.constant)} every time`, say: "Proportional", why: `Every row is ${tidy(found.constant)} liters for each minute, and an empty bucket at the start.` }
      : { proportional: false, each: `changes: ${found.each.map(tidy).join(", ")}`, say: "Not proportional", why: `The bucket started with ${set.already} liters in it, so liters ÷ minutes keeps changing.` };
  }

  // The top of an axis: a round number at or above the largest value, and the step between its numbers
  const TOPS = [5, 10, 20, 40, 50, 80, 100, 200, 400, 500, 800, 1000];
  const top = (most) => TOPS.find((t) => t >= most) ?? TOPS.at(-1);
  const step = (t) => (String(t)[0] === "5" || String(t)[0] === "1" ? t / 5 : t / 4);

  // Tables to judge. The steps across are uneven, so "it goes up by the same amount" can't be read off
  const MYSTERIES = [
    { name: "Ribbon", across: "meters", up: "dollars", pairs: [[2, 3], [4, 6], [6, 9], [10, 15]], why: "Every length costs 1.5 dollars for each meter: dollars = 1.5 × meters." },
    { name: "Taxi ride", across: "kilometers", up: "dollars", pairs: [[1, 6], [2, 8], [4, 12], [8, 20]], why: "Dollars ÷ kilometers goes 6, 4, 3, 2.5. The ride costs 4 dollars before it moves, then 2 for each kilometer." },
    { name: "Square tiles", across: "side in cm", up: "area in cm²", pairs: [[1, 1], [2, 4], [3, 9], [5, 25]], why: "Area ÷ side goes 1, 2, 3, 5. Doubling the side makes four times the area, not double." },
    { name: "Walking", across: "minutes", up: "meters", pairs: [[2, 160], [5, 400], [6, 480], [10, 800]], why: "Every row is 80 meters for each minute: meters = 80 × minutes." },
    { name: "A candle burning", across: "hours", up: "height in cm", pairs: [[0, 20], [1, 18], [3, 14], [5, 10]], why: "At 0 hours the candle is 20 cm tall, not 0, and it gets shorter as the hours go up." },
    { name: "Ana and her brother", across: "Ana's age", up: "his age", pairs: [[2, 5], [4, 7], [8, 11], [10, 13]], why: "He is always 3 years older. That is adding 3, not multiplying: his age ÷ hers goes 2.5, 1.75, 1.38, 1.3." },
    { name: "Printer", across: "minutes", up: "pages", pairs: [[3, 36], [4, 48], [7, 84], [10, 120]], why: "Every row is 12 pages for each minute: pages = 12 × minutes." },
    { name: "Pool pass", across: "visits", up: "dollars", pairs: [[1, 25], [2, 30], [5, 45], [10, 70]], why: "Dollars ÷ visits goes 25, 15, 9, 7. The pass costs 20 dollars before the first visit, then 5 for each visit." },
    { name: "Paint", across: "liters", up: "square meters", pairs: [[0.5, 4], [2, 16], [3, 24], [5, 40]], why: "Every row is 8 square meters for each liter: square meters = 8 × liters." },
  ].map((m) => ({ ...m, ...judge(m.pairs) }));

  // The minute at which a tap's line reaches the top of the graph, or the last minute if it never does
  const leaves = (set) => Math.min(LAST, (TOP - set.already) / set.rate);

  // Of two taps that both start with an empty bucket, the one with more liters each minute has the steeper line
  const steeper = (rateA, rateB) => (rateA === rateB ? "the same" : rateA > rateB ? "first" : "second");

  return { START, MINUTES, LAST, TOP, MYSTERIES, leaves, tidy, liters, rows, judge, rule, verdict, top, step, steeper };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Proportional = proportionalModel();
