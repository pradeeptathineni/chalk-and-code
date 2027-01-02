// tools/gate-bench.test.mjs - Checks the gate bench in content/sims/gate-bench.
//
// Run from the repository root:  node --test tools/gate-bench.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// rules.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/gate-bench/rules.js", import.meta.url), "utf8")
const G = vm.runInNewContext(`${source}; GateBench`)

// One circuit that does each task, as its kept string
const SOLUTIONS = {
  mux: "NAAO|a--b0-ca-12-|3",
  decoder: "NNAAAA|a--b--01-0b-a1-ab-|2345",
  slice: "XXXAAO|bd-a0-1c-a0-c1-34-|25",
  latch: "NAAS|a--ab-0b-12-|3",
  flip: "NLL|b--a0-1b-|2",
  bit: "MF|b1a0c-|1",
  counter: "XNFF|23-3--0a-1a-|23",
  memory: "NAABBM|a--c0-ca-b1db2da34|5",
  first: "A|ab-|0",
  feeding: "OANA|ab-ab-1--02-|3",
  nandnot: "D|aa-|0",
  nandand: "DD|ab-00-|1",
  nandor: "DDD|aa-bb-01-|2",
  andnot: "NA|b--a0-|1",
  notand: "AN|ab-0--|1",
}

test("every task has a circuit that passes, and an empty bench fails each", () => {
  assert.deepEqual(Object.keys(SOLUTIONS), Object.keys(G.TASKS))
  for (const [task, text] of Object.entries(SOLUTIONS)) {
    const result = G.check(task, G.unpack(task, text))
    assert.equal(result.pass, true, `${task}: ${result.words}`)
    assert.equal(G.check(task, G.blank(task)).pass, false, task)
  }
})

test("a passing circuit passes whatever order its slots are worked in", () => {
  // The same flip-flop and latch with their slots the other way round
  assert.equal(G.check("flip", G.unpack("flip", "LLN|a2-0b-b--|1")).pass, true)
  assert.equal(G.check("latch", G.unpack("latch", "SAAN|12-ab-3b-a--|0")).pass, true)
  assert.equal(G.check("counter", G.unpack("counter", "FFNX|3a-2a-1--01-|01")).pass, true)
})

test("the usual wrong builds are caught, and the first wrong case is named", () => {
  const fail = (task, text) => { const r = G.check(task, G.unpack(task, text)); assert.equal(r.pass, false, task); return r.words }
  assert.match(fail("mux", "NAAA|a--b0-ca-12-|3"), /Out should be 1 and yours is 0/)
  assert.match(fail("flip", "-L-|---ab----|1"), /not a tick/) // one latch alone follows D while the clock is 1
  assert.match(fail("flip", "NLL|b--ab-10-|2"), /Clock went from 0 to 1/) // the two latches open the wrong way round
  assert.match(fail("bit", "AF|ab-0c-|1"), /must be held/) // an AND in place of the multiplexer forgets when In is 0
  assert.match(fail("latch", "NAAS|a--ab-0b-12-|-"), /no wire/)
  assert.match(fail("memory", "NAABBM|a--c0-c0-b1db2da34|5"), /row 1/) // both rows written together
  assert.match(fail("mux", "NAAO|0--b0-ca-12-|3"), /never settles/) // a NOT fed by itself
})

test("a circuit comes back from its kept string exactly, and rubbish comes back as an empty bench", () => {
  for (const [task, text] of Object.entries(SOLUTIONS)) assert.equal(G.pack(G.unpack(task, text)), text.replace(/\|(.*)\|/, (_, pins) => `|${pins.padEnd(G.TASKS[task].at.length * 3, "-")}|`), task)
  assert.equal(G.pack(G.unpack("mux", "ZZZZ|999999999999|9")), "----|------------|-")
  assert.equal(G.unpack("mux", "MMMM|------------|-").kinds.join(), ",,,") // a block the task does not offer
})

test("the wiring can be said in words", () => {
  const lines = G.wiring("mux", G.unpack("mux", SOLUTIONS.mux))
  assert.equal(lines[1], "Slot 2, AND: top from A, bottom from slot 1.")
  assert.equal(lines[4], "Out comes from slot 4.")
})
