// tools/tests/parallel-angles-model.test.mjs - Lines that never meet shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/parallel-angles/model.js"
const M = globalThis.ParallelAngles

test("round each crossing, neighbors add to 180 and opposite angles match", () => {
  for (let cross = 30; cross <= 150; cross += 5) for (let tilt = -20; tilt <= 20; tilt += 5) {
    const all = M.angles({ cross, tilt })
    for (const [p, q, r, s] of [["a", "b", "c", "d"], ["e", "f", "g", "h"]]) {
      assert.equal(all[p] + all[q], 180)
      assert.equal(all[p], all[r])
      assert.equal(all[q], all[s])
      assert.equal(all[p] + all[q] + all[r] + all[s], 360)
    }
    for (const v of Object.values(all)) assert.ok(v > 0 && v < 180)
  }
})

test("the three pairs behave only when the lines are parallel", () => {
  for (let cross = 30; cross <= 150; cross += 5) for (let tilt = -20; tilt <= 20; tilt += 5) {
    const set = { cross, tilt }
    const same = M.pair(set, "sameSide")
    assert.equal(M.pair(set, "corresponding").x === M.pair(set, "corresponding").y, tilt === 0)
    assert.equal(M.pair(set, "alternate").x === M.pair(set, "alternate").y, tilt === 0)
    assert.equal(same.x + same.y, 180 - tilt)
    // The lines meet on the side where the two inside angles add to less than 180
    assert.equal(M.meet(set), tilt === 0 ? "never" : same.x + same.y < 180 ? "right" : "left")
  }
})

test("the lesson's numbers", () => {
  assert.deepEqual(M.angles(M.START), { a: 60, b: 120, c: 60, d: 120, e: 60, f: 120, g: 60, h: 120 })
  assert.equal(M.pair(M.START, "corresponding").say, "a and e are both 60°")
  assert.equal(M.pair(M.START, "alternate").say, "c and e are both 60°")
  assert.equal(M.pair(M.START, "sameSide").say, "d + e = 120° + 60° = 180°")
  assert.equal(M.pair({ cross: 60, tilt: 10 }, "corresponding").say, "a is 60° but e is 50°")
  assert.equal(M.pair({ cross: 60, tilt: 10 }, "sameSide").say, "d + e = 120° + 50° = 170°")
  assert.equal(M.verdict({ cross: 60, tilt: 10 }), "The lines are not parallel. They meet on the right, at an angle of 10°.")
  assert.equal(M.verdict({ cross: 60, tilt: -15 }), "The lines are not parallel. They meet on the left, at an angle of 15°.")
  assert.equal(M.verdict(M.START), "The lines are parallel. They never meet.")
})

test("a triangle's corners fit along a straight line", () => {
  for (let a = 20; a <= 100; a += 5) for (let b = 20; b <= 60; b += 5) {
    const t = M.triangle({ a, b })
    assert.equal(t.a + t.b + t.c, 180)
    assert.ok(t.c >= 20)
    assert.equal(t.outside, t.a + t.c)
  }
  const t = M.triangle(M.START_TRIANGLE)
  assert.equal(t.c, 70)
  assert.equal(t.line, "50° + 70° + 60° = 180°")
  assert.equal(t.outside, 120)
  assert.equal(t.far, "50° + 70° = 120°")
})
