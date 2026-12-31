// tools/take-away.test.mjs - Checks the rules behind the take-away simulation against plain arithmetic.
// Run: node --test tools/take-away.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// rules.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/take-away/rules.js", import.meta.url), "utf8")
const r = vm.runInNewContext(`${source}; TakeAway`)

test("signed reading covers -8 to 7 once each", () => {
  const seen = new Set()
  for (let n = 0; n < 16; n++) seen.add(r.signedOf(n))
  assert.equal(seen.size, 16)
  assert.equal(r.signedOf(0b1000), -8)
  assert.equal(r.signedOf(0b1111), -1)
  assert.equal(r.signedOf(0b0111), 7)
})

test("flip and add one gives the opposite, except for -8 which has none", () => {
  for (let n = 0; n < 16; n++) {
    if (n === 8) assert.equal(r.opposite(n), 8)
    else assert.equal(r.signedOf(r.opposite(n)) + r.signedOf(n), 0)
  }
})

test("subtracting on the adder matches arithmetic for every pair", () => {
  for (let a = 0; a < 16; a++)
    for (let b = 0; b < 16; b++) {
      const w = r.work(a, b, true)
      assert.equal(w.sum, (a - b + 16) % 16)
      assert.equal(w.carry, a >= b ? 1 : 0, `carry for ${a} - ${b}`)
      assert.equal(w.zero, a === b ? 1 : 0)
      const plus = r.work(a, b, false)
      assert.equal(plus.sum, (a + b) % 16)
      assert.equal(plus.carry, a + b > 15 ? 1 : 0)
    }
})

test("the sentences name the right numbers", () => {
  assert.match(r.tellSubtract(r.work(5, 3, true)), /0101 \+ 1100 \+ 1 = 0010/)
  assert.match(r.tellSubtract(r.work(3, 5, true)), /−2/)
  assert.match(r.tellFlags(r.work(3, 5, true)), /C is 0/)
  assert.match(r.tellFlags(r.work(5, 5, true)), /Z is 1.*C is 1/)
  assert.match(r.tellWheel(15, "down"), /round to 1111/)
})
