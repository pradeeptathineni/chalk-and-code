// tools/tests/repeat-cancel-model.test.mjs - Every number the repeat-cancel simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/repeat-cancel/model.js"
const M = globalThis.RepeatCancel

test("the lesson's four numbers", () => {
  const low = (l, b) => { const w = M.work(l, b); return [w.lowTop, w.lowBottom] }
  assert.deepEqual(low("", "3"), [1, 3])
  assert.deepEqual(low("", "27"), [3, 11])
  assert.deepEqual(low("1", "6"), [1, 6])
  assert.deepEqual(low("", "45"), [5, 11])
  assert.equal(M.work("1", "6").bottom, 90)
})

test("every block a learner can build divides back to itself", () => {
  for (let a = 0; a <= 8; a++) for (let b = 1; b <= 8; b++) {
    const block = M.own(a, b)
    const w = M.work("", block)
    assert.equal((w.lowTop / w.lowBottom).toFixed(8), Number("0." + block.repeat(12)).toFixed(8))
  }
})

test("multiples keep the tail", () => {
  assert.equal(M.times("", "27", 100), "27.27272727…")
  assert.equal(M.times("1", "6", 10), "1.66666666…")
  assert.equal(M.times("1", "6", 100), "16.66666666…")
})
