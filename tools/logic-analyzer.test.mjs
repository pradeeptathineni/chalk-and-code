// tools/logic-analyzer.test.mjs - Checks the captures and fault cases in content/sims/logic-analyzer.
//
// Run from the repository root:  node --test tools/logic-analyzer.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// Both files are plain page scripts, so load them the way a page does and take the one global
const machine = readFileSync(new URL("../content/sims/the-machine/machine.js", import.meta.url), "utf8")
const rules = readFileSync(new URL("../content/sims/logic-analyzer/rules.js", import.meta.url), "utf8")
const A = vm.runInNewContext(`${machine}; ${rules}; Analyzer`)
const plain = (value) => JSON.parse(JSON.stringify(value))

test("the healthy capture is the adding program: 15 ticks, 65 on the display, nothing wrong", () => {
  const record = A.record("healthy")
  assert.equal(record.ticks.length, 15)
  assert.deepEqual(plain(record.shown), [65])
  assert.equal(A.firstWrong("healthy"), 0)
  assert.equal(A.judge("healthy", 3).right, false)
})

test("each faulty machine shows what its story says", () => {
  assert.deepEqual(plain(A.record("byte").shown), [38])
  assert.deepEqual(plain(A.record("wire").shown), [38])
  assert.deepEqual(plain(A.record("fight").shown), [])
  assert.equal(A.record("fight").halted, false)
  assert.equal(A.record("fight").ticks.length, A.DEPTH)
  assert.deepEqual(plain(A.record("late").shown), [5, 4, 3, 2, 1])
  assert.equal(A.record("late").halted, true)
  assert.deepEqual(plain(A.meantRecord("late").shown), [5, 4, 3, 2, 1, 0])
})

test("each fault is first seen at one tick, and only that tick is judged right", () => {
  const first = { byte: 6, wire: 8, fight: 2, late: A.firstWrong("late") }
  for (const [key, n] of Object.entries(first)) {
    assert.equal(A.firstWrong(key), n, key)
    assert.equal(A.judge(key, n).right, true, key)
    assert.match(A.judge(key, n - 1).words, /as it should be/, key)
    assert.match(A.judge(key, n + 1).words, /already gone wrong/, key)
  }
  assert.ok(first.late > 60, "the late fault is far into the capture")
})

test("the fault is said in words a learner can check against the picture", () => {
  assert.match(A.sayFault("byte"), /At tick 6 the bus carried 0010 1110 \(46\)\. The program as written puts 0010 1101 \(45\) there\./)
  assert.match(A.sayFault("wire"), /At tick 8, "B in" should have been on at its pin and stayed at 0/)
  assert.match(A.sayFault("fight"), /At tick 2, "memory out" and "A out" were on together/)
  assert.match(A.sayFault("late"), /the bus carried 1111 0000 \(240\)\. The program as written puts 1110 0000 \(224\) there\./)
})

test("a tick is read out in words", () => {
  assert.equal(A.sayTick(A.record("healthy").ticks[0]), 'Tick 1: "PC out" and "MAR in" were on. The bus carried 0000 0000 (0).')
  assert.match(A.sayTick(A.record("fight").ticks[1]), /Two parts were sending at once/)
})

test("a trigger finds the next and the previous tick where a line was on", () => {
  assert.equal(A.nextOn("healthy", "outIn", 0), 12)
  assert.equal(A.nextOn("healthy", "outIn", 12), 0)
  assert.equal(A.nextOn("healthy", "ramOut", 5, true), 4)
  const halt = A.nextOn("late", "halt", 0)
  assert.equal(halt, A.record("late").ticks.length)
  // The lesson's route: trigger on halt, then step back to the fetch that brought the wrong byte
  assert.equal(A.firstWrong("late"), halt - 1)
})

test("looking less often misses lines that were on for one tick", () => {
  assert.equal(A.sampled("healthy", 1).missed, 0)
  const slow = A.sampled("healthy", 2)
  assert.ok(slow.missed > 0 && slow.missed < slow.pulses)
  assert.equal(slow.ticks.length, 15)
  assert.equal(slow.ticks[1].held, true)
  assert.deepEqual(plain(slow.ticks[1].on), plain(slow.ticks[0].on))
})

test("the listing shows the program as written, not the faulty bytes", () => {
  const lines = plain(A.listing("byte"))
  assert.deepEqual(lines[1], { address: 1, bits: "0010 1101", reads: "ADD 13" })
  assert.deepEqual(lines[lines.length - 1], { address: 13, bits: "0001 1011", reads: "the number 27" })
  assert.equal(plain(A.listing("late")).find((line) => line.address === 5).reads, "OUT")
})

test("pulling a wire off its pin makes a capture that goes wrong", () => {
  A.cut("bIn")
  assert.deepEqual(plain(A.record("yours").shown), [38])
  assert.ok(A.firstWrong("yours") > 0)
  assert.equal(A.judge("yours", A.firstWrong("yours")).right, true)
  for (const line of A.LINES) { A.cut(line); assert.ok(A.record("yours").ticks.length > 0) }
  delete A.CASES.yours
})
