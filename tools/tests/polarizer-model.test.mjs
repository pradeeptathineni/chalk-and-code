// tools/tests/polarizer-model.test.mjs - The polarizer shows only what its model works out: every share the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/polarizer/model.js"
const M = globalThis.Polarizer
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)
const two = (last) => M.through({ last, middle: 45, withMiddle: false })
const three = (middle, last = 90) => M.through({ last, middle, withMiddle: true })

test("the lesson's table: a filter passes all, three quarters, half, a quarter, and none at 0, 30, 45, 60, and 90 degrees", () => {
  for (const [angle, share] of [[0, 1], [30, 0.75], [45, 0.5], [60, 0.25], [90, 0]]) near(M.passes(angle), share)
  for (let angle = 0; angle <= 180; angle += 5) near(M.passes(angle), M.passes(180 - angle))
})

test("the first filter passes half the lamp's light, and two filters pass half of the table's share", () => {
  assert.equal(M.steps(M.START)[0].share, 0.5)
  for (const [angle, share] of [[0, 0.5], [30, 0.375], [45, 0.25], [60, 0.125], [90, 0], [180, 0.5]]) near(two(angle), share)
})

test("crossed filters pass nothing, and a middle filter at 45 degrees lets an eighth through", () => {
  assert.equal(two(90), 0)
  near(three(45), 0.125)
  near(M.steps({ last: 90, middle: 45, withMiddle: true })[1].share, 0.25)
})

test("a middle filter lined up with either neighbor changes nothing, and 45 degrees is the best it can do between crossed filters", () => {
  assert.equal(three(0), 0)
  assert.equal(three(90), 0)
  near(three(30), 0.09375)
  near(three(60), 0.09375)
  for (let middle = 0; middle <= 180; middle += 5) assert.ok(three(middle) <= three(45) + 1e-12)
})

test("no filter ever adds light: the share never rises from one filter to the next", () => {
  for (let last = 0; last <= 180; last += 5) for (let middle = 0; middle <= 180; middle += 5) {
    const steps = M.steps({ last, middle, withMiddle: true })
    assert.ok(steps[0].share >= steps[1].share && steps[1].share >= steps[2].share)
  }
})
