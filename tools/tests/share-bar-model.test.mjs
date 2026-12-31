// tools/tests/share-bar-model.test.mjs - Share bar shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/share-bar/model.js"
const M = globalThis.ShareBar
// "7 1/2" back to a number, to check the words against plain arithmetic
const value = (text) => text.split(" ").reduce((sum, bit) => sum + (bit.includes("/") ? bit.split("/")[0] / bit.split("/")[1] : Number(bit)), 0)

test("mixed numbers are in lowest terms", () => {
  assert.equal(M.mixed(20, 4), "5")
  assert.equal(M.mixed(15, 2), "7 1/2")
  assert.equal(M.mixed(6, 8), "3/4")
  assert.equal(M.mixed(30, 4), "7 1/2")
  assert.equal(M.mixed(1, 3), "1/3")
})

test("forwards and backwards agree with plain arithmetic for every setting", () => {
  for (let bottom = 2; bottom <= 8; bottom++) for (let top = 1; top <= 8; top++) for (let n = 1; n <= 40; n++) {
    const f = M.of({ amount: n, top, bottom })
    const t = Math.min(top, bottom)
    assert.equal(f.top, t)
    assert.ok(Math.abs(value(f.one) - n / bottom) < 1e-9)
    assert.ok(Math.abs(value(f.taken) - (n * t) / bottom) < 1e-9)
    const w = M.whole({ known: n, top, bottom })
    assert.ok(Math.abs(value(w.one) - n / t) < 1e-9)
    assert.ok(Math.abs(value(w.whole) - (n * bottom) / t) < 1e-9)
  }
})

test("the lessons' numbers", () => {
  const f = M.of(M.START)
  assert.deepEqual([f.share, f.count, f.say], ["20 ÷ 4 = 5", "3 × 5 = 15", "3/4 of 20 is 15"])
  assert.equal(M.of({ amount: 10, top: 3, bottom: 4 }).say, "3/4 of 10 is 7 1/2")
  assert.equal(M.of({ amount: 10, top: 3, bottom: 4 }).share, "10 ÷ 4 = 2 1/2")
  assert.equal(M.of({ amount: 24, top: 5, bottom: 8 }).say, "5/8 of 24 is 15")
  assert.equal(M.of({ amount: 30, top: 2, bottom: 5 }).say, "2/5 of 30 is 12")
  assert.equal(M.of({ amount: 18, top: 6, bottom: 6 }).say, "6/6 of 18 is 18")
  const w = M.whole(M.START_WHOLE)
  assert.deepEqual([w.share, w.count, w.say], ["15 ÷ 3 = 5", "4 × 5 = 20", "3/4 of 20 is 15"])
  assert.equal(M.whole({ known: 12, top: 2, bottom: 5 }).say, "2/5 of 30 is 12")
  assert.equal(M.whole({ known: 12, top: 2, bottom: 5 }).count, "5 × 6 = 30")
  assert.equal(M.whole({ known: 21, top: 3, bottom: 8 }).whole, "56")
  assert.equal(M.whole({ known: 12, top: 4, bottom: 6 }).whole, "18")
  assert.equal(M.whole({ known: 12, top: 2, bottom: 3 }).whole, "18")
})
