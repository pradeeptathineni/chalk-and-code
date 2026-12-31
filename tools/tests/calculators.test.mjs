// tools/tests/calculators.test.mjs - Checks on the two calculators: node --test tools/tests
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/two-calculators/model.js";

const C = globalThis.CalcModel;
const both = (text) => {
  const { tokens } = C.read(text);
  return [C.asPressed(tokens).value, C.ordered(tokens).value];
};

test("they disagree when a later operation should come first", () => {
  assert.deepEqual(both("3 + 4 × 2"), [14, 11]);
  assert.deepEqual(both("10 − 2 × 3 + 1"), [25, 5]);
  assert.deepEqual(both("2 + 6 ÷ 2"), [4, 5]);
});

test("they agree when left to right is already the right order", () => {
  assert.deepEqual(both("20 − 6 − 4"), [10, 10]);
  assert.deepEqual(both("12 ÷ 2 × 3"), [18, 18]);
  assert.deepEqual(both("4 × 2 + 3"), [11, 11]);
});

test("powers come before multiplying", () => {
  assert.equal(C.ordered(C.read("2 × 3²").tokens).value, 18);
  assert.equal(C.asPressed(C.read("2 × 3²").tokens).value, 18); // the square key acts on the 3 in the display
  assert.equal(C.ordered(C.read("(2 × 3)²").tokens).value, 36);
  assert.equal(C.ordered(C.read("1 + 2^2").tokens).value, 5);
});

test("brackets first, innermost first", () => {
  const out = C.ordered(C.read("(3 + 4) × 2").tokens);
  assert.equal(out.value, 14);
  assert.deepEqual(out.steps, ["(3 + 4) × 2", "(7) × 2", "7 × 2", "14"]);
  assert.equal(C.ordered(C.read("2 × (10 − (1 + 2))").tokens).value, 14);
  assert.ok(C.asPressed(C.read("(3 + 4) × 2").tokens).error);
});

test("keyboard signs are read", () => {
  assert.deepEqual(both("3+4*2"), [14, 11]);
  assert.deepEqual(both("9 / 3 - 1"), [2, 2]);
  assert.deepEqual(both("1.5 x 4"), [6, 6]);
});

test("unfinished or impossible sums say so", () => {
  assert.ok(C.ordered(C.read("3 +").tokens).error);
  assert.ok(C.ordered(C.read("(3 + 4").tokens).error);
  assert.ok(C.ordered(C.read("4 ÷ 0").tokens).error);
  assert.ok(C.asPressed(C.read("4 ÷ 0").tokens).error);
  assert.ok(C.ordered(C.read("2 (3 + 4)").tokens).error);
  assert.ok(C.read("3 + a").error);
  assert.ok(C.ordered(C.read("").tokens).error);
});
