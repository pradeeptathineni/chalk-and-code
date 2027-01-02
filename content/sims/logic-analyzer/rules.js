// logic-analyzer/rules.js - Captures every tick of the small computer the way a logic analyzer would, with no drawing in it.
//
// A logic analyzer clips a probe onto each wire it is asked to watch. At every sample it writes down a 0 or a 1
// for each probe, and afterward shows the whole record as rows against time. It knows nothing about the circuit:
// it only reports what the wires did. This file makes such a record from the-machine/machine.js (loaded first):
//   - one probe on each of the 16 control lines, clipped at the pin of the part where the line ends
//   - eight probes on the bus, shown together as one byte
// and holds the cases a learner works through: a healthy machine, then machines with one fault each.
// The cases, the judging and the wording are our own.

// machine.js shares this page and has many names of its own, so everything here stays inside one function
const Analyzer = (() => {
const LINES = Object.keys(Machine.SIGNALS);

// Runs a machine and records what the probes saw at each tick:
//   on     the control lines that were 1 at their pins
//   bus    the byte on the bus, or null when no part was sending (the wires then read as zeros)
//   fight  true when two parts sent at once, so the bus could not be trusted
// This analyzer's memory holds 96 ticks, then it stops recording. Real ones run out too: that is their memory depth.
const DEPTH = 96;
function capture(bytes, build = null, limit = DEPTH) {
  const m = Machine.newMachine(bytes, build);
  const ticks = [];
  while (!m.halted && ticks.length < limit) {
    const result = Machine.tick(m);
    ticks.push({ n: ticks.length + 1, step: result.step, on: LINES.filter((line) => result.live.includes(line)), bus: result.bus, driver: result.driver, fight: Boolean(result.fight) });
  }
  return { ticks, shown: m.shown.slice(), halted: m.halted };
}

// A complete machine with one thing changed
const withBuild = (change) => { const build = Machine.fullBuild(); change(build); return build; };
const patched = (bytes, address, byte) => bytes.map((b, i) => (i === address ? byte : b));
const ADD = Machine.PROGRAMS.add.bytes;
const COUNT = Machine.PROGRAMS.count.bytes;

// The cases. "meant" is the program as its author wrote it, shown beside the capture. "bytes" is what is really
// in memory and "build" how the machine is really wired. "kind" says where the fault lies, for the hint.
const CASES = {
  healthy: {
    title: "A healthy machine", meant: ADD, bytes: ADD, build: null, kind: "none",
    story: "This machine adds 38 and 27 and shows 65, as it should. Nothing is wrong. Use it to learn to read a capture.",
  },
  byte: {
    title: "It shows 38", meant: ADD, bytes: patched(ADD, 1, 0x2e), build: null, kind: "memory",
    story: "The same program should show 65, but the display shows 38. The machine is wired correctly. One byte in memory is not the byte the program's author wrote.",
  },
  wire: {
    title: "It shows 38 again", meant: ADD, bytes: ADD, build: withBuild((b) => (b.b.pins.bIn = null)), kind: "wire",
    story: "The display shows 38 again, but this time every byte in memory is right. A control line has come off its pin.",
  },
  fight: {
    title: "It never finishes", meant: ADD, bytes: ADD, build: withBuild((b) => (b.a.pins.aOut = "ramOut")), kind: "wire",
    story: "The display never shows anything and the machine never halts, so the capture runs until the analyzer's memory is full. Every byte in memory is right. A control line has been joined to a pin where it does not belong.",
  },
  late: {
    title: "It stops one short", meant: COUNT, bytes: patched(COUNT, 5, 0xf0), build: null, kind: "memory",
    story: "This program should count 5, 4, 3, 2, 1, 0 and stop. The display shows 5, 4, 3, 2, 1 and the machine stops without showing 0. The capture is long, and the fault is near its end.",
  },
};

// The learner's own fault: one control line pulled off its pin in the machine that adds. It becomes the case "yours"
function cut(line) {
  const build = withBuild((b) => {
    for (const part of Object.values(b)) for (const [pin, wired] of Object.entries(part.pins)) if (wired === line) part.pins[pin] = null;
  });
  CASES.yours = { title: "Your broken wire", meant: ADD, bytes: ADD, build, kind: "wire", story: `You pulled the wire for "${Machine.SIGNALS[line].name}" off its pin, and the capture has run. Find the first tick that differs from a healthy machine, if one does.` };
}

const record = (key) => capture(CASES[key].bytes, CASES[key].build);
const meantRecord = (key) => capture(CASES[key].meant, null);
const same = (x, y) => x && y && x.bus === y.bus && x.fight === y.fight && x.on.length === y.on.length && x.on.every((line) => y.on.includes(line));

// The first tick where the capture departs from what the program as written would do on a healthy machine, or 0 if none does
function firstWrong(key) {
  const got = record(key).ticks;
  const want = meantRecord(key).ticks;
  for (let i = 0; i < Math.max(got.length, want.length); i++) if (!same(got[i], want[i])) return i + 1;
  return 0;
}

const byteWords = (bus) => `${Machine.bits(bus >> 4, 4)} ${Machine.bits(bus & 15, 4)} (${bus})`;
const names = (lines) => { const all = lines.map((line) => `"${Machine.SIGNALS[line].name}"`); return all.length < 3 ? all.join(" and ") : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`; };

// One tick of a capture in words: which lines were on and what the bus carried
function sayTick(tick) {
  if (!tick) return "";
  const lines = tick.on.length ? `${names(tick.on)} ${tick.on.length === 1 ? "was" : "were"} on` : "no line was on";
  const bus = tick.fight ? "Two parts were sending at once, so the bus cannot be read" : tick.bus === null ? "No part was sending, so the bus was empty" : `The bus carried ${byteWords(tick.bus)}`;
  return `Tick ${tick.n}: ${lines}. ${bus}.`;
}

// What is different at the first wrong tick, in words
function sayFault(key) {
  const n = firstWrong(key);
  if (!n) return "";
  const got = record(key).ticks[n - 1];
  const want = meantRecord(key).ticks[n - 1];
  if (!got) return `The machine had stopped by tick ${n}, when it should have carried on.`;
  const missing = want ? want.on.filter((line) => !got.on.includes(line)) : [];
  const extra = want ? got.on.filter((line) => !want.on.includes(line)) : got.on;
  if (got.fight) return `At tick ${n}, ${names(got.on.filter((line) => Machine.SIGNALS[line].kind === "out"))} were on together. Two parts sent at once, and only one may. ${names(extra)} had no business being on at this step.`;
  if (missing.length) return `At tick ${n}, ${names(missing)} should have been on at its pin and stayed at 0, so the byte on the bus went nowhere.`;
  if (extra.length) return `At tick ${n}, ${names(extra)} was on when this step does not call for it.`;
  return `At tick ${n} the bus carried ${byteWords(got.bus)}. The program as written puts ${byteWords(want.bus)} there.`;
}

// Judges the learner's answer: the tick they say is the first one to go wrong
function judge(key, n) {
  const first = firstWrong(key);
  const ticks = record(key).ticks;
  if (!first) return { right: false, words: "Nothing is wrong in this capture: every tick matches the program as written. Pick another machine to hunt a fault." };
  if (n === first) return { right: true, words: `Yes. ${sayFault(key)}` };
  if (n < first) return { right: false, words: `Tick ${n} is as it should be. ${sayTick(ticks[n - 1])} The first fault comes later.` };
  return { right: false, words: `By tick ${n} something had already gone wrong, so this is damage from an earlier fault. Find the first tick that differs.` };
}

// The next tick after "from" (or before it, going back) where a line was on, or 0 if there is none: a trigger
function nextOn(key, line, from, back = false) {
  const ticks = record(key).ticks;
  const hits = ticks.filter((tick) => tick.on.includes(line) && (back ? tick.n < from : tick.n > from));
  return hits.length ? (back ? hits[hits.length - 1].n : hits[0].n) : 0;
}

// What a slower analyzer would have recorded: it looks only at every "every"-th tick and holds each value until its next look.
// Returns the ticks as seen, and how many times a line being on was missed altogether.
function sampled(key, every) {
  const ticks = record(key).ticks;
  const seen = ticks.map((tick, i) => ({ ...ticks[i - (i % every)], n: tick.n, held: i % every !== 0 }));
  let pulses = 0;
  let missed = 0;
  ticks.forEach((tick, i) => tick.on.forEach(() => { pulses += 1; if (i % every !== 0) missed += 1; }));
  return { ticks: seen, pulses, missed };
}

// The program as written, one line per byte that matters: address, bits, and the byte read as an instruction or a number
function listing(key) {
  const bytes = CASES[key].meant;
  const data = bytes === COUNT ? Machine.PROGRAMS.count.data : Machine.PROGRAMS.add.data;
  const last = bytes.reduce((end, byte, i) => (byte ? i : end), 0);
  const lines = [];
  for (let i = 0; i <= last; i++) {
    if (!bytes[i] && !data.includes(i)) continue;
    lines.push({ address: i, bits: `${Machine.bits(bytes[i] >> 4, 4)} ${Machine.bits(bytes[i] & 15, 4)}`, reads: data.includes(i) ? `the number ${bytes[i]}` : Machine.readAs(bytes[i]) });
  }
  return lines;
}

return { LINES, DEPTH, CASES, cut, capture, record, meantRecord, firstWrong, sayTick, sayFault, judge, nextOn, sampled, listing };
})();

// Lets a test load this file with Node; in a page it is a plain script and `Analyzer` is a global
if (typeof module !== "undefined") module.exports = Analyzer;
