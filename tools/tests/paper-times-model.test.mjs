// tools/tests/paper-times-model.test.mjs - Times on paper shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/paper-times/model.js"
const M = globalThis.PaperTimes

test("every product by one digit agrees with plain multiplying, and its written digits spell the answer", () => {
  for (let top = 0; top <= 999; top++) for (let digit = 2; digit <= 9; digit++) {
    const done = M.byDigit(top, digit)
    assert.equal(done.total, top * digit)
    // The digits written column by column, plus the last carry, make the product
    const last = done.steps[done.steps.length - 1]
    const written = done.steps.reduce((sum, step) => sum + step.write * 10 ** (4 - step.column), 0) + last.carry * 10 ** (5 - last.column)
    assert.equal(written, top * digit)
    for (const step of done.steps) assert.ok(step.carry <= 8 && step.made <= 89)
  }
})

test("a carry is what is left after writing the ones of a column's product", () => {
  const done = M.byDigit(347, 6)
  assert.deepEqual(done.steps.map((s) => s.sum), ["7 × 6 = 42", "4 × 6 + 4 = 28", "3 × 6 + 2 = 20"])
  assert.deepEqual(done.carried, [0, 2, 2, 4, 0])
  assert.equal(done.total, 2082)
  assert.deepEqual(M.byDigit(208, 7).steps.map((s) => s.sum), ["8 × 7 = 56", "0 × 7 + 5 = 5", "2 × 7 = 14"])
  assert.equal(M.byDigit(208, 7).total, 1456)
})

test("the parts of the rectangle add to the same product", () => {
  for (let top = 1; top <= 999; top += 7) for (let digit = 2; digit <= 9; digit++) assert.equal(M.parts(top, digit).reduce((a, b) => a + b, 0), top * digit)
  assert.equal(M.partsLine(347, 6), "1,800 + 240 + 42 = 2,082")
  assert.equal(M.partsLine(208, 7), "1,400 + 56 = 1,456")
})

test("two rows add to the product, and the second row always ends in 0", () => {
  for (let top = 0; top <= 999; top += 3) for (let tens = 1; tens <= 9; tens++) for (let ones = 0; ones <= 9; ones++) {
    const done = M.byTwo(top, tens, ones)
    assert.equal(done.total, top * (tens * 10 + ones))
    assert.equal(done.rowTens % 10, 0)
    assert.equal(done.rowTens, done.slipRow * 10)
    if (top > 0) assert.ok(done.slipTotal < done.total)
  }
})

test("the numbers the lessons and the questions quote", () => {
  assert.deepEqual(M.byTwo(236, 2, 4), { by: 24, rowOnes: 944, rowTens: 4720, total: 5664, slipRow: 472, slipTotal: 1416 })
  assert.deepEqual(M.byTwo(53, 4, 7), { by: 47, rowOnes: 371, rowTens: 2120, total: 2491, slipRow: 212, slipTotal: 583 })
  assert.equal(M.byTwo(418, 3, 0).rowOnes, 0)
  assert.equal(M.byTwo(418, 3, 0).total, 12540)
  assert.equal(M.estimate(236, 24), "200 × 20 = 4,000")
  assert.equal(M.estimate(347, 6), "300 × 6 = 1,800")
  assert.equal(M.estimate(53, 47), "50 × 50 = 2,500")
  assert.equal(M.leading(999), 1000)
  assert.deepEqual([7, 2082, 98901].map(M.name), ["7", "2,082", "98,901"])
})
