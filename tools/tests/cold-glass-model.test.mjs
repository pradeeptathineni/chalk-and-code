// Checks on the cold glass: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/cold-glass/model.js";

const M = globalThis.ColdGlassModel;
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("the saturation pressure follows the published formula", () => {
  near(M.vapor(0), 6.11, 1e-9);
  near(M.vapor(100), 1013, 40);
  assert.ok(M.vapor(22) > 2 * M.vapor(10));
});

test("landing follows the room's dampness, leaving follows the glass's temperature", () => {
  assert.equal(M.landing(50), 50);
  near(M.leaving(22), 100, 1e-9);
  assert.ok(M.leaving(2) < 30);
  for (let t = 1; t <= 22; t += 1) assert.ok(M.leaving(t) > M.leaving(t - 1));
});

test("at the dew point as many leave as land", () => {
  for (const damp of [10, 30, 50, 80, 100]) near(M.leaving(M.dewPoint(damp)), damp, 1e-6);
  near(M.dewPoint(100), 22, 1e-6);
  near(M.dewPoint(50), 11.1, 0.2);
});

test("drops grow below the dew point, dry up above it, and stay between dry and full", () => {
  let water = 0;
  water = M.step(water, 50, 2, 5);
  assert.ok(water > 0);
  assert.ok(M.step(water, 50, 22, 1) < water);
  assert.equal(M.step(0, 50, 22, 100), 0);
  assert.equal(M.step(0, 100, 0, 1000), 1);
});
