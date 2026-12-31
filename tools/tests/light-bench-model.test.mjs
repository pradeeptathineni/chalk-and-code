// Checks on the light bench: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/light-bench/model.js";

const L = globalThis.LightBenchModel;
const near = (a, b, by = 0.01) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("light going into a slower material bends toward the straight-out line, and back again on the way out", () => {
  const inWater = L.bend(45, "air", "water");
  near(inWater, 32.12);
  near(L.bend(inWater, "water", "air"), 45);
  assert.ok(L.bend(45, "air", "diamond") < L.bend(45, "air", "glass"));
  near(L.bend(0, "air", "glass"), 0);
});

test("past the critical angle nothing escapes", () => {
  near(L.critical("water", "air"), 48.75);
  near(L.critical("glass", "air"), 41.81);
  assert.equal(L.critical("air", "water"), null);
  assert.equal(L.bend(50, "water", "air"), null);
  assert.notEqual(L.bend(48, "water", "air"), null);
});

test("a thing far from a lens makes a small upside-down image you could catch on paper", () => {
  const far = L.lens(10, 30);
  near(far.distance, 15);
  near(far.times, -0.5);
  assert.ok(far.real && !far.upright);
  near(L.lens(10, 20).times, -1);
});

test("a thing inside the focal length makes a bigger upright image: a magnifier", () => {
  const close = L.lens(10, 5);
  near(close.distance, -10);
  near(close.times, 2);
  assert.ok(!close.real && close.upright);
  assert.ok(L.lens(10, 10).none);
  near(L.magnifier(5), 5);
});

test("two lenses multiply", () => {
  // Objective: 2 cm lens, thing at 2.5 cm, image 10 cm behind and 4 times taller, upside down.
  // Eyepiece 5 cm, placed 14 cm from the first, so the first image sits 4 cm in front of it: 5 times, upright.
  const m = L.pair(2, 2.5, 5, 14);
  near(m.first.distance, 10);
  near(m.first.times, -4);
  near(m.second.times, 5);
  near(m.times, -20);
});

test("a telescope magnifies by the front lens's focal length over the eyepiece's, and gathers light by area", () => {
  const scope = L.telescope(60, 5);
  near(scope.times, 12);
  near(scope.length, 65);
  near(L.bucket(7), 100);
  near(L.bucket(14), 400);
  near(L.bucket(0.7), 1);
});

test("rays that arrive side by side leave the eyepiece side by side, slanting more by the magnification", () => {
  for (const [front, eye] of [[60, 5], [100, 2], [20, 10]]) {
    const leaving = [3, 0, -3].map((y) => L.turn(L.carry(L.turn({ y, slope: -0.02 }, front), front + eye), eye).slope);
    for (const slope of leaving) near(slope, 0.02 * (front / eye), 1e-9);
    // and all three cross the same point one focal length behind the front lens
    for (const y of [3, 0, -3]) near(L.carry(L.turn({ y, slope: -0.02 }, front), front).y, -0.02 * front, 1e-9);
  }
});

test("how much bigger a thing looks through a magnifier follows the rule of thumb, not the image's height", () => {
  near(L.looks(9.5), 2.63);
  near(L.magnifier(10), 2.5);
  assert.ok(Math.abs(L.lens(10, 9.5).times) > 19);
});
