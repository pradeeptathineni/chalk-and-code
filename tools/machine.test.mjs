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

// Programs that meet each goal, used to prove every goal can be reached in 16 bytes
const SOLUTIONS = {
  sum: [0x1e, 0x2f, 0xe0, 0xf0],
  difference: [0x1e, 0x3f, 0xe0, 0xf0],
  triple: [0x1f, 0x2f, 0x2f, 0xe0, 0xf0],
  countUp: [0x1e, 0x2f, 0x4e, 0xe0, 0x3d, 0x87, 0x60, 0xf0, 0, 0, 0, 0, 0, 5, 0, 1],
  double: [0x51, 0xe0, 0x4f, 0x2f, 0x76, 0x61, 0xf0],
  larger: [0x1e, 0x3f, 0x76, 0x1f, 0xe0, 0xf0, 0x1e, 0xe0, 0xf0],
}
const withStart = (goal, program) => {
  const bytes = M.startBytes(goal)
  program.forEach((byte, i) => { if (byte || i < 9) bytes[i] = byte })
  return bytes
}

test("every goal has a program that passes, and an empty memory fails each", () => {
  for (const [goal, program] of Object.entries(SOLUTIONS)) {
    const result = M.judge(withStart(goal, program), goal)
    assert.equal(result.pass, true, `${goal}: ${result.lines.join(" ")}`)
    assert.equal(M.judge(M.startBytes(goal), goal).pass, false, goal)
  }
})

test("a program that only suits the numbers on screen fails", () => {
  // Shows 42 without adding anything: LOAD 13, OUT, HALT with 42 at address 13
  const bytes = withStart("sum", [0x1d, 0xe0, 0xf0])
  bytes[13] = 42
  const result = M.judge(bytes, "sum")
  assert.equal(result.pass, false)
  assert.match(result.lines.join(" "), /100 at address 14/)
})

test("the judge names the first thing to fix", () => {
  assert.match(M.judge(withStart("sum", [0x1e, 0x2f, 0xe0]), "sum").lines[0], /never stops/)
  assert.match(M.judge(withStart("sum", [0x1e, 0x2f, 0xf0]), "sum").lines[0], /without showing/)
  assert.match(M.judge([0x1e, 0xe0, 0x90, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0], "own", [3]).lines[0], /not an instruction/)
  const own = M.judge([0x53, 0xe0, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "own", [3])
  assert.equal(own.pass, true)
  assert.equal(M.judge([0x53, 0xe0, 0xf0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "own", [4]).pass, false)
})

test("a complete build runs every program, and each missing part fails in its own way", () => {
  assert.ok(M.testBuild(M.fullBuild()).every((r) => r.pass))
  const failing = {}
  for (const place of Object.keys(M.PLACES)) {
    const build = M.fullBuild()
    build[place] = null
    const results = M.testBuild(build)
    assert.ok(results.some((r) => !r.pass), `the machine still passes without ${place}`)
    const first = results.find((r) => !r.pass)
    assert.ok(first.trouble && first.trouble.words.length > 20, `no words for a missing ${place}`)
    failing[place] = first.trouble.words
    // An unwired part fails the same programs as a missing one
    const loose = M.fullBuild()
    loose[place].wired = false
    assert.equal(M.testBuild(loose).map((r) => r.pass).join(), results.map((r) => r.pass).join(), place)
  }
  // The flags are only missed by programs that jump on them
  const noFlags = M.fullBuild()
  noFlags.flags = null
  assert.equal(M.testBuild(noFlags).map((r) => r.pass).join(), "true,false,false")
})

test("a register in the program counter's place cannot count, and a counter can stand in for a register", () => {
  const build = M.fullBuild()
  build.pc.kind = "register"
  const [add] = M.testBuild(build)
  assert.equal(add.pass, false)
  assert.match(add.trouble.words, /cannot/)
  const swap = M.fullBuild()
  swap.a.kind = "counter"
  assert.ok(M.testBuild(swap).every((r) => r.pass))
  assert.equal(M.fits("register", "ram").ok, false)
  assert.equal(M.fits("memory", "a").ok, false)
  assert.equal(M.fits("counter", "mar").ok, true)
})

test("playing the control unit: the right signals move on, wrong ones cost nothing, two drivers fight", () => {
  const m = M.newMachine(M.PROGRAMS.add.bytes)
  const fight = M.tickWith(m, ["pcOut", "ramOut", "marIn"])
  assert.deepEqual(Array.from(fight.fight), ["pc", "ram"])
  assert.equal(m.ticks, 0)
  const wrong = M.tickWith(m, ["pcOut", "aIn"])
  assert.equal(wrong.right, false)
  assert.equal(m.a, 0)
  assert.equal(m.step, 0)
  assert.equal(M.tickWith(m, ["marIn", "pcOut"]).right, true)
  assert.equal(m.step, 1)
  // Every step of every instruction has an aim in words
  for (const ins of Object.values(M.INSTRUCTIONS)) assert.equal(M.AIMS[ins.name].length, ins.steps.length, ins.name)
  assert.ok(M.aimFor(m).length > 20)
})

test("fetching alone walks through memory without carrying anything out", () => {
  const m = M.newMachine(M.PROGRAMS.add.bytes)
  m.fetchOnly = true
  for (let i = 0; i < 8; i++) M.tick(m)
  assert.equal(m.pc, 4)
  assert.equal(m.a, 0)
  assert.equal(m.halted, false)
})

test("the assembler makes the same bytes as each built-in program written out in words", () => {
  const add = M.assemble("LOAD 14\nADD 15\nOUT\nHALT\nat 14\n28\n14")
  assert.equal(add.errors.length, 0)
  assert.deepEqual(Array.from(add.bytes), Array.from(M.PROGRAMS.add.bytes))
  const count = M.assemble("LOAD start ; begin\nagain: OUT\nSUB one\nJUMPZ done\nJUMP again\ndone: OUT\nHALT\nat 14\none: 1\nstart: 5")
  assert.equal(count.errors.length, 0)
  assert.deepEqual(Array.from(count.bytes), Array.from(M.PROGRAMS.count.bytes))
})

test("the assembler names the line of each mistake and makes no byte for it", () => {
  const bad = M.assemble("LOAD\nJUMP nowhere\nFETCH 3\nLOAD 16\n300\nOUT 2\nat 0\nHALT")
  assert.deepEqual(Array.from(bad.errors, (e) => e.line), [1, 2, 3, 4, 5, 6, 8])
  assert.equal(bad.bytes.every((byte) => byte === 0), true)
})
