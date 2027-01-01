// Checks on the warming blanket: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/warming-blanket/model.js";

const M = globalThis.WarmingBlanketModel;
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("with nothing catching the infrared the ground settles near -18 °C", () => {
  near(M.settled(0), -18, 0.5);
});

test("today's share settles near 15 °C", () => {
  near(M.settled(M.today), 15, 0.5);
});

test("at the settled temperature as much leaves for space as the sunlight soaked in", () => {
  for (const share of [0, 0.3, M.today, 1]) {
    const t = M.settled(share), f = M.flows(t, share);
    near(M.leaving(t, share), M.soaked, 1e-6);
    near(f.out, 100, 1e-6);
    // The ground: sunlight plus what is sent back down is what it shines up
    near(f.sun + f.back, f.up, 1e-6);
    // The gas layer shines away all it catches, and no more
    near(f.back + f.outFromAir, f.caught, 1e-9);
    near(f.past + f.outFromAir, f.out, 1e-9);
  }
});

test("catching a bigger share always settles warmer, and one layer tops out near 31 °C", () => {
  let before = -Infinity;
  for (let share = 0; share <= 1.0001; share += 0.01) {
    assert.ok(M.settled(share) > before);
    before = M.settled(share);
  }
  near(M.settled(1), 31, 0.5);
});

test("the thermometer moves toward the settled temperature without overshooting", () => {
  for (const [from, share] of [[15, 0], [-18, M.today], [15, 1]]) {
    const end = M.settled(share);
    let t = from, gap = Math.abs(end - from);
    for (let n = 0; n < 200; n += 1) {
      t = M.step(t, share, 0.25);
      assert.ok(Math.abs(end - t) <= gap + 1e-9);
      assert.ok((end - t) * (end - from) >= -1e-9);
      gap = Math.abs(end - t);
    }
    near(t, end, 0.01);
  }
});
