// tools/tests/learn-from-examples-model.test.mjs - Checks the scores and labels the two machine-learning lessons quote.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/learn-from-examples/model.js";

const L = globalThis.Learn;
const score = (set, k) => L.test(L.SETS[set].examples, k).right;

test("the scores the lessons quote, for one neighbor and for three", () => {
  assert.deepEqual(["good", "ripe", "mixed", "soft"].map((s) => [score(s, 1), score(s, 3)]), [[12, 11], [8, 6], [7, 10], [8, 8]]);
});

test("a mostly ripe set makes every mistake the same way, and three neighbors make it always say ripe", () => {
  assert.ok(L.test(L.SETS.ripe.examples, 1).rows.filter((r) => r.said !== r.label).every((r) => r.said === "ripe"));
  assert.ok(L.test(L.SETS.ripe.examples, 3).rows.every((r) => r.said === "ripe"));
});

test("soft ones only: the misses are all firm tomatoes called ripe", () => {
  const misses = L.test(L.SETS.soft.examples, 1).rows.filter((r) => r.said !== r.label);
  assert.ok(misses.every((r) => r.said === "ripe" && r.soft <= 5));
});

test("each new tomato has a nearest example that gives the true label", () => {
  for (const p of L.NEW) {
    assert.equal(L.label(L.SETS.good.examples, p, 1), p.label);
    assert.equal(L.label(L.SETS.good.examples, p, 3), p.label);
  }
});

test("steps are across plus up, and the lesson's worked example", () => {
  assert.equal(L.steps({ red: 8, soft: 7 }, { red: 9, soft: 8 }), 2);
  assert.equal(L.TEST.filter((t) => t.label === "ripe").length, 6);
  assert.equal(new Set([...L.TEST, ...L.SETS.good.examples].map((t) => `${t.red},${t.soft}`)).size, 24);
});

test("no new tomato leaves two labels tied for a vote, so a careful count can't disagree with the machine", () => {
  const { examples } = L.SETS.good;
  for (const k of [1, 3]) for (const p of L.NEW) {
    const all = L.nearest(examples, p, examples.length), cut = all[k - 1].steps;
    const tied = all.filter((e) => e.steps === cut), places = k - all.filter((e) => e.steps < cut).length;
    assert.ok(tied.length <= places || new Set(tied.map((e) => e.label)).size === 1, `${p.red}, ${p.soft} with ${k}`);
  }
});
