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

test("add shows 38 + 27", () => {
  assert.deepEqual(runProgram("add").shown, [65])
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
  sum: [0x1c, 0x2d, 0xe0, 0xf0],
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
  // Shows 65 without adding anything: LOAD 11, OUT, HALT with 65 at address 11
  const bytes = withStart("sum", [0x1b, 0xe0, 0xf0])
  bytes[11] = 65
  const result = M.judge(bytes, "sum")
  assert.equal(result.pass, false)
  assert.match(result.lines.join(" "), /100 at address 12/)
})

test("the judge names the first thing to fix", () => {
  assert.match(M.judge(withStart("sum", [0x1c, 0x2d, 0xe0]), "sum").lines[0], /never stops/)
  assert.match(M.judge(withStart("sum", [0x1c, 0x2d, 0xf0]), "sum").lines[0], /without showing/)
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
  const add = M.assemble("LOAD 12\nADD 13\nOUT\nHALT\nat 12\n38\n27")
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

// ---- The control unit, the control table, and the wiring ----

const plain = (value) => JSON.parse(JSON.stringify(value))

test("a full build runs every program exactly as the complete machine does", () => {
  for (const result of M.testBuild(M.fullBuild())) assert.equal(result.pass, true, result.title)
})

test("the standard table passes every row, and an empty table passes only NOP", () => {
  const good = M.checkTable(M.standardTable())
  assert.equal(good.pass, true, JSON.stringify(good.rows))
  const none = M.checkTable(M.emptyTable())
  assert.deepEqual(plain(Object.keys(none.rows).filter((row) => none.rows[row].pass)), ["NOP"])
})

test("each slip in a row is caught and named", () => {
  const slip = (row, change) => { const t = M.standardTable(); change(t[row]); return M.checkRow(t, row) }
  assert.match(slip("ADD", (r) => { r.steps[2] = ["aluOut", "aIn"] }).words, /carry flag/)
  assert.match(slip("LOAD", (r) => { r.steps[1] = ["ramOut", "aOut", "aIn"] }).words, /at once/)
  assert.match(slip("JUMPC", (r) => { r.needs = null }).words, /should do nothing/)
  assert.match(slip("HALT", (r) => { r.steps[0] = [] }).words, /no steps yet/)
  assert.match(slip("FETCH", (r) => { r.steps[1] = ["ramOut", "irIn"] }).words, /program counter/)
  assert.match(slip("SUB", (r) => { r.steps[2] = ["aluOut", "aIn", "flagsIn"] }).words, /display showed 65/)
  assert.match(slip("OUT", (r) => { r.steps[0] = ["outIn"] }).words, /No part was told/)
})

test("no control unit means no signals, and an unwired one reads every instruction as do nothing", () => {
  const build = M.fullBuild()
  build.control = null
  const m = M.newMachine(M.PROGRAMS.add.bytes, plain(build))
  assert.match(M.sayTick(M.tick(m), m), /nothing is in the place for the control unit/)
  const loose = M.fullBuild()
  loose.control.wired = false
  const n = M.newMachine(M.PROGRAMS.add.bytes, plain(loose))
  M.run(n, 60)
  assert.equal(n.halted, false)
  assert.equal(n.a, 0)
  assert.match(n.trouble.words, /cannot see it/)
})

test("a control line does only what the pin it is wired to does", () => {
  // "A in" and "B in" swapped on the two registers: LOAD fills B and ADD fills A, so 27 is shown, not 65
  const build = M.fullBuild()
  build.a.pins.aIn = "bIn"
  build.b.pins.bIn = "aIn"
  const m = M.newMachine(M.PROGRAMS.add.bytes, plain(build))
  assert.deepEqual(Array.from(M.run(m)), [27])
  // A line left off its pin is named
  const gap = M.fullBuild()
  gap.out.pins.outIn = null
  const n = M.newMachine(M.PROGRAMS.add.bytes, plain(gap))
  M.run(n)
  assert.match(n.trouble.words, /"display in", but that line is not wired to any pin/)
  // Two out pins on one line fight
  const fight = M.fullBuild()
  fight.a.pins.aOut = "pcOut"
  const f = M.newMachine(M.PROGRAMS.add.bytes, plain(fight))
  M.tick(f)
  assert.match(f.trouble.words, /at once/)
})

test("a build and its table come back from their kept strings exactly", () => {
  const build = M.fullBuild()
  build.b = null
  build.a.pins.aIn = "bIn"
  build.pc.wired = false
  build.control.table.JUMPZ.steps[0] = ["irOut", "pcIn", "halt"]
  const kept = M.packBuild(build)
  for (const value of Object.values(kept)) assert.ok(value.length <= 200, String(value.length))
  assert.deepEqual(plain(M.packBuild(M.unpackBuild(plain(kept)))), plain(kept))
  assert.equal(M.unpackBuild(plain(kept)).b, null)
  assert.equal(M.unpackBuild(plain(kept)).a.pins.aIn, "bIn")
  assert.equal(M.unpackTable({ table: "zz" }), null)
})

test("the gates for a control line can be read off the table", () => {
  const words = M.gatesFor(M.STANDARD, "aIn")
  assert.match(words, /\(LOAD and step 4\) or \(ADD and step 5\) or \(SUB and step 5\) or \(LOADI and step 3\)/)
  assert.match(M.gatesFor(M.STANDARD, "pcIn"), /JUMPC and step 3 and carry is 1/)
  assert.match(M.gatesFor(M.STANDARD, "pcOut"), /at step 1/)
})
