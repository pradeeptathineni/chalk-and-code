// tools/logic-map.test.mjs - Checks the rules behind the logic map simulation against plain logic.
// Run: node --test tools/logic-map.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

// rules.js is a plain page script, so load it the way a page does and take its one global
const source = readFileSync(new URL("../content/sims/logic-map/rules.js", import.meta.url), "utf8")
const m = vm.runInNewContext(`${source}; LogicMap`)
const plain = (x) => JSON.parse(JSON.stringify(x))

// Every table of n inputs, as a list of outputs
function* tables(n) {
  const rows = 1 << n
  for (let k = 0; k < 1 << rows; k++) yield [...Array(rows).keys()].map((r) => (k >> r) & 1)
}

test("the circuit read off a table matches the table, for every table of 2 and 3 inputs", () => {
  for (const n of [2, 3]) {
    for (const outputs of tables(n)) {
      const terms = m.termsOfTable(outputs, n)
      assert.equal(terms.length, outputs.filter(Boolean).length)
      outputs.forEach((q, r) => assert.equal(m.circuitIs(terms, r, n), q))
    }
  }
})

test("rows are numbered with A as the slowest input", () => {
  assert.equal(m.rowText(5, 3), "101")
  assert.deepEqual([m.bitOf(5, 0, 3), m.bitOf(5, 1, 3), m.bitOf(5, 2, 3)], [1, 0, 1])
  assert.equal(m.termText(m.termOfRow(5, 3)), "A AND NOT B AND C")
})

test("words for a circuit", () => {
  assert.equal(m.circuitText([]), "0")
  assert.equal(m.circuitText([[null, null, null]]), "1")
  assert.equal(m.circuitText([[1, 1, null], [null, 1, 1]]), "(A AND B) OR (B AND C)")
  assert.equal(m.circuitText([[1, null, null], [null, 0, 1]]), "A OR (NOT B AND C)")
})

test("gate counts: NOT gates are shared, a one-input term needs no AND, one term needs no OR", () => {
  // Two of three, read off the table: rows 011, 101, 110, 111
  const vote = m.termsOfTable(m.TABLES.vote.outputs, 3)
  assert.deepEqual(plain(m.gatesOf(vote)), { not: 3, and: 4, or: 1, all: 8 })
  assert.deepEqual(plain(m.gatesOf(m.smallest(m.TABLES.vote.outputs, 3))), { not: 0, and: 3, or: 1, all: 4 })
  assert.deepEqual(plain(m.gatesOf([[1, null, null]])), { not: 0, and: 0, or: 0, all: 0 })
  assert.deepEqual(plain(m.gatesOf([[0, null, null]])), { not: 1, and: 0, or: 0, all: 1 })
})

test("neighbors on the map differ in exactly one input, around the edges too", () => {
  for (const n of [2, 3, 4]) {
    const { rows, cols } = m.mapShape(n)
    const seen = new Set()
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const here = m.rowAt(y, x, n)
        seen.add(here)
        assert.deepEqual(plain(m.cellOf(here, n)), { y, x })
        const right = m.rowAt(y, (x + 1) % cols, n)
        const below = m.rowAt((y + 1) % rows, x, n)
        const bits = (a, b) => (a ^ b).toString(2).replace(/0/g, "").length
        if (cols > 1) assert.equal(bits(here, right), 1)
        if (rows > 1) assert.equal(bits(here, below), 1)
      }
    }
    assert.equal(seen.size, 1 << n)
  }
  assert.deepEqual(plain(m.mapLabels(4)), { side: ["00", "01", "11", "10"], top: ["00", "01", "11", "10"] })
  assert.deepEqual(plain(m.mapLabels(3)), { side: ["0", "1"], top: ["00", "01", "11", "10"] })
})

test("a block is a rectangle on the map, and only a rectangle", () => {
  // Every rectangle of power-of-two sides, wrapping included, is a block
  for (const n of [3, 4]) {
    const { rows, cols } = m.mapShape(n)
    for (const h of [1, 2, 4].filter((k) => k <= rows)) {
      for (const w of [1, 2, 4].filter((k) => k <= cols)) {
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const cells = []
            for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push(m.rowAt((y + dy) % rows, (x + dx) % cols, n))
            const term = m.blockTerm(cells, n)
            assert.ok(term, `${h} by ${w} at ${y},${x} with ${n} inputs`)
            assert.equal(m.sizeOf(term), n - Math.log2(h * w))
            assert.deepEqual(plain(m.rowsOfTerm(term, n)).sort(), [...new Set(cells)].sort())
          }
        }
      }
    }
  }
  // Three in a row, an L, and two cells on a diagonal are not
  assert.equal(m.blockTerm([m.rowAt(0, 0, 4), m.rowAt(0, 1, 4), m.rowAt(0, 2, 4)], 4), null)
  assert.equal(m.blockTerm([m.rowAt(0, 0, 4), m.rowAt(0, 1, 4), m.rowAt(1, 0, 4), m.rowAt(2, 0, 4)], 4), null)
  assert.equal(m.blockTerm([m.rowAt(0, 0, 3), m.rowAt(1, 1, 3)], 3), null)
  // Four corners of the four-input map wrap both ways into one block: NOT B AND NOT D
  const corners = [m.rowAt(0, 0, 4), m.rowAt(0, 3, 4), m.rowAt(3, 0, 4), m.rowAt(3, 3, 4)]
  assert.equal(m.termText(m.blockTerm(corners, 4)), "NOT B AND NOT D")
})

test("judging a circle gives the reason it fails", () => {
  const vote = m.TABLES.vote.outputs
  assert.match(m.judgeBlock([], vote, 3).why, /Pick/)
  assert.match(m.judgeBlock([0b011, 0b010], vote, 3).why, /holds a 0/)
  assert.match(m.judgeBlock([0b011, 0b101, 0b111], vote, 3).why, /holds 3/)
  assert.match(m.judgeBlock([0b011, 0b101], vote, 3).why, /rectangle/)
  assert.equal(m.termText(m.judgeBlock([0b011, 0b111], vote, 3).term), "B AND C")
})

test("the smallest circuit matches its table and nothing smaller does, for every table of 3 inputs", () => {
  // Every block there is on three inputs: each input 0, 1 or unused
  const all = []
  for (const a of [0, 1, null]) for (const b of [0, 1, null]) for (const c of [0, 1, null]) all.push([a, b, c])
  for (const outputs of tables(3)) {
    const best = m.smallest(outputs, 3)
    outputs.forEach((q, r) => assert.equal(m.circuitIs(best, r, 3), q))
    // No list of fewer terms gives this table
    const fits = all.filter((t) => m.rowsOfTerm(t, 3).every((r) => outputs[r]))
    const gives = (terms) => outputs.every((q, r) => m.circuitIs(terms, r, 3) === q)
    const anyOf = (count, from, pick) => {
      if (pick.length === count) return gives(pick)
      for (let i = from; i < fits.length; i++) if (anyOf(count, i + 1, [...pick, fits[i]])) return true
      return false
    }
    for (let fewer = 0; fewer < best.length; fewer++) assert.equal(anyOf(fewer, 0, []), false, outputs.join(""))
  }
})

test("the smallest circuit matches its table for a spread of 4-input tables", () => {
  let seed = 7
  const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff)
  for (let k = 0; k < 400; k++) {
    const outputs = [...Array(16).keys()].map(() => (next() >> 8) & 1)
    const best = m.smallest(outputs, 4)
    outputs.forEach((q, r) => assert.equal(m.circuitIs(best, r, 4), q))
    assert.ok(best.length <= outputs.filter(Boolean).length)
  }
})

test("the starting tables and the numbers the lessons state", () => {
  const text = (key) => m.circuitText(m.smallest(m.TABLES[key].outputs, m.TABLES[key].inputs))
  assert.equal(text("vote"), "(A AND B) OR (A AND C) OR (B AND C)")
  assert.equal(text("chime"), "(A AND B) OR (A AND NOT C)")
  assert.equal(text("fan"), "A OR (B AND NOT C)")
  assert.equal(text("corners"), "NOT B AND NOT D")
  // Odd count: no two 1s touch, so the smallest circuit is the one read off the table
  assert.equal(m.smallest(m.TABLES.checker.outputs, 3).length, 4)
  assert.equal(m.gatesOf(m.termsOfTable(m.TABLES.fan.outputs, 4)).all, 15)
  assert.equal(m.gatesOf(m.smallest(m.TABLES.fan.outputs, 4)).all, 3)
  assert.equal(m.gatesOf(m.termsOfTable(m.TABLES.chime.outputs, 3)).all, 6)
  assert.equal(m.gatesOf(m.smallest(m.TABLES.chime.outputs, 3)).all, 4)
})

test("judging a map: missed 1s, right but not smallest, and smallest", () => {
  const vote = m.TABLES.vote.outputs
  assert.match(m.judgeMap([], vote, 3).say, /Circle every 1/)
  assert.match(m.judgeMap([[null, 1, 1]], vote, 3).say, /2 1s are still outside/)
  const singles = m.termsOfTable(vote, 3)
  const four = m.judgeMap(singles, vote, 3)
  assert.equal(four.done, true)
  assert.equal(four.smallest, false)
  assert.match(four.say, /3 circles; you used 4/)
  // Three circles, but one is a single cell that could be a pair
  const lazy = m.judgeMap([[null, 1, 1], [1, null, 1], [1, 1, 0]], vote, 3)
  assert.equal(lazy.done, true)
  assert.equal(lazy.smallest, false)
  assert.match(lazy.say, /can grow/)
  const best = m.judgeMap([[null, 1, 1], [1, null, 1], [1, 1, null]], vote, 3)
  assert.equal(best.smallest, true)
  assert.match(best.say, /no circuit of this kind is smaller: 4 gates/)
  assert.match(m.judgeMap([], [0, 0, 0, 0], 2).say, /nothing to circle/)
})

test("the rules: which pairs are the same circuit and which only look it", () => {
  const breaks = Object.fromEntries(m.RULES.map((r) => [r.id, plain(m.ruleBreaks(r))]))
  for (const id of ["demorgan-and", "demorgan-or", "double-not", "swallow", "share", "either-way"]) assert.deepEqual(breaks[id], [], id)
  // NOT (A AND B) against NOT A AND NOT B: they differ when exactly one input is 1
  assert.deepEqual(breaks.tempting, [1, 2])
  // A OR (B AND C) against (A OR B) AND C: rows 100 and 110
  assert.deepEqual(breaks["wrong-share"], [4, 6])
  assert.deepEqual(plain(m.ruleRow(m.RULES[0], 3)), { ins: [1, 1], left: 0, right: 0, same: true })
})
