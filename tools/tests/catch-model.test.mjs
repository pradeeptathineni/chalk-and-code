import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

const source = readFileSync(new URL("../../content/sims/catch-game/model.js", import.meta.url), "utf8")
const M = vm.runInNewContext(`${source}; CatchModel`)
const play = (rules, game = M.start()) => { for (let n = 0; n < 200 && !game.last; n++) game = M.tick(game, { fall: 5, check: true, keep: "change", miss: false, ...rules }, () => 0.5); return game }

test("a bowl under the apple catches it, and only while the touch block is there", () => {
  assert.equal(play({}).score, 1)
  assert.equal(play({ check: false }).last, "missed")
})

test("change adds, set replaces, a miss can cost, and the flag keeps the score without set to 0", () => {
  assert.equal(play({}, M.start(4)).score, 5)
  assert.equal(play({ keep: "set" }, M.start(4)).score, 1)
  assert.equal(play({ miss: true }, M.move(M.start(), 200)).score, -1)
  assert.equal(M.flag(M.start(4), false).score, 4)
  assert.equal(M.flag(M.start(4), true).score, 0)
})
