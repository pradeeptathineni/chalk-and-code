// decimal-columns/model.js - Decimals written in place-value columns: adding and taking away with the points lined up,
// and a fraction turned into a decimal one digit at a time.
// No drawing in here, so every number can be tested in Node (tools/tests/decimal-columns-model.test.mjs).
//
// Every amount is a whole count of thousandths, so no sum is ever a little off: 2.375 is 2375.

function decimalColumnsModel() {
  const START = { firstWholes: 3, firstExtra: 200, secondWholes: 0, secondExtra: 450, takeAway: false };
  const START_DIVIDE = { top: 3, bottom: 8 };
  const COLUMNS = ["10", "1", "1/10", "1/100", "1/1000"];
  const NAMES = ["tens", "ones", "tenths", "hundredths", "thousandths"];

  const amount = (wholes, extra) => wholes * 1000 + extra;
  // The five digits of an amount, tens first
  const digits = (count) => [10000, 1000, 100, 10, 1].map((size) => Math.floor(count / size) % 10);
  // How many digits a person writes after the point: 2.5 has 1, 2.375 has 3, 4 has none
  const places = (count) => (count % 1000 === 0 ? 0 : count % 100 === 0 ? 1 : count % 10 === 0 ? 2 : 3);
  // As a person writes it: 2.375, 2.5, 4
  function name(count) {
    const after = String(count % 1000).padStart(3, "0").slice(0, places(count));
    return after ? `${Math.floor(count / 1000)}.${after}` : `${Math.floor(count / 1000)}`;
  }

  // Adding column by column from the right. carried[i] is true when a 1 was carried into column i
  function add(first, second) {
    const [a, b] = [digits(first), digits(second)];
    const carried = [false, false, false, false, false];
    let carry = 0;
    for (let i = 4; i >= 0; i--) {
      const sum = a[i] + b[i] + carry;
      carry = sum >= 10 ? 1 : 0;
      if (carry && i > 0) carried[i - 1] = true;
    }
    return { total: first + second, marks: carried };
  }

  // Taking away column by column from the right. opened[i] is true when column i gave one of its own to the column on its right.
  // Nothing comes back when the second number is the bigger one: negatives come later in the course
  function takeAway(first, second) {
    if (second > first) return null;
    const [a, b] = [digits(first), digits(second)];
    const opened = [false, false, false, false, false];
    let owed = 0;
    for (let i = 4; i >= 0; i--) {
      const left = a[i] - owed - b[i];
      owed = left < 0 ? 1 : 0;
      if (owed && i > 0) opened[i - 1] = true;
    }
    return { total: first - second, marks: opened };
  }

  const work = (set) => {
    const [first, second] = [amount(set.firstWholes, set.firstExtra), amount(set.secondWholes, set.secondExtra)];
    const done = set.takeAway ? takeAway(first, second) : add(first, second);
    return { first, second, done, sign: set.takeAway ? "−" : "+", shown: Math.max(places(first), places(second)) };
  };

  // Each number to the nearest whole, halves going up, for a check before the sum is worked out
  const nearest = (count) => Math.floor((count + 500) / 1000);
  function estimate(set) {
    const { first, second, sign } = work(set);
    const [a, b] = [nearest(first), nearest(second)];
    // Negatives come later in the course, so a take-away that would go below zero shows no rounded sum
    if (set.takeAway && b > a) return "–";
    return `${a} ${sign} ${b} = ${set.takeAway ? a - b : a + b}`;
  }

  // Written the way whole numbers are, with the last digits under each other: which places end up sharing a column?
  function lastDigits(first, second) {
    const [a, b] = [places(first), places(second)];
    if (a === b) return null;
    return { first: NAMES[1 + a], second: NAMES[1 + b] };
  }

  // A fraction as a decimal, one digit at a time: divide, write the digit, trade what is left for ten of the next place.
  // It stops when nothing is left, or when a leftover comes round again and the digits must repeat
  function divide(top, bottom) {
    const steps = [{ from: top, digit: Math.floor(top / bottom), left: top % bottom }];
    const seen = new Map();
    let left = top % bottom;
    let repeatFrom = -1;
    while (left !== 0) {
      if (seen.has(left)) {
        repeatFrom = seen.get(left);
        break;
      }
      seen.set(left, steps.length - 1);
      steps.push({ from: left * 10, digit: Math.floor((left * 10) / bottom), left: (left * 10) % bottom });
      left = (left * 10) % bottom;
    }
    const after = steps.slice(1).map((s) => s.digit);
    return { whole: steps[0].digit, after, steps, repeatFrom, ends: repeatFrom < 0 };
  }

  // The decimal as two pieces of text: the part that comes once, and the block that repeats (empty when it ends)
  function written(top, bottom) {
    const d = divide(top, bottom);
    const once = d.ends ? d.after : d.after.slice(0, d.repeatFrom);
    const block = d.ends ? [] : d.after.slice(d.repeatFrom);
    const lead = once.length || block.length ? `${d.whole}.${once.join("")}` : `${d.whole}`;
    return { lead, block: block.join("") };
  }
  function say(top, bottom) {
    const w = written(top, bottom);
    return w.block ? `${w.lead}${w.block}${w.block}… (${w.block} repeats forever)` : w.lead;
  }

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const lowest = (top, bottom) => ({ top: top / gcd(top, bottom), bottom: bottom / gcd(top, bottom) });
  function primes(n) {
    const found = [];
    for (let p = 2; n > 1; p++) while (n % p === 0) {
      found.push(p);
      n /= p;
    }
    return found;
  }
  // A fraction's decimal ends only when, in lowest terms, the bottom is built from 2s and 5s alone
  function why(top, bottom) {
    const low = lowest(top, bottom);
    const cut = low.bottom === bottom ? "" : `In lowest terms this is ${low.top}/${low.bottom}. `;
    if (low.bottom === 1) return `${bottom} divides ${top} exactly, so there is nothing after the point.`;
    const built = primes(low.bottom);
    const made = built.length > 1 ? `${low.bottom} = ${built.join(" × ")}` : `${low.bottom} is prime`;
    return built.every((p) => p === 2 || p === 5) ? `${cut}${made}: only 2s and 5s, so it ends.` : `${cut}${made}: not only 2s and 5s, so it repeats.`;
  }

  return { START, START_DIVIDE, COLUMNS, NAMES, amount, digits, places, name, add, takeAway, work, nearest, estimate, lastDigits, divide, written, say, lowest, primes, why };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.DecimalColumns = decimalColumnsModel();
