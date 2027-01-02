// tools/tests/heft-model.test.mjs - Every number the heft simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/heft/model.js"
const M = globalThis.Heft

test("every amount fits its slider and is one of its steps", () => {
  for (const k of Object.values(M.KINDS)) for (const [name, real] of k.things) {
    assert.ok(real > 0 && real <= k.max, name)
    assert.equal(Math.round(real / k.step) * k.step, real, name)
  }
})

test("the verdict", () => {
  assert.equal(M.verdict(200, 200), "the same")
  assert.equal(M.verdict(300, 200), "your guess was more")
  assert.equal(M.verdict(0.5, 1), "your guess was less")
})
