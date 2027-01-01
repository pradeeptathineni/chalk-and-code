// tools/tests/two-way-model.test.mjs - The two-way table shows only what its model works out: every number the lesson quotes is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/two-way/model.js"
const M = globalThis.TwoWay
const table = (c, show) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => M.cell(c, i, j, show)))

test("the school table in all four views", () => {
  const c = M.set("walk").counts
  assert.deepEqual(table(c, "counts"), [["12", "8", "20"], ["30", "50", "80"], ["42", "58", "100"]])
  assert.deepEqual(table(c, "row"), [["60%", "40%", "100%"], ["37.5%", "62.5%", "100%"], ["42%", "58%", "100%"]])
  assert.deepEqual(table(c, "column"), [["28.6%", "13.8%", "20%"], ["71.4%", "86.2%", "80%"], ["100%", "100%", "100%"]])
  assert.deepEqual(table(c, "all"), [["12%", "8%", "20%"], ["30%", "50%", "80%"], ["42%", "58%", "100%"]])
})

test("equal shares where nothing goes together, and unequal where something does", () => {
  const rows = (k) => [0, 1].map((i) => M.cell(M.set(k).counts, i, 0, "row"))
  assert.deepEqual(rows("hand"), ["30%", "30%"])
  assert.deepEqual(rows("test"), ["90%", "45%"])
})

test("the lesson's own tables", () => {
  const rows = (c) => [0, 1].map((i) => M.cell(c, i, 0, "row"))
  assert.deepEqual(rows([[9, 51], [12, 28]]), ["15%", "30%"])
  assert.deepEqual(rows([[27, 18], [22, 33]]), ["60%", "40%"])
})
