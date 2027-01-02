// repeat-cancel/model.js - A repeating decimal, the two multiples whose tails match, and the fraction their difference gives.
// No drawing in here, so every number can be tested in Node (tools/tests/repeat-cancel-model.test.mjs).

function repeatCancelModel() {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // lead: digits that come once; block: digits that repeat. Both as text
  function work(lead, block) {
    const small = 10 ** lead.length;
    const big = small * 10 ** block.length;
    const top = Number(lead + block) - Number(lead || 0);
    const bottom = big - small;
    const g = gcd(top, bottom);
    return { small, big, top, bottom, lowTop: top / g, lowBottom: bottom / g };
  }
  // The decimal of k times the number, with its first places after the point, as text
  function times(lead, block, k, places = 8) {
    let digits = lead;
    while (digits.length < places + 6) digits += block;
    const shift = String(k).length - 1;
    const whole = String(Number(digits.slice(0, shift) || 0));
    return `${whole}.${digits.slice(shift, shift + places)}…`;
  }
  // The block a learner builds from two digits: a pair that matches is a block of one
  const own = (first, second) => (first === second ? String(first) : `${first}${second}`);
  return { gcd, work, times, own };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.RepeatCancel = repeatCancelModel();
