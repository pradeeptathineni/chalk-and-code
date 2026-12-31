// Checks on heat flow: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/heat-flow/model.js";

const F = globalThis.HeatFlowModel;
const near = (x, y, by = 1e-6) => assert.ok(Math.abs(x - y) <= by, `${x} is not ${y}`);
const block = (made, kg, temp) => ({ made, kg, temp });

test("two equal blocks of the same stuff end exactly halfway", () => {
  near(F.settle(block("iron", 1, 80), block("iron", 1, 20)), 50);
});

test("water holds far more heat than iron, so it pulls the meeting point toward itself", () => {
  const end = F.settle(block("iron", 1, 80), block("water", 1, 20));
  near(end, (450 * 80 + 4200 * 20) / 4650);
  assert.ok(end > 20 && end < 30);
  // more iron moves it up
  assert.ok(F.settle(block("iron", 5, 80), block("water", 1, 20)) > end);
});

test("heat only ever goes from hot to cold, and what one block loses the other gains", () => {
  const a = block("copper", 2, 90), b = block("brick", 3, 10);
  for (const t of [1, 60, 3600, 36000]) {
    const now = F.after(a, b, t);
    assert.ok(now.crossing > 0 && now.moved > 0);
    assert.ok(now.a < 90 && now.b > 10 && now.a >= now.b);
    near(F.holds(a) * (90 - now.a), F.holds(b) * (now.b - 10), 1e-6);
  }
  const back = F.after(b, a, 60);
  assert.ok(back.crossing < 0 && back.moved < 0);
});

test("the temperatures close in on the settling point and never cross it", () => {
  const a = block("aluminum", 1, 100), b = block("aluminum", 1, 0);
  let gap = 100;
  for (let t = 1; t < 200; t += 1) {
    const now = F.after(a, b, t);
    assert.ok(now.a - now.b < gap && now.a >= 50 && now.b <= 50);
    gap = now.a - now.b;
  }
  near(F.after(a, b, 1e9).a, 50);
  near(F.after(a, b, 1e9).crossing, 0);
});

test("equal temperatures: nothing moves, whatever the blocks are made of", () => {
  const now = F.after(block("copper", 1, 40), block("wood", 4, 40), 500);
  near(now.crossing, 0);
  near(now.moved, 0);
});

test("a warm hand loses heat to cold iron several times faster than to wood at the same temperature", () => {
  const hand = block("hand", 0.5, 34);
  const iron = F.after(hand, block("iron", 5, 5), 0).crossing, wood = F.after(hand, block("wood", 5, 5), 0).crossing;
  assert.ok(iron > 3 * wood, `${iron} against ${wood}`);
  assert.ok(wood > 0);
});

test("the slower of two materials sets the pace", () => {
  const copper = block("copper", 1, 80);
  assert.ok(F.pace(copper, block("copper", 1, 20)) < F.pace(copper, block("wood", 1, 20)) / 100);
  assert.ok(F.ease(copper, block("wood", 1, 20)) < F.materials.wood.passes * 0.01 / 0.02 + 1e-9);
});
