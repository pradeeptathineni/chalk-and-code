// Checks on a charge near a hollow metal ball: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/shield/model.js";

const S = globalThis.ShieldModel;
const near = (a, b, part = 1e-3) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);
const setup = { q: 3e-9, d: 0.18, shell: true };

test("with no ball, the push at the ball's place is the charge's own: about 832 N/C", () => {
  const push = S.field({ ...setup, shell: false }, 0, 0);
  near(push.x, (S.K * 3e-9) / 0.18 ** 2);
  near(push.x, 832.2, 1e-3);
  assert.equal(push.y, 0);
});

test("inside the metal ball there is no push anywhere", () => {
  for (const [x, y] of [[0, 0], [0.03, 0.02], [-0.05, 0], [0, -0.059]]) assert.deepEqual(S.field(setup, x, y), { x: 0, y: 0 });
});

test("at the metal's surface the push has no part along the surface", () => {
  for (const angle of [0.3, 1, 1.7, 2.4, 3]) {
    const across = Math.abs(S.surface(setup, angle)) / 8.854e-12;
    assert.ok(Math.abs(S.along(setup, angle)) < 1e-4 * Math.max(across, 100), `angle ${angle}: ${S.along(setup, angle)}`);
  }
});

test("the side facing a positive charge goes negative and the far side goes positive", () => {
  assert.ok(S.surface(setup, Math.PI) < 0);
  assert.ok(S.surface(setup, 0) > 0);
  assert.ok(S.surface({ ...setup, q: -3e-9 }, Math.PI) > 0);
});

test("the ball's own charge still adds up to nothing", () => {
  const facing = Math.abs(S.surface(setup, Math.PI)) * 4 * Math.PI * S.R * S.R;
  assert.ok(Math.abs(S.totalOnSurface(setup)) < 1e-4 * facing, `${S.totalOnSurface(setup)}`);
});

test("far away, the ball changes nothing: the push is the charge's own", () => {
  const withBall = S.field(setup, 30, 4);
  const without = S.field({ ...setup, shell: false }, 30, 4);
  near(withBall.x, without.x, 1e-3);
  near(withBall.y, without.y, 1e-3);
});

test("just outside the near side, the push is stronger with the ball than without", () => {
  const spot = -S.R * 1.01;
  assert.ok(S.size(S.field(setup, spot, 0)) > 2 * S.size(S.field({ ...setup, shell: false }, spot, 0)));
});

test("the words say which way the metal's charges moved", () => {
  assert.match(S.say(setup), /negative toward the charge outside/);
  assert.match(S.say({ ...setup, q: -1e-9 }), /positive toward the charge outside/);
  assert.match(S.say({ ...setup, shell: false }), /No metal/);
  assert.match(S.say({ ...setup, q: 0 }), /No charge outside/);
});
