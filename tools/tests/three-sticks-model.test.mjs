// tools/tests/three-sticks-model.test.mjs - Three sticks shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/three-sticks/model.js"
const M = globalThis.ThreeSticks

test("the sets the lesson's steps and examples try", () => {
  assert.equal(M.fit([6, 4, 9]), "triangle")
  assert.equal(M.fit([6, 2, 9]), "short")
  assert.equal(M.fit([9, 6, 3]), "flat")
  assert.deepEqual(Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => M.fit([6, 9, n]) === "triangle"), [4, 5, 6, 7, 8, 9, 10, 11, 12])
  assert.deepEqual([[5, 7, 10], [3, 4, 9], [8, 8, 15], [2, 5, 6], [4, 4, 8]].map(M.fit), ["triangle", "short", "triangle", "triangle", "flat"])
})

test("the third corner is the right distance from both ends", () => {
  for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) for (let c = b; c <= 12; c++) {
    if (M.fit([a, b, c]) !== "triangle") continue
    const [x, y] = M.corner(a, b, c)
    assert.ok(Math.abs(Math.hypot(x, y) - a) < 1e-9 && Math.abs(Math.hypot(c - x, y) - b) < 1e-9 && y > 0, `${a} ${b} ${c}`)
  }
})
