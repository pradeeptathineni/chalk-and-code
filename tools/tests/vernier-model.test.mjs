// Checks on the ruler and vernier caliper: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/vernier/model.js";

const V = globalThis.VernierModel;

test("23.47 mm reads 23.5 on the caliper: 23 on the main scale and line 5 matching", () => {
  assert.equal(V.reading(23.47), 23.5);
  assert.deepEqual(V.parts(23.47), { whole: 23, line: 5 });
});

test("a width just under a whole millimeter carries over", () => {
  assert.deepEqual(V.parts(23.97), { whole: 24, line: 0 });
  assert.equal(V.reading(23.97), 24);
});

test("at exactly 23.4 mm, vernier line 4 sits dead on a main-scale line", () => {
  assert.ok(V.miss(23.4, 4) < 1e-9);
  assert.equal(V.bestLine(23.4), 4);
});

test("the matching line is the one the reading says, for every hundredth from 5 to 40 mm", () => {
  for (let w = 500; w <= 4000; w++) {
    const width = w / 100;
    if (w % 10 === 5) continue; // halfway between two tenths: either neighbor is fair
    assert.equal(V.bestLine(width), V.parts(width).line, `at ${width}`);
  }
});

test("each vernier line falls a tenth of a millimeter further behind", () => {
  assert.ok(Math.abs(V.lineAt(0, 10) - 9) < 1e-12);
  assert.ok(Math.abs(V.miss(0, 1) - 0.1) < 1e-12);
  assert.ok(Math.abs(V.miss(0, 3) - 0.3) < 1e-12);
});

test("a ruler reading counts within half a millimeter, a caliper reading within half a tenth", () => {
  assert.equal(V.judge(23.5, 23.47, "ruler").ok, true);
  assert.equal(V.judge(24, 23.47, "ruler").ok, false);
  assert.equal(V.judge(23.5, 23.47, "caliper").ok, true);
  assert.equal(V.judge(23.4, 23.47, "caliper").ok, false);
  assert.ok(Math.abs(V.judge(23.4, 23.47, "caliper").off + 0.1) < 1e-9);
});

test("picked things stay inside their ranges", () => {
  for (let a = 0; a < 1; a += 0.07) for (let b = 0; b <= 1; b += 0.1) {
    const got = V.pick(a, b);
    const thing = V.things.find((t) => t.name === got.name);
    assert.ok(got.width >= thing.from && got.width <= thing.to);
  }
});
