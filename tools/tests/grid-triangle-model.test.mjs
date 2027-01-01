// tools/tests/grid-triangle-model.test.mjs - The grid triangle shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/grid-triangle/model.js"
const M = globalThis.GridTriangle

test("distances the distance lesson meets", () => {
  assert.equal(M.length(M.square([1, 2], [5, 5])), "5")
  assert.equal(M.square([1, 2], [9, 5]), 73)
  assert.equal(M.square([1, 2], [5, 9]), 65)
  assert.equal(M.length(M.square([1, 2], [1, 8])), "6")
  assert.equal(M.square([1, 2], [4, 6]), 25)
  assert.equal(M.square([2, 1], [8, 9]), 100)
  assert.equal(M.square([1, 2], [13, 7]), 169)
})

test("the corner test on the triangles the corner lesson's steps make", () => {
  const A = [1, 1], B = [7, 4]
  const got = (C) => { const t = M.test(A, B, C); return [t.kind, t.corner, t.short.map((s) => s.n), t.long.n] }
  assert.deepEqual(got([3, 8]).slice(0, 1), ["acute"])
  assert.deepEqual(got([7, 1]), ["right", "C", [9, 36], 45])
  assert.deepEqual(got([0, 3]), ["right", "A", [5, 45], 50])
  assert.deepEqual(got([8, 1]), ["acute", "B", [10, 45], 49])
  assert.deepEqual(got([6, 6]), ["right", "B", [5, 45], 50])
  assert.equal(M.test(A, B, [3, 2]).kind, "none")
})

test("a square corner is found exactly when two sides are at right angles", () => {
  for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) {
    const A = [1, 1], B = [7, 4], C = [x, y]
    const dot = (o, a, b) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
    const flat = (B[0] - A[0]) * (y - A[1]) === (B[1] - A[1]) * (x - A[0])
    const square = !flat && [dot(A, B, C), dot(B, A, C), dot(C, A, B)].includes(0)
    assert.equal(M.test(A, B, C).kind === "right", square, `${x},${y}`)
  }
})
