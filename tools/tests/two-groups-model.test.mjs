// tools/tests/two-groups-model.test.mjs - Every number the two-groups simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/two-groups/model.js"
const M = globalThis.TwoGroups

test("the lesson's two tests", () => {
  assert.deepEqual(M.shade(1), [9, 9, 11, 11])
  assert.deepEqual(M.sun(1, 3), [12, 12, 14, 14])
  assert.deepEqual(M.shade(6), [4, 4, 16, 16])
  assert.deepEqual(M.sun(6, 3), [7, 7, 19, 19])
  assert.equal(M.count(1, 3), 3)
  assert.equal(M.count(6, 3), 0.5)
})

test("every dot stays on the line, 0 to 28", () => {
  for (let gap = 1; gap <= 6; gap++) for (let apart = 0; apart <= 12; apart++) {
    for (const v of [...M.shade(gap), ...M.sun(gap, apart)]) assert.ok(v >= 0 && v <= 28)
  }
})
