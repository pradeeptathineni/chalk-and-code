// tools/tests/photon-gate-model.test.mjs - The photon gate shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/photon-gate/model.js"
const M = globalThis.PhotonGate
const near = (a, b, by = 0.005) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)

test("a packet's energy is 1240 over its wavelength: the lesson's four values", () => {
  near(M.energy(620), 2)
  near(M.energy(400), 3.1)
  near(M.energy(310), 4)
  near(M.energy(248), 5)
  assert.ok(M.energy(200) > M.energy(700))
})

test("brightness never frees an electron by itself: below the needed energy nothing leaves at any brightness", () => {
  for (const metal of Object.keys(M.METALS)) for (let nm = 200; nm <= 700; nm += 10) for (let bright = 0; bright <= 10; bright++) {
    const out = M.out({ metal, nm, bright })
    assert.equal(out, M.energy(nm) > M.METALS[metal].needs ? bright : 0)
  }
})

test("what leaves depends on the color only: more packets free more electrons, each with the same most energy", () => {
  near(M.left("na", 400), 0.8)
  assert.equal(M.left("na", 620), 0)
  assert.equal(M.out({ metal: "na", nm: 400, bright: 3 }), 3)
  assert.equal(M.out({ metal: "na", nm: 400, bright: 9 }), 9)
  near(M.left("zn", 250), 0.66)
  assert.equal(M.out({ metal: "zn", nm: 400, bright: 10 }), 0)
})

test("the last slider setting that frees electrons: 530 nm for sodium, 280 for zinc, 260 for copper", () => {
  const last = (metal) => { let found = 0; for (let nm = 200; nm <= 700; nm += 10) if (M.frees(metal, nm)) found = nm; return found }
  assert.deepEqual(["na", "zn", "cu"].map(last), [530, 280, 260])
  near(M.longest("na"), 539, 0.5)
  near(M.longest("zn"), 288, 0.5)
  near(M.longest("cu"), 264, 0.5)
})

test("each wavelength has an everyday name", () => {
  assert.deepEqual([250, 420, 470, 530, 580, 600, 620, 700].map(M.band), ["ultraviolet", "violet", "blue", "green", "yellow", "orange", "red", "red"])
})
