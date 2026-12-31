// tools/tests/abacus.test.mjs - tests for the abacus simulation's counting and its adding moves.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/abacus/model.js";
const A = globalThis.AbacusModel;

test("a number goes onto the rods and reads back", () => {
  for (const n of [0, 7, 48, 273, 5005, 99999]) assert.equal(A.value(A.fromNumber(n)), n);
  assert.deepEqual(A.fromNumber(7)[4], { five: true, ones: 2 });
});
test("tapping one beads moves the ones beside them", () => {
  assert.equal(A.tapOne({ five: false, ones: 0 }, 2).ones, 3);
  assert.equal(A.tapOne({ five: true, ones: 4 }, 1).ones, 1);
  assert.equal(A.tapFive({ five: false, ones: 2 }).five, true);
});
test("adding picks the direct move, the five trade, or the ten trade", () => {
  assert.equal(A.plan(2, 2).kind, "direct");
  assert.equal(A.plan(1, 7).kind, "direct");
  assert.equal(A.plan(3, 3).kind, "five");
  assert.equal(A.plan(4, 1).kind, "five");
  assert.equal(A.plan(7, 8).kind, "ten");
  assert.equal(A.plan(5, 5).kind, "ten");
  assert.equal(A.plan(6, 3).kind, "direct");
});
