// tools/tests/protractor-model.test.mjs - The protractor shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/protractor/model.js"
const M = globalThis.Protractor

test("the two scales add to 180, and the one that starts at zero on the first side reads the angle", () => {
  for (let t = 0; t <= 180; t += 5) {
    for (const left of [false, true]) {
      const r = M.readings(t, left)
      assert.equal(r.outer + r.inner, 180)
      assert.equal(left ? r.outer : r.inner, t)
    }
  }
})

test("the angles the lesson's steps meet", () => {
  assert.deepEqual(M.MEASURE.slice(0, 2), [40, 125])
  assert.equal(M.DRAW[0], 65)
  assert.deepEqual(M.readings(125, false), { outer: 55, inner: 125 })
  assert.deepEqual([40, 90, 125, 180].map(M.kind), ["acute", "right", "obtuse", "straight"])
})
