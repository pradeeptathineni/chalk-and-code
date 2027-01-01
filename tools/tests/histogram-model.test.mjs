// tools/tests/histogram-model.test.mjs - The histogram builder shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/histogram/model.js"
const M = globalThis.Histogram
const counts = (v, w) => M.bins(v, w).map((b) => b.n)

test("every value lands in exactly one bin, and a value on a boundary goes up", () => {
  for (const s of M.SETS) for (let w = 2; w <= 20; w++) assert.equal(counts(s.values, w).reduce((a, b) => a + b, 0), s.values.length, `${s.key} ${w}`)
  assert.deepEqual(counts([9, 10, 19, 20], 10), [1, 2, 1])
})

test("the lesson's worked example and faded example", () => {
  assert.deepEqual(counts([2, 4, 5, 7, 8, 9, 10, 12, 13, 14, 16, 18, 21, 24, 27, 33, 38, 46], 10), [6, 6, 3, 2, 1])
  assert.deepEqual(counts([6, 7, 8, 8, 9, 11, 12, 13, 13, 14, 14, 16, 19, 22], 5), [5, 6, 2, 1])
})

test("the four data sets have the shapes the lesson says they have", () => {
  const trips = M.set("trips").values
  assert.deepEqual(counts(trips, 10), [9, 10, 4, 3, 1, 1])
  assert.ok(M.mean(trips) > M.median(trips) + 3)
  const heights = M.set("heights").values
  assert.equal(M.mean(heights), 150)
  assert.equal(M.median(heights), 150)
  const quiz = M.set("quiz").values
  assert.ok(M.mean(quiz) < M.median(quiz) - 2)
  const pool = counts(M.set("pool").values, 5)
  assert.ok(pool.slice(2, 5).some((n) => n === 0), "a gap between the two humps")
  assert.deepEqual([M.median(trips), Math.round(M.mean(trips) * 10) / 10, M.median(quiz), Math.round(M.mean(quiz) * 10) / 10], [13.5, 17.4, 43, 39.8])
})
