// Checks on wire resistance: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/wire-resistance/model.js";

const W = globalThis.WireModel;
const near = (x, y, by = 1e-9) => assert.ok(Math.abs(x - y) <= by, `${x} is not ${y}`);

test("twice as long is twice the ohms, and twice the area is half", () => {
  for (const made of Object.keys(W.materials)) {
    near(W.resistance(made, 10, 0.5), 2 * W.resistance(made, 5, 0.5));
    near(W.resistance(made, 5, 1), W.resistance(made, 5, 0.5) / 2);
    near(W.resistance(made, 20, 2), W.resistance(made, 5, 0.5));
  }
});

test("the numbers the lesson quotes", () => {
  assert.equal(W.ohms(W.resistance("copper", 5, 0.5)), "0.170 Ω");
  assert.equal(W.ohms(W.resistance("copper", 10, 0.5)), "0.340 Ω");
  assert.equal(W.ohms(W.resistance("copper", 5, 1)), "0.085 Ω");
  assert.equal(W.ohms(W.resistance("copper", 20, 2)), "0.170 Ω");
  assert.equal(W.ohms(W.resistance("nichrome", 5, 0.5)), "10.0 Ω");
  assert.equal(W.ohms(W.resistance("nichrome", 10, 0.1)), "100 Ω");
});

test("copper lets charge through most easily of the four, and nichrome least", () => {
  const order = Object.keys(W.materials).sort((a, b) => W.materials[a].each - W.materials[b].each);
  assert.deepEqual(order, ["copper", "aluminum", "iron", "nichrome"]);
});
