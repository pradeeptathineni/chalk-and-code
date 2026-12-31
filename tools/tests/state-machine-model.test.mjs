// tools/tests/state-machine-model.test.mjs - The state machine simulation shows only what its model works out: each table is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/state-machine/model.js"
const M = globalThis.StateMachine

test("the main road keeps its green until a car waits", () => {
  assert.equal(M.lightNext(0, 0), 0)
  assert.equal(M.lightNext(0, 1), 1)
  assert.deepEqual(M.lightRun([0, 0, 0, 0, 0, 0]), [0, 0, 0, 0, 0, 0, 0])
})

test("once it leaves green the light goes around whatever the car does", () => {
  for (const car of [0, 1]) {
    assert.equal(M.lightNext(1, car), 2)
    assert.equal(M.lightNext(2, car), 3)
    assert.equal(M.lightNext(3, car), 0)
  }
  // The lesson's worked example: the car arrives before tick 3 and stays
  assert.deepEqual(M.lightRun([0, 0, 1, 1, 1, 1, 1]), [0, 0, 0, 1, 2, 3, 0, 1])
  // A car that leaves early still gets its green
  assert.deepEqual(M.lightRun([1, 0, 0, 0, 0]), [0, 1, 2, 3, 0, 0])
})

test("the gates give the same next state as the table, in all eight cases", () => {
  for (let state = 0; state < 4; state++)
    for (const car of [0, 1]) {
      const g = M.lightGates((state >> 1) & 1, state & 1, car)
      assert.equal(g.d1 * 2 + g.d0, M.lightNext(state, car), `state ${state}, car ${car}`)
    }
})

test("the two roads never have a green or yellow together", () => {
  for (const s of M.light) assert.ok(s.main === "red" || s.side === "red")
  assert.deepEqual(M.light.map((_, n) => M.code(n)), ["00", "01", "10", "11"])
})

test("the drawn rows are the table", () => {
  for (const row of M.lightRows) for (const car of row.car === null ? [0, 1] : [row.car]) assert.equal(M.lightNext(row.state, car), row.next)
})

test("the lock's table for Left, Right, Right is the lesson's", () => {
  assert.deepEqual(M.lockTable("LRR"), [
    { L: 1, R: 0 },
    { L: 1, R: 2 },
    { L: 1, R: 3 },
    { L: 1, R: 0 },
  ])
})

test("the lock's table for Left, Right, Left sends Open back to 2 right on a Right", () => {
  assert.deepEqual(M.lockTable("LRL"), [
    { L: 1, R: 0 },
    { L: 1, R: 2 },
    { L: 3, R: 0 },
    { L: 1, R: 2 },
  ])
})

test("the lock's table for Right, Right, Left stays at Two right on a third Right", () => {
  assert.deepEqual(M.lockTable("RRL"), [
    { L: 0, R: 1 },
    { L: 0, R: 2 },
    { L: 3, R: 2 },
    { L: 0, R: 1 },
  ])
  assert.equal(M.check(M.lockTable("RRL"), "RRL").ok, true)
})

test("each right table passes every list of up to 12 presses", () => {
  for (const key of M.codes) {
    const result = M.check(M.lockTable(key), key, 12)
    assert.equal(result.ok, true)
    assert.equal(result.tried, 8190)
  }
  assert.equal(M.check(M.lockTable("LRR"), "LRR").tried, 510)
})

test("the tempting table, where any wrong press goes back to the start, is caught", () => {
  const wrong = M.lockTable("LRR")
  wrong[1].L = 0
  wrong[2].L = 0
  const result = M.check(wrong, "LRR")
  assert.equal(result.ok, false)
  assert.equal(result.presses, "LLRR")
  assert.equal(result.should, true)
  assert.equal(result.open, false)
  assert.equal(M.say(result.presses), "Left, Left, Right, Right")
})

test("a lock that stays open is caught", () => {
  const wrong = M.lockTable("LRR")
  wrong[3] = { L: 3, R: 3 }
  const result = M.check(wrong, "LRR")
  assert.deepEqual([result.ok, result.presses, result.open, result.should], [false, "LRRL", true, false])
})

test("of the 65,536 ways to fill the table, only the right machine passes", () => {
  // Two pass: the right table, and the same machine with the names of states 1 and 2 swapped throughout
  let passed = 0
  for (let n = 0; n < 65536; n++) {
    const table = [0, 1, 2, 3].map((s) => ({ L: (n >> (s * 4)) & 3, R: (n >> (s * 4 + 2)) & 3 }))
    if (M.check(table, "LRR").ok) passed++
  }
  assert.equal(passed, 2)
})

test("an empty box stops a run, and the count of empty boxes is right", () => {
  const t = M.blank()
  assert.equal(M.empty(t), 8)
  assert.equal(M.follow(t, "L"), null)
  t[0].L = 1
  assert.equal(M.empty(t), 7)
  assert.equal(M.follow(t, "L"), 1)
})

test("the table in bits, and the gates found from it", () => {
  const rows = M.bits(M.lockTable("LRR"))
  assert.equal(rows.length, 8)
  assert.deepEqual(rows[3], { q1: 0, q0: 1, press: 1, d1: 1, d0: 0 })
  for (const r of rows) {
    const g = M.lockGates(r.q1, r.q0, r.press)
    assert.deepEqual([g.d1, g.d0], [r.d1, r.d0])
    assert.equal(g.open, r.q1 && r.q0 ? 1 : 0)
  }
  assert.equal(M.bits(M.blank())[0].d1, null)
})
