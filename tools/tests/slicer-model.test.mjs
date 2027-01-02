// tools/tests/slicer-model.test.mjs - Every number the slicer simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/slicer/model.js"
const M = globalThis.Slicer

const size = (s, w, at) => [M.span(M.flat(s, w, at), 0), M.span(M.flat(s, w, at), 1)]

test("a box: every cut of one kind is the same rectangle", () => {
  for (const at of [0.1, 0.5, 0.9]) {
    assert.deepEqual(size("box", "level", at), [6, 4])
    assert.deepEqual(size("box", "across", at), [4, 3])
    assert.deepEqual(size("box", "along", at), [6, 3])
    for (const w of ["level", "across", "along"]) assert.equal(M.name("box", w, at), "rectangle")
  }
})

test("a square pyramid: squares, one triangle, and trapezoids", () => {
  assert.equal(M.name("pyramid", "level", 0.5), "square")
  assert.deepEqual(size("pyramid", "level", 0.5), [3, 3])
  assert.equal(M.name("pyramid", "across", 0.5), "triangle")
  assert.deepEqual(size("pyramid", "across", 0.5), [6, 6])
  for (const at of [0.1, 0.4, 0.6, 0.9]) {
    assert.equal(M.name("pyramid", "across", at), "trapezoid")
    assert.equal(M.flat("pyramid", "along", at).length, 4)
  }
})

test("every corner of a pyramid cut lies on the pyramid or inside it", () => {
  for (const way of ["level", "across", "along"]) for (let i = 1; i <= 9; i++) {
    for (const [a, b, up] of M.cut("pyramid", way, i / 10)) {
      const room = 3 * (1 - up / 6) + 1e-9
      assert.ok(Math.abs(a - 3) <= room && Math.abs(b - 3) <= room, `${way} ${i}`)
    }
  }
})
