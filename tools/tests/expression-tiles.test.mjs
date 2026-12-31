// tools/tests/expression-tiles.test.mjs - tests for the expression pieces: writing out, collecting like terms, and the value.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/expression-tiles/model.js";
const T = globalThis.TilesModel;

test("pieces are written in order and collected by kind", () => {
  const tiles = ["x", "1", "x", "y", "1"];
  assert.equal(T.written(tiles), "x + 1 + x + y + 1");
  assert.equal(T.collected(tiles), "2x + y + 2");
  assert.equal(T.collected([]), "0");
  assert.equal(T.collected(["1", "1"]), "2");
});
test("the value puts a number in for each letter", () => {
  assert.equal(T.value(["x", "1", "x", "y", "1"], 3, 5), 13);
  assert.equal(T.worked(["x", "1", "x", "y", "1"], 3, 5), "2 × 3 + 1 × 5 + 2 = 13");
  assert.equal(T.value(["x", "x"], 0, 9), 0);
});
test("a goal is met by the counts, whatever the order", () => {
  assert.equal(T.same(["1", "x", "1", "x", "x"], { x: 3, y: 0, 1: 2 }), true);
  assert.equal(T.same(["x", "x"], { x: 3, y: 0, 1: 2 }), false);
});
