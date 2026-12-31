// tools/tests/hex-digits-model.test.mjs - The hex digits simulation shows only what its model works out: each number is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/hex-digits/model.js"
const H = globalThis.HexDigits

test("every byte's two digits agree with JavaScript's own base 16", () => {
  for (let n = 0; n < 256; n++) {
    assert.equal(H.hex(n), n.toString(16).toUpperCase().padStart(2, "0"))
    assert.equal(H.fromHex(H.hex(n)), n)
    assert.equal(parseInt(H.bits(n), 2), n)
    assert.equal(H.bits(n), H.nibble(n >> 4) + H.nibble(n & 15))
  }
})

test("the sixteen digits and their bits", () => {
  assert.equal(H.table.length, 16)
  assert.deepEqual(H.table[10], { digit: "A", bits: "1010", value: 10 })
  assert.deepEqual(H.table[15], { digit: "F", bits: "1111", value: 15 })
  assert.equal(H.value("c"), 12)
})

test("the numbers the lessons use", () => {
  assert.equal(H.hex(0b10110100), "B4")
  assert.equal(H.fromHex("2A"), 42)
  assert.equal(H.sum(42), "2 × 16 + 10 = 42")
  assert.equal(H.bits(H.fromHex("7C")), "01111100")
  assert.equal(H.fromHex("7C"), 124)
  assert.equal(H.hex(0b11100101), "E5")
  assert.equal(H.fromHex("E5"), 229)
  assert.equal(H.hex(0b00011100), "1C")
  assert.equal(H.hex(200), "C8")
  assert.equal(H.fromHex("FF"), 255)
  assert.equal(H.fromHex("10"), 16)
  assert.equal(H.hex(H.step(0x9f, 1)), "A0")
  assert.equal(H.hex(H.step(0x0f, 1)), "10")
})

test("a bit flips in its own place, and counting goes around at the ends", () => {
  assert.equal(H.flip(0, 7), 128)
  assert.equal(H.flip(0, 0), 1)
  assert.equal(H.flip(255, 4), 239)
  assert.equal(H.step(255, 1), 0)
  assert.equal(H.step(0, -1), 255)
  assert.equal(H.step(9, 1), 10)
})

test("the first target is 3E, and no target comes twice", () => {
  assert.equal(H.hex(H.targets[0]), "3E")
  assert.equal(new Set(H.targets).size, H.targets.length)
})

test("a color's code is its three bytes side by side", () => {
  assert.equal(H.code(255, 0, 0), "#FF0000")
  assert.equal(H.code(51, 102, 204), "#3366CC")
  assert.deepEqual(H.parse("#3366CC"), { r: 51, g: 102, b: 204 })
  assert.deepEqual(H.parse("#FF9900"), { r: 255, g: 153, b: 0 })
  assert.deepEqual(H.parse("#808080"), { r: 128, g: 128, b: 128 })
  assert.deepEqual(H.parse("#F00000"), { r: 240, g: 0, b: 0 })
  assert.equal(H.colors, 16777216)
})

test("a digit moves by one and stops at 0 and F", () => {
  assert.equal(H.nudge("#000000", 0, 1), "#100000")
  assert.equal(H.nudge("#F00000", 0, 1), "#F00000")
  assert.equal(H.nudge("#000000", 5, -1), "#000000")
  assert.equal(H.nudge("#12AB9F", 3, 1), "#12AC9F")
  assert.deepEqual(H.digits("#12AB9F"), [1, 2, 10, 11, 9, 15])
})

test("every mystery color can be reached, and the notes say which way to go", () => {
  for (const m of H.mysteries) {
    assert.match(m, /^#[0-9A-F]{6}$/)
    let mine = "#000000"
    H.digits(m).forEach((d, place) => {
      for (let i = 0; i < d; i++) mine = H.nudge(mine, place, 1)
    })
    assert.equal(mine, m)
    assert.equal(H.compare(mine, m).same, true)
  }
  assert.deepEqual(H.compare("#000000", "#FF9900"), { r: "too low", g: "too low", b: "a match", same: false })
  assert.deepEqual(H.compare("#FFFFFF", "#3366CC"), { r: "too high", g: "too high", b: "too high", same: false })
})
