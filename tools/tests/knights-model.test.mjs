import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

const load = (sim, name) => vm.runInNewContext(`${readFileSync(new URL(`../../content/sims/${sim}/model.js`, import.meta.url), "utf8")}; ${name}`)
const M = load("knights", "KnightsModel")

test("each step's puzzle has the number of answers the lesson says", () => {
  const found = (says) => [...M.solutions(says)]
  assert.deepEqual(found(["me-knight"]), [0, 1])
  assert.deepEqual(found(["me-knave"]), [])
  assert.deepEqual(found(["all-knights", "ann-knave"]), [1]) // Ann a knave, Ben a knight
  assert.deepEqual(found(["all-knaves", "one-knight", "ann-knight"]), [2]) // only Ben is a knight
})
