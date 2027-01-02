// tools/tests/line-track-model.test.mjs - The line track simulation shows only what its model works out: every run the lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/line-track/model.js"
const M = globalThis.LineTrack
const r1 = (n) => Number(n.toFixed(1))
const lostIn = (options) => {
  const r = M.run(options)
  return r.lost === null ? null : M.NAMES[r.lostIn - 1]
}

test("the track: 384.5 cm, and what each bend asks for", () => {
  assert.equal(r1(M.track.length), 384.5)
  // Turn needed is speed over radius: 38 and 72 degrees a second at 20 cm/s
  assert.equal(Math.round(M.bendNeeds(30, 20)), 38)
  assert.equal(Math.round(M.bendNeeds(16, 20)), 72)
  assert.equal(Math.round(M.bendNeeds(16, 35)), 125)
  // The track ends where a ruler says it should: both gentle bends turn left, the hairpin turns right twice as far
  const end = M.track.points[M.track.points.length - 1]
  assert.ok(Math.abs(end.dir) < 1e-9)
})

test("one gain: too small loses the line, and where it loses it follows from the bend", () => {
  assert.equal(lostIn({ p: 5 }), "the first bend")
  assert.equal(lostIn({ p: 10 }), "the hairpin")
  assert.equal(r1(M.run({ p: 10 }).time), 10.5)
  for (const [p, worst, time] of [[20, 4.1, 18.9], [40, 2.1, 18.5]]) {
    const r = M.run({ p })
    assert.ok(r.done)
    assert.equal(r1(r.worst), worst)
    assert.equal(r1(r.time), time)
    assert.equal(r.swings, 2)
  }
})

test("on a bend the robot rides wide by at least what the bend needs divided by the gain", () => {
  // P 10 on the first bend: 38 / 10 = 3.8 cm. Over the last quarter of the bend the error stays between 3.8 and 5.
  const r = M.run({ p: 10 })
  const [from, to] = [M.track.marks[1].at, M.track.marks[2].at]
  const late = r.samples.filter((s) => s.along > from + 0.75 * (to - from) && s.along < to)
  assert.ok(late.length > 5 && late.every((s) => s.error >= 3.8 && s.error < 5), late.map((s) => s.error.toFixed(2)).join(" "))
})

test("on-off steering follows at 20 cm/s by swinging 43 times, and loses the hairpin at 30", () => {
  const r = M.run({ onOff: true })
  assert.ok(r.done)
  assert.equal(r.swings, 43)
  assert.equal(r1(r.worst), 3.3)
  assert.equal(lostIn({ onOff: true, speed: 30 }), "the hairpin")
})

test("speed: a faster robot needs more gain", () => {
  const fast = M.run({ p: 20, speed: 30 })
  assert.ok(fast.done)
  assert.equal(r1(fast.time), 12.9)
  assert.equal(r1(fast.worst), 6.4)
  assert.equal(lostIn({ p: 20, speed: 35 }), "the hairpin")
  const tuned = M.run({ p: 40, speed: 35 })
  assert.ok(tuned.done)
  assert.equal(r1(tuned.time), 10.8)
  assert.equal(r1(tuned.worst), 3.8)
})

const HW = { heavy: true, weak: true }
test("a weak motor leaves P alone riding to one side, by about the pull over the gain", () => {
  const a = M.run({ p: 20, ...HW })
  assert.ok(a.done)
  assert.equal(r1(a.offCenter), -1.1)
  assert.equal(a.swings, 6)
  assert.equal(r1(a.worst), 6.4)
  assert.equal(r1(M.run({ p: 40, ...HW }).offCenter), -0.6)
  assert.equal(M.PULL / 20, 1.25)
  assert.equal(lostIn({ p: 10, ...HW }), "the hairpin")
})

test("I pulls the robot back to the middle, and makes it swing more", () => {
  const r = M.run({ p: 20, i: 10, ...HW })
  assert.ok(r.done)
  assert.ok(Math.abs(r.offCenter) < 0.3)
  assert.equal(r.swings, 12)
  assert.equal(r1(r.worst), 4.7)
  // Too much I throws the robot off
  assert.equal(lostIn({ p: 20, i: 30, ...HW }), "the first bend")
  assert.equal(lostIn({ p: 20, i: 20, ...HW }), "the last straight")
})

test("D calms the swings, can't fix a steady error, and too much of it costs", () => {
  const pid = M.run({ p: 20, i: 10, d: 4, ...HW })
  assert.ok(pid.done)
  assert.equal(pid.swings, 4)
  assert.equal(r1(pid.worst), 3.8)
  assert.ok(Math.abs(pid.offCenter) < 0.2)
  // P and D with no I: calm, and still off to one side by the pull over the gain
  const pd = M.run({ p: 20, d: 4, ...HW })
  assert.equal(pd.swings, 4)
  assert.equal(Math.abs(Number(pd.offCenter.toFixed(2))), 1.25)
  assert.equal(r1(M.run({ p: 20, i: 10, d: 8, ...HW }).worst), 4.3)
  assert.equal(r1(M.run({ p: 20, i: 10, d: 6, ...HW }).worst), 3.7)
})

test("a tuned robot at speed: P 40, I 20, D 4 holds the line at 30 cm/s where P 20 alone loses it", () => {
  assert.equal(lostIn({ p: 20, speed: 30, ...HW }), "the hairpin")
  const r = M.run({ p: 40, i: 20, d: 4, speed: 30, ...HW })
  assert.ok(r.done)
  assert.equal(r1(r.time), 12.5)
  assert.equal(r1(r.worst), 4.1)
})

test("a run that starts beside the line finds it", () => {
  const r = M.run({ p: 20, start: 5 })
  assert.ok(r.done)
  assert.equal(r1(r.worst), 5)
})

test("a change made while driving leaves what came before as it was", () => {
  const plain = M.run({ p: 20, speed: 20 });
  const changed = M.run({ p: 20, speed: 20, changes: [{ t: 2, nudge: 3 }] });
  const before = (r) => r.samples.filter((s) => s.t < 2);
  assert.deepEqual(before(changed), before(plain));
  assert.ok(changed.worst >= 2.5, "the nudge shows as error");
});
