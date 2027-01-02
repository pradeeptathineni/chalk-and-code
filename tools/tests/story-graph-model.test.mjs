// tools/tests/story-graph-model.test.mjs - Every number the story-graph simulation shows comes from its model.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/story-graph/model.js"
const M = globalThis.StoryGraph

test("each story starts at time 0 and ends at 12, on the page", () => {
  for (const s of M.STORIES) {
    assert.equal(s.points[0][0], 0)
    assert.equal(s.points.at(-1)[0], 12)
    assert.equal(s.parts.length, s.points.length - 1)
    for (const [, a] of s.points) assert.ok(a >= 0 && a <= 10)
  }
})

test("height between two points", () => {
  const walk = M.STORIES[1].points
  assert.equal(M.height(walk, 2), 4)
  assert.equal(M.height(walk, 5), 8)
  assert.equal(M.height(walk, 12), 0)
})

test("the learner's own graph stays on the page for every choice", () => {
  const all = ["rises", "flat", "falls"]
  for (const a of all) for (const b of all) for (const c of all) {
    const g = M.own([a, b, c])
    for (const [, v] of g.points) assert.ok(v >= 0 && v <= 10)
    assert.equal(g.parts.length, 3)
  }
  assert.deepEqual(M.own(["falls", "falls", "falls"]).parts, ["It shrinks.", "It shrinks.", "It stays the same."])
})
