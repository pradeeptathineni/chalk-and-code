// Checks on melt and boil: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/melt-and-boil/model.js";

const M = globalThis.MeltAndBoilModel;
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("the pot starts as ice at -20 °C and warms 1 °C for every 2.1 joules a gram", () => {
  const start = M.state(0, 100);
  near(start.temp, -20);
  assert.equal(start.stage, "ice");
  near(M.state(2100, 100).temp, -10);
});

test("while ice melts the temperature holds at 0 °C, however much heat goes in", () => {
  const { warmIce, melt } = M.stretches(100);
  near(warmIce, 4200);
  near(melt, 33400);
  for (const part of [0.01, 0.25, 0.5, 0.75, 0.99]) {
    const now = M.state(warmIce + part * melt, 100);
    assert.equal(now.temp, 0);
    assert.equal(now.stage, "melting");
    near(now.liquid, part);
    near(now.solid + now.liquid + now.gas, 1);
  }
});

test("water warms from 0 to 100 °C on 420 joules a gram", () => {
  const { warmIce, melt, warmWater } = M.stretches(100);
  near(warmWater, 42000);
  near(M.state(warmIce + melt + warmWater / 2, 100).temp, 50);
  assert.equal(M.state(warmIce + melt + warmWater / 2, 100).stage, "water");
});

test("while water boils the temperature holds at 100 °C, and boiling takes far more heat than melting", () => {
  const { warmIce, melt, warmWater, boil } = M.stretches(100);
  near(boil, 226000);
  assert.ok(boil > 6 * melt && boil > 5 * warmWater);
  for (const part of [0.01, 0.5, 0.99]) {
    const now = M.state(warmIce + melt + warmWater + part * boil, 100);
    assert.equal(now.temp, 100);
    near(now.gas, part);
  }
  const after = M.state(warmIce + melt + warmWater + boil + 2000, 100);
  assert.equal(after.stage, "steam");
  near(after.temp, 110);
});

test("twice the water takes twice the heat to reach the same state", () => {
  for (const heat of [1000, 20000, 60000, 200000, 305000]) {
    const one = M.state(heat, 100), two = M.state(2 * heat, 200);
    near(one.temp, two.temp);
    assert.equal(one.stage, two.stage);
  }
});

test("taking the heat back out retraces the same path, and the pot never leaves -40 to 140 °C", () => {
  let heat = 0;
  for (let n = 0; n < 400; n += 1) heat = M.heatAfter(heat, 100, 1000, 1);
  near(M.state(heat, 100).temp, 140);
  const up = M.state(150000, 100);
  for (let n = 0; n < 1000; n += 1) heat = M.heatAfter(heat, 100, -1000, 1);
  near(M.state(heat, 100).temp, -40);
  heat = M.heatAfter(heat, 100, 1000, (150000 - heat) / 1000);
  near(M.state(heat, 100).temp, up.temp);
});
