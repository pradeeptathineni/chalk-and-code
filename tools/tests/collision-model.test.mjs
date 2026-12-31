// Checks on the collision track: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/collision-track/model.js";

const C = globalThis.CollisionModel;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const cases = [[1, 2, 1, 0], [2, 1.5, 1, -1], [0.5, 2, 3, 0], [3, 1, 0.5, -2], [1.5, 0.4, 1.5, -0.4]];

test("equal carts with springy bumpers swap velocities", () => {
  const { v1, v2 } = C.collide(1, 2, 1, 0, 1);
  near(v1, 0);
  near(v2, 2);
});

test("equal carts that stick move on at half the speed", () => {
  const { v1, v2 } = C.collide(1, 2, 1, 0, 0);
  near(v1, 1);
  near(v2, 1);
});

test("total momentum is the same after as before, for every kind of bumper", () => {
  for (const [m1, u1, m2, u2] of cases) for (const bounce of [0, 0.3, 0.5, 1]) {
    const { v1, v2 } = C.collide(m1, u1, m2, u2, bounce);
    near(C.momentum(m1, v1) + C.momentum(m2, v2), C.momentum(m1, u1) + C.momentum(m2, u2));
  }
});

test("motion energy is kept only by perfectly springy bumpers, and is otherwise lost, never gained", () => {
  for (const [m1, u1, m2, u2] of cases) {
    const before = C.energy(m1, u1) + C.energy(m2, u2);
    const springy = C.collide(m1, u1, m2, u2, 1);
    near(C.energy(m1, springy.v1) + C.energy(m2, springy.v2), before);
    for (const bounce of [0, 0.5]) {
      const { v1, v2 } = C.collide(m1, u1, m2, u2, bounce);
      assert.ok(C.energy(m1, v1) + C.energy(m2, v2) < before);
    }
  }
});

test("sticky carts leave together, at the speed of their balance point", () => {
  for (const [m1, u1, m2, u2] of cases) {
    const { v1, v2 } = C.collide(m1, u1, m2, u2, 0);
    near(v1, v2);
    near(v1, C.centerSpeed(m1, u1, m2, u2));
  }
});

test("carts never pass through each other: they part at bounce times the closing speed", () => {
  for (const [m1, u1, m2, u2] of cases) for (const bounce of [0, 0.5, 1]) {
    const { v1, v2 } = C.collide(m1, u1, m2, u2, bounce);
    near(v2 - v1, bounce * (u1 - u2));
  }
});

test("a light cart bounces back off a heavy one; a heavy cart ploughs on through a light one", () => {
  assert.ok(C.collide(0.5, 2, 3, 0, 1).v1 < 0);
  const heavy = C.collide(3, 2, 0.5, 0, 1);
  assert.ok(heavy.v1 > 0 && heavy.v2 > 2);
});

test("a 2 kg cart at 1.5 m/s meeting a 1 kg cart at -1 m/s and sticking leaves at 0.667 m/s", () => {
  near(C.collide(2, 1.5, 1, -1, 0).v1, 2 / 3);
});

test("carts sprung apart from rest share zero momentum and all the spring's energy", () => {
  const { v1, v2 } = C.springApart(1, 3, 6);
  near(C.momentum(1, v1) + C.momentum(3, v2), 0);
  near(C.energy(1, v1) + C.energy(3, v2), 6);
  near(v1, -3);
  near(v2, 1);
});

test("stopping 0.4 kg·m/s takes 40 N in a hundredth of a second and 0.8 N in half a second", () => {
  near(C.forceFor(0.4, 0.01), 40);
  near(C.forceFor(0.4, 0.5), 0.8);
});
