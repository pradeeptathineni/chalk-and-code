// Checks on the table launch: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/table-launch/model.js";

const L = globalThis.LaunchModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

test("a block sliding down 0.20 m without loss leaves at 1.98 m/s", () => {
  near(L.rampSpeed(0.2), Math.sqrt(2 * 9.81 * 0.2));
  near(L.rampSpeed(0.2), 1.981, 1e-3);
});

test("a rolling solid ball is slower than a sliding block by the square root of 5/7", () => {
  near(L.rampSpeed(0.2, 2 / 5) / L.rampSpeed(0.2), Math.sqrt(5 / 7));
  near(L.rampSpeed(0.2, 2 / 5), 1.674, 1e-3);
});

test("a hollow ball is slower still, and mass never comes into it", () => {
  assert.ok(L.rampSpeed(0.2, 2 / 3) < L.rampSpeed(0.2, 2 / 5));
  near(L.rampSpeed(0.2, 2 / 3), Math.sqrt((2 * 9.81 * 0.2) / (5 / 3)));
});

test("a fall of 0.80 m takes 0.404 s, whatever the sideways speed", () => {
  near(L.fallTime(0.8), 0.4039, 1e-3);
});

test("four times the height doubles the fall time", () => {
  near(L.fallTime(3.2), 2 * L.fallTime(0.8));
});

test("1.5 m/s off a 0.80 m table lands 0.606 m out", () => {
  near(L.reach(1.5, 0.8), 0.6058, 1e-3);
});

test("the flight path ends on the floor at the reach", () => {
  const t = L.fallTime(0.8);
  const end = L.flight(1.5, t);
  near(end.y, 0.8);
  near(end.x, L.reach(1.5, 0.8));
});

test("gates 0.50 m apart read 0.333 s at 1.5 m/s, and give the speed back", () => {
  near(L.gateTime(1.5, 0.5), 1 / 3);
  near(L.speedFrom(0.5, L.gateTime(1.5, 0.5)), 1.5);
});

test("the same seed gives the same runs", () => {
  const a = L.chance(7);
  const b = L.chance(7);
  for (let i = 0; i < 5; i++) assert.equal(L.oneRun(0.2, 0.4, a), L.oneRun(0.2, 0.4, b));
});

test("many runs average the lossy speed and scatter by about 1.2%", () => {
  const rng = L.chance(11);
  const runs = Array.from({ length: 4000 }, () => L.oneRun(0.2, 2 / 5, rng));
  const truth = L.rampSpeed(0.2, 2 / 5, L.TRACK_KEEPS);
  near(L.mean(runs), truth, 2e-3);
  near(L.spread(runs) / truth, 0.012, 0.08);
});

test("hand timing scatters about seventy times more than a light gate", () => {
  const rng = L.chance(3);
  const hand = Array.from({ length: 3000 }, () => L.timed(0.33, "hand", rng));
  const gate = Array.from({ length: 3000 }, () => L.timed(0.33, "gate", rng));
  near(L.spread(hand), 0.07, 0.08);
  near(L.spread(gate), 0.001, 0.08);
});

test("average and spread of 2, 4, 4, 4, 5, 5, 7, 9", () => {
  const list = [2, 4, 4, 4, 5, 5, 7, 9];
  near(L.mean(list), 5);
  near(L.spread(list), Math.sqrt(32 / 7));
  near(L.doubtOfMean(list), Math.sqrt(32 / 7) / Math.sqrt(8));
});

test("one reading has no spread", () => {
  assert.ok(Number.isNaN(L.spread([3])));
});

test("a cup 4 cm either side of 0.60 m catches three of these five", () => {
  assert.equal(L.caught([0.55, 0.57, 0.6, 0.63, 0.66], 0.6, 0.04), 3);
});

test("a prediction is fair inside two spreads of the average landing, and needs five landings", () => {
  const landings = [0.58, 0.6, 0.61, 0.59, 0.62];
  assert.equal(L.fair(0.61, landings), true);
  assert.equal(L.fair(0.7, landings), false);
  assert.equal(L.fair(0.6, landings.slice(0, 4)), false);
});

test("guessing the speed from the ramp height alone lands a rolling ball about a fifth too far", () => {
  const guess = L.reach(L.rampSpeed(0.2), 0.8);
  const real = L.reach(L.rampSpeed(0.2, 2 / 5, L.TRACK_KEEPS), 0.8);
  near(guess / real, Math.sqrt(7 / 5 / 0.97), 1e-9);
  assert.ok(guess / real > 1.19 && guess / real < 1.21);
});
