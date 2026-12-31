// tools/logic-parts.test.mjs - Checks the rules behind the logic-parts simulation against plain logic and arithmetic.
// Run: node --test tools/logic-parts.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// rules.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/logic-parts/rules.js", import.meta.url), "utf8")
const r = vm.runInNewContext(`${source}; Rules`)

test("a two-input multiplexer passes A when select is 0 and B when it is 1", () => {
  for (const a of [0, 1]) for (const b of [0, 1]) for (const s of [0, 1]) assert.equal(r.pickOfTwo(a, b, s).out, s ? b : a)
})

test("a four-input multiplexer passes the input its select bits name", () => {
  for (let select = 0; select < 4; select++) assert.equal(r.pickOfFour([0, 0, 0, 0].map((_, i) => (i === select ? 1 : 0)), select), 1)
})

test("a decoder turns on exactly one line, and its recipe is true only for that line's number", () => {
  for (const width of [2, 4])
    for (let n = 0; n < 1 << width; n++) {
      const lines = r.decode(n, width)
      assert.equal(lines.reduce((sum, bit) => sum + bit, 0), 1)
      assert.equal(lines[n], 1)
      for (let line = 0; line < 1 << width; line++) {
        const and = r.lineRecipe(line, width).every((straight, i) => ((n >> (width - 1 - i)) & 1) === (straight ? 1 : 0))
        assert.equal(and ? 1 : 0, lines[line])
      }
    }
})

test("the ALU adds and subtracts every pair, with the right flags", () => {
  for (let a = 0; a < 16; a++)
    for (let b = 0; b < 16; b++) {
      const sum = r.alu(a, b, false)
      assert.equal(sum.answer, (a + b) % 16)
      assert.equal(sum.carry, a + b > 15 ? 1 : 0)
      const diff = r.alu(a, b, true)
      assert.equal(diff.answer, (a - b + 16) % 16)
      assert.equal(diff.carry, a >= b ? 1 : 0)
      assert.equal(diff.zero, a === b ? 1 : 0)
    }
})

test("a latch follows D while store is on and holds when it is off", () => {
  assert.equal(r.latch(0, 1, 1), 1)
  assert.equal(r.latch(1, 0, 0), 1)
  assert.equal(r.latch(0, 1, 0), 0)
})

test("a flip-flop takes D only when the clock goes from 0 to 1", () => {
  assert.equal(r.flipFlop(0, 1, 0, 1), 1)
  assert.equal(r.flipFlop(0, 1, 1, 1), 0)
  assert.equal(r.flipFlop(0, 1, 1, 0), 0)
  assert.equal(r.flipFlop(0, 1, 0, 0), 0)
})

test("a register keeps its byte unless told to take a new one", () => {
  assert.equal(r.registerTick(0x5a, 0xff, false), 0x5a)
  assert.equal(r.registerTick(0x5a, 0xff, true), 0xff)
})

test("a counter counts up, goes around, and taking a value wins over counting", () => {
  assert.equal(r.counterTick(3, { count: true }), 4)
  assert.equal(r.counterTick(15, { count: true }), 0)
  assert.equal(r.counterTick(3, { count: false }), 3)
  assert.equal(r.counterTick(3, { count: true, takeIn: true, incoming: 9 }), 9)
})

test("memory hands back what was written at an address and leaves other rows alone", () => {
  const rows = Array(16).fill(0)
  const after = r.writeRow(rows, 9, 0x2c)
  assert.equal(r.readRow(after, 9), 0x2c)
  assert.equal(after.filter((byte) => byte !== 0).length, 1)
  assert.equal(rows[9], 0)
})

test("the bus carries one sender's value, reads zeros when empty, and clashes with two senders", () => {
  const parts = [
    { name: "A", value: 7, out: false, takes: false },
    { name: "B", value: 9, out: false, takes: true },
  ]
  assert.equal(r.busNow(parts).empty, true)
  assert.equal(r.busTick(parts).parts[1].value, 0)
  parts[0].out = true
  assert.equal(r.busNow(parts).value, 7)
  assert.equal(r.busTick(parts).parts[1].value, 7)
  parts[1].out = true
  const clash = r.busTick(parts)
  assert.equal(clash.bus.clash, true)
  assert.equal(clash.parts[1].value, 9)
})
