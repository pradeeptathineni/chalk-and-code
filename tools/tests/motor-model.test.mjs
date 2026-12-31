// Checks on the push on a wire and the loop it turns: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/motor-push/model.js";

const M = globalThis.MotorModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-15, `${a} is not ${b}`);
const run = (amps, commutator, seconds, from = { angle: 0, speed: 0 }) => {
  let state = from;
  for (let i = 0; i < seconds * 60; i++) state = M.step(state, 0.2, amps, commutator, 1 / 60);
  return state;
};

test("0.2 T, 2 A, and 5 cm of wire: a push of 20 millinewtons", () => {
  near(M.push(0.2, 2), 0.02);
});

test("turning the current around turns the push around; no current, no push", () => {
  near(M.push(0.2, -2), -0.02);
  assert.equal(M.push(0.2, 0), 0);
});

test("twice the current or twice the field doubles the push", () => {
  near(M.push(0.2, 4), 2 * M.push(0.2, 2));
  near(M.push(0.4, 2), 2 * M.push(0.2, 2));
});

test("the loop turns hardest lying flat across the field and not at all standing upright", () => {
  near(M.turning(0.2, 2, 0), 2 * 0.02 * 0.02); // two pushes, each 2 cm from the axle
  assert.ok(Math.abs(M.turning(0.2, 2, Math.PI / 2)) < 1e-12);
  near(M.turning(0.2, 2, Math.PI / 3), 0.5 * M.turning(0.2, 2, 0));
});

test("without the swap, the loop swings to upright and stops there", () => {
  const end = run(2, false, 30);
  assert.ok(Math.abs(end.angle - Math.PI / 2) < 0.02, `stopped at ${end.angle}`);
  assert.ok(Math.abs(end.speed) < 0.01);
});

test("with the current swapped every half turn, the turning effect never changes sign and the loop keeps going", () => {
  for (let angle = 0; angle < 6.3; angle += 0.1) assert.ok(M.turning(0.2, 2, angle, true) >= 0);
  const end = run(2, true, 30);
  assert.ok(end.angle > 20 * Math.PI, `only reached ${end.angle}`);
  assert.ok(end.speed > 0);
});

test("turning the current around makes the motor spin the other way", () => {
  const end = run(-2, true, 30);
  assert.ok(end.angle < -20 * Math.PI);
});

test("one long step lands where many short ones do", () => {
  const a = M.step({ angle: 0.3, speed: 1 }, 0.2, 2, true, 0.1);
  let b = { angle: 0.3, speed: 1 };
  for (let i = 0; i < 50; i++) b = M.step(b, 0.2, 2, true, 0.002);
  near(a.angle, b.angle, 1e-6);
});
