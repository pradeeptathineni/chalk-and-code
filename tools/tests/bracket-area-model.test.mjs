// tools/tests/bracket-area-model.test.mjs - Brackets as a rectangle shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/bracket-area/model.js"
const M = globalThis.BracketArea

test("with brackets or opened, the area is the same for every setting", () => {
  for (let outside = 2; outside <= 9; outside++) for (let inside = 1; inside <= 9; inside++) for (let x = 1; x <= 10; x++) for (const takeAway of [false, true]) {
    const set = { outside, inside, x, takeAway }
    const a = M.areas(set)
    assert.equal(a.whole, a.parts)
    assert.equal(M.drawable(set), takeAway ? x > inside : true)
  }
})

test("the first lesson's numbers", () => {
  assert.equal(M.withBrackets(M.START), "3(x + 4)")
  assert.equal(M.opened(M.START), "3x + 12")
  assert.equal(M.check(M.START), "3 × 9 = 27, and 15 + 12 = 27")
  assert.equal(M.slip(M.START), "3x + 4")
  const less = { outside: 4, inside: 3, x: 7, takeAway: true }
  assert.equal(M.withBrackets(less), "4(x − 3)")
  assert.equal(M.opened(less), "4x − 12")
  assert.equal(M.check(less), "4 × 4 = 16, and 28 − 12 = 16")
  assert.equal(M.opened({ outside: 5, inside: 2, x: 6, takeAway: false }), "5x + 10")
  assert.equal(M.check({ outside: 9, inside: 9, x: 10, takeAway: false }), "9 × 19 = 171, and 90 + 81 = 171")
})

test("a height comes out in front exactly when it divides both parts", () => {
  for (let xs = 1; xs <= 12; xs++) for (let ones = 1; ones <= 24; ones++) for (let height = 1; height <= 12; height++) {
    const f = M.factor({ xs, ones, height })
    assert.equal(f.fits, xs % height === 0 && ones % height === 0)
    assert.equal(f.full, height === M.gcd(xs, ones))
    if (f.fits) assert.ok(f.say.startsWith("It works") === (height !== f.greatest))
  }
})

test("the second lesson's numbers", () => {
  assert.equal(M.factor(M.START_FACTOR).written, "3(2x + 3)")
  assert.equal(M.factor(M.START_FACTOR).say, "3 is the greatest number that divides both 6 and 9. Nothing more can come out.")
  assert.equal(M.factor({ xs: 8, ones: 12, height: 2 }).written, "2(4x + 6)")
  assert.equal(M.factor({ xs: 8, ones: 12, height: 2 }).say, "It works, but 2 still divides both parts inside. Try a height of 4.")
  assert.equal(M.factor({ xs: 8, ones: 12, height: 4 }).written, "4(2x + 3)")
  assert.equal(M.factor({ xs: 6, ones: 9, height: 2 }).say, "2 does not divide 9 evenly, so 2 can't come out with whole numbers left inside.")
  assert.equal(M.factor({ xs: 5, ones: 9, height: 4 }).say, "4 does not divide 5 or 9 evenly, so 4 can't come out with whole numbers left inside.")
  assert.equal(M.factor({ xs: 5, ones: 8, height: 1 }).say, "Only 1 divides both 5 and 8, so there is nothing to take out.")
  assert.equal(M.factor({ xs: 5, ones: 8, height: 1 }).written, "5x + 8")
  assert.equal(M.factor({ xs: 6, ones: 9, height: 1 }).written, "1(6x + 9)")
  assert.equal(M.factor({ xs: 5, ones: 15, height: 5 }).written, "5(x + 3)")
  assert.equal(M.factor({ xs: 12, ones: 18, height: 6 }).written, "6(2x + 3)")
  assert.equal(M.factor({ xs: 10, ones: 4, height: 2 }).written, "2(5x + 2)")
})
