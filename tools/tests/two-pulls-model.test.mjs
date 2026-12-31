// Checks on gravity between two bodies: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/two-pulls/model.js";

const P = globalThis.PullModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

test("the Earth and the Moon pull each other with about 1.98 × 10^20 N", () => {
  near(P.pull(P.EARTH, P.MOON, 3.844e8), 1.98e20, 3e-3);
});

test("the pull is the same whichever body you ask about", () => {
  near(P.pull(P.EARTH, P.MOON, 3.844e8), P.pull(P.MOON, P.EARTH, 3.844e8));
});

test("twice the distance gives a quarter of the pull; twice either mass doubles it", () => {
  const f = P.pull(P.EARTH, P.MOON, 3.844e8);
  near(P.pull(P.EARTH, P.MOON, 2 * 3.844e8), f / 4);
  near(P.pull(2 * P.EARTH, P.MOON, 3.844e8), 2 * f);
  near(P.pull(P.EARTH, 3 * P.MOON, 3.844e8), 3 * f);
});

test("the same pull speeds the Moon up about 81 times as much as the Earth", () => {
  const f = P.pull(P.EARTH, P.MOON, 3.844e8);
  near(P.speedingUp(f, P.MOON) / P.speedingUp(f, P.EARTH), P.EARTH / P.MOON);
  near(P.speedingUp(f, P.MOON), 0.0027, 2e-2);
});

test("surface gravity: 9.82 on Earth, 1.62 on the Moon, 3.73 on Mars, 25.9 at Jupiter's cloud tops", () => {
  near(P.surfaceGravity(P.worlds.earth.mass, P.worlds.earth.radius), 9.82, 1e-3);
  near(P.surfaceGravity(P.worlds.moon.mass, P.worlds.moon.radius), 1.62, 3e-3);
  near(P.surfaceGravity(P.worlds.mars.mass, P.worlds.mars.radius), 3.73, 2e-3);
  near(P.surfaceGravity(P.worlds.jupiter.mass, P.worlds.jupiter.radius), 25.9, 2e-3);
});

test("400 km up, gravity is still 89% of its surface value", () => {
  near(P.surfaceGravity(P.EARTH, 6.771e6) / P.surfaceGravity(P.EARTH, 6.371e6), 0.885, 2e-3);
});

test("two 60 kg people 1 m apart pull each other with a quarter of a millionth of a newton", () => {
  near(P.pull(60, 60, 1), 2.4e-7, 2e-3);
});
