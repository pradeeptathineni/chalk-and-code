// tools/tests/unit-convert-model.test.mjs - Converting units shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/unit-convert/model.js"
const M = globalThis.UnitConvert
const set = (pair, amount, fromSmall = false) => ({ pair, amount, fromSmall })

test("the facts that link each pair of units", () => {
  assert.deepEqual(M.PAIRS.map((p) => M.fact(p.id)), [
    "1 meter = 100 centimeters", "1 kilometer = 1,000 meters", "1 kilogram = 1,000 grams", "1 liter = 1,000 milliliters",
    "1 foot = 12 inches", "1 pound = 16 ounces", "1 hour = 60 minutes",
  ])
})

test("every amount the slider can make is a whole number of the smaller unit, and converts back", () => {
  for (const p of M.PAIRS) for (let amount = 0; amount <= M.MAX; amount += M.STEP) {
    const small = M.inSmall(set(p.id, amount))
    assert.equal(small, amount * p.per)
    assert.equal(Number.isInteger(small), true)
    assert.equal(small / p.per, amount)
  }
})

test("to the smaller unit multiplies, to the bigger unit divides, and both name the same amount", () => {
  for (const p of M.PAIRS) for (let amount = M.STEP; amount <= M.MAX; amount += M.STEP) {
    const [down, up] = [M.work(set(p.id, amount)), M.work(set(p.id, amount, true))]
    assert.equal(down.start, up.end)
    assert.equal(down.end, up.start)
    assert.ok(down.sum.includes("×") && up.sum.includes("÷"))
    assert.ok(down.why.startsWith("Smaller unit") && up.why.startsWith("Bigger unit"))
  }
})

test("counts are written the way a person writes them", () => {
  assert.deepEqual([0, 1, 2.5, 0.25, 1250, 5000, 3.75].map(M.name), ["0", "1", "2.5", "0.25", "1,250", "5,000", "3.75"])
  assert.equal(M.withUnit(1, ["foot", "feet"]), "1 foot")
  assert.equal(M.withUnit(0.25, ["foot", "feet"]), "0.25 feet")
  assert.equal(M.withUnit(1, ["inch", "inches"]), "1 inch")
})

test("the numbers the lesson and the questions quote", () => {
  assert.equal(M.work(set("m-cm", 2.5)).sum, "2.5 × 100 = 250")
  assert.equal(M.work(set("m-cm", 3.5, true)).sum, "350 ÷ 100 = 3.5")
  assert.equal(M.work(set("kg-g", 1.75)).sum, "1.75 × 1,000 = 1,750")
  assert.equal(M.work(set("kg-g", 1.75)).end, "1,750 grams")
  assert.equal(M.work(set("ft-in", 4.5, true)).sum, "54 ÷ 12 = 4.5")
  assert.equal(M.work(set("lb-oz", 0.25)).end, "4 ounces")
  assert.equal(M.work(set("h-min", 1.25)).end, "75 minutes")
  assert.equal(M.work(set("km-m", 0.75)).end, "750 meters")
  assert.equal(M.work(set("l-ml", 5, true)).start, "5,000 milliliters")
  assert.equal(M.work(set("m-cm", 0)).end, "0 centimeters")
})
