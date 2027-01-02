import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

const load = (sim, name) => vm.runInNewContext(`${readFileSync(new URL(`../../content/sims/${sim}/model.js`, import.meta.url), "utf8")}; ${name}`)

test("every stack waiting for an event runs, and a stack with no event never does", () => {
  const M = load("event-scripts", "EventsModel")
  const all = M.STACKS.map((s) => s.id)
  assert.deepEqual([...M.runs("space", all)], ["jump", "sound"])
  assert.equal(["flag", "space", "click"].some((e) => M.runs(e, all).includes("loose")), false)
})

test("the lesson's sums have the fewest jumps they should", () => {
  const M = load("number-jumps", "JumpsModel")
  const best = [...M.PROBLEMS.map((p) => M.fewest(p.to - p.from, p.sizes))]
  assert.deepEqual(best, [7, 4, 6, 2])
})

test("rounding up never says you have enough when you don't", () => {
  const M = load("dot-guess", "GuessCountModel")
  for (const basket of M.BASKETS) assert.ok(M.estimate(basket, "up") * 100 >= M.total(basket))
  assert.equal(M.total(M.BASKETS[0]), 2090)
  assert.equal(M.estimate(M.BASKETS[0], "down"), 19)
  assert.equal(M.dots(63).length, 63)
})
