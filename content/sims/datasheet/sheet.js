// datasheet/sheet.js - Two datasheets as plain data, and the sums a designer does with them. No drawing in it.
//
// A datasheet is the maker's written promise about a chip: what each pin is, what the part does, the conditions it
// needs, and how long it takes. These two sheets are written for this course, for the two parts a learner has
// already built from gates: an eight-bit register and a four-bit counter. The pin layouts follow the standard
// parts of those kinds (the 74HC574 and 74HC161 families) so the skill carries straight over, and the times are
// round numbers of the size those families have. The wording, tables and drawings are our own.
//
// Times are in nanoseconds (ns): billionths of a second. Each timing row has one number per supply voltage,
// because every chip of this kind is slower on a lower voltage.

const VOLTS = [2, 4.5, 6];

const SHEETS = {
  register: {
    title: "Eight-bit register with outputs that can let go",
    short: "Register",
    about: "Eight flip-flops with one shared clock. At each rising edge of the clock, every Q takes the value on its D. One pin disconnects all eight outputs, so several of these can share a bus.",
    family: "74HC574",
    pins: [
      { n: 1, name: "OE", bar: true, does: "output enable. At 0 the outputs drive their pins. At 1 they let go" },
      { n: 2, name: "D0", does: "data in, bit 0" }, { n: 3, name: "D1", does: "data in, bit 1" }, { n: 4, name: "D2", does: "data in, bit 2" }, { n: 5, name: "D3", does: "data in, bit 3" },
      { n: 6, name: "D4", does: "data in, bit 4" }, { n: 7, name: "D5", does: "data in, bit 5" }, { n: 8, name: "D6", does: "data in, bit 6" }, { n: 9, name: "D7", does: "data in, bit 7" },
      { n: 10, name: "GND", does: "ground: the 0 V side of the supply" },
      { n: 11, name: "CLK", does: "clock. The part acts when this goes from 0 to 1" },
      { n: 12, name: "Q7", does: "data out, bit 7" }, { n: 13, name: "Q6", does: "data out, bit 6" }, { n: 14, name: "Q5", does: "data out, bit 5" }, { n: 15, name: "Q4", does: "data out, bit 4" },
      { n: 16, name: "Q3", does: "data out, bit 3" }, { n: 17, name: "Q2", does: "data out, bit 2" }, { n: 18, name: "Q1", does: "data out, bit 1" }, { n: 19, name: "Q0", does: "data out, bit 0" },
      { n: 20, name: "VCC", does: "the positive side of the supply" },
    ],
    table: {
      head: ["OE", "CLK", "D", "Q"],
      rows: [
        ["0", "rises", "0", "0"],
        ["0", "rises", "1", "1"],
        ["0", "does not rise", "any", "keeps its value"],
        ["1", "any", "any", "lets go of its pin"],
      ],
      notes: ["A bar over a pin's name means the pin is active at 0, not at 1. OE has a bar: outputs are on when it is 0.", "With OE at 1 the flip-flops still take D at each rising edge. Only the output pins are disconnected."],
    },
    limits: [
      ["Supply voltage, working", "2.0 V to 6.0 V"],
      ["Supply voltage, never exceed", "7.0 V"],
      ["Current one output can supply", "6 mA at 4.5 V"],
      ["Temperature, working", "−40 °C to 125 °C"],
    ],
    timing: [
      { key: "delay", name: "Delay, clock rise to Q", side: "at most", ns: [150, 30, 25] },
      { key: "setup", name: "Setup: D steady before the clock rise", side: "at least", ns: [60, 12, 10] },
      { key: "hold", name: "Hold: D steady after the clock rise", side: "at least", ns: [5, 5, 5] },
      { key: "enable", name: "Delay, OE to outputs on or off", side: "at most", ns: [140, 28, 24] },
    ],
    fastest: [6, 30, 35],
  },
  counter: {
    title: "Four-bit counter that can be loaded",
    short: "Counter",
    about: "Four flip-flops that count up by one at each rising edge of the clock while both count pins are 1. It can instead take a new value from its D pins, or be reset to 0.",
    family: "74HC161",
    pins: [
      { n: 1, name: "MR", bar: true, does: "reset. At 0 the count goes to 0000 at once, without waiting for the clock" },
      { n: 2, name: "CLK", does: "clock. The part acts when this goes from 0 to 1" },
      { n: 3, name: "D0", does: "data in, bit 0" }, { n: 4, name: "D1", does: "data in, bit 1" }, { n: 5, name: "D2", does: "data in, bit 2" }, { n: 6, name: "D3", does: "data in, bit 3" },
      { n: 7, name: "CEP", does: "count enable. Must be 1 to count" },
      { n: 8, name: "GND", does: "ground: the 0 V side of the supply" },
      { n: 9, name: "PE", bar: true, does: "load. At 0 the next clock rise copies D into Q" },
      { n: 10, name: "CET", does: "second count enable. Must be 1 to count, and for TC to show" },
      { n: 11, name: "Q3", does: "count out, bit 3" }, { n: 12, name: "Q2", does: "count out, bit 2" }, { n: 13, name: "Q1", does: "count out, bit 1" }, { n: 14, name: "Q0", does: "count out, bit 0" },
      { n: 15, name: "TC", does: "top count. 1 while the count is 1111 and CET is 1: the carry into the next counter" },
      { n: 16, name: "VCC", does: "the positive side of the supply" },
    ],
    table: {
      head: ["MR", "CLK", "PE", "CEP and CET", "Q"],
      rows: [
        ["0", "any", "any", "any", "0000, at once"],
        ["1", "rises", "0", "any", "takes D"],
        ["1", "rises", "1", "both 1", "counts up by one"],
        ["1", "rises", "1", "either 0", "keeps its value"],
        ["1", "does not rise", "any", "any", "keeps its value"],
      ],
      notes: ["MR and PE have bars: each acts at 0. For plain counting, hold both at 1.", "After 1111 the count goes around to 0000."],
    },
    limits: [
      ["Supply voltage, working", "2.0 V to 6.0 V"],
      ["Supply voltage, never exceed", "7.0 V"],
      ["Current one output can supply", "4 mA at 4.5 V"],
      ["Temperature, working", "−40 °C to 125 °C"],
    ],
    timing: [
      { key: "delay", name: "Delay, clock rise to Q", side: "at most", ns: [190, 38, 32] },
      { key: "setup", name: "Setup: D steady before the clock rise", side: "at least", ns: [80, 16, 14] },
      { key: "load", name: "Setup: PE steady before the clock rise", side: "at least", ns: [100, 20, 17] },
      { key: "hold", name: "Hold: D and PE steady after the clock rise", side: "at least", ns: [0, 0, 0] },
    ],
    fastest: [5, 23, 27],
  },
};

const column = (volts) => Math.max(0, VOLTS.indexOf(Number(volts)));
// One timing number off a sheet: the part, the row's key, and the supply voltage
const time = (part, key, volts) => SHEETS[part].timing.find((row) => row.key === key).ns[column(volts)];

// Experiment 1. D becomes steady "before" ns ahead of the clock rise and changes again "after" ns behind it.
// The sheet promises the bit is caught only if D kept still for the whole setup and hold window.
function caught(part, volts, before, after) {
  const setup = time(part, "setup", volts);
  const hold = time(part, "hold", volts);
  const early = before >= setup;
  const stays = after >= hold;
  const words = early && stays
    ? `Caught for certain. D was steady ${before} ns before the rise (the sheet asks for ${setup}) and ${after} ns after it (the sheet asks for ${hold}).`
    : !early
      ? `Not promised. D settled only ${before} ns before the rise, and the sheet asks for at least ${setup} ns. The flip-flop may take the old bit, the new one, or dither for a moment.`
      : `Not promised. D changed again ${after} ns after the rise, and the sheet asks for at least ${hold} ns of hold.`;
  return { ok: early && stays, setup, hold, delay: time(part, "delay", volts), words };
}

// Experiment 2. One part's Q feeds the D of another part of the same kind, both on one clock, "period" ns between rises.
// After a rise the sender's Q may take up to its delay to change, and the receiver needs it steady for its setup
// time before the next rise. So the clock can tick no faster than delay + setup allows.
function chain(part, volts, period) {
  const delay = time(part, "delay", volts);
  const setup = time(part, "setup", volts);
  const needs = delay + setup;
  const spare = period - needs;
  const top = 1000 / needs; // in MHz, since 1000 ns is one millionth of a second
  const words = spare >= 0
    ? `Works. Q is ready by ${delay} ns and the next part needs it ${setup} ns before its rise: ${needs} ns in all. You gave ${period} ns, so ${spare} ns ${spare === 1 ? "is" : "are"} spare.`
    : `Too fast. Q may take ${delay} ns and the next part needs ${setup} ns of setup: ${needs} ns in all. You gave ${period} ns, which is ${-spare} ns short.`;
  return { ok: spare >= 0, delay, setup, needs, spare, top, words };
}

// Ticks per second for a gap between ticks, said the way a sheet says it
const rate = (period) => (1000 / period >= 10 ? `${Math.round(1000 / period)} MHz` : `${(1000 / period).toFixed(1)} MHz`);

const Sheet = { VOLTS, SHEETS, time, caught, chain, rate };

// Lets a test load this file with Node; in a page it is a plain script and `Sheet` is a global
if (typeof module !== "undefined") module.exports = Sheet;
