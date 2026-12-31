// tools/tests/paper-sums-model.test.mjs - Sums on paper shows only what its model works out: every number the three lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/paper-sums/model.js"
const M = globalThis.PaperSums
const set = (a, b, takeAway = false) => ({ firstHundreds: Math.floor(a / 100), firstRest: a % 100, secondHundreds: Math.floor(b / 100), secondRest: b % 100, takeAway })

test("a number is written with a comma before its last three digits", () => {
  assert.deepEqual([7, 348, 4003, 9999, 19998].map(M.name), ["7", "348", "4,003", "9,999", "19,998"])
  assert.deepEqual(M.digits(12375), [1, 2, 3, 7, 5])
  assert.deepEqual(M.digits(4003), [0, 4, 0, 0, 3])
})

test("every sum and every difference agrees with plain counting", () => {
  for (let a = 0; a <= 9999; a += 37) for (let b = 0; b <= 9999; b += 53) {
    assert.equal(M.add(a, b).total, a + b)
    const less = M.takeAway(a, b)
    if (b > a) assert.equal(less, null)
    else assert.equal(less.total, a - b)
  }
})

test("a 1 is carried into a column exactly when the column on its right reaches ten", () => {
  for (let a = 0; a <= 9999; a += 41) for (let b = 0; b <= 9999; b += 67) {
    const [x, y, marks] = [M.digits(a), M.digits(b), M.add(a, b).marks]
    let carry = 0
    for (let i = 4; i >= 1; i--) {
      carry = x[i] + y[i] + carry >= 10 ? 1 : 0
      assert.equal(marks[i - 1], carry === 1)
    }
  }
  assert.deepEqual(M.add(2348, 1576).marks, [false, false, true, true, false])
  assert.deepEqual(M.add(2300, 1500).marks, [false, false, false, false, false])
  assert.deepEqual(M.add(9999, 1).marks, [true, true, true, true, false])
})

test("after every piece is opened, the top row still holds the first number and every column can pay", () => {
  const sizes = [10000, 1000, 100, 10, 1]
  for (let a = 0; a <= 9999; a += 29) for (let b = 0; b <= a; b += 43) {
    const done = M.takeAway(a, b)
    const y = M.digits(b)
    assert.equal(done.top.reduce((sum, value, i) => sum + value * sizes[i], 0), a)
    done.top.forEach((value, i) => {
      assert.ok(value >= y[i] && value - y[i] <= 9)
      assert.equal(done.changed[i], value !== M.digits(a)[i])
    })
    assert.equal(done.top.reduce((sum, value, i) => sum + (value - y[i]) * sizes[i], 0), a - b)
  }
})

test("the take-aways the lessons work through", () => {
  assert.deepEqual(M.takeAway(3524, 1276).top, [0, 3, 4, 11, 14])
  assert.equal(M.takeAway(3524, 1276).total, 2248)
  assert.deepEqual(M.takeAway(4003, 1267).top, [0, 3, 9, 9, 13])
  assert.deepEqual(M.takeAway(4003, 1267).marks, [false, true, true, true, false])
  assert.equal(M.takeAway(4003, 1267).total, 2736)
  assert.deepEqual(M.takeAway(5000, 1).top, [0, 4, 9, 9, 10])
  assert.equal(M.takeAway(5000, 1).total, 4999)
  assert.deepEqual(M.takeAway(8674, 3251).changed, [false, false, false, false, false])
  assert.deepEqual(M.takeAway(6205, 2948).top, [0, 5, 11, 9, 15])
  assert.equal(M.takeAway(6205, 2948).total, 3257)
})

test("rounding goes to the nearer neighbour, and a number exactly halfway goes up", () => {
  for (const place of M.PLACES) for (let n = 0; n <= 9999; n++) {
    const r = M.round(n, place)
    assert.equal(r.to % place, 0)
    assert.ok(Math.abs(r.to - n) <= place / 2)
    assert.equal(r.below + r.above, place)
    if (r.below * 2 === place) assert.equal(r.to, r.high)
    // The digit to the right of the place decides, and nothing further right changes it
    if (!r.exact) assert.equal(r.to === r.high, M.decider(n, place).digit >= 5)
  }
})

test("the roundings the lessons quote", () => {
  assert.deepEqual([10, 100, 1000].map((place) => M.round(3437, place).to), [3440, 3400, 3000])
  assert.deepEqual([M.round(3437, 100).below, M.round(3437, 100).above, M.round(3437, 100).half], [37, 63, 3450])
  assert.deepEqual([10, 100, 1000].map((place) => M.round(3997, place).to), [4000, 4000, 4000])
  assert.equal(M.round(3450, 100).to, 3500)
  assert.equal(M.round(3449, 100).to, 3400)
  assert.equal(M.round(2500, 1000).to, 3000)
  assert.equal(M.round(9960, 100).to, 10000)
  assert.equal(M.round(45, 100).to, 0)
  assert.equal(M.round(3400, 100).to, 3400)
  assert.equal(M.lookAt(3437, 100), "the tens digit, 3: less than 5, so round down to 3,400")
  assert.equal(M.lookAt(3437, 10), "the ones digit, 7: 5 or more, so round up to 3,440")
  assert.equal(M.lookAt(3437, 1000), "the hundreds digit, 4: less than 5, so round down to 3,000")
  assert.equal(M.lookAt(3400, 100), "3,400 is already a whole number of hundreds")
})

test("the readouts of the sums the lessons quote", () => {
  assert.equal(M.work(set(2348, 1576)).done.total, 3924)
  assert.equal(M.estimate(set(2348, 1576)), "to the nearest hundred: 2,300 + 1,600 = 3,900")
  assert.equal(M.check(set(2348, 1576)), "3,924 − 1,576 = 2,348")
  assert.equal(M.estimate(set(4003, 1267, true)), "to the nearest hundred: 4,000 − 1,300 = 2,700")
  assert.equal(M.check(set(4003, 1267, true)), "2,736 + 1,267 = 4,003")
  assert.equal(M.estimate(set(387, 214)), "to the nearest ten: 390 + 210 = 600")
  assert.equal(M.work(set(1576, 2348, true)).done, null)
  assert.equal(M.check(set(1576, 2348, true)), "–")
  assert.equal(M.work(set(9999, 9999)).done.total, 19998)
  assert.equal(M.work(set(4658, 2764)).done.total, 7422)
  assert.equal(M.work(set(3657, 2178)).done.total, 5835)
  assert.deepEqual(M.add(3657, 2178).marks, [false, false, true, true, false])
  assert.deepEqual(M.add(3900, 2100).marks, [false, true, false, false, false])
  assert.deepEqual(M.add(3800, 2100).marks, [false, false, false, false, false])
  assert.deepEqual(M.takeAway(5342, 2867).top, [0, 4, 12, 13, 12])
  assert.equal(M.takeAway(5342, 2867).total, 2475)
  assert.deepEqual(M.takeAway(5004, 2378).top, [0, 4, 9, 9, 14])
  assert.equal(M.takeAway(5004, 2378).total, 2626)
  assert.equal(M.estimate(set(1000, 1010, true)), "–")
  assert.deepEqual([10, 100, 1000].map((place) => M.round(7264, place).to), [7260, 7300, 7000])
  assert.equal(M.lookAt(45, 1000), "the hundreds digit, 0: less than 5, so round down to 0")
  assert.deepEqual(M.add(2500, 1500).marks, [false, true, false, false, false])
  assert.deepEqual(M.add(2400, 1500).marks, [false, false, false, false, false])
})
