// tools/verilog-bench.test.mjs - Checks the Verilog reader and its tasks in content/sims/verilog-bench.
//
// Run from the repository root:  node --test tools/verilog-bench.test.mjs
// Where Icarus Verilog is installed (iverilog, vvp), every task's answer and starter is also run through it,
// so the text learners write here is proven to be real Verilog that behaves the same in a real simulator.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join } from "node:path"
import vm from "node:vm"

// rules.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/verilog-bench/rules.js", import.meta.url), "utf8")
const V = vm.runInNewContext(`${source}; VerilogBench`)
const keys = Object.keys(V.TASKS)

test("every task's answer passes, and its starter does not unless it is the answer", () => {
  for (const key of keys) {
    const task = V.TASKS[key]
    const right = V.check(task.answer, key)
    assert.equal(right.pass, true, `${key}: ${right.words}`)
    if (task.starter !== task.answer) assert.equal(V.check(task.starter, key).pass, false, `${key}: the starter already passes`)
    else assert.equal(key, "flip")
  }
})

test("every starter reads without a mistake, so the first thing a learner sees is never an error", () => {
  for (const key of keys) assert.deepEqual(Array.from(V.read(V.TASKS[key].starter).errors), [], key)
})

test("groups name every task once", () => {
  assert.deepEqual(Object.values(V.GROUPS).flat().sort(), keys.slice().sort())
})

test("other right ways to write a part pass too", () => {
  assert.equal(V.check("module mux(input sel, a, b, output y);\n assign y = sel ? b : a;\nendmodule", "mux").pass, true)
  assert.equal(V.check("module m(input sel, input a, input b, output wire y);\n wire n, p, q;\n assign n = ~sel;\n assign p = a & n;\n assign q = b & sel;\n assign y = p | q;\nendmodule", "mux").pass, true)
  assert.equal(V.check("module r(input clk, load, d, output reg q);\n always @(posedge clk) q <= load ? d : q;\nendmodule", "bit").pass, true)
  assert.equal(V.check("module r(input clk, load, d, output reg q);\n always @(posedge clk) begin if (load) q <= d; else q <= q; end\nendmodule", "bit").pass, true)
  assert.equal(V.check("module c(input clk, output twos, ones);\n reg t, o;\n assign twos = t;\n assign ones = o;\n always @(posedge clk) o <= ~o;\n always @(posedge clk) if (o) t <= ~t;\nendmodule", "counter").pass, true)
})

test("operators bind as Verilog's do: ~ then & then ^ then |", () => {
  const out = (expr, values) => { const run = V.start(V.read(`module m(input a, b, c, output y);\n assign y = ${expr};\nendmodule`).mod); return V.set(run, values).y }
  assert.equal(out("a | b & c", { a: 1, b: 0, c: 0 }), 1)
  assert.equal(out("a ^ b & c", { a: 1, b: 1, c: 0 }), 1)
  assert.equal(out("a | b ^ c", { a: 1, b: 1, c: 1 }), 1)
  assert.equal(out("~a & b", { a: 0, b: 1, c: 0 }), 1)
  assert.equal(out("a ? b : c", { a: 0, b: 1, c: 0 }), 0)
})

test("a wrong part is told its first wrong case in words", () => {
  const wrong = V.check("module mux(input sel, a, b, output y);\n assign y = (a & sel) | (b & ~sel);\nendmodule", "mux")
  assert.equal(wrong.pass, false)
  assert.match(wrong.words, /With sel = 0, a = 0, b = 1: y should be 0, but it came out 1/)
  const eager = V.check(V.TASKS.bit.starter, "bit")
  assert.match(eager.words, /nothing should be taken\. q should be 0, but it came out 1/)
})

test("every <= in a block happens together, so the counter's two lines can be in either order", () => {
  assert.equal(V.check("module counter(input clk, output reg twos, ones);\n always @(posedge clk) begin\n twos <= twos ^ ones;\n ones <= ~ones;\n end\nendmodule", "counter").pass, true)
})

test("mistakes are named by line", () => {
  const first = (text) => { const { errors } = V.read(text); return errors.length ? `${errors[0].line}: ${errors[0].message}` : "" }
  assert.match(first("module m(input a, output y);\n assign y = ~a\nendmodule"), /^2: A line ends with a semicolon/)
  assert.match(first("module m(input a, output y);\n assign y = ~b;\nendmodule"), /^2: Nothing is named "b"/)
  assert.match(first("module m(input a, output y);\n assign a = 1;\n assign y = a;\nendmodule"), /^2: "a" is an input/)
  assert.match(first("module m(input a, output y);\n assign y = a;\n assign y = ~a;\nendmodule"), /^3: "y" already has a sender on line 2/)
  assert.match(first("module m(input clk, d, output q);\n always @(posedge clk) q <= d;\nendmodule"), /^2: "q" is set at a clock tick/)
  assert.match(first("module m(input clk, d, output reg q);\n always @(posedge clk) q = d;\nendmodule"), /^2: Inside a clocked block write "q <= \.\.\."/)
  assert.match(first("module m(input a, output y);\n assign y = (a;\nendmodule"), /^2: A "\(" needs its "\)"/)
  assert.match(first("module m(input a, output y);\n assign y = a & 7;\nendmodule"), /^2: 7 is too big for one wire/)
  assert.match(first("assign y = a;"), /^1: The text starts with the word "module"/)
  assert.match(first("module m(input a, output y);\n assign y = a;"), /The text ends with the word "endmodule"/)
  assert.match(first(""), /The text starts with the word "module"/)
})

test("wrong ports and unfinished parts are explained before anything is run", () => {
  assert.match(V.check("module m(input a, b, output y);\nendmodule", "nand").words, /Nothing gives y a value yet\. Add an assign line/)
  assert.match(V.check(V.TASKS.counter.starter, "counter").words, /Nothing gives twos a value yet\. Set it with "<="/)
  assert.match(V.check("module m(input s, a, b, output y);\n assign y = a;\nendmodule", "mux").words, /missing sel/)
})

test("a wire that feeds itself and never settles is reported", () => {
  assert.match(V.check("module nand_gate(input a, b, output y);\n assign y = ~y;\nendmodule", "nand").words, /feeds itself/)
})

test("the gate count matches the text", () => {
  assert.equal(V.parts(V.TASKS.mux.answer).words, "1 NOT gate, 2 AND gates and 1 OR gate")
  assert.equal(V.parts(V.TASKS.flip.answer).words, "1 flip-flop")
  assert.equal(V.parts(V.TASKS.bit.answer).words, "1 multiplexer and 1 flip-flop")
  assert.equal(V.parts("module m(input a, output y);\n assign y = a;\nendmodule").words, "no gates at all: only wires")
})

test("no check can hang on long text", () => {
  const long = `module m(input a, output y);\n${"  // note\n".repeat(4000)} assign y = ${"~".repeat(2000)}a;\nendmodule`
  const began = Date.now()
  V.check(long, "nand")
  assert.ok(Date.now() - began < 1000)
})

// The same inputs, in the same order, through a real simulator
const real = spawnSync("iverilog", ["-V"]).status === 0
test("Icarus Verilog agrees with this bench on every answer and starter", { skip: real ? false : "iverilog is not installed" }, () => {
  const dir = mkdtempSync(join(tmpdir(), "vbench-"))
  for (const key of keys) {
    const task = V.TASKS[key]
    for (const [which, text] of [["answer", task.answer], ["starter", task.starter]]) {
      const name = V.read(text).mod.name
      const checked = V.check(text, key)
      if (!checked.rows.length) continue // an unfinished starter: nothing was run
      const mine = Array.from(checked.rows).map((row) => task.outputs.map((n) => row.got[n]).join(""))
      const steps = task.want
        ? Array.from({ length: 2 ** task.inputs.length }, (_, n) => Object.fromEntries(task.inputs.map((input, i) => [input, (n >> (task.inputs.length - 1 - i)) & 1])))
        : task.script.map((step) => step.set)
      // A reg starts unknown in a real simulator and at 0 here, so the bench starts it at 0 the way a reset would
      const regs = V.read(text).mod.regs
      const bench = `module tb;\n  reg ${task.inputs.join(", ")};\n  wire ${task.outputs.join(", ")};\n  ${name} part(${[...task.inputs, ...task.outputs].map((n) => `.${n}(${n})`).join(", ")});\n  initial begin\n    ${task.inputs.map((n) => `${n} = 0;`).join(" ")}\n    ${regs.map((r) => `part.${r} = 0;`).join(" ")}\n    #1;\n${steps.map((step) => `    ${Object.entries(step).map(([n, v]) => `${n} = ${v};`).join(" ")} #1 $display("%b", {${task.outputs.join(", ")}});`).join("\n")}\n    $finish;\n  end\nendmodule\n`
      const file = join(dir, `${key}-${which}.v`)
      writeFileSync(file, `${text}\n${bench}`)
      const built = spawnSync("iverilog", ["-g2005", "-o", `${file}.out`, file], { encoding: "utf8" })
      assert.equal(built.status, 0, `${key} ${which}: ${built.stderr}`)
      const ran = spawnSync("vvp", [`${file}.out`], { encoding: "utf8" })
      assert.deepEqual(ran.stdout.trim().split("\n").filter((line) => /^[01xz]+$/.test(line)), mine, `${key} ${which}`)
    }
  }
})

test("signals flow: a NAND gives its output for the inputs set, and assign lines pass values along", () => {
  const { mod } = V.read("module m(input a, input b, output y); wire w; assign y = ~w; assign w = a & b; endmodule")
  assert.equal(V.now(mod, { a: 1, b: 1 }).y, 0)
  assert.equal(V.now(mod, { a: 1, b: 0 }).y, 1)
})
