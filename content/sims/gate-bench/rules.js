// gate-bench/rules.js - The rules of a small bench for building parts of a computer from gates, with no drawing in it.
//
// A task gives the learner some inputs, some outputs, and a few empty slots. They put a gate or a ready-made block
// into each slot, and run a wire into every pin: from an input, or from the output of another slot. Then the bench
// tries the circuit against what the part is meant to do and names the first case that goes wrong.
//
// A circuit is plain data, so it can be tested in Node (tools/gate-bench.test.mjs) and kept as a short string:
//   kinds  one entry per slot: the name of the gate or block in it, or null
//   pins   one list per slot: where each of its pins is wired from, or null
//   outs   where each output of the task is wired from, or null
// A wire's source is "i2" for the task's third input or "s0" for the output of the first slot.
//
// Blocks are parts the learner has already built from gates in an earlier task or lesson, used whole.
// The gates, the blocks, the tasks and the wording here are our own.

// What can go in a slot. "out" works out the output from the pins' values; a block that remembers keeps its
// bits in "state", which "start" makes.
const KINDS = {
  NOT: { name: "NOT", letter: "N", pins: ["in"], out: ([a]) => (a ? 0 : 1) },
  AND: { name: "AND", letter: "A", pins: ["top", "bottom"], out: ([a, b]) => a & b },
  OR: { name: "OR", letter: "O", pins: ["top", "bottom"], out: ([a, b]) => a | b },
  XOR: { name: "XOR", letter: "X", pins: ["top", "bottom"], out: ([a, b]) => a ^ b },
  NAND: { name: "NAND", letter: "D", pins: ["top", "bottom"], out: ([a, b]) => (a & b ? 0 : 1) },
  // Passes A when select is 0 and B when select is 1
  MUX: { name: "Multiplexer", letter: "M", block: true, pins: ["select", "A", "B"], out: ([s, a, b]) => (s ? b : a) },
  // The latch from "Remembering": set makes Q 1, reset makes it 0, neither leaves it alone
  SR: { name: "SR latch", letter: "S", block: true, pins: ["set", "reset"], start: () => ({ q: 0 }), out: ([set, reset], state) => { if (reset) state.q = 0; else if (set) state.q = 1; return state.q; } },
  // Open while store is 1: Q follows D. Closed while store is 0: Q holds
  LATCH: { name: "D latch", letter: "L", block: true, pins: ["D", "store"], start: () => ({ q: 0 }), out: ([d, store], state) => { if (store) state.q = d; return state.q; } },
  // Two latches back to back: the first takes D while the clock is 0, the second shows it when the clock goes to 1
  FLIP: { name: "Flip-flop", letter: "F", block: true, pins: ["D", "clock"], start: () => ({ first: 0, q: 0 }), out: ([d, clock], state) => { if (clock) state.q = state.first; else state.first = d; return state.q; } },
  // A flip-flop with a multiplexer in front: at a tick it takes D when "in" is 1 and its own Q when "in" is 0
  BIT: { name: "Register bit", letter: "B", block: true, pins: ["D", "in", "clock"], start: () => ({ first: 0, q: 0 }), out: ([d, take, clock], state) => { if (clock) state.q = state.first; else state.first = take ? d : state.q; return state.q; } },
};

// One clock tick in a script: the clock goes to 1 and back to 0. "then" says what to look for after the rise.
const tickOf = (clock, want, say) => [{ set: { [clock]: 1 }, want, say }, { set: { [clock]: 0 } }];

// The tasks. "at" places the slots on the drawing (x, y in drawing units, 540 wide), "ins" and "outs" give the
// height of each input and output. A task is checked one of two ways:
//   want(values)  for a part with no memory: every combination of inputs is tried against this
//   script        for a part that remembers: inputs are changed in order, and the outputs are looked at on the way
const TASKS = {
  mux: {
    group: "choosing", title: "A multiplexer", made: "the Multiplexer block",
    goal: "When Select is 0, Out copies A. When Select is 1, Out copies B.",
    inputs: ["Select", "A", "B"], outputs: ["Out"], offer: ["NOT", "AND", "OR", "XOR"],
    H: 400, ins: [230, 60, 320], outs: [215], at: [[148, 170], [268, 100], [268, 330], [388, 215]],
    want: ({ Select, A, B }) => ({ Out: Select ? B : A }),
  },
  decoder: {
    group: "choosing", title: "A decoder for two bits", made: "a decoder",
    goal: "A1 and A0 read as a number from 0 to 3. Only the line with that number is 1.",
    inputs: ["A1", "A0"], outputs: ["Line 0", "Line 1", "Line 2", "Line 3"], offer: ["NOT", "AND", "OR", "XOR"],
    H: 520, ins: [150, 350], outs: [70, 190, 310, 430], at: [[148, 60], [148, 455], [330, 70], [330, 190], [330, 310], [330, 430]],
    want: ({ A1, A0 }) => Object.fromEntries([0, 1, 2, 3].map((n) => [`Line ${n}`, n === A1 * 2 + A0 ? 1 : 0])),
  },
  slice: {
    group: "choosing", title: "One bit of the ALU", made: "one slice of the ALU",
    goal: "Sum and Carry out add A, B and Carry in. When Subtract is 1, B is flipped first.",
    inputs: ["A", "B", "Carry in", "Subtract"], outputs: ["Sum", "Carry out"], offer: ["NOT", "AND", "OR", "XOR"],
    // Laid out by depth, so every wire runs left to right in a gap and none passes behind a box: slot 1 feeds the middle
    // column, the middle column feeds the right one, and the carry's OR gate sits under the gate that feeds it.
    H: 520, ins: [150, 410, 50, 470], outs: [90, 400], at: [[148, 440], [268, 230], [388, 90], [268, 380], [388, 190], [388, 400]],
    want: ({ A, B, "Carry in": c, Subtract }) => { const b = B ^ Subtract; return { Sum: A ^ b ^ c, "Carry out": (A & b) | (c & (A ^ b)) }; },
  },
  latch: {
    group: "keeping", title: "A D latch", made: "the D latch block",
    goal: "While Store is 1, Q follows D. While Store is 0, Q holds what it had.",
    inputs: ["D", "Store"], outputs: ["Q"], offer: ["NOT", "AND", "OR", "SR"],
    H: 400, ins: [200, 60], outs: [195], at: [[148, 340], [268, 100], [268, 290], [388, 195]],
    script: [
      { set: { Store: 1, D: 1 }, want: { Q: 1 }, say: "Store is 1 and D is 1, so the latch is open" },
      { set: { D: 0 }, want: { Q: 0 }, say: "still open, and D went to 0" },
      { set: { D: 1 }, want: { Q: 1 }, say: "still open, and D went back to 1" },
      { set: { Store: 0 }, want: { Q: 1 }, say: "Store went to 0, so the latch closed on a 1" },
      { set: { D: 0 }, want: { Q: 1 }, say: "the latch is closed, so D changing must not reach Q" },
      { set: { Store: 1 }, want: { Q: 0 }, say: "Store went to 1 again with D at 0" },
      { set: { Store: 0 }, want: { Q: 0 }, say: "the latch closed on a 0" },
      { set: { D: 1 }, want: { Q: 0 }, say: "the latch is closed, so D changing must not reach Q" },
    ],
  },
  flip: {
    group: "keeping", title: "A flip-flop", made: "the Flip-flop block",
    goal: "Q takes the value of D only at the moment Clock goes from 0 to 1.",
    inputs: ["D", "Clock"], outputs: ["Q"], offer: ["NOT", "AND", "LATCH"],
    H: 360, ins: [70, 300], outs: [200], at: [[148, 180], [268, 90], [388, 200]],
    script: [
      { set: { D: 1 }, want: { Q: 0 }, say: "D went to 1 with no tick yet, so Q must wait" },
      { set: { Clock: 1 }, want: { Q: 1 }, say: "Clock went from 0 to 1 with D at 1" },
      { set: { D: 0 }, want: { Q: 1 }, say: "D changed while Clock was 1, which is not a tick" },
      { set: { Clock: 0 }, want: { Q: 1 }, say: "Clock went back to 0, which is not a tick" },
      { set: { Clock: 1 }, want: { Q: 0 }, say: "Clock went from 0 to 1 with D at 0" },
      { set: { D: 1 }, want: { Q: 0 }, say: "D changed while Clock was 1, which is not a tick" },
      { set: { Clock: 0 }, want: { Q: 0 }, say: "Clock went back to 0, which is not a tick" },
      { set: { Clock: 1 }, want: { Q: 1 }, say: "Clock went from 0 to 1 with D at 1" },
    ],
  },
  bit: {
    group: "keeping", title: "One bit of a register", made: "the Register bit block",
    goal: "At a tick, Q takes Bus if In is 1. If In is 0 the tick changes nothing.",
    inputs: ["Bus", "In", "Clock"], outputs: ["Q"], offer: ["AND", "MUX", "FLIP"],
    H: 380, ins: [80, 190, 300], outs: [190], at: [[200, 120], [380, 190]],
    script: [
      { set: { Bus: 1 } },
      ...tickOf("Clock", { Q: 0 }, "a tick with In at 0 and Bus at 1: nothing should be taken"),
      { set: { In: 1 } },
      ...tickOf("Clock", { Q: 1 }, "a tick with In at 1 and Bus at 1"),
      { set: { In: 0 } }, { set: { Bus: 0 } },
      ...tickOf("Clock", { Q: 1 }, "a tick with In at 0 and Bus at 0: the 1 must be held"),
      ...tickOf("Clock", { Q: 1 }, "another tick with In at 0: still held"),
      { set: { In: 1 } },
      ...tickOf("Clock", { Q: 0 }, "a tick with In at 1 and Bus at 0"),
    ],
  },
  counter: {
    group: "keeping", title: "A counter for two bits", made: "a counter",
    goal: "Every tick adds one: Twos and Ones read 00, 01, 10, 11, then 00 again.",
    inputs: ["Clock"], outputs: ["Twos", "Ones"], offer: ["NOT", "AND", "XOR", "FLIP"],
    H: 440, ins: [180], outs: [100, 280], at: [[170, 90], [170, 300], [350, 100], [350, 280]],
    script: [
      ...tickOf("Clock", { Twos: 0, Ones: 1 }, "the first tick: 00 should become 01"),
      ...tickOf("Clock", { Twos: 1, Ones: 0 }, "the second tick: 01 should become 10"),
      ...tickOf("Clock", { Twos: 1, Ones: 1 }, "the third tick: 10 should become 11"),
      ...tickOf("Clock", { Twos: 0, Ones: 0 }, "the fourth tick: 11 should go around to 00"),
      ...tickOf("Clock", { Twos: 0, Ones: 1 }, "the fifth tick: 00 should become 01"),
    ],
  },
  memory: {
    group: "memory", title: "A memory with two rows", made: "a memory",
    goal: "Address picks a row. A tick with In at 1 writes Bus into that row. Out always shows the row Address picks.",
    inputs: ["Address", "Bus", "In", "Clock"], outputs: ["Out"], offer: ["NOT", "AND", "OR", "MUX", "BIT"],
    H: 540, ins: [380, 45, 290, 225], outs: [480], at: [[148, 440], [268, 120], [268, 290], [388, 90], [388, 290], [388, 480]],
    script: [
      { set: { Bus: 1 } }, { set: { In: 1 } },
      ...tickOf("Clock", { Out: 1 }, "a 1 written to row 0, and Address is still 0"),
      { set: { In: 0 } },
      { set: { Address: 1 }, want: { Out: 0 }, say: "Address went to 1: row 1 was never written, so it holds 0" },
      // A 0 goes into row 1 while row 0 holds a 1, so a write that reaches both rows shows at once
      { set: { Bus: 0 } }, { set: { In: 1 } },
      ...tickOf("Clock", { Out: 0 }, "a 0 written to row 1"),
      { set: { In: 0 } },
      { set: { Address: 0 }, want: { Out: 1 }, say: "row 0 should still hold its 1: writing row 1 must not touch it" },
      { set: { Address: 1 } }, { set: { Bus: 1 } }, { set: { In: 1 } },
      ...tickOf("Clock", { Out: 1 }, "a 1 written to row 1"),
      { set: { In: 0 } }, { set: { Bus: 0 } },
      { set: { Address: 0 }, want: { Out: 1 }, say: "back to row 0, which should still hold its 1" },
      { set: { In: 1 } },
      ...tickOf("Clock", { Out: 0 }, "a 0 written to row 0"),
      { set: { In: 0 } },
      { set: { Address: 1 }, want: { Out: 1 }, say: "row 1 should still hold its 1: writing row 0 must not touch it" },
      ...tickOf("Clock", { Out: 1 }, "a tick with In at 0: nothing should be written anywhere"),
    ],
  },
  first: {
    group: "first", title: "One AND gate", made: "your first circuit",
    goal: "Q is 1 only when A and B are both 1.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["AND", "OR", "NOT"],
    H: 300, ins: [90, 210], outs: [150], at: [[268, 150]],
    want: ({ A, B }) => ({ Q: A & B }),
  },
  feeding: {
    group: "feeding", title: "XOR from OR, AND and NOT", made: "XOR from simpler gates",
    goal: "Q is 1 when A or B is 1, but not both.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["AND", "OR", "NOT"],
    H: 400, ins: [100, 300], outs: [200], at: [[148, 100], [148, 300], [268, 300], [388, 200]],
    want: ({ A, B }) => ({ Q: A ^ B }),
  },
  nandnot: {
    group: "nand", title: "NOT from NAND", made: "NOT from one NAND",
    goal: "Q is the opposite of A.",
    inputs: ["A"], outputs: ["Q"], offer: ["NAND"],
    H: 300, ins: [150], outs: [150], at: [[268, 150]],
    want: ({ A }) => ({ Q: A ? 0 : 1 }),
  },
  nandand: {
    group: "nand", title: "AND from NAND", made: "AND from NAND gates",
    goal: "Q is 1 only when A and B are both 1.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["NAND"],
    H: 300, ins: [90, 210], outs: [150], at: [[178, 150], [348, 150]],
    want: ({ A, B }) => ({ Q: A & B }),
  },
  nandor: {
    group: "nand", title: "OR from NAND", made: "OR from NAND gates",
    goal: "Q is 1 when A or B is 1, or both.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["NAND"],
    H: 360, ins: [90, 270], outs: [180], at: [[178, 90], [178, 270], [348, 180]],
    want: ({ A, B }) => ({ Q: A | B }),
  },
  andnot: {
    group: "mixed", title: "Only A, not B", made: "A AND (NOT B)",
    goal: "Q is 1 only when A is 1 and B is 0.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["AND", "OR", "NOT"],
    H: 340, ins: [90, 260], outs: [150], at: [[208, 260], [368, 150]],
    want: ({ A, B }) => ({ Q: A & (B ? 0 : 1) }),
  },
  notand: {
    group: "mixed", title: "Not both", made: "NOT (A AND B)",
    goal: "Q is 0 only when A and B are both 1.",
    inputs: ["A", "B"], outputs: ["Q"], offer: ["AND", "OR", "NOT"],
    H: 300, ins: [90, 210], outs: [150], at: [[208, 150], [368, 150]],
    want: ({ A, B }) => ({ Q: A & B ? 0 : 1 }),
  },
};

// The tasks of one group, in order
const tasksIn = (group) => Object.keys(TASKS).filter((key) => TASKS[key].group === group);

// A circuit with nothing in it, and fresh memory for one
const blank = (task) => ({ kinds: TASKS[task].at.map(() => null), pins: TASKS[task].at.map(() => []), outs: TASKS[task].outputs.map(() => null) });
const fresh = (circuit) => ({ values: circuit.kinds.map(() => 0), states: circuit.kinds.map((kind) => (kind && KINDS[kind].start ? KINDS[kind].start() : null)) });

// Lets the circuit settle with the inputs as given, and returns { steady, outs }.
// Plain gates settle first, with every block's output held still; then each block looks at its pins once.
// That repeats until nothing changes, so a block never acts on a gate that has not caught up yet.
// A circuit that never stops changing (a NOT fed by itself) gives steady: false.
function settle(circuit, inputs, memory) {
  const read = (source) => (!source ? 0 : source[0] === "i" ? inputs[Number(source.slice(1))] : memory.values[Number(source.slice(1))] || 0);
  const work = (k) => {
    const kind = KINDS[circuit.kinds[k]];
    const out = kind.out(kind.pins.map((_, i) => read(circuit.pins[k][i])), memory.states[k]);
    if (out === memory.values[k]) return false;
    memory.values[k] = out;
    return true;
  };
  const slots = circuit.kinds.map((kind, k) => (kind ? k : -1)).filter((k) => k >= 0);
  const gates = slots.filter((k) => !KINDS[circuit.kinds[k]].block);
  const blocks = slots.filter((k) => KINDS[circuit.kinds[k]].block);
  let steady = false;
  for (let round = 0; round < 24 && !steady; round++) {
    let calm = false;
    for (let pass = 0; pass < 24 && !calm; pass++) calm = !gates.map(work).some(Boolean);
    if (!calm) break;
    steady = !blocks.map(work).some(Boolean);
  }
  return { steady, outs: circuit.outs.map(read) };
}

// The inputs as a short list in words: "Select 0, A 1, B 0"
const inputWords = (task, inputs) => TASKS[task].inputs.map((name, i) => `${name} ${inputs[i]}`).join(", ");

// Tries a circuit against its task. Returns { pass, words, tried } where words name the first thing that went wrong.
function check(task, circuit) {
  const spec = TASKS[task];
  const empty = circuit.kinds.filter((kind) => !kind).length;
  const loose = circuit.outs.filter((source) => !source).length;
  const note = loose ? ` ${loose === 1 ? "One output has" : `${loose} outputs have`} no wire, and reads 0.` : "";
  const wrong = (got, want) => spec.outputs.find((name, i) => want[name] !== undefined && want[name] !== got[i]);
  if (spec.want) {
    const count = 1 << spec.inputs.length;
    for (let n = 0; n < count; n++) {
      const inputs = spec.inputs.map((_, i) => (n >> (spec.inputs.length - 1 - i)) & 1);
      const result = settle(circuit, inputs, fresh(circuit));
      if (!result.steady) return { pass: false, words: `With ${inputWords(task, inputs)} the circuit never settles: some gate's output runs back into itself.${note}` };
      const want = spec.want(Object.fromEntries(spec.inputs.map((name, i) => [name, inputs[i]])));
      const name = wrong(result.outs, want);
      if (name) return { pass: false, words: `With ${inputWords(task, inputs)}, ${name} should be ${want[name]} and yours is ${result.outs[spec.outputs.indexOf(name)]}.${note}` };
    }
    return { pass: true, words: `All ${count} combinations of inputs give the right outputs. You have built ${spec.made}${empty ? `, with ${empty} slot${empty === 1 ? "" : "s"} to spare` : ""}.` };
  }
  const memory = fresh(circuit);
  const inputs = spec.inputs.map(() => 0);
  settle(circuit, inputs, memory);
  let looks = 0;
  for (const step of spec.script) {
    // Inputs change one at a time, the way a hand would change them
    for (const [name, value] of Object.entries(step.set)) {
      inputs[spec.inputs.indexOf(name)] = value;
      const result = settle(circuit, inputs, memory);
      if (!result.steady) return { pass: false, words: `With ${inputWords(task, inputs)} the circuit never settles: some gate's output runs back into itself.${note}` };
    }
    if (!step.want) continue;
    looks += 1;
    const got = settle(circuit, inputs, memory).outs;
    const name = wrong(got, step.want);
    if (name) return { pass: false, words: `Look ${looks}: ${step.say}. ${name} should be ${step.want[name]} and yours is ${got[spec.outputs.indexOf(name)]}.${note}` };
  }
  return { pass: true, words: `It did the right thing at all ${looks} looks. You have built ${spec.made}${empty ? `, with ${empty} slot${empty === 1 ? "" : "s"} to spare` : ""}.` };
}

// ---- Keeping a circuit as a short string, and reading it back ----

const LETTERS = Object.fromEntries(Object.entries(KINDS).map(([key, kind]) => [kind.letter, key]));
const code = (source) => (!source ? "-" : source[0] === "i" ? "abcd"[Number(source.slice(1))] : source.slice(1));
const uncode = (letter) => (letter === "-" || !letter ? null : "abcd".includes(letter) ? `i${"abcd".indexOf(letter)}` : /^\d$/.test(letter) ? `s${letter}` : null);
// "kinds|pins|outs": a letter for each slot, three characters of wiring for each slot, one for each output
function pack(circuit) {
  const kinds = circuit.kinds.map((kind) => (kind ? KINDS[kind].letter : "-")).join("");
  const pins = circuit.kinds.map((_, k) => [0, 1, 2].map((i) => code(circuit.pins[k][i])).join("")).join("");
  return `${kinds}|${pins}|${circuit.outs.map(code).join("")}`;
}
// Reads that string back for a task. Anything that does not fit the task is left out.
function unpack(task, text) {
  const circuit = blank(task);
  const spec = TASKS[task];
  const [kinds = "", pins = "", outs = ""] = String(text).slice(0, 120).split("|");
  const real = (source) => (source && (source[0] === "i" ? Number(source.slice(1)) < spec.inputs.length : Number(source.slice(1)) < spec.at.length) ? source : null);
  circuit.kinds.forEach((_, k) => {
    const kind = LETTERS[kinds[k]];
    if (!kind || !spec.offer.includes(kind)) return;
    circuit.kinds[k] = kind;
    circuit.pins[k] = KINDS[kind].pins.map((_, i) => real(uncode(pins[k * 3 + i])));
  });
  circuit.outs = circuit.outs.map((_, j) => real(uncode(outs[j])));
  return circuit;
}

// The circuit in words, one line per slot and output, for the page and for a kept copy
function wiring(task, circuit) {
  const spec = TASKS[task];
  const from = (source) => (!source ? "nothing" : source[0] === "i" ? spec.inputs[Number(source.slice(1))] : `slot ${Number(source.slice(1)) + 1}`);
  const lines = circuit.kinds.map((kind, k) => (kind ? `Slot ${k + 1}, ${KINDS[kind].name}: ${KINDS[kind].pins.map((pin, i) => `${pin} from ${from(circuit.pins[k][i])}`).join(", ")}.` : `Slot ${k + 1}: empty.`));
  return [...lines, ...spec.outputs.map((name, j) => `${name} comes from ${from(circuit.outs[j])}.`)];
}

// The bench's picture: its width, the size of a slot's box, and where a wire leaves an input lamp and reaches an output lamp
const LAYOUT = { W: 540, w: 96, h: 70, inX: 72, outX: 468 };
// Where a wire from a source starts: the right edge of an input lamp or of a slot's box
const wireStart = (task, source) => (source[0] === "i" ? [LAYOUT.inX, TASKS[task].ins[Number(source.slice(1))]] : [TASKS[task].at[Number(source.slice(1))][0] + LAYOUT.w / 2, TASKS[task].at[Number(source.slice(1))][1]]);
// True when the straight piece from a to b (level or upright) passes behind any slot's box
const blocked = (task, a, b) => TASKS[task].at.some(([x, y]) => Math.max(a[0], b[0]) > x - LAYOUT.w / 2 && Math.min(a[0], b[0]) < x + LAYOUT.w / 2 && Math.max(a[1], b[1]) > y - LAYOUT.h / 2 && Math.min(a[1], b[1]) < y + LAYOUT.h / 2);

// The path of a wire from a source to the point `to`, as { curve: [four points] } or { line: [points] }. `pin` is the
// number of the pin it ends on, counted from 0: wires into different pins of one box turn at slightly different places,
// so two of them never run on top of each other.
// - A wire that runs forward is one smooth curve, as long as the curve passes behind no box.
// - Otherwise it runs level, turns once in a gap between columns, and runs level again.
// - A wire that has to run back, to a slot beside or behind its source, steps out to the right, travels along a level
//   lane that is clear of every box, and comes in from the left.
function wirePath(task, source, to, pin = 0) {
  const from = wireStart(task, source);
  const across = to[0] - from[0];
  const out = from[0] + 13, back = to[0] - 8 - 5 * pin;
  if (across > 0) {
    const curve = [from, [from[0] + across / 2, from[1]], [to[0] - across / 2, to[1]], to];
    const at = (t, i) => curve[0][i] * (1 - t) ** 3 + 3 * curve[1][i] * (1 - t) ** 2 * t + 3 * curve[2][i] * (1 - t) * t ** 2 + curve[3][i] * t ** 3;
    // The curve is clear when no point along it, a little in from each end, is inside a box
    const inside = (x, y) => TASKS[task].at.some(([bx, by]) => Math.abs(x - bx) < LAYOUT.w / 2 + 2 && Math.abs(y - by) < LAYOUT.h / 2 + 2);
    let clear = true;
    for (let n = 4; n <= 96 && clear; n++) clear = !inside(at(n / 100, 0), at(n / 100, 1));
    if (clear) return { curve };
    // One turn, in the gap just before the pin or, failing that, just after the source
    const turn = [back, out].find((x) => x > from[0] && x < to[0] && !blocked(task, from, [x, from[1]]) && !blocked(task, [x, from[1]], [x, to[1]]) && !blocked(task, [x, to[1]], to));
    return turn === undefined ? { curve } : { line: [from, [turn, from[1]], [turn, to[1]], to] };
  }
  const middle = (from[1] + to[1]) / 2;
  // Lanes to try: halfway between the two ends, then just above and just below every box, nearest first
  const lanes = [middle, ...TASKS[task].at.flatMap(([, y]) => [y - LAYOUT.h / 2 - 12, y + LAYOUT.h / 2 + 12])].sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  // A lane has to keep its distance from every box, not only miss it
  const near = (a, b) => blocked(task, [Math.min(a[0], b[0]), Math.min(a[1], b[1]) - 8], [Math.max(a[0], b[0]), Math.max(a[1], b[1]) + 8]);
  const clear = (lane) => !blocked(task, [out, from[1]], [out, lane]) && !near([out, lane], [back, lane]) && !blocked(task, [back, lane], [back, to[1]]);
  const lane = lanes.find(clear) ?? middle;
  return { line: [from, [out, from[1]], [out, lane], [back, lane], [back, to[1]], to] };
}

const GateBench = { KINDS, TASKS, LAYOUT, tasksIn, blank, fresh, settle, check, pack, unpack, wiring, inputWords, wirePath };

// Lets a test load this file with Node; in a page it is a plain script and `GateBench` is a global
if (typeof module !== "undefined") module.exports = GateBench;
