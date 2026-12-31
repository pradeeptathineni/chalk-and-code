// paper-sums/model.js - Whole numbers added and taken away in place-value columns, the way it is done on paper,
// and a number rounded to the nearest ten, hundred, or thousand on a stretch of number line.
// No drawing in here, so every number can be tested in Node (tools/tests/paper-sums-model.test.mjs).

function paperSumsModel() {
  const START = { firstHundreds: 23, firstRest: 48, secondHundreds: 15, secondRest: 76, takeAway: false };
  const START_ROUND = { hundreds: 34, rest: 37, place: 100 };
  const COLUMNS = ["10,000", "1,000", "100", "10", "1"];
  const NAMES = ["ten thousands", "thousands", "hundreds", "tens", "ones"];
  const PLACES = [10, 100, 1000];
  const PLACE_NAMES = { 10: "ten", 100: "hundred", 1000: "thousand" };

  const amount = (hundreds, rest) => hundreds * 100 + rest;
  // The five digits of a number, ten thousands first
  const digits = (count) => [10000, 1000, 100, 10, 1].map((size) => Math.floor(count / size) % 10);
  // As a person writes it, with a comma before the last three digits: 4,003
  function name(count) {
    const text = String(count);
    return text.length > 3 ? `${text.slice(0, -3)},${text.slice(-3)}` : text;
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

  // Taking away column by column from the right. marks[i] is true when column i gave one of its own to the column on
  // its right. top[i] is what column i of the first number holds once every piece has been opened: 4,003 becomes
  // 3, 9, 9, 13. Nothing comes back when the second number is the bigger one: negatives come later in the course
  function takeAway(first, second) {
    if (second > first) return null;
    const [a, b] = [digits(first), digits(second)];
    const opened = [false, false, false, false, false];
    const top = [...a];
    let owed = 0;
    for (let i = 4; i >= 0; i--) {
      let have = a[i] - owed;
      owed = 0;
      if (have < b[i]) {
        have += 10;
        owed = 1;
        if (i > 0) opened[i - 1] = true;
      }
      top[i] = have;
    }
    return { total: first - second, marks: opened, top, changed: top.map((value, i) => value !== a[i]) };
  }

  const work = (set) => {
    const [first, second] = [amount(set.firstHundreds, set.firstRest), amount(set.secondHundreds, set.secondRest)];
    const done = set.takeAway ? takeAway(first, second) : add(first, second);
    return { first, second, done, sign: set.takeAway ? "−" : "+" };
  };

  // Round to the nearest ten, hundred, or thousand. A number exactly halfway goes up
  function round(count, place) {
    const low = Math.floor(count / place) * place;
    const high = low + place;
    const exact = count === low;
    const tie = count - low === place / 2;
    const up = count - low >= place / 2;
    return { low, high, half: low + place / 2, below: count - low, above: high - count, exact, tie, up, to: exact ? count : up ? high : low };
  }

  // The digit that decides: the one just to the right of the place being rounded to
  function decider(count, place) {
    const next = place / 10;
    return { digit: Math.floor(count / next) % 10, name: NAMES[4 - Math.round(Math.log10(next))] };
  }
  function lookAt(count, place) {
    const r = round(count, place);
    const d = decider(count, place);
    if (r.exact) return `${name(count)} is already a whole number of ${PLACE_NAMES[place]}s`;
    return `the ${d.name} digit, ${d.digit}: ${d.digit >= 5 ? `5 or more, so round up to ${name(r.high)}` : `less than 5, so round down to ${name(r.low)}`}`;
  }

  // The place to round to before a sum: hundreds for numbers in the thousands, tens for smaller ones
  const checkPlace = (first, second) => (Math.max(first, second) >= 1000 ? 100 : 10);
  function estimate(set) {
    const { first, second, sign } = work(set);
    const place = checkPlace(first, second);
    const [a, b] = [round(first, place).to, round(second, place).to];
    // Negatives come later in the course, so a take-away that would go below zero shows no rounded sum
    if (set.takeAway && (b > a || second > first)) return "–";
    return `to the nearest ${PLACE_NAMES[place]}: ${name(a)} ${sign} ${name(b)} = ${name(set.takeAway ? a - b : a + b)}`;
  }

  // Adding undoes taking away, and taking away undoes adding, so it checks the answer
  function check(set) {
    const { first, second, done } = work(set);
    if (!done) return "–";
    return set.takeAway ? `${name(done.total)} + ${name(second)} = ${name(first)}` : `${name(done.total)} − ${name(second)} = ${name(first)}`;
  }

  return { START, START_ROUND, COLUMNS, NAMES, PLACES, PLACE_NAMES, amount, digits, name, add, takeAway, work, round, decider, lookAt, checkPlace, estimate, check };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.PaperSums = paperSumsModel();
