// tools/tests/decimal-columns-model.test.mjs - Decimals in columns shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/decimal-columns/model.js"
const M = globalThis.DecimalColumns
const set = (a, b, takeAway = false) => ({ firstWholes: Math.floor(a / 1000), firstExtra: a % 1000, secondWholes: Math.floor(b / 1000), secondExtra: b % 1000, takeAway })

test("an amount is written with only the digits it needs after the point", () => {
  assert.deepEqual([2375, 2500, 4000, 450, 5, 12050].map(M.name), ["2.375", "2.5", "4", "0.45", "0.005", "12.05"])
  assert.deepEqual([2375, 2500, 4000, 450].map(M.places), [3, 1, 0, 2])
  assert.deepEqual(M.digits(12375), [1, 2, 3, 7, 5])
})

test("every sum and every difference the sliders can make agrees with plain counting in thousandths", () => {
  for (let a = 0; a <= 9975; a += 325) for (let b = 0; b <= 9975; b += 175) {
    assert.equal(M.add(a, b).total, a + b)
    const less = M.takeAway(a, b)
    if (b > a) assert.equal(less, null)
    else assert.equal(less.total, a - b)
  }
})

test("a 1 is carried into a column exactly when the column on its right passes 9", () => {
  assert.deepEqual(M.add(3200, 450).marks, [false, false, false, false, false])
  assert.deepEqual(M.add(2750, 1500).marks, [false, true, false, false, false])
  assert.deepEqual(M.add(4875, 2625).marks, [false, true, true, true, false])
  assert.deepEqual(M.add(9500, 500).marks, [true, true, false, false, false])
})

test("a column is opened exactly when the column on its right can't pay", () => {
  assert.deepEqual(M.takeAway(3200, 450).marks, [false, true, true, false, false])
  assert.deepEqual(M.takeAway(5000, 1375).marks, [false, true, true, true, false])
  assert.deepEqual(M.takeAway(6750, 2250).marks, [false, false, false, false, false])
})

test("the first lesson's numbers", () => {
  assert.equal(M.name(M.work(M.START).done.total), "3.65")
  assert.equal(M.name(M.work({ ...M.START, takeAway: true }).done.total), "2.75")
  assert.equal(M.estimate(M.START), "3 + 0 = 3")
  assert.equal(M.name(M.work(set(5000, 1375, true)).done.total), "3.625")
  assert.equal(M.name(M.work(set(2750, 1500)).done.total), "4.25")
  assert.equal(M.name(M.work(set(4875, 2625)).done.total), "7.5")
  assert.equal(M.estimate(set(4875, 2625)), "5 + 3 = 8")
  assert.equal(M.name(M.work(set(6050, 2875, true)).done.total), "3.175")
  assert.deepEqual(M.lastDigits(3200, 450), { first: "tenths", second: "hundredths" })
  assert.equal(M.lastDigits(3250, 450), null)
  assert.equal(M.work(set(1250, 2000, true)).done, null)
  assert.equal(M.estimate(set(1250, 2000, true)), "–")
  assert.equal(M.estimate(set(1400, 1250, true)), "1 − 1 = 0")
})

test("a fraction's digits come from dividing, and multiplying back gives the top again", () => {
  for (let bottom = 2; bottom <= 12; bottom++) for (let top = 1; top <= 12; top++) {
    const d = M.divide(top, bottom)
    assert.equal(d.whole, Math.floor(top / bottom))
    if (d.ends) {
      const size = 10 ** d.after.length
      assert.equal((d.whole * size + Number(d.after.join("") || 0)) * bottom, top * size)
    } else assert.ok(d.after.length - d.repeatFrom >= 1 && d.after.length <= bottom)
    assert.ok(d.steps.length <= 8, `${top}/${bottom} needs ${d.steps.length} lines`)
  }
})

test("the second lesson's numbers", () => {
  assert.equal(M.say(3, 8), "0.375")
  assert.equal(M.say(3, 4), "0.75")
  assert.equal(M.say(1, 3), "0.33… (3 repeats forever)")
  assert.equal(M.say(2, 3), "0.66… (6 repeats forever)")
  assert.equal(M.say(1, 6), "0.166… (6 repeats forever)")
  assert.equal(M.say(5, 6), "0.833… (3 repeats forever)")
  assert.equal(M.say(1, 7), "0.142857142857… (142857 repeats forever)")
  assert.equal(M.say(2, 7), "0.285714285714… (285714 repeats forever)")
  assert.equal(M.say(5, 11), "0.4545… (45 repeats forever)")
  assert.equal(M.say(1, 9), "0.11… (1 repeats forever)")
  assert.equal(M.say(7, 4), "1.75")
  assert.equal(M.say(9, 12), "0.75")
  assert.equal(M.say(12, 4), "3")
  assert.equal(M.say(7, 12), "0.5833… (3 repeats forever)")
  assert.deepEqual(M.divide(3, 8).steps, [{ from: 3, digit: 0, left: 3 }, { from: 30, digit: 3, left: 6 }, { from: 60, digit: 7, left: 4 }, { from: 40, digit: 5, left: 0 }])
  assert.deepEqual(M.divide(1, 3).steps, [{ from: 1, digit: 0, left: 1 }, { from: 10, digit: 3, left: 1 }])
})

test("it ends exactly when the bottom, in lowest terms, is built from 2s and 5s alone", () => {
  for (let bottom = 2; bottom <= 12; bottom++) for (let top = 1; top <= 12; top++) {
    const low = M.lowest(top, bottom)
    const only = M.primes(low.bottom).every((p) => p === 2 || p === 5)
    assert.equal(M.divide(top, bottom).ends, only, `${top}/${bottom}`)
    assert.equal(M.why(top, bottom).endsWith("so it repeats."), !only)
  }
  assert.equal(M.why(3, 8), "8 = 2 × 2 × 2: only 2s and 5s, so it ends.")
  assert.equal(M.why(9, 12), "In lowest terms this is 3/4. 4 = 2 × 2: only 2s and 5s, so it ends.")
  assert.equal(M.why(1, 6), "6 = 2 × 3: not only 2s and 5s, so it repeats.")
  assert.equal(M.why(2, 7), "7 is prime: not only 2s and 5s, so it repeats.")
  assert.equal(M.why(12, 4), "4 divides 12 exactly, so there is nothing after the point.")
})
