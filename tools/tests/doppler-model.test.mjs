// tools/tests/doppler-model.test.mjs - The doppler simulation shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/doppler/model.js"
const M = globalThis.Doppler
const near = (a, b, by = 0.05) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)
const set = (speed, pitch = 400) => ({ speed, pitch })

test("the pitches the lesson quotes, ahead and behind", () => {
  near(M.ahead(set(0)), 400)
  near(M.behind(set(0)), 400)
  near(M.ahead(set(100)), 566.7)
  near(M.behind(set(100)), 309.1)
  near(M.ahead(set(170)), 800)
  near(M.behind(set(170)), 266.7)
  near(M.ahead(set(30, 680)), 745.8)
  near(M.behind(set(30, 680)), 624.9)
  near(M.ahead(set(20, 510)), 541.9)
  near(M.behind(set(20, 510)), 481.7)
  near(M.behind(set(340)), 200)
  assert.equal(M.ahead(set(340)), null)
  assert.equal(M.ahead(set(400)), null)
})

test("the waves are squeezed ahead and stretched behind, and pitch times wavelength is always the speed of sound", () => {
  near(M.waveAhead(set(0)), 0.85, 0.001)
  near(M.waveAhead(set(100)), 0.6, 0.001)
  near(M.waveBehind(set(100)), 1.1, 0.001)
  for (let v = 0; v < 340; v += 10) for (const f of [200, 400, 800]) {
    near(M.ahead(set(v, f)) * M.waveAhead(set(v, f)), 340, 1e-6)
    near(M.behind(set(v, f)) * M.waveBehind(set(v, f)), 340, 1e-6)
  }
})

test("rings ahead of the source sit closer together than rings behind, by the same share as the pitches", () => {
  const s = set(100)
  const r = M.rings(s, 3)
  const [a, b] = [r[5], r[6]]
  const front = a.x + a.reach - (b.x + b.reach)
  const back = b.x - b.reach - (a.x - a.reach)
  near(front, M.WAVES * M.waveAhead(s), 1e-6)
  near(back, M.WAVES * M.waveBehind(s), 1e-6)
  assert.equal(M.rings(s, 0).length, 1)
  assert.equal(M.rings(set(0), 1).every((ring) => ring.x === M.PATH.parked), true)
})

test("the listener hears nothing until the first sound arrives, then a pitch that slides from near the ahead value to near the behind value", () => {
  const s = set(100)
  assert.deepEqual(M.heard(s, 0.5), [])
  const first = M.heard(s, 1.6)[0]
  assert.ok(first > 540 && first < M.ahead(s), `${first}`)
  let last = Infinity
  for (let t = 1.6; t <= 10; t += 0.1) {
    const [now] = M.heard(s, t)
    assert.ok(now <= last + 1e-9, `rose at ${t}`)
    last = now
  }
  assert.ok(last < 315 && last > M.behind(s), `${last}`)
})

test("the sound sent as the source passes beside the listener arrives at the true pitch, a little late", () => {
  const s = set(100)
  const beside = (M.LISTENER.x - M.PATH.from) / 100
  near(M.heard(s, beside + M.LISTENER.off / M.SOUND)[0], 400, 1e-6)
  assert.ok(M.heard(s, beside)[0] > 400)
})

test("a parked source is heard at its own pitch once the sound has crossed the gap", () => {
  const s = set(0, 500)
  const wait = Math.hypot(M.LISTENER.x - M.PATH.parked, M.LISTENER.off) / M.SOUND
  assert.deepEqual(M.heard(s, wait - 0.05), [])
  near(M.heard(s, wait + 0.05)[0], 500, 1e-6)
})

test("faster than sound: silence until the cone passes, then two sounds at once", () => {
  const s = set(400)
  const beside = (M.LISTENER.x - M.PATH.from) / 400
  assert.deepEqual(M.heard(s, beside), [])
  // The cone reaches the listener when the source is off·√(v²−c²)/c past them
  const boom = beside + (M.LISTENER.off * Math.sqrt(400 ** 2 - 340 ** 2)) / 340 / 400
  assert.deepEqual(M.heard(s, boom - 0.02), [])
  assert.equal(M.heard(s, boom + 0.05).length, 2)
})

test("a source that has reached the end goes quiet once its last sound has passed the listener", () => {
  const s = set(200)
  const end = M.crossing(s)
  assert.equal(M.heard(s, end + 1).length, 1)
  assert.deepEqual(M.heard(s, end + Math.hypot(500, 110) / 340 + 0.1), [])
})
