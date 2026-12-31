// Checks on the strobe picture: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/frame-by-frame/model.js";

const F = globalThis.FrameModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("every picture has at least ten images, all on the ruler", () => {
  for (const scene of Object.keys(F.scenes)) {
    const all = F.flashes(scene);
    assert.ok(all.length >= 10, `${scene} has ${all.length}`);
    for (const s of all) assert.ok(s.x >= 0 && s.x <= F.TRACK);
  }
});

test("the rolling ball covers the same distance between every pair of flashes", () => {
  for (const s of F.speeds(F.flashes("steady"))) near(s.v, 0.6);
});

test("the pulled cart gains the same speed between every pair of flashes", () => {
  const v = F.speeds(F.flashes("pulled"));
  for (let i = 1; i < v.length; i++) near(v[i].v - v[i - 1].v, 0.4 * F.FLASH);
  near(F.bestLine(v.map((s) => [s.t, s.v])).slope, 0.4);
});

test("the sliding block loses speed steadily and stops on the ruler", () => {
  const v = F.speeds(F.flashes("sliding"));
  near(F.bestLine(v.map((s) => [s.t, s.v])).slope, -0.4);
  near(F.where("sliding", 3), 1.85);
  near(F.where("sliding", 5), 1.85);
});

test("the best line through points on a line is that line", () => {
  const line = F.bestLine([[0, 1], [1, 3], [2, 5], [3, 7]]);
  near(line.slope, 2);
  near(line.start, 1);
  assert.equal(F.bestLine([[1, 1]]), null);
});

test("an echo from 1.715 m comes back after a hundredth of a second, and the sum runs both ways", () => {
  near(F.echoTime(1.715), 0.01);
  near(F.distanceFromEcho(F.echoTime(0.83)), 0.83);
});

test("the wobble repeats for the same seed and stays between -1 and 1", () => {
  for (let seed = 0; seed < 200; seed++) {
    assert.equal(F.wobble(seed), F.wobble(seed));
    assert.ok(Math.abs(F.wobble(seed)) <= 1);
  }
});
