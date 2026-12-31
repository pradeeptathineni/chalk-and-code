// the-machine/machine.js - The rules of a small 8-bit computer, with no drawing in it.
//
// The machine has one shared road for data, the bus, which is 8 wires wide. Every part hangs off the bus:
//   PC   program counter: the 4-bit address of the next instruction
//   MAR  memory address register: the 4-bit address the memory is looking at right now
//   RAM  memory: 16 bytes, holding both the program and its numbers
//   IR   instruction register: the byte being carried out. High 4 bits say what to do, low 4 bits say where
//   A    the register that holds the running answer
//   B    the register that holds the second number for the adder
//   ALU  the adder from earlier lessons. It subtracts by adding the two's complement
//   C, Z flags: C keeps the adder's carry out, Z is 1 when the answer was zero
//   OUT  the display register
//
// Each clock tick does one small step. A step turns on a few control signals. At most one of them
// lets a part put its value ON the bus (a driver); any number of parts may take the value OFF the bus.
// Two drivers at once would fight, so the control table below never asks for that, and a test checks it.
//
// Design after the SAP-1 machine in Malvino and Brown, "Digital Computer Electronics", and Ben Eater's
// breadboard build of it. The code and the wording here are our own.

// Control signals. "out" signals drive the bus, "in" signals load from it, the rest act inside one part.
const SIGNALS = {
  pcOut: { kind: "out", part: "pc", words: "the program counter puts its address on the bus" },
  ramOut: { kind: "out", part: "ram", words: "memory puts the byte at that address on the bus" },
  irOut: { kind: "out", part: "ir", words: "the instruction register puts its low four bits on the bus" },
  aOut: { kind: "out", part: "a", words: "register A puts its value on the bus" },
  aluOut: { kind: "out", part: "alu", words: "the adder puts its answer on the bus" },
  marIn: { kind: "in", part: "mar", words: "the memory address register takes it" },
  ramIn: { kind: "in", part: "ram", words: "memory stores it at that address" },
  irIn: { kind: "in", part: "ir", words: "the instruction register takes it" },
  aIn: { kind: "in", part: "a", words: "register A takes it" },
  bIn: { kind: "in", part: "b", words: "register B takes it" },
  outIn: { kind: "in", part: "out", words: "the display takes it" },
  pcIn: { kind: "in", part: "pc", words: "the program counter takes it, so the next instruction comes from there" },
  pcCount: { kind: "act", part: "pc", words: "the program counter counts up by one" },
  subtract: { kind: "act", part: "alu", words: "the adder is switched to subtract" },
  flagsIn: { kind: "act", part: "flags", words: "the flags remember the carry and whether the answer is zero" },
  halt: { kind: "act", part: "clock", words: "the clock stops" },
};

// The instruction set: what each 4-bit code means, and its steps after the two fetch steps.
// "needs" names a flag that must be 1 for the steps to run; without it the instruction does nothing.
const INSTRUCTIONS = {
  0b0000: { name: "NOP", operand: false, means: "do nothing", steps: [] },
  0b0001: { name: "LOAD", operand: true, means: "copy the byte at this address into A", steps: [["irOut", "marIn"], ["ramOut", "aIn"]] },
  0b0010: { name: "ADD", operand: true, means: "add the byte at this address to A", steps: [["irOut", "marIn"], ["ramOut", "bIn"], ["aluOut", "aIn", "flagsIn"]] },
  0b0011: { name: "SUB", operand: true, means: "subtract the byte at this address from A", steps: [["irOut", "marIn"], ["ramOut", "bIn"], ["subtract", "aluOut", "aIn", "flagsIn"]] },
  0b0100: { name: "STORE", operand: true, means: "copy A into memory at this address", steps: [["irOut", "marIn"], ["aOut", "ramIn"]] },
  0b0101: { name: "LOADI", operand: true, means: "put this small number straight into A", steps: [["irOut", "aIn"]] },
  0b0110: { name: "JUMP", operand: true, means: "carry on from this address", steps: [["irOut", "pcIn"]] },
  0b0111: { name: "JUMPC", operand: true, means: "carry on from this address if the carry flag is 1", needs: "c", steps: [["irOut", "pcIn"]] },
  0b1000: { name: "JUMPZ", operand: true, means: "carry on from this address if the zero flag is 1", needs: "z", steps: [["irOut", "pcIn"]] },
  0b1110: { name: "OUT", operand: false, means: "show A on the display", steps: [["aOut", "outIn"]] },
  0b1111: { name: "HALT", operand: false, means: "stop the clock", steps: [["halt"]] },
};

// Every instruction starts with the same two steps, which fetch it from memory
const FETCH = [["pcOut", "marIn"], ["ramOut", "irIn", "pcCount"]];

// Programs to load. Each is 16 bytes. "data" lists the addresses that hold numbers, not instructions.
const PROGRAMS = {
  add: {
    title: "Add two numbers",
    about: "Adds the numbers at addresses 14 and 15 and shows the answer.",
    data: [14, 15],
    bytes: [0x1e, 0x2f, 0xe0, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 28, 14],
  },
  count: {
    title: "Count down to zero",
    about: "Starts at the number at address 15 and counts down, showing each value, then stops at 0.",
    data: [14, 15],
    bytes: [0x1f, 0xe0, 0x3e, 0x85, 0x61, 0xe0, 0xf0, 0, 0, 0, 0, 0, 0, 0, 1, 5],
  },
  multiply: {
    title: "Multiply by adding again and again",
    about: "Multiplies the numbers at addresses 14 and 15. This machine has no multiply instruction, so the program adds in a loop.",
    data: [12, 13, 14, 15],
    bytes: [0x1e, 0x3c, 0x76, 0x1d, 0xe0, 0xf0, 0x4e, 0x1d, 0x2f, 0x4d, 0x60, 0, 1, 0, 6, 7],
  },
  blank: {
    title: "Empty memory",
    about: "Sixteen bytes of zeros. Enter your own program in binary.",
    data: [],
    bytes: new Array(16).fill(0),
  },
};

// A machine with everything at zero and the given 16 bytes in memory
function newMachine(bytes) {
  return {
    pc: 0, mar: 0, ir: 0, a: 0, b: 0, out: 0, c: 0, z: 0,
    ram: bytes.slice(0, 16).map((v) => v & 255),
    step: 0, // which step of the current instruction comes next: 0 and 1 fetch, 2 and up carry it out
    halted: false,
    ticks: 0,
    shown: [], // every value the display has taken, in order
  };
}

// The signals the control unit turns on for the step that comes next
function signalsFor(m) {
  if (m.halted) return [];
  if (m.step < FETCH.length) return FETCH[m.step];
  const ins = INSTRUCTIONS[m.ir >> 4];
  if (!ins || (ins.needs && !m[ins.needs])) return [];
  return ins.steps[m.step - FETCH.length] || [];
}

// What the adder shows right now. To subtract it flips every bit of B and adds 1: the two's complement.
function alu(m, subtract) {
  const b = subtract ? (~m.b & 255) + 1 : m.b;
  const sum = m.a + b;
  return { value: sum & 255, carry: sum > 255 ? 1 : 0 };
}

// One clock tick. Returns what happened so the page can show and say it.
function tick(m) {
  if (m.halted) return { signals: [], bus: null, driver: null, loaders: [], done: false, halted: true };
  const signals = signalsFor(m);
  const on = (s) => signals.includes(s);
  const adder = alu(m, on("subtract"));

  // First, the one part allowed to drive the bus puts its value there
  let bus = null;
  let driver = null;
  if (on("pcOut")) [bus, driver] = [m.pc, "pc"];
  if (on("ramOut")) [bus, driver] = [m.ram[m.mar], "ram"];
  if (on("irOut")) [bus, driver] = [m.ir & 15, "ir"];
  if (on("aOut")) [bus, driver] = [m.a, "a"];
  if (on("aluOut")) [bus, driver] = [adder.value, "alu"];

  // Then every part told to load takes the value off the bus
  const loaders = [];
  if (on("marIn")) { m.mar = bus & 15; loaders.push("mar"); }
  if (on("ramIn")) { m.ram[m.mar] = bus; loaders.push("ram"); }
  if (on("irIn")) { m.ir = bus; loaders.push("ir"); }
  if (on("bIn")) { m.b = bus; loaders.push("b"); }
  if (on("outIn")) { m.out = bus; m.shown.push(bus); loaders.push("out"); }
  if (on("flagsIn")) { m.c = adder.carry; m.z = adder.value === 0 ? 1 : 0; }
  if (on("aIn")) { m.a = bus; loaders.push("a"); }
  if (on("pcIn")) { m.pc = bus & 15; loaders.push("pc"); }
  if (on("pcCount")) m.pc = (m.pc + 1) & 15;
  if (on("halt")) m.halted = true;

  // Move to the next step, or back to fetch when this instruction has no steps left
  const wasStep = m.step;
  m.step += 1;
  m.ticks += 1;
  const done = m.step >= FETCH.length && signalsFor(m).length === 0;
  if (done) m.step = 0;
  return { signals, bus, driver, loaders, done, halted: m.halted, step: wasStep };
}

// Runs until the machine halts or the tick limit is reached. Returns the values shown on the display.
function run(m, limit = 2000) {
  while (!m.halted && m.ticks < limit) tick(m);
  return m.shown;
}

// An 8-bit or 4-bit number as a string of 0s and 1s
const bits = (value, width = 8) => value.toString(2).padStart(width, "0");

// A byte read as an instruction, such as "ADD 15", for the column beside memory
function readAs(byte) {
  const ins = INSTRUCTIONS[byte >> 4];
  if (!ins) return "not an instruction";
  return ins.operand ? `${ins.name} ${byte & 15}` : ins.name;
}

// One plain sentence for what a tick did
function sayTick(result, m) {
  if (result.halted && !result.signals.length) return "The clock has stopped. Press Start over to run the program again.";
  const said = result.signals.filter((s) => s !== "subtract").map((s) => SIGNALS[s].words);
  let line = said.join(", and ");
  if (result.signals.includes("subtract")) line = `The adder is switched to subtract. Then ${line}`;
  line = line.charAt(0).toUpperCase() + line.slice(1) + ".";
  if (!result.signals.length) line = "The flag is 0, so this jump does nothing.";
  if (result.bus !== null) line += ` On the bus: ${bits(result.bus)}.`;
  if (result.done && !result.halted) line += ` That finishes the instruction. Next comes the one at address ${m.pc}.`;
  return line;
}

const Machine = { SIGNALS, INSTRUCTIONS, FETCH, PROGRAMS, newMachine, signalsFor, alu, tick, run, bits, readAs, sayTick };

// Lets a test load this file with Node; in a page it is a plain script and `Machine` is a global
if (typeof module !== "undefined") module.exports = Machine;
