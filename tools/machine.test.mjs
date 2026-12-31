// tools/machine.test.mjs - Checks the small computer in content/sims/the-machine.
//
// Run from the repository root:  node --test tools/machine.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// machine.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/the-machine/machine.js", import.meta.url), "utf8")
const M = vm.runInNewContext(`${source}; Machine`)

const runProgram = (name) => {
  const m = M.newMachine(M.PROGRAMS[name].bytes)
  return { m, shown: Array.from(M.run(m)) }
}

test("add shows 28 + 14", () => {
  assert.deepEqual(runProgram("add").shown, [42])
})

test("count shows 5 down to 0 and stops", () => {
  const { m, shown } = runProgram("count")
  assert.deepEqual(shown, [5, 4, 3, 2, 1, 0])
  assert.equal(m.halted, true)
})

test("multiply shows 6 times 7", () => {
  assert.deepEqual(runProgram("multiply").shown, [42])
})

test("empty memory never halts and never shows anything", () => {
  const { m, shown } = runProgram("blank")
  assert.deepEqual(shown, [])
  assert.equal(m.halted, false)
})

test("no step has two parts driving the bus", () => {
  const steps = [...M.FETCH, ...Object.values(M.INSTRUCTIONS).flatMap((i) => i.steps)]
  for (const step of steps) {
    const drivers = step.filter((s) => M.SIGNALS[s].kind === "out")
    assert.ok(drivers.length <= 1, `two drivers in ${step.join(", ")}`)
    const loads = step.filter((s) => M.SIGNALS[s].kind === "in")
    if (loads.length) assert.equal(drivers.length, 1, `nothing drives the bus in ${step.join(", ")}`)
  }
})

test("subtract uses two's complement and sets the flags", () => {
  const m = M.newMachine([0x1e, 0x3f, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5])
  M.run(m)
  assert.equal(m.a, 0)
  assert.equal(m.z, 1)
  assert.equal(m.c, 1) // no borrow: the adder carries out
  const n = M.newMachine([0x1e, 0x3f, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 5])
  M.run(n)
  assert.equal(n.a, 0b11111110) // -2 in two's complement
  assert.equal(n.c, 0)
})

test("every tick can be said in words", () => {
  const m = M.newMachine(M.PROGRAMS.multiply.bytes)
  while (!m.halted) {
    const line = M.sayTick(M.tick(m), m)
    assert.ok(line.length > 10 && !line.includes("undefined"), line)
  }
})
