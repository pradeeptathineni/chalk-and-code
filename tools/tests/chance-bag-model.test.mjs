// tools/tests/chance-bag-model.test.mjs - The chance bag shows only what its model works out: each number is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/chance-bag/model.js"
const C = globalThis.ChanceBag

test("the first draw's chances are the counters' shares", () => {
  const t = C.tree(3, 2, true)
  assert.deepEqual(t.first.R, { top: 3, bottom: 5 })
  assert.deepEqual(t.first.B, { top: 2, bottom: 5 })
})

test("putting the counter back leaves the second draw like the first", () => {
  const t = C.tree(3, 2, true)
  assert.deepEqual(t.second.R.R, { top: 3, bottom: 5 })
  assert.deepEqual(t.second.B.R, { top: 3, bottom: 5 })
  assert.equal(C.show(C.chance(t, ["RR"])), "9/25")
})

test("keeping the counter out changes the second draw", () => {
  const t = C.tree(3, 2, false)
  assert.deepEqual(t.second.R.R, { top: 2, bottom: 4 })
  assert.deepEqual(t.second.R.B, { top: 2, bottom: 4 })
  assert.deepEqual(t.second.B.B, { top: 1, bottom: 4 })
  assert.equal(C.show(C.chance(t, ["RR"])), "3/10")
  assert.equal(C.show(C.chance(t, ["RB", "BR"])), "3/5")
})

test("the four results always add to 1", () => {
  for (let r = 1; r <= 6; r++)
    for (let b = 1; b <= 6; b++)
      for (const back of [true, false]) {
        const t = C.tree(r, b, back)
        assert.equal(C.chance(t, ["RR", "RB", "BR", "BB"]).value, 1)
      }
})

test("with one red and none put back, two reds can't happen", () => {
  const t = C.tree(1, 4, false)
  assert.equal(C.chance(t, ["RR"]).value, 0)
  assert.equal(C.show(C.chance(t, ["RR"])), "0")
  const counts = C.run(1, 4, false, 2000, C.stream(7))
  assert.equal(counts.RR, 0)
})

test("at least one red is 1 take away no reds", () => {
  const t = C.tree(2, 4, false)
  const some = C.chance(t, ["RR", "RB", "BR"])
  const none = C.chance(t, ["BB"])
  assert.equal(C.show(none), "2/5")
  assert.equal(C.show(some), "3/5")
})

test("many goes land near the tree's chances", () => {
  for (const back of [true, false]) {
    const t = C.tree(3, 2, back)
    const counts = C.run(3, 2, back, 20000, C.stream(11))
    for (const key of ["RR", "RB", "BR", "BB"]) assert.ok(Math.abs(counts[key] / 20000 - t.ends[key].value) < 0.012, key)
  }
})

test("a stream repeats for the same seed", () => {
  const a = C.stream(5)
  const b = C.stream(5)
  for (let i = 0; i < 20; i++) assert.equal(a(), b())
})

test("a handful never holds more red than the bag or the handful", () => {
  const rand = C.stream(3)
  for (const bag of C.bags)
    for (const size of [5, 20, 80, 200]) {
      const got = C.sample(bag, size, rand)
      assert.ok(got >= 0 && got <= Math.min(size, bag.red))
    }
  assert.equal(C.sample(C.bags[0], 200, rand), 70)
})

test("handfuls center on the bag's share, and bigger handfuls wobble less", () => {
  const rand = C.stream(21)
  for (const bag of C.bags) {
    const wide = {}
    for (const size of [5, 20, 80]) {
      const list = []
      for (let i = 0; i < 4000; i++) list.push((100 * C.sample(bag, size, rand)) / size)
      const mean = list.reduce((a, b) => a + b) / list.length
      const sd = Math.sqrt(list.reduce((a, b) => a + (b - mean) ** 2, 0) / list.length)
      assert.ok(Math.abs(mean - (100 * bag.red) / bag.all) < 1.2, `${bag.name} ${size}`)
      assert.ok(Math.abs(sd - C.wobble(bag, size)) < 1, `${bag.name} ${size} spread`)
      wide[size] = sd
    }
    assert.ok(wide[5] > wide[20] && wide[20] > wide[80])
  }
})

test("percent and range", () => {
  assert.equal(C.percent(7, 20), 35)
  assert.deepEqual(C.range([20, 55, 35]), { low: 20, high: 55, wide: 35 })
  assert.deepEqual(C.range([]), { low: 0, high: 0, wide: 0 })
})
