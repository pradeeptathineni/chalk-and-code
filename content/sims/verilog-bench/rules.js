// verilog-bench/rules.js - Reads a small part of the Verilog language and runs it, with no drawing in it.
//
// Verilog is one of the two languages engineers use to describe chips as text. This file understands
// enough of it for one-bit parts: everything a learner writes here is real Verilog, and a real simulator
// accepts it unchanged (tools/verilog-bench.test.mjs runs the answers through Icarus Verilog when it is installed).
//
// What is understood:
//   module name(input a, b, output y, output reg q);   ports, one bit each
//   wire w;  reg r;                                     names for wires inside, and for bits that remember
//   assign y = (a & ~sel) | (b & sel);                  a wire that always carries what the right side works out
//   always @(posedge clk) q <= d;                       at each tick of clk, q takes the value
//   always @(posedge clk) if (load) q <= d;             ... only when a condition holds; begin and end group several
//   ~ & ^ | ?:  ( )  0  1  1'b0  1'b1                   the operators, strongest first, and the two values
//   // a note                                           words for people
//
// The reader, the checks, the tasks and the wording are our own.

const WORDS = new Set(["module", "endmodule", "input", "output", "wire", "reg", "assign", "always", "posedge", "negedge", "if", "else", "begin", "end"]);

// Cuts the text into tokens, each with the line it came from. Notes are dropped here.
function tokens(source) {
  const out = [];
  const errors = [];
  let line = 1;
  let i = 0;
  const text = String(source);
  while (i < text.length) {
    const c = text[i];
    if (c === "\n") { line += 1; i += 1; continue; }
    if (/\s/.test(c)) { i += 1; continue; }
    if (text.startsWith("//", i)) { while (i < text.length && text[i] !== "\n") i += 1; continue; }
    if (text.startsWith("/*", i)) {
      const end = text.indexOf("*/", i + 2);
      const stop = end < 0 ? text.length : end + 2;
      for (let k = i; k < stop; k++) if (text[k] === "\n") line += 1;
      i = stop;
      continue;
    }
    const sized = /^1'[bB][01]/.exec(text.slice(i, i + 4));
    if (sized) { out.push({ kind: "value", value: Number(sized[0][3]), text: sized[0], line }); i += 4; continue; }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i));
    if (word) { out.push({ kind: WORDS.has(word[0]) ? "word" : "name", text: word[0], line }); i += word[0].length; continue; }
    const number = /^[0-9]+/.exec(text.slice(i));
    if (number) {
      if (number[0] === "0" || number[0] === "1") out.push({ kind: "value", value: Number(number[0]), text: number[0], line });
      else { errors.push({ line, message: `${number[0]} is too big for one wire. A wire here carries 0 or 1.` }); out.push({ kind: "value", value: 0, text: number[0], line }); }
      i += number[0].length;
      continue;
    }
    const two = text.slice(i, i + 2);
    if (two === "<=" || two === "&&" || two === "||") { out.push({ kind: "mark", text: two, line }); i += 2; continue; }
    if ("();,=~!&|^?:@*".includes(c)) { out.push({ kind: "mark", text: c, line }); i += 1; continue; }
    errors.push({ line, message: `"${c}" is not a mark this bench reads.` });
    i += 1;
  }
  return { out, errors };
}

// Reads the text into a module: its ports, its inside names, its assign lines and its clocked blocks.
// Mistakes are collected with their line and never stop the page; a module with mistakes is not run.
function read(source) {
  const { out: toks, errors } = tokens(source);
  const mod = { name: "", inputs: [], outputs: [], wires: [], regs: [], assigns: [], blocks: [] };
  let at = 0;
  const lastLine = toks.length ? toks[toks.length - 1].line : 1;
  const peek = () => toks[at] || { kind: "end", text: "the end of the text", line: lastLine };
  const is = (text) => peek().text === text && peek().kind !== "end";
  const fail = (message, line = peek().line) => { errors.push({ line, message }); throw new Error("stop"); };
  const take = (text, why) => {
    if (is(text)) return toks[at++];
    // A missing semicolon is noticed on the next line, but belongs to the line before it
    const before = toks[at - 1];
    return fail(`${why || `Expected "${text}"`}, but found ${peek().kind === "end" ? "the end of the text" : `"${peek().text}"`}.`, text === ";" && before ? before.line : peek().line);
  };
  const name = (what) => {
    if (peek().kind !== "name") fail(peek().kind === "word" ? `"${peek().text}" is a word of the language, so it cannot be ${what}.` : `Expected ${what}, but found ${peek().kind === "end" ? "the end of the text" : `"${peek().text}"`}.`);
    return toks[at++];
  };

  // Expressions, weakest operator first: ?: then | then ^ then & then ~
  const leaf = () => {
    if (is("(")) { at += 1; const inside = choice(); take(")", 'A "(" needs its ")"'); return inside; }
    if (is("~") || is("!")) { at += 1; return { op: "not", a: leaf() }; }
    if (peek().kind === "value") return { op: "value", value: toks[at++].value };
    const t = name("a name, 0 or 1");
    return { op: "name", name: t.text, line: t.line };
  };
  const chain = (next, marks, op) => () => {
    let left = next();
    while (marks.some(is)) { at += 1; left = { op, a: left, b: next() }; }
    return left;
  };
  const ands = chain(leaf, ["&", "&&"], "and");
  const xors = chain(ands, ["^"], "xor");
  const ors = chain(xors, ["|", "||"], "or");
  function choice() {
    const test = ors();
    if (!is("?")) return test;
    at += 1;
    const yes = choice();
    take(":", 'A "?" needs a ":" between its two answers');
    return { op: "pick", test, yes, no: choice() };
  }

  // One statement inside a clocked block
  function statement() {
    if (is("begin")) {
      at += 1;
      const list = [];
      while (!is("end")) { if (peek().kind === "end") fail('A "begin" needs its "end".'); list.push(statement()); }
      at += 1;
      return { kind: "group", list };
    }
    if (is("if")) {
      const line = toks[at++].line;
      take("(", 'An "if" needs its test in ( )');
      const test = choice();
      take(")", 'A "(" needs its ")"');
      const yes = statement();
      let no = null;
      if (is("else")) { at += 1; no = statement(); }
      return { kind: "if", test, yes, no, line };
    }
    const target = name("the name of a reg");
    if (is("=")) fail(`Inside a clocked block write "${target.text} <= ..." with "<=". Every "<=" in the block happens together, at the tick.`);
    take("<=", `Expected "<=" after "${target.text}"`);
    const expr = choice();
    take(";", "A line ends with a semicolon");
    return { kind: "set", name: target.text, expr, line: target.line };
  }

  try {
    take("module", 'The text starts with the word "module"');
    mod.name = name("a name for the module").text;
    take("(", "The module's name is followed by its ports in ( )");
    let way = null;
    let remembers = false;
    while (!is(")")) {
      if (is("input") || is("output")) { way = toks[at++].text; remembers = false; if (is("wire")) at += 1; else if (is("reg")) { at += 1; remembers = true; } }
      if (!way) fail('Each port starts with "input" or "output".');
      if (way === "input" && remembers) fail("An input comes from outside, so it cannot be a reg.");
      const port = name("a port's name");
      (way === "input" ? mod.inputs : mod.outputs).push(port.text);
      if (remembers) mod.regs.push(port.text);
      if (is(",")) at += 1;
      else if (!is(")")) fail("Ports are separated by commas.");
    }
    at += 1;
    take(";", 'The port list ends with ");"');
    while (!is("endmodule")) {
      if (peek().kind === "end") fail('The text ends with the word "endmodule".');
      if (is("wire") || is("reg")) {
        const list = toks[at++].text === "wire" ? mod.wires : mod.regs;
        do { list.push(name("a name").text); } while (is(",") && ++at);
        take(";", "A line ends with a semicolon");
      } else if (is("assign")) {
        const line = toks[at++].line;
        const target = name("the name of a wire or an output");
        take("=", `Expected "=" after "${target.text}"`);
        const expr = choice();
        take(";", "A line ends with a semicolon");
        mod.assigns.push({ name: target.text, expr, line });
      } else if (is("always")) {
        const line = toks[at++].line;
        take("@", 'Expected "@" after "always"');
        take("(", 'Expected "(posedge clk)" after "@"');
        if (is("*")) fail('This bench reads clocked blocks only: write "always @(posedge clk)".');
        if (is("negedge")) fail('This bench ticks on the rising edge only: write "posedge".');
        take("posedge", 'Expected "posedge", then the clock\'s name');
        const clock = name("the clock's name").text;
        take(")", 'A "(" needs its ")"');
        mod.blocks.push({ clock, body: statement(), line });
      } else fail(`A line inside a module starts with wire, reg, assign or always, not "${peek().text}".`);
    }
    at += 1;
    if (peek().kind !== "end") fail("Nothing comes after endmodule.");
  } catch (stop) {
    if (stop.message !== "stop") throw stop;
  }
  if (!errors.length) errors.push(...faults(mod));
  errors.sort((x, y) => x.line - y.line);
  return { mod, errors };
}

// Every name an expression reads
function reads(expr, into = []) {
  if (!expr) return into;
  if (expr.op === "name") into.push(expr);
  for (const key of ["a", "b", "test", "yes", "no"]) if (expr[key] && typeof expr[key] === "object") reads(expr[key], into);
  return into;
}
// Every "q <= ..." in a statement, with the tests that guard it
function sets(statement, into = []) {
  if (statement.kind === "set") into.push(statement);
  else if (statement.kind === "group") statement.list.forEach((s) => sets(s, into));
  else { sets(statement.yes, into); if (statement.no) sets(statement.no, into); }
  return into;
}
function tests(statement, into = []) {
  if (statement.kind === "group") statement.list.forEach((s) => tests(s, into));
  else if (statement.kind === "if") { into.push(statement); tests(statement.yes, into); if (statement.no) tests(statement.no, into); }
  return into;
}

// Mistakes of meaning, found after the text has been read: a name nobody declared, a wire with two senders, and so on
function faults(mod) {
  const found = [];
  const known = new Set([...mod.inputs, ...mod.outputs, ...mod.wires, ...mod.regs]);
  const all = [...mod.inputs, ...mod.outputs, ...mod.wires, ...mod.regs.filter((r) => !mod.outputs.includes(r))];
  const twice = all.find((n, i) => all.indexOf(n) !== i);
  if (twice) found.push({ line: 1, message: `The name "${twice}" is declared twice.` });
  const driven = new Map();
  const check = (expr) => reads(expr).forEach((r) => { if (!known.has(r.name)) found.push({ line: r.line, message: `Nothing is named "${r.name}". Declare it as a port, a wire or a reg, or check the spelling.` }); });
  for (const a of mod.assigns) {
    if (!known.has(a.name)) found.push({ line: a.line, message: `Nothing is named "${a.name}". Declare it as an output or a wire first.` });
    else if (mod.inputs.includes(a.name)) found.push({ line: a.line, message: `"${a.name}" is an input. Its value comes from outside, so the module cannot drive it.` });
    else if (mod.regs.includes(a.name)) found.push({ line: a.line, message: `"${a.name}" is a reg, and assign drives wires. Set a reg inside an always block.` });
    else if (driven.has(a.name)) found.push({ line: a.line, message: `"${a.name}" already has a sender on line ${driven.get(a.name)}. Two senders on one wire would fight, like two parts on the bus.` });
    else driven.set(a.name, a.line);
    check(a.expr);
  }
  const owner = new Map();
  mod.blocks.forEach((block, i) => {
    if (!mod.inputs.includes(block.clock)) found.push({ line: block.line, message: `The clock "${block.clock}" must be one of the module's inputs.` });
    tests(block.body).forEach((t) => check(t.test));
    for (const s of sets(block.body)) {
      if (!known.has(s.name)) found.push({ line: s.line, message: `Nothing is named "${s.name}". Declare it with "reg", or as "output reg".` });
      else if (!mod.regs.includes(s.name)) found.push({ line: s.line, message: `"${s.name}" is set at a clock tick, so it has to remember between ticks. Declare it with "reg", or as "output reg".` });
      else if (owner.has(s.name) && owner.get(s.name) !== i) found.push({ line: s.line, message: `"${s.name}" is set in two always blocks. One block per reg.` });
      else owner.set(s.name, i);
      check(s.expr);
    }
  });
  return found;
}

// What every name carries right now, given the inputs and what the regs hold. Assign lines pass their values
// along until nothing changes; a tick gives the regs what their blocks say, all at once
function now(mod, inputs, held = {}) {
  const values = { ...inputs, ...Object.fromEntries(mod.regs.map((name) => [name, held[name] || 0])) };
  for (let pass = 0; pass <= mod.assigns.length; pass++) for (const a of mod.assigns) values[a.name] = valueOf(a.expr, values);
  return values;
}

// Outputs that nothing drives yet, and regs no block sets. Legal Verilog, but an unfinished part: said in words when checked.
function idle(mod) {
  const driven = new Set([...mod.assigns.map((a) => a.name), ...mod.blocks.flatMap((block) => sets(block.body).map((s) => s.name))]);
  return [...new Set([...mod.outputs, ...mod.regs])].filter((n) => !driven.has(n));
}

// The value of an expression, given the value on every name
function valueOf(expr, values) {
  switch (expr.op) {
    case "value": return expr.value;
    case "name": return values[expr.name] || 0;
    case "not": return valueOf(expr.a, values) ? 0 : 1;
    case "and": return valueOf(expr.a, values) & valueOf(expr.b, values);
    case "or": return valueOf(expr.a, values) | valueOf(expr.b, values);
    case "xor": return valueOf(expr.a, values) ^ valueOf(expr.b, values);
    default: return valueOf(expr.test, values) ? valueOf(expr.yes, values) : valueOf(expr.no, values);
  }
}

// A module switched on: every name at 0. A real flip-flop starts at 0 or 1 by chance, which is why real designs have a reset.
function start(mod) {
  const values = {};
  for (const n of [...mod.inputs, ...mod.outputs, ...mod.wires, ...mod.regs]) values[n] = 0;
  return { mod, values, loop: false };
}
// Lets every assign line catch up with its inputs. A wire that feeds itself may never settle; that is reported, not hidden.
function settle(run) {
  for (let round = 0; round < 40; round++) {
    let moved = false;
    for (const a of run.mod.assigns) {
      const v = valueOf(a.expr, run.values);
      if (v !== run.values[a.name]) { run.values[a.name] = v; moved = true; }
    }
    if (!moved) return;
  }
  run.loop = true;
}
// What a clocked statement asks for, worked out from the values just before the tick. Nothing changes yet:
// every "<=" in every block takes effect together, which is what makes a row of flip-flops behave as one part.
function asks(statement, values, into) {
  if (statement.kind === "set") into[statement.name] = valueOf(statement.expr, values);
  else if (statement.kind === "group") statement.list.forEach((s) => asks(s, values, into));
  else if (valueOf(statement.test, values)) asks(statement.yes, values, into);
  else if (statement.no) asks(statement.no, values, into);
  return into;
}
// Changes some inputs. A clock that goes from 0 to 1 is a tick for the blocks that listen to it.
function set(run, changes) {
  const before = { ...run.values };
  Object.assign(run.values, changes);
  const ticked = run.mod.blocks.filter((block) => !before[block.clock] && run.values[block.clock]);
  if (ticked.length) {
    const wanted = {};
    const seen = { ...before, ...changes };
    // Wires must show the values from before the tick, with only the clock moved
    const pre = { mod: run.mod, values: seen, loop: false };
    settle(pre);
    ticked.forEach((block) => asks(block.body, pre.values, wanted));
    Object.assign(run.values, wanted);
  }
  settle(run);
  return run.values;
}

// The tasks. Each names the ports the module must have, and is checked one of two ways, like the gate bench:
//   want(values)  for a part with no memory: every combination of inputs is tried against this
//   script        for a part that remembers: inputs are changed in order, and the outputs are looked at on the way
// "starter" is the text in the box at first, and "answer" is one right way to write it (used by the tests).
const tickOf = (want, say) => [{ set: { clk: 1 }, want, say }, { set: { clk: 0 } }];
const TASKS = {
  nand: {
    group: "wires", title: "A NAND gate", inputs: ["a", "b"], outputs: ["y"],
    goal: "y is 0 only when a and b are both 1. The text in the box is an AND gate: change one line.",
    starter: "module nand_gate(\n  input a, b,\n  output y\n);\n  assign y = a & b;\nendmodule",
    answer: "module nand_gate(\n  input a, b,\n  output y\n);\n  assign y = ~(a & b);\nendmodule",
    want: ({ a, b }) => ({ y: a & b ? 0 : 1 }),
  },
  mux: {
    group: "wires", title: "A multiplexer", inputs: ["sel", "a", "b"], outputs: ["y"],
    goal: "When sel is 0, y copies a. When sel is 1, y copies b.",
    starter: "module mux(\n  input sel, a, b,\n  output y\n);\n  // write the right side\n  assign y = 0;\nendmodule",
    answer: "module mux(\n  input sel, a, b,\n  output y\n);\n  assign y = (a & ~sel)\n           | (b & sel);\nendmodule",
    want: ({ sel, a, b }) => ({ y: sel ? b : a }),
  },
  decoder: {
    group: "wires", title: "A decoder for two bits", inputs: ["a1", "a0"], outputs: ["line0", "line1", "line2", "line3"],
    goal: "a1 and a0 read as a number from 0 to 3. Only the line with that number is 1.",
    starter: "module decoder(\n  input a1, a0,\n  output line0, line1,\n  output line2, line3\n);\n  assign line0 = ~a1 & ~a0;\n  // three more lines\nendmodule",
    answer: "module decoder(\n  input a1, a0,\n  output line0, line1,\n  output line2, line3\n);\n  assign line0 = ~a1 & ~a0;\n  assign line1 = ~a1 & a0;\n  assign line2 = a1 & ~a0;\n  assign line3 = a1 & a0;\nendmodule",
    want: ({ a1, a0 }) => Object.fromEntries([0, 1, 2, 3].map((n) => [`line${n}`, n === a1 * 2 + a0 ? 1 : 0])),
  },
  slice: {
    group: "wires", title: "One bit of the ALU", inputs: ["a", "b", "cin", "sub"], outputs: ["sum", "cout"],
    goal: "sum and cout add a, b and cin. When sub is 1, b is flipped first.",
    starter: "module alu_bit(\n  input a, b, cin, sub,\n  output sum, cout\n);\n  // bx is b, flipped by sub\n  wire bx;\n  assign bx = b ^ sub;\n  // now sum and cout,\n  // from a, bx and cin\nendmodule",
    answer: "module alu_bit(\n  input a, b, cin, sub,\n  output sum, cout\n);\n  wire bx;\n  assign bx = b ^ sub;\n  assign sum = a ^ bx ^ cin;\n  assign cout = (a & bx)\n    | (cin & (a ^ bx));\nendmodule",
    want: ({ a, b, cin, sub }) => { const bx = b ^ sub; return { sum: a ^ bx ^ cin, cout: (a & bx) | (cin & (a ^ bx)) }; },
  },
  flip: {
    group: "clock", title: "A flip-flop", inputs: ["clk", "d"], outputs: ["q"],
    goal: "q takes the value of d only at the moment clk goes from 0 to 1.",
    starter: "module flip_flop(\n  input clk, d,\n  output reg q\n);\n  always @(posedge clk)\n    q <= d;\nendmodule",
    answer: "module flip_flop(\n  input clk, d,\n  output reg q\n);\n  always @(posedge clk)\n    q <= d;\nendmodule",
    script: [
      { set: { d: 1 }, want: { q: 0 }, say: "d went to 1 with no tick yet, so q must wait" },
      ...tickOf({ q: 1 }, "a tick with d at 1"),
      { set: { d: 0 }, want: { q: 1 }, say: "d changed between ticks, so q must hold" },
      ...tickOf({ q: 0 }, "a tick with d at 0"),
      { set: { d: 1 } },
      ...tickOf({ q: 1 }, "a tick with d at 1"),
    ],
  },
  bit: {
    group: "clock", title: "One bit of a register", inputs: ["clk", "load", "d"], outputs: ["q"],
    goal: "At a tick, q takes d if load is 1. If load is 0 the tick changes nothing.",
    starter: "module register_bit(\n  input clk, load, d,\n  output reg q\n);\n  // this takes d at every tick\n  always @(posedge clk)\n    q <= d;\nendmodule",
    answer: "module register_bit(\n  input clk, load, d,\n  output reg q\n);\n  always @(posedge clk)\n    if (load) q <= d;\nendmodule",
    script: [
      { set: { d: 1 } },
      ...tickOf({ q: 0 }, "a tick with load at 0 and d at 1: nothing should be taken"),
      { set: { load: 1 } },
      ...tickOf({ q: 1 }, "a tick with load at 1 and d at 1"),
      { set: { load: 0 } }, { set: { d: 0 } },
      ...tickOf({ q: 1 }, "a tick with load at 0 and d at 0: the 1 must be held"),
      ...tickOf({ q: 1 }, "another tick with load at 0: still held"),
      { set: { load: 1 } },
      ...tickOf({ q: 0 }, "a tick with load at 1 and d at 0"),
    ],
  },
  counter: {
    group: "clock", title: "A counter for two bits", inputs: ["clk"], outputs: ["twos", "ones"],
    goal: "Every tick adds one: twos and ones read 00, 01, 10, 11, then 00 again.",
    starter: "module counter(\n  input clk,\n  output reg twos, ones\n);\n  always @(posedge clk) begin\n    ones <= ~ones;\n    // twos flips only\n    // when ones is 1\n  end\nendmodule",
    answer: "module counter(\n  input clk,\n  output reg twos, ones\n);\n  always @(posedge clk) begin\n    ones <= ~ones;\n    twos <= twos ^ ones;\n  end\nendmodule",
    script: [
      ...tickOf({ twos: 0, ones: 1 }, "the first tick: 00 should become 01"),
      ...tickOf({ twos: 1, ones: 0 }, "the second tick: 01 should become 10"),
      ...tickOf({ twos: 1, ones: 1 }, "the third tick: 10 should become 11"),
      ...tickOf({ twos: 0, ones: 0 }, "the fourth tick: 11 should go around to 00"),
      ...tickOf({ twos: 0, ones: 1 }, "the fifth tick: 00 should become 01"),
    ],
  },
};
const GROUPS = { wires: ["nand", "mux", "decoder", "slice"], clock: ["flip", "bit", "counter"] };

const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const shown = (names, values) => names.map((n) => `${n} = ${values[n]}`).join(", ");

// Tries a module against a task. Returns:
//   pass   whether every case came out right
//   words  one sentence for the learner: what passed, or the first thing that went wrong
//   rows   every case tried, for the table on the page: the inputs (or what was changed), what came out, what should have
function check(source, key) {
  const task = TASKS[key];
  const { mod, errors } = read(source);
  if (errors.length) return { pass: false, errors, rows: [], words: `Line ${errors[0].line}: ${errors[0].message}` };
  const missing = [...task.inputs.filter((n) => !mod.inputs.includes(n)), ...task.outputs.filter((n) => !mod.outputs.includes(n))];
  if (missing.length) return { pass: false, errors: [], rows: [], words: `This part needs the inputs ${list(task.inputs)} and the ${task.outputs.length > 1 ? "outputs" : "output"} ${list(task.outputs)}. The ports in the first line are missing ${list(missing)}.` };
  const extra = mod.inputs.filter((n) => !task.inputs.includes(n));
  if (extra.length) return { pass: false, errors: [], rows: [], words: `The first line has an input the part does not have: ${list(extra)}.` };
  const unset = idle(mod);
  if (unset.length) return { pass: false, errors: [], rows: [], words: `Nothing gives ${list(unset)} a value yet. ${unset.every((n) => mod.regs.includes(n)) ? 'Set it with "<=" inside the always block.' : "Add an assign line for each."}` };
  const run = start(mod);
  const rows = [];
  let first = null;
  const look = (label, want, say) => {
    const got = Object.fromEntries(task.outputs.map((n) => [n, run.values[n]]));
    const ok = !want || Object.keys(want).every((n) => got[n] === want[n]);
    rows.push({ label, got, want: want || null, ok });
    if (!ok && !first) {
      const bad = Object.keys(want).find((n) => got[n] !== want[n]);
      first = `${say ? `${say[0].toUpperCase()}${say.slice(1)}.` : `With ${label}:`} ${bad} should be ${want[bad]}, but it came out ${got[bad]}.`;
    }
  };
  if (task.want) {
    for (let n = 0; n < 2 ** task.inputs.length; n++) {
      const values = Object.fromEntries(task.inputs.map((name, i) => [name, (n >> (task.inputs.length - 1 - i)) & 1]));
      set(run, values);
      look(shown(task.inputs, values), task.want(values));
    }
  } else {
    for (const step of task.script) {
      set(run, step.set);
      look(shown(Object.keys(step.set), step.set), step.want, step.say);
    }
  }
  if (run.loop) return { pass: false, errors: [], rows, words: "A wire here feeds itself and never settles on 0 or 1. Follow each assign line back to its inputs and break the loop." };
  if (first) return { pass: false, errors: [], rows, words: first };
  return { pass: true, errors: [], rows, words: `Every case came out right: ${task.want ? `all ${rows.length} rows of the truth table` : `all ${rows.filter((r) => r.want).length} looks at the output`}.` };
}

// What a tool that turns this text into a circuit would have to build: one gate per operator, one flip-flop per reg.
// Real tools then shrink the circuit, so their count can be lower; this is the count as written.
function parts(source) {
  const { mod, errors } = read(source);
  if (errors.length) return null;
  const count = { NOT: 0, AND: 0, OR: 0, XOR: 0, multiplexer: 0, "flip-flop": mod.regs.length };
  const walk = (expr) => {
    if (!expr || typeof expr !== "object") return;
    if (expr.op === "not") count.NOT += 1;
    else if (expr.op === "and") count.AND += 1;
    else if (expr.op === "or") count.OR += 1;
    else if (expr.op === "xor") count.XOR += 1;
    else if (expr.op === "pick") count.multiplexer += 1;
    for (const key of ["a", "b", "test", "yes", "no"]) walk(expr[key]);
  };
  mod.assigns.forEach((a) => walk(a.expr));
  for (const block of mod.blocks) {
    tests(block.body).forEach((t) => { walk(t.test); count.multiplexer += sets(t.yes).length + (t.no ? sets(t.no).length : 0); });
    sets(block.body).forEach((s) => walk(s.expr));
  }
  const word = (kind, n) => (kind === "flip-flop" || kind === "multiplexer" ? `${kind}${n === 1 ? "" : "s"}` : `${kind} gate${n === 1 ? "" : "s"}`);
  const named = Object.entries(count).filter(([, n]) => n).map(([kind, n]) => `${n} ${word(kind, n)}`);
  return { count, words: named.length ? list(named) : "no gates at all: only wires" };
}

const VerilogBench = { TASKS, GROUPS, read, start, set, check, parts, now, valueOf };

// Lets a test load this file with Node; in a page it is a plain script and `VerilogBench` is a global
if (typeof module !== "undefined") module.exports = VerilogBench;
