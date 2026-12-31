// tools/tests/diode-lab-model.test.mjs - The diode lab shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/diode-lab/model.js"
const M = globalThis.DiodeLab
const near = (a, b, by = 0.005) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)

test("each kind passes 1 mA with its knee voltage across it, and every 0.05 V more multiplies the current by about 2.7", () => {
  for (const [kind, { knee }] of Object.entries(M.KINDS)) {
    near(M.current(kind, knee), 1, 0.01)
    near(M.current(kind, knee + 0.05) / M.current(kind, knee), Math.E, 0.02)
  }
  assert.deepEqual(Object.values(M.KINDS).map((k) => k.knee), [0.6, 0.25, 1.8, 2.9])
})

test("the diode's share and the resistor's share always add up to the battery, and Ohm's law holds for the resistor", () => {
  for (const kind of Object.keys(M.KINDS)) for (let battery = -6; battery <= 6; battery += 0.1) {
    const s = M.share(kind, battery)
    near(s.diode + s.resistor, battery, 1e-9)
    near(s.resistor, (s.mA * M.RESISTOR) / 1000, 1e-12)
  }
})

test("the lesson's worked example: silicon across 3 V keeps 0.76 V, the resistor gets 2.24 V, and 22.4 mA flows", () => {
  const s = M.share("si", 3)
  near(s.diode, 0.76)
  near(s.resistor, 2.24)
  near(s.mA, 22.4, 0.05)
  assert.equal(M.state("si", 3), "conducting")
})

test("backward, the diode keeps the whole battery and only a leak flows, millions of times smaller", () => {
  const s = M.share("si", -6)
  near(s.diode, -6, 1e-6)
  assert.ok(Math.abs(s.mA) < 1e-5 && M.share("si", 3).mA / Math.abs(s.mA) > 1e6)
  assert.equal(M.state("si", -6), "blocking")
  assert.equal(M.state("ge", -6), "blocking")
})

test("the empty layer closes at the knee and widens backward", () => {
  for (const kind of Object.keys(M.KINDS)) {
    assert.equal(M.layer(kind, 0), 1)
    assert.equal(M.layer(kind, M.KINDS[kind].knee), 0)
    assert.ok(M.layer(kind, -6) > M.layer(kind, -3) && M.layer(kind, -3) > 1)
    assert.ok(M.layer(kind, 0.1) < 1)
  }
})

test("what the lesson's tasks find: silicon's readout reaches 1.00 mA at 0.7 V of battery; germanium beats it at 0.5 V; blue needs more than red", () => {
  assert.ok(M.share("si", 0.6).mA < 0.5 && M.share("si", 0.8).mA > 1)
  assert.ok(M.share("ge", 0.5).mA > 10 * M.share("si", 0.5).mA)
  const first = (kind) => { for (let tenths = 0; tenths <= 60; tenths++) if (M.share(kind, tenths / 10).mA >= 0.995) return tenths / 10 }
  assert.equal(first("si"), 0.7)
  assert.equal(first("red"), 1.9)
  assert.equal(first("blue"), 3)
  assert.ok(M.glow("red", 1.5) < 0.01 && M.glow("red", 3) > 0.4 && M.glow("si", 3) === 0)
})

test("a swinging source: only upward halves reach the resistor, and a small swing loses most of itself at a silicon diode", () => {
  const wave = M.wave("si", 1)
  assert.ok(wave.every((pt) => pt.out >= -1e-6 && pt.out <= Math.max(0, pt.source)))
  near(M.peak("si", 1), 0.34)
  near(M.peak("ge", 1), 0.66)
  near(M.peak("si", 3), 2.24)
  assert.ok(M.peak("si", 0.3) < 0.001 && M.peak("ge", 0.3) > 0.05)
})
