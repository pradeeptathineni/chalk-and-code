// tools/tests/proportional-model.test.mjs - Proportional or not shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/proportional/model.js"
const M = globalThis.Proportional

test("a tap into an empty bucket is proportional at every speed, and liters ÷ minutes is the speed", () => {
  for (let rate = 0.5; rate <= 6; rate += 0.5) {
    const v = M.verdict({ rate, already: 0 })
    assert.equal(v.proportional, true)
    assert.equal(v.each, `${M.tidy(rate)} every time`)
    for (const row of M.rows({ rate, already: 0 })) assert.equal(row.liters, rate * row.minutes)
  }
})

test("water already in the bucket breaks it at every speed, though the liters still go up by the same amount each minute", () => {
  for (let rate = 0.5; rate <= 6; rate += 0.5) for (let already = 1; already <= 8; already++) {
    const set = { rate, already }
    assert.equal(M.verdict(set).proportional, false)
    for (let minute = 0; minute < M.LAST; minute++) assert.equal(M.liters(set, minute + 1) - M.liters(set, minute), rate)
  }
})

test("the first lesson's numbers: 2 liters each minute, then the same tap with 3 liters already there", () => {
  assert.deepEqual(M.rows(M.START).map((r) => r.liters), [0, 2, 4, 6, 10, 20])
  assert.equal(M.rule(M.START), "liters = 2 × minutes")
  assert.equal(M.verdict(M.START).each, "2 every time")
  const wet = { rate: 2, already: 3 }
  assert.deepEqual(M.rows(wet).map((r) => r.liters), [3, 5, 7, 9, 13, 23])
  assert.equal(M.verdict(wet).each, "changes: 5, 3.5, 3, 2.6, 2.3")
  assert.equal(M.rule(wet), "liters = 2 × minutes + 3")
  assert.equal(M.liters({ rate: 2.5, already: 0 }, 10), 25)
  assert.equal(M.liters({ rate: 1.5, already: 0 }, 6), 9)
})

test("the row for 0 minutes has nothing to divide by", () => {
  assert.equal(M.rows(M.START)[0].each, null)
  assert.equal(M.MINUTES[0], 0)
})

test("each mystery is judged from its own pairs: four are proportional and five are not", () => {
  const names = (wanted) => M.MYSTERIES.filter((m) => m.proportional === wanted).map((m) => m.name)
  assert.deepEqual(names(true), ["Ribbon", "Walking", "Printer", "Paint"])
  assert.deepEqual(names(false), ["Taxi ride", "Square tiles", "A candle burning", "Ana and her brother", "Pool pass"])
  assert.deepEqual(M.MYSTERIES.filter((m) => m.proportional).map((m) => m.constant), [1.5, 80, 12, 8])
})

test("a mystery's reason quotes the numbers its pairs give", () => {
  const each = (name) => M.MYSTERIES.find((m) => m.name === name).each.map(M.tidy).join(", ")
  assert.equal(each("Taxi ride"), "6, 4, 3, 2.5")
  assert.equal(each("Square tiles"), "1, 2, 3, 5")
  assert.equal(each("Ana and her brother"), "2.5, 1.75, 1.38, 1.3")
  assert.equal(each("Pool pass"), "25, 15, 9, 7")
  for (const m of M.MYSTERIES) for (const part of m.why.match(/goes ([\d., ]+\d)/)?.[1].split(", ") ?? []) assert.ok(m.each.map(M.tidy).includes(part), `${m.name}: ${part}`)
})

test("no mystery steps evenly across, so equal jumps can't be read straight off", () => {
  for (const m of M.MYSTERIES) {
    const gaps = m.pairs.slice(1).map(([x], i) => x - m.pairs[i][0])
    assert.ok(new Set(gaps).size > 1, m.name)
  }
})

test("an axis ends on a round number at or above its largest value, with four or five steps", () => {
  for (let most = 1; most <= 1000; most++) {
    const top = M.top(most)
    assert.ok(top >= most)
    assert.ok([4, 5].includes(top / M.step(top)))
  }
  assert.equal(M.top(68), 80)
  assert.equal(M.top(20), 20)
})

test("of two taps from empty buckets, more liters each minute means the steeper line", () => {
  assert.equal(M.steeper(2, 4), "second")
  assert.equal(M.steeper(4, 2), "first")
  assert.equal(M.steeper(3, 3), "the same")
})

test("the graph's top is fixed at 40 liters, and a line that reaches it stops there", () => {
  assert.equal(M.TOP, 40)
  assert.equal(M.leaves({ rate: 2, already: 0 }), 10)
  assert.equal(M.leaves({ rate: 4, already: 0 }), 10)
  assert.equal(M.leaves({ rate: 4, already: 4 }), 9)
  assert.equal(M.leaves({ rate: 5, already: 0 }), 8)
  for (let rate = 0.5; rate <= 6; rate += 0.5) for (let already = 0; already <= 8; already++) {
    const at = M.leaves({ rate, already })
    assert.ok(at > 0 && at <= M.LAST && M.liters({ rate, already }, at) <= M.TOP + 1e-9)
  }
})
