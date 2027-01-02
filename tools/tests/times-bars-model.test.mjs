// tools/tests/times-bars-model.test.mjs - Every number the times-bars simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/times-bars/model.js"
const M = globalThis.TimesBars

test("the lesson's shells, and where more and times agree", () => {
  assert.equal(M.times(4, 3), 12)
  assert.equal(M.more(4, 3), 7)
  assert.equal(M.times(2, 2), M.more(2, 2))
})

test("24 can be made three ways", () => {
  const ways = []
  for (let b = 1; b <= 8; b++) for (let n = 1; n <= 6; n++) if (M.times(b, n) === 24) ways.push([b, n])
  assert.deepEqual(ways, [[4, 6], [6, 4], [8, 3]])
})
