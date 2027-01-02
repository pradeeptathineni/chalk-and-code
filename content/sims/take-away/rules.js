// take-away/rules.js - Four-bit numbers below zero, and subtracting with an adder.
//
// The rules live here, apart from the drawing, so they can be tested in Node (tools/take-away.test.mjs).
//   A pattern of four bits is one of 16. Read as a plain count it is 0 to 15.
//   Read as a signed number, patterns with the top bit on stand for -8 to -1 (two's complement).
//   The opposite of a number: flip every bit, then add 1.
//   A - B on an adder: send every bit of B flipped, and set the carry in to 1.
//   After a subtraction the carry out is 1 when nothing had to be borrowed (A was at least as big as B).

const BITS = 4;
const SIZE = 1 << BITS; // 16 patterns
const MASK = SIZE - 1;
const PLACES = [8, 4, 2, 1];

// The four bits of n, biggest place first, as a string such as "0101"
const bitsOf = (n) => (n & MASK).toString(2).padStart(BITS, "0");
// The pattern read as a signed number: the top bit counts as -8
const signedOf = (n) => ((n & MASK) >= SIZE / 2 ? (n & MASK) - SIZE : n & MASK);
// Every bit flipped
const flipped = (n) => ~n & MASK;
// The pattern that stands for the opposite number: flip, then add 1
const opposite = (n) => (flipped(n) + 1) & MASK;
// A minus sign that reads well, not a hyphen
const show = (n) => (n < 0 ? `−${-n}` : `${n}`);

// Adds two patterns and a carry in, one column at a time from the right, the way the four-bit adder does.
// Returns the four sum bits as a number, the carry out, and the carry into each column (ones column first).
function add(a, b, carryIn) {
  let carry = carryIn ? 1 : 0;
  let sum = 0;
  const carries = [];
  for (let i = 0; i < BITS; i++) {
    carries.push(carry);
    const total = ((a >> i) & 1) + ((b >> i) & 1) + carry;
    sum |= (total & 1) << i;
    carry = total >> 1;
  }
  return { sum, carry, carries };
}

// What the adder does with A and B when the subtract switch is off or on
function work(a, b, subtract) {
  const sent = subtract ? flipped(b) : b & MASK;
  const carryIn = subtract ? 1 : 0;
  const { sum, carry, carries } = add(a & MASK, sent, carryIn);
  return { a: a & MASK, b: b & MASK, subtract: !!subtract, sent, carryIn, sum, carry, carries, zero: sum === 0 ? 1 : 0 };
}

// One sentence on what just happened, for the subtract view (numbers read as signed where that helps)
function tellSubtract(w) {
  const sumLine = `${bitsOf(w.a)} + ${bitsOf(w.sent)}${w.carryIn ? " + 1" : ""} = ${bitsOf(w.sum)}`;
  if (!w.subtract) {
    const fits = w.a + w.b < SIZE;
    return `Adding: ${sumLine}. ${w.a} + ${w.b} is ${w.a + w.b}${fits ? "." : `, which is too big for four bits, so ${w.sum} is left and the carry out is 1.`}`;
  }
  const real = w.a - w.b;
  if (real >= 0) return `Subtracting: B is flipped and the carry in is 1. ${sumLine}. ${w.a} − ${w.b} is ${real}. The carry out is 1 and is not part of the answer.`;
  if (real < -SIZE / 2) return `Subtracting: B is flipped and the carry in is 1. ${sumLine}. ${w.a} − ${w.b} is ${show(real)}, which is below −8, the lowest a four-bit signed number can hold, so ${bitsOf(w.sum)} can't show it. The carry out is 0: a borrow was needed.`;
  return `Subtracting: B is flipped and the carry in is 1. ${sumLine}. Read ${bitsOf(w.sum)} as a signed number: ${show(signedOf(w.sum))}. ${w.a} − ${w.b} is ${show(real)}.`;
}

// One sentence on what the two flags say, for the flags view (numbers read as plain counts, as the machine does)
function tellFlags(w) {
  const z = w.zero ? "Z is 1: every answer bit is 0." : "Z is 0: at least one answer bit is 1.";
  if (!w.subtract) {
    const c = w.carry ? `C is 1: ${w.a} + ${w.b} is ${w.a + w.b}, too big for four bits, so 16 was carried out and ${w.sum} is left.` : `C is 0: ${w.a} + ${w.b} fits in four bits.`;
    return `${z} ${c}`;
  }
  const c = w.carry
    ? `C is 1: nothing had to be borrowed, so A is at least as big as B.`
    : `C is 0: a borrow was needed, so A is smaller than B. The count went around past 0 and shows ${w.sum}.`;
  return `${z} ${c}`;
}

// One sentence on the chosen pattern, for the wheel view
function tellWheel(n, last) {
  const s = signedOf(n);
  const base = `${bitsOf(n)} is ${n & MASK} as a plain count${s < 0 ? ` and ${show(s)} as a signed number, because its top bit counts as −8.` : ", and the same as a signed number, because its top bit is 0."}`;
  if (last === "flip") return `Every bit flipped. ${base} Add 1 to finish making the opposite.`;
  if (last === "opposite") return `Flipped, then one added. ${base}`;
  if (last === "up" && (n & MASK) === 0) return `Up one from 1111 goes around to 0000: the carry out of the top bit has nowhere to go. ${base}`;
  if (last === "down" && (n & MASK) === MASK) return `Down one from 0000 goes around to 1111. ${base}`;
  return base;
}

// One name for the page and for the test (which loads this file with vm, as a page would)
const TakeAway = { BITS, SIZE, MASK, PLACES, bitsOf, signedOf, flipped, opposite, show, add, work, tellSubtract, tellFlags, tellWheel };
