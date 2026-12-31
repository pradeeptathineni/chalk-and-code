// logic-parts/rules.js - The rules of the parts a small computer is built from.
//
// The rules live here, apart from the drawing, so they can be tested in Node (tools/logic-parts.test.mjs).
// Each part is a plain function: what goes in, what comes out. Nothing here remembers anything by itself;
// a view keeps the state and asks these functions what happens next.

// The bits of n, biggest place first, as a string such as "0101"
const bitsOf = (n, width = 4) => (n & ((1 << width) - 1)).toString(2).padStart(width, "0");

// ---- Choosing ----

// A multiplexer with two inputs, made from gates: (A AND NOT S) OR (B AND S).
// Returns every wire inside it, so the drawing can light each one.
function pickOfTwo(a, b, s) {
  const notS = s ? 0 : 1;
  const top = a & notS;
  const bottom = b & s;
  return { notS, top, bottom, out: top | bottom };
}
// A multiplexer with four inputs and two select bits: the select bits read as a number name the input that passes
const pickOfFour = (inputs, select) => inputs[select & 3];

// A decoder: the input bits read as a number name the one output line that is on
const decode = (n, width) => Array.from({ length: 1 << width }, (_, line) => (line === (n & ((1 << width) - 1)) ? 1 : 0));
// How one decoder line is built: an AND gate fed by every input bit, each one straight or through a NOT.
// Returns one entry per input bit, biggest place first: true where the bit is used straight.
const lineRecipe = (line, width) => Array.from({ length: width }, (_, i) => ((line >> (width - 1 - i)) & 1) === 1);

// The ALU: a four-bit adder, a switch that turns it into a subtractor, and two flags.
// Subtracting sends every bit of B flipped and a carry in of 1 (see take-away/rules.js).
function alu(a, b, subtract) {
  const sent = subtract ? ~b & 15 : b & 15;
  const total = (a & 15) + sent + (subtract ? 1 : 0);
  const answer = total & 15;
  return { sent, answer, carry: total >> 4, zero: answer === 0 ? 1 : 0 };
}

// ---- Remembering and keeping time ----

// A D latch: while "store" is 1 the output follows D; when it drops to 0 the output stays as it was
const latch = (q, d, store) => (store ? d : q);
// A flip-flop: takes D only at the moment the clock goes from 0 to 1, and at no other time
const flipFlop = (q, d, clockBefore, clockNow) => (!clockBefore && clockNow ? d : q);
// A register on a clock tick: takes the incoming value when its "in" signal is on, and otherwise keeps its own
const registerTick = (value, incoming, takeIn, width = 8) => (takeIn ? incoming & ((1 << width) - 1) : value);
// A counter on a clock tick: takes a new value when "in" is on, and if not, counts up by one when "count" is on.
// Past its largest value it goes around to zero.
function counterTick(value, { count, takeIn, incoming }, width = 4) {
  const mask = (1 << width) - 1;
  if (takeIn) return incoming & mask;
  return count ? (value + 1) & mask : value;
}

// ---- Memory ----

// Sixteen rows of one byte each. The address picks the row
const readRow = (rows, address) => rows[address & 15];
const writeRow = (rows, address, byte) => rows.map((row, i) => (i === (address & 15) ? byte & 255 : row));

// ---- The bus ----

// What is on the bus: the value of the one part whose "out" signal is on.
// With no sender the bus is empty and reads as zeros. With two or more senders the values clash and nothing can be trusted.
function busNow(parts) {
  const senders = parts.filter((part) => part.out);
  if (senders.length === 0) return { value: 0, empty: true, clash: false, senders: [] };
  if (senders.length > 1) return { value: null, empty: false, clash: true, senders: senders.map((part) => part.name) };
  return { value: senders[0].value & 255, empty: false, clash: false, senders: [senders[0].name] };
}
// One clock tick on the bus: every part whose "in" signal is on takes what the bus carries.
// On a clash nothing is taken, so a mistake never spoils a register.
function busTick(parts) {
  const bus = busNow(parts);
  const takers = bus.clash ? [] : parts.filter((part) => part.takes).map((part) => part.name);
  const after = parts.map((part) => (takers.includes(part.name) ? { ...part, value: bus.value } : { ...part }));
  return { bus, takers, parts: after };
}

// One name for the page and for the test (which loads this file with vm, as a page would)
const Rules = { bitsOf, pickOfTwo, pickOfFour, decode, lineRecipe, alu, latch, flipFlop, registerTick, counterTick, readRow, writeRow, busNow, busTick };
