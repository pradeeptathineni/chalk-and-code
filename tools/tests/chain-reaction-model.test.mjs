// Checks on the chain reaction: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/chain-reaction/model.js";

const R = globalThis.ChainReactionModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

test("a bare ball 17 cm across is just enough: each split leads to exactly one more", () => {
  near(R.justEnough, 17);
  near(R.each(17, 0), 1);
  assert.ok(R.each(16, 0) < 1 && R.each(18, 0) > 1);
});

test("a wider lump loses fewer neutrons, and control rods soak them up", () => {
  for (let width = 6; width < 30; width += 1) assert.ok(R.each(width + 1, 0) > R.each(width, 0));
  near(R.each(24, 0.5), R.each(24, 0) / 2);
  assert.ok(R.each(30, 0) > 1.2 && R.each(30, 0.3) < 1);
  assert.ok(R.each(6, 0) < 0.6);
});

test("a small lump always dies out", () => {
  const r = dice(4);
  for (let n = 0; n < 200; n += 1) {
    const list = R.run(20, 8, 0, r);
    assert.equal(list[list.length - 1], 0, `still going after ${list.length} generations`);
  }
});

test("a big lump nearly always runs away, and quickly", () => {
  const r = dice(8);
  let away = 0;
  for (let n = 0; n < 200; n += 1) { const list = R.run(20, 30, 0, r); if (list[list.length - 1] >= 100000) { away += 1; assert.ok(list.length < 60); } }
  assert.ok(away >= 198, `${away} of 200`);
});

test("held at exactly one more each, 20 splits neither die at once nor run away", () => {
  const r = dice(15);
  let alive = 0;
  for (let n = 0; n < 200; n += 1) { const list = R.run(20, 17, 0, r, { most: 20 }); assert.ok(Math.max(...list) < 400); if (list[list.length - 1] > 0) alive += 1; }
  assert.ok(alive > 100, `${alive} of 200 still going after 20 generations`);
});

test("one generation averages out to the splits times how many more each leads to", () => {
  const r = dice(2);
  for (const now of [50, 5000]) {
    let total = 0;
    for (let n = 0; n < 400; n += 1) total += R.next(now, 22, 0.1, r);
    const want = now * R.each(22, 0.1);
    assert.ok(Math.abs(total / 400 - want) < want * 0.03, `${total / 400} against ${want}`);
  }
});
