// tools/tests/mean-gaps-model.test.mjs - Every number the mean-gaps simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/mean-gaps/model.js"
const M = globalThis.MeanGaps

test("the lesson's walking times", () => {
  assert.equal(M.mean(M.START), 10)
  assert.deepEqual(M.gaps(M.START), [4, 1, 1, 4])
  assert.equal(M.averageGap(M.START), 2.5)
})

test("the worked and faded examples, and no gap when all match", () => {
  assert.equal(M.averageGap([12, 15, 15, 18]), 1.5)
  assert.equal(M.averageGap([4, 5, 9]), 2)
  assert.equal(M.averageGap([7, 7, 7, 7]), 0)
  assert.equal(M.say(M.averageGap([2, 4, 9])), "2.67")
})
