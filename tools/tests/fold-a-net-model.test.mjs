// tools/tests/fold-a-net-model.test.mjs - Fold a net shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/fold-a-net/model.js"
const M = globalThis.FoldANet
const near = (x, y) => Math.abs(x - y) < 1e-9
const same = (p, q) => p.every((v, i) => near(v, q[i]))

test("a box's six faces come in three matching pairs", () => {
  for (let length = 1; length <= 5; length++) for (let width = 1; width <= 4; width++) for (let height = 1; height <= 3; height++) {
    const b = M.box({ length, width, height })
    assert.equal(b.area, 2 * length * width + 2 * length * height + 2 * width * height)
    assert.equal(b.volume, length * width * height)
  }
  const b = M.box(M.START)
  assert.deepEqual([b.flat, b.front, b.end, b.area, b.volume], [12, 8, 6, 52, 24])
  assert.equal(b.sum, "2 × 12 + 2 × 8 + 2 × 6 = 52 squares")
  assert.equal(b.rows.front, "4 × 2 = 8 each")
  assert.equal(M.box({ length: 2, width: 2, height: 2 }).area, 24)
  assert.equal(M.box({ length: 5, width: 2, height: 1 }).area, 34)
})

test("a square pyramid is a square and four triangles", () => {
  const y = M.pyramid(M.START_PYRAMID)
  assert.deepEqual([y.base, y.face, y.area], [16, 10, 56])
  assert.equal(y.rows.face, "half of 4 × 5 = 10 each")
  assert.equal(y.sum, "16 + 4 × 10 = 56 squares")
  assert.equal(M.pyramid({ side: 2, slant: 5 }).area, 24)
  assert.equal(M.pyramid({ side: 3, slant: 4 }).area, 33)
  // A 4 by 5 pyramid stands less than 5 tall: the slant height is not the pyramid's height
  assert.ok(M.tall(M.START_PYRAMID) < 5 && near(M.tall(M.START_PYRAMID), Math.sqrt(21)))
})

test("folded shut, the box's faces meet edge to edge and the top lies over the bottom", () => {
  for (let length = 1; length <= 5; length++) for (let width = 1; width <= 4; width++) for (let height = 1; height <= 3; height++) {
    const f = M.boxFaces({ length, width, height }, 1)
    assert.ok(same(f.front[3], [0, 0, height]) && same(f.left[3], [0, 0, height]))
    assert.ok(same(f.back[2], [length, width, height]) && same(f.right[2], [length, width, height]))
    assert.ok(same(f.top[0], [0, width, height]) && same(f.top[3], [0, 0, height]) && same(f.top[2], [length, 0, height]))
    const flat = M.boxFaces({ length, width, height }, 0)
    for (const face of Object.values(flat)) for (const corner of face) assert.ok(near(corner[2], 0))
    assert.ok(same(flat.top[2], [length, 2 * width + height, 0]))
  }
})

test("folded shut, the four tips of the pyramid meet over the middle", () => {
  for (let side = 2; side <= 5; side++) for (let slant = 3; slant <= 6; slant++) {
    const set = { side, slant }
    const f = M.pyramidFaces(set, 1)
    const tip = [side / 2, side / 2, M.tall(set)]
    for (const name of ["front", "back", "left", "right"]) assert.ok(same(f[name][2], tip), name)
    for (const face of Object.values(M.pyramidFaces(set, 0))) for (const corner of face) assert.ok(near(corner[2], 0))
  }
})
