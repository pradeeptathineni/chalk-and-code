// tools/tests/spring-swing-model.test.mjs - The spring-swing simulation shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/spring-swing/model.js"
const M = globalThis.SpringSwing
const near = (a, b, by = 0.005) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)
const push = (over = {}) => ({ ...M.START.push, ...over })

test("the periods the lesson quotes for a mass on a spring", () => {
  near(M.period(0.5, 20), 0.99)
  near(M.period(2, 20), 1.99)
  near(M.period(0.5, 80), 0.50)
  near(M.period(0.5, 5), 1.99)
  near(M.period(0.1, 40), 0.31)
  near(M.period(1, 40), 0.99)
})

test("four times the mass doubles the period, and four times the stiffness halves it, for every setting", () => {
  for (let m = 0.1; m <= 0.5; m += 0.1) for (let k = 5; k <= 20; k += 5) {
    near(M.period(4 * m, k) / M.period(m, k), 2, 1e-9)
    near(M.period(m, 4 * k) / M.period(m, k), 0.5, 1e-9)
  }
})

test("the pull changes how far the mass goes and not how long a bounce takes", () => {
  for (const pull of [2, 10, 20]) {
    const set = { mass: 0.5, stiffness: 20, pull }
    const T = M.period(0.5, 20)
    near(M.height(set, 0), -pull, 1e-9)
    near(M.height(set, T / 2), pull, 1e-9)
    near(M.height(set, T), -pull, 1e-9)
    assert.equal(M.bounces(set, 10), 10)
    assert.equal(M.bounces(set, 9.9), 9)
  }
})

test("the pendulum periods the lesson quotes, on Earth and on the Moon", () => {
  near(M.pendulumPeriod(1), 2.01)
  near(M.pendulumPeriod(0.25), 1.0)
  near(M.pendulumPeriod(4), 4.01)
  near(M.pendulumPeriod(0.5), 1.42)
  near(M.pendulumPeriod(1, 1.6), 4.97)
})

test("the settled swing sizes the resonance lesson quotes", () => {
  const sizes = [[0.5, 1.3], [0.9, 5.1], [0.95, 9.3], [1, 20.9], [1.05, 8.8], [2, 0.33]]
  for (const [rate, size] of sizes) near(M.steady(push({ rate })), size, rate === 2 ? 0.005 : 0.05)
  near(M.steady(push({ rate: 1, friction: "medium" })), 10.5, 0.05)
  near(M.steady(push({ rate: 1, friction: "heavy" })), 5.2, 0.05)
  near(M.steady(push({ rate: 0.2 })), 1.04, 0.005)
})

test("the swing is widest when the pushes match its own rate, whatever that rate is", () => {
  for (const own of [0.5, 0.8, 1, 1.2, 1.5]) for (const friction of ["light", "medium", "heavy"]) {
    const at = M.steady(push({ own, rate: own, friction }))
    for (const off of [-0.2, -0.1, 0.1, 0.2]) assert.ok(M.steady(push({ own, rate: own + off, friction })) < at)
  }
})

test("stepping the swing through time settles to the size the formula gives", () => {
  for (const [rate, friction] of [[0.5, "light"], [1, "light"], [1, "heavy"], [1.05, "medium"], [2, "light"]]) {
    const set = push({ rate, friction })
    const { widest } = M.run(set, { x: 0, v: 0, t: 0 }, 60)
    near(widest / M.steady(set), 1, 0.02)
  }
})

test("at its own rate with light friction the swing is still growing after 5 seconds", () => {
  const set = push({ rate: 1 })
  const early = M.run(set, { x: 0, v: 0, t: 0 }, 5).widest
  assert.ok(early > 8 && early < 13, `${early}`)
})
