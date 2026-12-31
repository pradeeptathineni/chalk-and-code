// tools/tests/shape-mirror-model.test.mjs - Fold, turn, and split a shape shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/shape-mirror/model.js"
const M = globalThis.ShapeMirror

test("each shape has the lines of symmetry and turns that school geometry gives it", () => {
  const want = { "equal-triangle": [[30, 90, 150], 3], isosceles: [[90], 1], scalene: [[], 1], square: [[0, 45, 90, 135], 4], rectangle: [[0, 90], 2], rhombus: [[0, 90], 2], parallelogram: [[], 2], kite: [[90], 1], pentagon: [[18, 54, 90, 126, 162], 5], hexagon: [[0, 30, 60, 90, 120, 150], 6] }
  assert.equal(M.SHAPES.length, Object.keys(want).length)
  for (const [key, [lines, turns]] of Object.entries(want)) {
    assert.deepEqual(M.lines(key), lines, key)
    assert.equal(M.turns(key), turns, key)
  }
})

test("angle sums follow the triangles", () => {
  assert.deepEqual([3, 4, 5, 6, 8, 10, 12].map(M.angleSum), [180, 360, 540, 720, 1080, 1440, 1800])
  assert.deepEqual([3, 4, 5, 6, 7, 8, 10, 12].map(M.eachAngle), [60, 90, 108, 120, 128.6, 135, 144, 150])
  for (let n = 3; n <= 12; n++) assert.equal(M.triangles(n), n - 2)
})

test("the uneven polygons have no dents, so every line from one corner stays inside", () => {
  for (let n = 3; n <= 12; n++) {
    const c = M.uneven(n)
    const turns = c.map((a, i) => { const b = c[(i + 1) % n], d = c[(i + 2) % n]; return (b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]) })
    assert.ok(turns.every((t) => t > 0), `${n} sides`)
  }
})
