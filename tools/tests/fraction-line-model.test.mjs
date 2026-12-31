// tools/tests/fraction-line-model.test.mjs - Past one whole shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/fraction-line/model.js"
const M = globalThis.FractionLine
const sum = (parts, a, b, takeAway = false) => ({ parts, firstWholes: a[0], firstExtra: a[1], secondWholes: b[0], secondExtra: b[1], takeAway })

test("a count of parts splits into wholes and extra parts, and goes back to the same count", () => {
  for (let parts = 2; parts <= 12; parts++) for (let count = 0; count <= M.WHOLES * parts; count++) {
    const { wholes, extra } = M.mixed(count, parts)
    assert.ok(extra >= 0 && extra < parts)
    assert.equal(M.count(wholes, extra, parts), count)
  }
})

test("the first lesson's numbers: 7/3 is 2 1/3, 11/4 is 2 3/4, 3 2/5 is 17/5, and 12/4 is exactly 3", () => {
  assert.equal(M.mixedName(M.START.count, M.START.parts), "2 1/3")
  assert.equal(M.mixedName(11, 4), "2 3/4")
  assert.equal(M.count(3, 2, 5), 17)
  assert.equal(M.mixedName(12, 4), "3")
  assert.equal(M.mixedName(3, 4), "3/4")
  assert.deepEqual(M.between(7, 3), [2, 3])
  assert.deepEqual(M.between(12, 4), [3])
  assert.deepEqual(M.between(2, 3), [0, 1])
})

test("seven parts pass 1 only while a whole has fewer than seven parts", () => {
  for (let parts = 2; parts <= 12; parts++) assert.equal(M.mixed(7, parts).wholes >= 1, parts <= 7)
  assert.equal(M.mixedName(7, 2), "3 1/2")
  assert.equal(M.mixedName(7, 7), "1")
  assert.equal(M.mixedName(7, 8), "7/8")
})

test("every target can be made on the page, and a target that names its parts is not made with other parts", () => {
  for (const t of M.TARGETS) {
    const hits = []
    for (let parts = 2; parts <= 12; parts++) for (let count = 0; count <= M.WHOLES * parts; count++) if (M.made(t, { parts, count })) hits.push([parts, count])
    assert.ok(hits.length >= 1, t.say)
    if (t.parts) assert.deepEqual(hits.map((h) => h[0]), [t.parts])
  }
  assert.ok(M.made(M.TARGETS[3], { parts: 6, count: 14 }))
  assert.ok(!M.made(M.TARGETS[0], M.START), "the first target is not already made when the page opens")
  assert.ok(!M.made(M.TARGETS[2], { parts: 2, count: 3 }))
  assert.ok(M.made(M.TARGETS[2], { parts: 4, count: 6 }))
})

test("adding and taking away agree with plain counting of parts, for every setting of the sliders", () => {
  for (let parts = 2; parts <= 8; parts++) for (let aw = 0; aw <= 3; aw++) for (let ae = 0; ae < parts; ae++) for (let bw = 0; bw <= 3; bw++) for (let be = 0; be < parts; be++) {
    const [a, b] = [aw * parts + ae, bw * parts + be]
    const added = M.work(sum(parts, [aw, ae], [bw, be]))
    assert.equal(added.total, a + b)
    assert.equal(added.wholes * parts + added.extra, a + b)
    assert.equal(added.regroup, ae + be >= parts)
    assert.ok(added.total <= M.SUM_WHOLES * parts)
    const taken = M.work(sum(parts, [aw, ae], [bw, be], true))
    if (b > a) assert.equal(taken, null)
    else {
      assert.equal(taken.total, a - b)
      assert.equal(taken.wholes * parts + taken.extra, a - b)
      assert.equal(taken.opened, ae < be)
      assert.ok(taken.extra >= 0 && taken.wholes >= 0)
    }
  }
})

test("the second lesson's numbers: 2 3/4 + 1 2/4 = 4 1/4, and 3 1/4 - 1 3/4 opens a whole and leaves 1 2/4, which is 1 1/2", () => {
  const added = M.steps(M.START_SUM)
  assert.equal(added.sum, "2 3/4 + 1 2/4")
  assert.deepEqual(added.lines, ["Wholes: 2 + 1 = 3", "Parts: 3/4 + 2/4 = 5/4", "5/4 is 1 1/4, so 3 + 1 1/4"])
  assert.equal(added.answer, "4 1/4")
  assert.equal(added.single, "11/4 + 6/4 = 17/4")
  const taken = M.steps(sum(4, [3, 1], [1, 3], true))
  assert.equal(taken.lines[0], "1/4 is too few to take 3/4 from. Open a whole: 3 1/4 = 2 5/4")
  assert.equal(taken.answer, "1 2/4, which is 1 1/2 in simplest form")
  assert.equal(taken.single, "13/4 − 7/4 = 6/4")
  assert.equal(M.steps(sum(4, [3, 3], [1, 1], true)).lines[0], "Enough parts to take from, so no whole is opened")
  assert.equal(M.steps(sum(4, [3, 3], [1, 1], true)).answer, "2 2/4, which is 2 1/2 in simplest form")
  assert.equal(M.steps(sum(6, [2, 5], [1, 5])).answer, "4 4/6, which is 4 2/3 in simplest form")
  assert.equal(M.steps(sum(4, [1, 2], [2, 2])).answer, "4")
  assert.equal(M.steps(sum(4, [1, 0], [2, 1], true)).answer, "–")
})
