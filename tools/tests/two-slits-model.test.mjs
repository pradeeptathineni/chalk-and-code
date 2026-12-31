// tools/tests/two-slits-model.test.mjs - The two-slit simulation shows only what its model works out: each number is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/two-slits/model.js"
const S = globalThis.TwoSlitsModel
const near = (a, b, within = 1e-9) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`)

test("on the middle line the two paths are equal and the waves add", () => {
  const m = S.meet(4, 2, 30, 0)
  near(m.differ, 0)
  assert.equal(m.kind, "add")
  near(S.bright(4, 2, 30, 0), 1)
})

test("the lesson's tank: 10 cm and 13 cm from the openings, wavelength 2 cm, is one and a half waves and calm", () => {
  // A point 10 from the top opening and 13 from the bottom one, for openings 4 apart: found by geometry
  // x^2 + (y - 2)^2 = 100 and x^2 + (y + 2)^2 = 169 give y = 69 / 8
  const y = 69 / 8
  const x = Math.sqrt(100 - (y - 2) ** 2)
  const m = S.meet(4, 2, x, y)
  near(m.top, 10, 1e-9)
  near(m.bottom, 13, 1e-9)
  near(m.waves, 1.5, 1e-9)
  assert.equal(m.kind, "cancel")
  near(S.bright(4, 2, x, y), 0, 1e-9)
})

test("a path difference of whole wavelengths adds, of a half cancels, and in between is in between", () => {
  // Points on the far screen chosen by their path difference
  const at = (waves) => {
    // Walk up the screen until the path difference reaches the wanted number of wavelengths
    let y = 0
    while (S.paths(4, 60, y).differ < waves * 2) y += 0.0005
    return y
  }
  assert.equal(S.meet(4, 2, 60, at(1)).kind, "add")
  assert.equal(S.meet(4, 2, 60, at(0.5)).kind, "cancel")
  assert.equal(S.meet(4, 2, 60, at(0.25)).kind, "between")
  near(S.bright(4, 2, 60, at(0.25)), 0.5, 0.01)
})

test("one opening alone lights the screen evenly, a quarter as bright as two in step", () => {
  for (const y of [0, 3, 9, 20]) assert.equal(S.bright(4, 2, 60, y, false), 0.25)
  // Height: one wave swings between -1 and 1, two in step between -2 and 2
  near(S.height(4, 2, 30, 0, 15.0, true), 2 * S.height(4, 2, 30, 0, 15.0, false))
})

test("band spacing is wavelength times screen distance over gap, and agrees with the exact paths", () => {
  // Light: 600 nm, slits 0.25 mm apart, screen 2 m away, all in millimeters
  const step = S.spacing(0.0006, 2000, 0.25)
  near(step, 4.8, 1e-9)
  // The exact path difference one band out is one wavelength, to better than a tenth of a percent
  near(S.paths(0.25, 2000, step).differ / 0.0006, 1, 0.001)
  // Halfway to the first band it is dark
  near(S.bright(0.25, 0.0006, 2000, step / 2), 0, 1e-4)
  near(S.bright(0.25, 0.0006, 2000, step), 1, 1e-4)
})

test("the numbers the lessons state", () => {
  near(S.wavelengthFrom(4.8, 2000, 0.25), 0.0006, 1e-12) // worked example: 600 nm
  near(S.wavelengthFrom(1.35, 1500, 0.5), 0.00045, 1e-12) // your turn: 450 nm
  near(S.spacing(0.00065, 3000, 0.3), 6.5, 1e-9) // practice: red pointer
  near(S.spacing(0.00045, 3000, 0.3), 4.5, 1e-9) // practice: blue
  near(S.wavelengthFrom(5.2, 2000, 0.2), 0.00052, 1e-12) // practice: 520 nm, green
  near(S.spacing(0.0005, 1000, 0.1), 5, 1e-9) // practice: halving the gap doubles the spacing
  near(S.spacing(0.0005, 1000, 0.2), 2.5, 1e-9)
  assert.equal(S.nameOf(600), "orange")
  assert.equal(S.nameOf(450), "blue")
  assert.equal(S.nameOf(520), "green")
  assert.equal(S.nameOf(650), "red")
})

test("bands sit evenly either side of the middle", () => {
  const b = S.bands(0.0006, 2000, 0.25, 10)
  assert.deepEqual(b.map((v) => Math.round(v * 10) / 10), [-9.6, -4.8, 0, 4.8, 9.6])
})

test("mystery lamps are visible light, and each gives a spacing the ruler can read", () => {
  for (const lamp of S.mystery) {
    assert.ok(lamp.nm >= 400 && lamp.nm <= 700)
    const step = S.spacing(lamp.nm / 1e6, 2000, 0.2)
    assert.ok(step > 3 && step < 8, `${lamp.name}: ${step} mm`)
    S.color(lamp.nm).forEach((part) => assert.ok(part >= 0 && part <= 255))
  }
})

test("colors: red is red, green is green, violet is dim at the edge", () => {
  const [r, g, b] = S.color(650)
  assert.ok(r > 200 && g < 30 && b < 30)
  const green = S.color(532)
  assert.ok(green[1] > 200 && green[2] < 30)
  assert.ok(Math.max(...S.color(385)) < 150)
})
