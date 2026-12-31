// tools/tests/interest-jar-model.test.mjs - Interest, year by year shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/interest-jar/model.js"
const M = globalThis.InterestJar
const end = (a, r, y, c) => M.grow(a, r, y, c)[y].total / 100

test("simple interest earns the same every year, and the bar's pieces add up", () => {
  for (let amount = 100; amount <= 1000; amount += 50) for (let rate = 1; rate <= 12; rate++) {
    for (const compound of [false, true]) for (const y of M.grow(amount, rate, 20, compound)) {
      assert.equal(amount * 100 + y.onStart + y.onInterest, y.total)
      assert.ok(y.onInterest >= 0)
      if (!compound) { assert.equal(y.onInterest, 0); assert.equal(y.total, amount * 100 + y.year * amount * rate) }
    }
    assert.equal(end(amount, rate, 1, true), end(amount, rate, 1, false))
    assert.ok(end(amount, rate, 2, true) > end(amount, rate, 2, false))
  }
})

test("the numbers the lessons quote", () => {
  assert.equal(end(600, 4, 3, false), 672)
  assert.equal(end(250, 6, 5, false), 325)
  assert.equal(end(800, 3, 4, false), 896)
  assert.deepEqual(M.grow(500, 10, 3, true).map((y) => y.total / 100), [500, 550, 605, 665.5])
  assert.deepEqual(M.grow(400, 5, 3, true).map((y) => y.total / 100), [400, 420, 441, 463.05])
  assert.equal(end(300, 10, 2, true), 363)
  assert.equal(M.doubles(100, 10, false), 10)
  assert.equal(M.doubles(100, 10, true), 8)
  assert.equal(M.money(66550), "USD 665.50")
  assert.equal(M.money(964600), "USD 9,646")
})
