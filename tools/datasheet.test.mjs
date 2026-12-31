// tools/datasheet.test.mjs - Checks the two sheets and their sums in content/sims/datasheet.
//
// Run from the repository root:  node --test tools/datasheet.test.mjs
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

const source = readFileSync(new URL("../content/sims/datasheet/sheet.js", import.meta.url), "utf8")
const S = vm.runInNewContext(`${source}; Sheet`)

test("each sheet numbers every pin once, with supply on the last pin and ground on the last pin of the first side", () => {
  for (const [key, count] of [["register", 20], ["counter", 16]]) {
    const pins = S.SHEETS[key].pins
    assert.deepEqual(Array.from(pins, (pin) => pin.n), Array.from({ length: count }, (_, i) => i + 1), key)
    assert.equal(pins[count - 1].name, "VCC")
    assert.equal(pins[count / 2 - 1].name, "GND")
    assert.equal(new Set(pins.map((pin) => pin.name)).size, count)
  }
})

test("every function table row has a cell for every column, and every timing row a number for every voltage", () => {
  for (const sheet of Object.values(S.SHEETS)) {
    for (const row of sheet.table.rows) assert.equal(row.length, sheet.table.head.length)
    for (const row of sheet.timing) assert.equal(row.ns.length, S.VOLTS.length)
    assert.equal(sheet.fastest.length, S.VOLTS.length)
    // Slower on a lower voltage, never faster
    for (const row of sheet.timing) assert.ok(row.ns[0] >= row.ns[1] && row.ns[1] >= row.ns[2], row.name)
  }
})

test("a number is read off by part, row and voltage", () => {
  assert.equal(S.time("register", "setup", 4.5), 12)
  assert.equal(S.time("register", "delay", 2), 150)
  assert.equal(S.time("counter", "load", 6), 17)
})

test("a bit is promised only when D is steady through setup and hold", () => {
  assert.equal(S.caught("register", 4.5, 12, 5).ok, true)
  assert.equal(S.caught("register", 4.5, 11, 5).ok, false)
  assert.match(S.caught("register", 4.5, 11, 5).words, /settled only 11 ns before the rise, and the sheet asks for at least 12 ns/)
  assert.equal(S.caught("register", 4.5, 20, 4).ok, false)
  assert.match(S.caught("register", 4.5, 20, 4).words, /at least 5 ns of hold/)
  assert.equal(S.caught("register", 2, 20, 5).ok, false) // the same timing fails on a low supply
  assert.equal(S.caught("counter", 4.5, 16, 0).ok, true)
})

test("the clock between two parts can go no faster than delay plus setup", () => {
  const fine = S.chain("register", 4.5, 50)
  assert.deepEqual([fine.ok, fine.needs, fine.spare], [true, 42, 8])
  assert.equal(S.chain("register", 4.5, 42).ok, true)
  const fast = S.chain("register", 4.5, 40)
  assert.equal(fast.ok, false)
  assert.match(fast.words, /42 ns in all\. You gave 40 ns, which is 2 ns short/)
  assert.equal(S.chain("register", 2, 200).ok, false) // 150 + 60 = 210
  assert.equal(S.chain("counter", 6, 46).ok, true) // 32 + 14 = 46
  assert.equal(Math.round(S.chain("register", 4.5, 50).top), 24)
})

test("a gap between ticks is said as a rate", () => {
  assert.equal(S.rate(50), "20 MHz")
  assert.equal(S.rate(42), "24 MHz")
  assert.equal(S.rate(210), "4.8 MHz")
})
