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
// This is the classic shape for a first computer: one bus, a handful of registers, sixteen bytes of memory.
// The instruction set, the code and the wording here are our own.

// Control signals. "out" signals drive the bus, "in" signals load from it, the rest act inside one part.
const SIGNALS = {
  pcOut: { kind: "out", part: "pc", words: "the program counter puts its address on the bus" },
  ramOut: { kind: "out", part: "ram", words: "memory puts the byte at that address on the bus" },
  irOut: { kind: "out", part: "ir", words: "the instruction register puts its low four bits on the bus" },
  aOut: { kind: "out", part: "a", words: "register A puts its value on the bus" },
  aluOut: { kind: "out", part: "alu", words: "the ALU puts its answer on the bus" },
  marIn: { kind: "in", part: "mar", words: "the memory address register takes it" },
  ramIn: { kind: "in", part: "ram", words: "memory stores it at that address" },
  irIn: { kind: "in", part: "ir", words: "the instruction register takes it" },
  aIn: { kind: "in", part: "a", words: "register A takes it" },
  bIn: { kind: "in", part: "b", words: "register B takes it" },
  outIn: { kind: "in", part: "out", words: "the display takes it" },
  pcIn: { kind: "in", part: "pc", words: "the program counter takes it, so the next instruction comes from there" },
  pcCount: { kind: "act", part: "pc", words: "the program counter counts up by one" },
  subtract: { kind: "act", part: "alu", words: "the ALU is switched to subtract" },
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

// What each step is for, in plain words with no signal names. Shown when the learner plays the control unit
// and has to pick the signals. The lists line up with FETCH and with each instruction's steps.
const FETCH_AIMS = [
  "Send the address of the next instruction to the memory address register.",
  "Copy the instruction out of memory into the instruction register, and move the program counter on by one.",
];
const TO_MAR = "Send the address part of the instruction to the memory address register.";
const AIMS = {
  NOP: [],
  LOAD: [TO_MAR, "Copy the byte memory is looking at into A."],
  ADD: [TO_MAR, "Copy the byte memory is looking at into B.", "Put the ALU's sum into A, and let the flags remember how it went."],
  SUB: [TO_MAR, "Copy the byte memory is looking at into B.", "Switch the ALU to subtract, put its answer into A, and let the flags remember how it went."],
  STORE: [TO_MAR, "Copy A into memory at that address."],
  LOADI: ["Put the low four bits of the instruction straight into A."],
  JUMP: ["Put the address part of the instruction into the program counter."],
  JUMPC: ["Put the address part of the instruction into the program counter."],
  JUMPZ: ["Put the address part of the instruction into the program counter."],
  OUT: ["Copy A to the display."],
  HALT: ["Stop the clock."],
};

// The kinds of part the learner has built by the time they reach this machine, and the lesson each comes from
const KINDS = {
  counter: { name: "Counter", from: "Remembering and keeping time: the counter", does: "holds a number, takes a new one, and can count up by one" },
  register: { name: "Register", from: "Remembering and keeping time: the register", does: "holds one number until it is told to take a new one" },
  memory: { name: "Memory", from: "Memory: sixteen registers and a decoder", does: "holds 16 bytes and hands over the one at the address it is given" },
  alu: { name: "ALU", from: "Choosing: the ALU", does: "adds A and B, or subtracts when its switch is on, and reports carry and zero" },
  flags: { name: "Flag flip-flops", from: "Remembering and keeping time: the flip-flop", does: "two flip-flops that remember the ALU's carry and zero" },
};

// The places in the machine, the kind of part each needs, and what it is for
const PLACES = {
  pc: { name: "Program counter", needs: "counter", job: "the address of the next instruction" },
  mar: { name: "Memory address register", needs: "register", job: "the address memory is looking at" },
  ram: { name: "Memory", needs: "memory", job: "the program and its numbers" },
  ir: { name: "Instruction register", needs: "register", job: "the instruction being carried out" },
  a: { name: "Register A", needs: "register", job: "the running answer" },
  alu: { name: "ALU", needs: "alu", job: "adding and subtracting A and B" },
  flags: { name: "Flags", needs: "flags", job: "remembering carry and zero for the jumps" },
  b: { name: "Register B", needs: "register", job: "the second number for the ALU" },
  out: { name: "Display", needs: "register", job: "the value shown to the world" },
};

// Whether a kind of part can go in a place. A counter can stand in for a register, because it holds a value too.
// A register in the program counter's place is allowed as well: it fits, and the machine then shows what is missing.
function fits(kind, place) {
  const needs = PLACES[place].needs;
  if (kind === needs) return { ok: true };
  const holder = kind === "register" || kind === "counter";
  if (holder && needs === "register") return { ok: true, note: "A counter holds a value as well as a register does. Its count wire is left unused here." };
  if (holder && needs === "counter") return { ok: true, note: "A register fits here and will hold an address. Tick the clock and watch what it cannot do." };
  if (holder && needs === "memory") return { ok: false, note: "One register holds one byte. This place needs sixteen of them and a decoder to pick one: the memory." };
  if (holder && needs === "alu") return { ok: false, note: "A register only holds a value. This place has to add and subtract: it takes the ALU." };
  if (holder && needs === "flags") return { ok: false, note: "A register listens to the bus. The flags listen to the ALU's carry and zero wires instead, so this place takes the two flip-flops." };
  return { ok: false, note: `${KINDS[kind].name} does not fit here. This place holds ${PLACES[place].job}.` };
}

// A build with every part in place and wired, and one with nothing in it
const fullBuild = () => Object.fromEntries(Object.entries(PLACES).map(([place, { needs }]) => [place, { kind: needs, wired: true }]));
const emptyBuild = () => Object.fromEntries(Object.keys(PLACES).map((place) => [place, null]));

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

// A machine with everything at zero and the given 16 bytes in memory. "build" says which parts are in place
// and wired (see PLACES); leave it out for the complete machine.
function newMachine(bytes, build = null) {
  return {
    build,
    trouble: null, // the first thing that went wrong, kept so a test of the whole build can explain itself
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
  if (m.fetchOnly) return []; // a lesson that shows fetching alone: every byte is fetched and none is carried out
  const ins = INSTRUCTIONS[m.ir >> 4];
  if (!ins || (ins.needs && !m[ins.needs])) return [];
  return ins.steps[m.step - FETCH.length] || [];
}

// What the ALU shows right now. To subtract it flips every bit of B and adds 1: the two's complement.
function alu(m, subtract) {
  const b = subtract ? (~m.b & 255) + 1 : m.b;
  const sum = m.a + b;
  return { value: sum & 255, carry: sum > 255 ? 1 : 0 };
}

// Whether a place has a working part: present, and wired to the bus (or, for the flags, to the ALU)
const working = (m, place) => !m.build || Boolean(m.build[place] && m.build[place].wired);

// Why a place is not working, as the end of a sentence
function whyNot(m, place) {
  if (!m.build[place]) return `nothing is in the place for ${PARTS[place]}`;
  return place === "flags" ? "the flags are not wired to the ALU" : `${PARTS[place]} is not connected to the bus`;
}

// Turns on a set of control signals for one clock tick and changes the machine to match.
// Returns what happened so the page can show and say it:
//   bus      the value on the bus, or null when nothing drove it
//   driver   the part that drove the bus
//   loaders  the parts that took the value
//   fight    the parts that tried to drive the bus at once (nothing is loaded when that happens)
//   gaps     sentences for parts the step needed that are missing or unwired
function apply(m, signals) {
  const on = (s) => signals.includes(s);
  const gaps = [];
  const adder = alu(m, on("subtract"));

  // More than one part driving the bus is a fight: the bits clash and no value can be trusted
  const outs = signals.filter((s) => SIGNALS[s].kind === "out");
  if (outs.length > 1) return { signals, bus: null, driver: null, loaders: [], fight: outs.map((s) => SIGNALS[s].part), gaps };

  // First, the one part allowed to drive the bus puts its value there
  let bus = null;
  let driver = null;
  const values = { pc: m.pc, ram: m.ram[m.mar], ir: m.ir & 15, a: m.a, alu: adder.value };
  if (outs.length) {
    const part = SIGNALS[outs[0]].part;
    if (working(m, part)) [bus, driver] = [values[part], part];
    else gaps.push(`Nothing put a value on the bus, because ${whyNot(m, part)}.`);
  }
  if (driver === "alu") for (const side of ["a", "b"]) if (!working(m, side)) gaps.push(`The ALU has nothing coming in on one side, because ${whyNot(m, side)}.`);
  if (driver === "ram" && !working(m, "mar")) gaps.push(`Memory cannot be told which address to look at, because ${whyNot(m, "mar")}. It stays on address 0.`);

  // Then every part told to load takes the value off the bus. An empty bus reads as all zeros.
  const loaders = [];
  const ins = signals.filter((s) => SIGNALS[s].kind === "in");
  const seen = bus === null ? 0 : bus;
  if (ins.length && !outs.length) gaps.push("No part was told to put a value on the bus, so it is empty and reads as zeros.");
  const take = (signal, part, store) => {
    if (!on(signal)) return;
    if (!working(m, part)) return gaps.push(`The value had nowhere to go, because ${whyNot(m, part)}.`);
    store();
    loaders.push(part);
  };
  take("marIn", "mar", () => (m.mar = seen & 15));
  take("ramIn", "ram", () => (m.ram[m.mar] = seen));
  take("irIn", "ir", () => (m.ir = seen));
  take("bIn", "b", () => (m.b = seen));
  take("outIn", "out", () => { m.out = seen; m.shown.push(seen); });
  if (on("flagsIn")) {
    if (working(m, "flags")) { m.c = adder.carry; m.z = adder.value === 0 ? 1 : 0; }
    else gaps.push(`The carry and zero were not remembered, because ${whyNot(m, "flags")}.`);
  }
  take("aIn", "a", () => (m.a = seen));
  take("pcIn", "pc", () => (m.pc = seen & 15));
  if (on("pcCount")) {
    if (!working(m, "pc")) gaps.push(`Nothing counted up, because ${whyNot(m, "pc")}.`);
    else if (m.build && m.build.pc.kind !== "counter") gaps.push("The part in the program counter's place is a register. It was told to count up and cannot, so the same instruction will come round again.");
    else m.pc = (m.pc + 1) & 15;
  }
  if (on("halt")) m.halted = true;
  m.ticks += 1;
  if (gaps.length && !m.trouble) m.trouble = { tick: m.ticks, words: gaps[0] };
  return { signals, bus, driver, loaders, fight: null, gaps };
}

// One clock tick with the control unit choosing the signals. Returns what apply returns, plus:
//   done    this tick finished an instruction
//   step    which step of the instruction it was
function tick(m) {
  if (m.halted) return { signals: [], bus: null, driver: null, loaders: [], fight: null, gaps: [], done: false, halted: true };
  const result = apply(m, signalsFor(m));
  // The instruction register may now hold a byte that is no instruction at all
  if (result.loaders.includes("ir") && !m.fetchOnly && !INSTRUCTIONS[m.ir >> 4] && !m.trouble) {
    m.trouble = { tick: m.ticks, words: `At address ${m.mar} the machine met ${bits(m.ir)}, which is not an instruction. A program that runs on into its numbers does this.` };
  }
  // Move to the next step, or back to fetch when this instruction has no steps left
  const wasStep = m.step;
  m.step += 1;
  const done = m.step >= FETCH.length && signalsFor(m).length === 0;
  if (done) m.step = 0;
  return { ...result, done, halted: m.halted, step: wasStep };
}

// What the step that comes next is for, in plain words
function aimFor(m) {
  if (m.halted) return "The clock has stopped.";
  if (m.step < FETCH.length) return FETCH_AIMS[m.step];
  const ins = INSTRUCTIONS[m.ir >> 4];
  return (ins && AIMS[ins.name][m.step - FETCH.length]) || "";
}

// One clock tick with the learner as the control unit. If the signals they chose are the ones the step needs,
// the machine moves on. If not, the result says what those signals would do, and the machine is left as it was
// so they can try again: a wrong guess costs nothing.
function tickWith(m, signals) {
  const wanted = signalsFor(m);
  const right = wanted.length === signals.length && wanted.every((s) => signals.includes(s));
  if (right) return { ...tick(m), right: true };
  const trial = JSON.parse(JSON.stringify(m));
  return { ...apply(trial, signals), right: false, done: false, halted: false, step: m.step };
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
  if (!ins) return "no such code";
  return ins.operand ? `${ins.name} ${byte & 15}` : ins.name;
}

// One or two plain sentences for what a tick did
function sayTick(result, m) {
  if (result.halted && !result.signals.length) return "The clock has stopped. Press Start over to run the program again.";
  if (result.fight) return `Two parts tried to put their values on the bus at once: ${result.fight.map((part) => PARTS[part]).join(" and ")}. The bits clash and nothing can be trusted, so no part took a value. Only one part may send at a time.`;
  const said = result.signals.filter((s) => s !== "subtract").map((s) => SIGNALS[s].words);
  let line = said.join(", and ");
  if (result.signals.includes("subtract")) line = `The ALU is switched to subtract. Then ${line}`;
  line = line.charAt(0).toUpperCase() + line.slice(1) + ".";
  if (!result.signals.length) line = m.fetchOnly ? "Fetched. In this view the instruction is not carried out." : INSTRUCTIONS[m.ir >> 4] && INSTRUCTIONS[m.ir >> 4].needs ? "The flag is 0, so this jump does nothing." : "No signals were on, so nothing moved.";
  if (result.gaps.length) line = result.gaps.join(" ");
  else if (result.bus !== null) line += ` On the bus: ${bits(result.bus)}.`;
  // A jump whose flag is 0 ends with its fetch, so say why nothing more happens
  const fetched = INSTRUCTIONS[m.ir >> 4];
  if (result.done && result.step === 1 && !m.fetchOnly && fetched && fetched.needs && !result.gaps.length) line += ` This is ${readAs(m.ir)}, and the ${fetched.needs === "z" ? "zero" : "carry"} flag is 0, so the jump does nothing.`;
  if (result.done && !result.halted && !result.gaps.length) line += ` That finishes the instruction. Next comes the one at address ${m.pc}.`;
  return line;
}

// Names for the parts inside a sentence
const PARTS = { pc: "the program counter", ram: "memory", ir: "the instruction register", a: "register A", alu: "the ALU", mar: "the memory address register", b: "register B", out: "the display", flags: "the flags" };

// Runs each ready-made program on a build and says how it went. Used by "Test the machine".
function testBuild(build) {
  return ["add", "count", "multiply"].map((key) => {
    const wanted = Array.from(run(newMachine(PROGRAMS[key].bytes)));
    const m = newMachine(PROGRAMS[key].bytes, JSON.parse(JSON.stringify(build)));
    const shown = Array.from(run(m, 1500));
    const pass = m.halted && shown.join() === wanted.join();
    return { key, title: PROGRAMS[key].title, wanted, shown: shown.slice(0, 12), halted: m.halted, pass, trouble: m.trouble };
  });
}

// Goals for a program the learner writes. "cases" are extra runs with other numbers put into memory first,
// so a program that only works for the numbers on screen does not pass. "start" fills memory before the learner begins.
const GOALS = {
  sum: {
    title: "Add two numbers",
    task: "Show the sum of the numbers at addresses 14 and 15.",
    start: { 14: 28, 15: 14 },
    cases: [{ set: { 14: 28, 15: 14 }, shows: [42] }, { set: { 14: 100, 15: 23 }, shows: [123] }, { set: { 14: 7, 15: 0 }, shows: [7] }],
  },
  difference: {
    title: "Take one number from another",
    task: "Show the number at address 14 minus the number at address 15.",
    start: { 14: 50, 15: 8 },
    cases: [{ set: { 14: 50, 15: 8 }, shows: [42] }, { set: { 14: 9, 15: 9 }, shows: [0] }, { set: { 14: 200, 15: 1 }, shows: [199] }],
  },
  triple: {
    title: "Three times a number",
    task: "Show three times the number at address 15.",
    start: { 15: 5 },
    cases: [{ set: { 15: 5 }, shows: [15] }, { set: { 15: 20 }, shows: [60] }, { set: { 15: 85 }, shows: [255] }],
  },
  countUp: {
    title: "Count up to 5",
    task: "Show 1, 2, 3, 4, 5 in turn, then stop.",
    start: {},
    cases: [{ set: {}, shows: [1, 2, 3, 4, 5] }],
  },
  double: {
    title: "Keep doubling",
    task: "Show 1, 2, 4, 8, 16, 32, 64, 128 in turn, then stop.",
    start: {},
    cases: [{ set: {}, shows: [1, 2, 4, 8, 16, 32, 64, 128] }],
  },
  larger: {
    title: "The larger of two numbers",
    task: "Show whichever is larger: the number at address 14 or the number at address 15.",
    start: { 14: 9, 15: 4 },
    cases: [{ set: { 14: 9, 15: 4 }, shows: [9] }, { set: { 14: 3, 15: 12 }, shows: [12] }, { set: { 14: 7, 15: 7 }, shows: [7] }],
  },
  own: {
    title: "My own idea",
    task: "Decide what your program should show, write it, and check it.",
    start: {},
    cases: [],
  },
};

// Memory for starting on a goal: zeros, with the goal's numbers in place
function startBytes(goal) {
  const bytes = new Array(16).fill(0);
  for (const [address, value] of Object.entries(GOALS[goal].start)) bytes[address] = value;
  return bytes;
}

// Runs a learner's program against a goal. "wanted" is the list the learner typed for their own idea.
// Returns { pass, lines } where lines are plain sentences: what was shown, what was wanted, and the first thing to fix.
function judge(bytes, goal, wanted = null) {
  const cases = goal === "own" ? [{ set: {}, shows: wanted }] : GOALS[goal].cases;
  const lines = [];
  let pass = true;
  cases.forEach((one, index) => {
    const memory = bytes.slice();
    for (const [address, value] of Object.entries(one.set)) memory[address] = value;
    const m = newMachine(memory);
    const shown = Array.from(run(m, 3000));
    const numbers = Object.entries(one.set).map(([address, value]) => `${value} at address ${address}`).join(" and ");
    const lead = index === 0 ? "" : `Then with ${numbers}: `;
    const list = (values) => (values.length ? values.slice(0, 16).join(", ") + (values.length > 16 ? " and more" : "") : "nothing");
    if (one.shows === null) {
      lines.push(`It showed ${list(shown)} and ${m.halted ? `stopped after ${m.ticks} ticks` : "never stopped"}.`);
      if (!m.halted) pass = false;
    } else if (m.halted && shown.join() === one.shows.join()) {
      lines.push(`${lead}it showed ${list(shown)} and stopped after ${m.ticks} ticks. That is the goal.`.replace(/^i/, "I"));
    } else {
      pass = false;
      let fix;
      if (m.trouble) fix = `${m.trouble.words} Put HALT (1111 0000) where the program should end.`;
      else if (!shown.length && !m.halted) fix = "The display never took a value and the clock never stopped. OUT is 1110 0000 and HALT is 1111 0000.";
      else if (!shown.length) fix = "It stopped without showing anything. OUT (1110 0000) copies A to the display.";
      else if (shown.slice(0, one.shows.length).join() === one.shows.join() && !m.halted) fix = "The values are right, but the program never stops. End it with HALT (1111 0000), or check the jump that should leave the loop.";
      else {
        const at = shown.findIndex((value, i) => value !== one.shows[i]);
        fix = at < 0 ? `It stopped early: ${shown.length} of ${one.shows.length} values were shown.` : `Value number ${at + 1} was ${shown[at]}${one.shows[at] === undefined ? ", and nothing more was wanted" : `, and ${one.shows[at]} was wanted`}.`;
      }
      lines.push(`${lead}it showed ${list(shown)}. The goal is ${list(one.shows)}. ${fix}`.replace(/^i/, "I"));
    }
  });
  if (pass && cases.length > 1) lines.push("It was run with other numbers in memory too, so it works for any numbers, not only the ones on screen.");
  return { pass, lines };
}

// An assembler: turns a program written in words into the sixteen bytes the machine runs.
//   LOAD 14       an instruction and, where it takes one, an address or small number (0 to 15)
//   28            a number alone is a byte of data (0 to 255)
//   at 14         carry on filling memory from this address
//   again:        a name for the address of the next line; JUMP again uses it
//   ; words       anything after a semicolon is a note for people and is ignored
// Returns { bytes, filled, errors }: filled lists the addresses the program wrote, and each error names its line.
function assemble(source) {
  const bytes = new Array(16).fill(0);
  const errors = [];
  const labels = {};
  const lines = [];
  const codes = Object.fromEntries(Object.entries(INSTRUCTIONS).map(([code, ins]) => [ins.name, { code: Number(code), ...ins }]));
  // First pass: give every line its address, so a name can be used before the line that defines it
  let at = 0;
  String(source).split("\n").forEach((raw, i) => {
    const fail = (message) => errors.push({ line: i + 1, message });
    let text = raw.split(";")[0].trim();
    const named = text.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (named) {
      if (codes[named[1].toUpperCase()]) return fail(`${named[1]} is an instruction, so it can't be used as a name.`);
      if (named[1] in labels) return fail(`The name ${named[1]} is used twice.`);
      labels[named[1]] = at;
      text = named[2];
    }
    if (!text) return;
    const place = text.match(/^at\s+(\d+)$/i);
    if (place) {
      if (Number(place[1]) > 15) return fail("Memory has addresses 0 to 15 only.");
      at = Number(place[1]);
      if (named) labels[named[1]] = at;
      return;
    }
    if (at > 15) return fail("Memory is full: this line would go past address 15.");
    if (lines.some((line) => line.at === at)) return fail(`Address ${at} already holds something.`);
    lines.push({ line: i + 1, at, text });
    at += 1;
  });
  // Second pass: turn each line into its byte
  for (const { line, at: address, text } of lines) {
    const fail = (message) => errors.push({ line, message });
    const [word, operand, extra] = text.split(/\s+/);
    if (/^\d+$/.test(word)) {
      if (operand) fail("A number stands alone on its line.");
      else if (Number(word) > 255) fail(`${word} does not fit in a byte (0 to 255).`);
      else bytes[address] = Number(word);
      continue;
    }
    const ins = codes[word.toUpperCase()];
    if (!ins) fail(`"${word}" is not an instruction or a number.`);
    else if (extra) fail(`${ins.name} takes one thing after it at most.`);
    else if (!ins.operand) {
      if (operand) fail(`${ins.name} takes nothing after it.`);
      else bytes[address] = ins.code << 4;
    } else if (operand === undefined) fail(`${ins.name} needs an address or a small number after it.`);
    else {
      const value = /^\d+$/.test(operand) ? Number(operand) : labels[operand];
      if (value === undefined) fail(`No line is named "${operand}".`);
      else if (value > 15) fail(`${operand} does not fit in four bits (0 to 15).`);
      else bytes[address] = (ins.code << 4) | value;
    }
  }
  errors.sort((x, y) => x.line - y.line);
  return { bytes, filled: lines.map((line) => line.at), errors };
}

const Machine = { assemble, SIGNALS, INSTRUCTIONS, FETCH, FETCH_AIMS, AIMS, KINDS, PLACES, PROGRAMS, GOALS, fits, fullBuild, emptyBuild, newMachine, signalsFor, alu, apply, tick, tickWith, aimFor, run, bits, readAs, sayTick, testBuild, startBytes, judge };

// Lets a test load this file with Node; in a page it is a plain script and `Machine` is a global
if (typeof module !== "undefined") module.exports = Machine;
