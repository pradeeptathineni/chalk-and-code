// fraction-line/model.js - Fractions past one whole: one fraction or a mixed number, and adding or taking away two of them.
// No drawing in here, so every number can be tested in Node (tools/tests/fraction-line-model.test.mjs).
//
// Everything is counted in parts. With 4 equal parts in a whole, 11 parts is 11/4, which is 2 wholes and 3 parts.

function fractionLineModel() {
  const START = { parts: 3, count: 7 };
  const START_SUM = { parts: 4, firstWholes: 2, firstExtra: 3, secondWholes: 1, secondExtra: 2, takeAway: false };
  const WHOLES = 4; // how far the first view's line runs
  const SUM_WHOLES = 8; // how far the second view's line runs

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  // A count of parts as wholes and the parts left over
  const mixed = (count, parts) => ({ wholes: Math.floor(count / parts), extra: count % parts });
  // Wholes and extra parts as one count of parts
  const count = (wholes, extra, parts) => wholes * parts + extra;
  const simplest = (top, bottom) => {
    const g = gcd(top, bottom) || 1;
    return { top: top / g, bottom: bottom / g };
  };
  const same = (topA, bottomA, topB, bottomB) => topA * bottomB === topB * bottomA;

  // Names as a person writes them on one line: 7/3, and 2 1/3
  const fraction = (top, bottom) => `${top}/${bottom}`;
  function mixedName(top, bottom) {
    const { wholes, extra } = mixed(top, bottom);
    if (extra === 0) return `${wholes}`;
    return wholes === 0 ? fraction(extra, bottom) : `${wholes} ${fraction(extra, bottom)}`;
  }
  // The two whole numbers a fraction sits between, or the one it lands on
  function between(top, bottom) {
    const { wholes, extra } = mixed(top, bottom);
    return extra === 0 ? [wholes] : [wholes, wholes + 1];
  }

  // Things to make in the first view. `parts` set means the learner must use that many parts in a whole.
  const TARGETS = [
    { say: "3 2/5", top: 17, bottom: 5 },
    { say: "13/6", top: 13, bottom: 6 },
    { say: "1 1/2 with 4 equal parts in one whole", top: 3, bottom: 2, parts: 4 },
    { say: "2 1/3", top: 7, bottom: 3 },
    { say: "2 3/4 with 8 equal parts in one whole", top: 11, bottom: 4, parts: 8 },
    { say: "7/2", top: 7, bottom: 2 },
    { say: "the fraction for 3 wholes, in halves", top: 3, bottom: 1, parts: 2 },
    { say: "1 5/8", top: 13, bottom: 8 },
  ];

  const made = (target, set) => same(set.count, set.parts, target.top, target.bottom) && (!target.parts || target.parts === set.parts);

  // Add or take away two mixed numbers with the same size of part, one step at a time.
  // Returns null when the second is bigger than the first and it is being taken away.
  function work(set) {
    const d = set.parts;
    const first = count(set.firstWholes, set.firstExtra, d);
    const second = count(set.secondWholes, set.secondExtra, d);
    if (!set.takeAway) {
      const wholes = set.firstWholes + set.secondWholes;
      const extra = set.firstExtra + set.secondExtra;
      const total = first + second;
      return { first, second, total, wholes, extra, regroup: extra >= d, opened: false, answer: mixed(total, d) };
    }
    if (second > first) return null;
    const opened = set.firstExtra < set.secondExtra;
    const wholesFrom = set.firstWholes - (opened ? 1 : 0);
    const extraFrom = set.firstExtra + (opened ? d : 0);
    const total = first - second;
    return { first, second, total, wholesFrom, extraFrom, wholes: wholesFrom - set.secondWholes, extra: extraFrom - set.secondExtra, regroup: false, opened, answer: mixed(total, d) };
  }

  // The steps in words, for the page's readouts
  function steps(set) {
    const d = set.parts;
    const w = work(set);
    const a = mixedName(count(set.firstWholes, set.firstExtra, d), d);
    const b = mixedName(count(set.secondWholes, set.secondExtra, d), d);
    if (!w) return { sum: `${a} − ${b}`, lines: ["The second number is bigger than the first, so it can't be taken away here.", "", ""], answer: "–", single: "–" };
    const answer = mixedName(w.total, d);
    const small = simplest(w.total, d);
    const smallest = mixedName(small.top, small.bottom);
    const tidy = smallest === answer ? answer : `${answer}, which is ${smallest} in simplest form`;
    if (!set.takeAway) {
      return {
        sum: `${a} + ${b}`,
        lines: [
          `Wholes: ${set.firstWholes} + ${set.secondWholes} = ${w.wholes}`,
          `Parts: ${fraction(set.firstExtra, d)} + ${fraction(set.secondExtra, d)} = ${fraction(w.extra, d)}`,
          w.regroup ? `${fraction(w.extra, d)} is ${mixedName(w.extra, d)}, so ${w.wholes} + ${mixedName(w.extra, d)}` : "The parts stay under one whole, so nothing to regroup",
        ],
        answer: tidy,
        single: `${fraction(w.first, d)} + ${fraction(w.second, d)} = ${fraction(w.total, d)}`,
      };
    }
    return {
      sum: `${a} − ${b}`,
      lines: [
        w.opened ? `${fraction(set.firstExtra, d)} is too few to take ${fraction(set.secondExtra, d)} from. Open a whole: ${a} = ${w.wholesFrom} ${fraction(w.extraFrom, d)}` : "Enough parts to take from, so no whole is opened",
        `Wholes: ${w.wholesFrom} − ${set.secondWholes} = ${w.wholes}`,
        `Parts: ${fraction(w.extraFrom, d)} − ${fraction(set.secondExtra, d)} = ${fraction(w.extra, d)}`,
      ],
      answer: tidy,
      single: `${fraction(w.first, d)} − ${fraction(w.second, d)} = ${fraction(w.total, d)}`,
    };
  }

  return { START, START_SUM, WHOLES, SUM_WHOLES, TARGETS, mixed, count, simplest, same, fraction, mixedName, between, made, work, steps };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.FractionLine = fractionLineModel();
