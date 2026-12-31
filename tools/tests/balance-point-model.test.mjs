// tools/tests/balance-point-model.test.mjs - The balance-point simulation shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/balance-point/model.js"
const M = globalThis.BalancePoint
const near = (a, b, by = 0.05) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)
const plank = (over = {}) => ({ ...M.START.plank, ...over })
const tip = (over = {}) => ({ ...M.START.tip, ...over })

test("the bare plank balances at its middle, and off it turns as if all 2 kg sat there", () => {
  const bare = plank({ massA: 0, massB: 0 })
  assert.equal(M.center(bare), 100)
  assert.equal(M.verdict(bare), "balanced")
  const moved = plank({ massA: 0, massB: 0, pivot: 60 })
  assert.equal(M.verdict(moved), "right")
  near(M.turning(moved).right, 7.84, 0.001)
  assert.equal(M.turning(moved).left, 0)
})

test("the opening plank: 4 kg at 20 and 2 kg at 160 balance at 75, not at the middle", () => {
  const s = plank()
  assert.equal(M.center(s), 75)
  assert.equal(M.verdict(s), "left")
  near(M.turning(s).left, 31.36, 0.001)
  near(M.turning(s).right, 11.76, 0.001)
  const on = plank({ pivot: 75 })
  assert.equal(M.verdict(on), "balanced")
  near(M.turning(on).left, 21.56, 0.001)
  near(M.turning(on).right, 21.56, 0.001)
})

test("the pivot under the balance point is the only place the turning effects match", () => {
  for (const massA of [0, 1, 4, 6]) for (const atA of [0, 45, 130]) for (const massB of [0, 2, 5]) for (const atB of [60, 200]) {
    const s = plank({ massA, atA, massB, atB })
    for (let pivot = 20; pivot <= 180; pivot++) {
      const t = M.turning({ ...s, pivot })
      const even = Math.abs(t.left - t.right) < 1e-9
      assert.equal(even, Math.abs(M.center(s) - pivot) < 1e-9)
      // The side with the larger turning effect is the side that drops
      const v = M.verdict({ ...s, pivot })
      if (v !== "balanced") assert.equal(v, t.left > t.right ? "left" : "right")
    }
  }
})

test("the other planks the lesson asks for", () => {
  assert.equal(M.center(plank({ massA: 6, atA: 60, massB: 0 })), 70)
  assert.equal(M.center(plank({ massA: 3, atA: 40, massB: 3, atB: 160 })), 100)
  assert.equal(M.center(plank({ massA: 2, atA: 0, massB: 6, atB: 200 })), 140)
  // The worked example: 5 kg at 30 and 3 kg at 190
  assert.equal(M.center(plank({ massA: 5, atA: 30, massB: 3, atB: 190 })), 92)
})

test("the cabinet: a low load lowers the center of mass and a high one raises it", () => {
  near(M.centerHeight(tip()), 60, 1e-9)
  near(M.tipAngle(tip()), 26.6)
  near(M.centerHeight(tip({ load: 0 })), 80, 1e-9)
  near(M.tipAngle(tip({ load: 0 })), 20.6)
  near(M.centerHeight(tip({ shelf: 140 })), 110, 1e-9)
  near(M.tipAngle(tip({ shelf: 140 })), 15.3)
  near(M.tipAngle(tip({ width: 100 })), 39.8)
  near(M.centerHeight(tip({ width: 30, load: 40, shelf: 150 })), 126.7)
  near(M.tipAngle(tip({ width: 30, load: 40, shelf: 150 })), 6.8)
})

test("it tips exactly when the line down from the center of mass leaves the base", () => {
  for (const width of [30, 60, 120]) for (const load of [0, 20, 40]) for (const shelf of [10, 80, 150]) {
    const s = tip({ width, load, shelf })
    for (let tilt = 0; tilt <= 50; tilt++) {
      assert.equal(M.tips({ ...s, tilt }), tilt > M.tipAngle(s))
      assert.equal(M.inside({ ...s, tilt }) < 0, M.tips({ ...s, tilt }))
    }
  }
  // The lesson's two cases at an 18 degree tilt
  assert.equal(M.tips(tip({ tilt: 18 })), false)
  near(M.inside(tip({ tilt: 18 })), 10.5)
  assert.equal(M.tips(tip({ shelf: 140, tilt: 18 })), true)
})
