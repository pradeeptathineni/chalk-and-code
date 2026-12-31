// Checks on current building and dying in a coil: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/coil-current/model.js";

const L = globalThis.InductorModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);
const H = 20;
const R = 10;

test("20 henries and 10 ohms make a time constant of 2 seconds", () => {
  near(L.timeConstant(H, R), 2);
});

test("on 9 V the current heads for 0.9 A and is 63.2% of the way after one time constant", () => {
  near(L.after(0, 9 / R, H, R, 2), 0.9 * 0.63212, 1e-4);
  assert.ok(L.after(0, 9 / R, H, R, 10) > 0.99 * 0.9);
});

test("at the first instant there is no current and the coil takes the whole battery voltage", () => {
  near(L.coilVolts(0, 9, R), 9);
  near(L.rate(0, 9, H, R), 9 / H); // 0.45 amps each second
});

test("once the current is steady the coil has no voltage across it", () => {
  assert.ok(Math.abs(L.coilVolts(0.9, 9, R)) < 1e-12);
});

test("with the battery out, the coil's voltage turns around to keep the current going", () => {
  near(L.coilVolts(0.9, 0, R), -9);
  near(L.after(0.9, 0, H, R, 2), 0.9 * 0.36788, 1e-4);
});

test("the rate of change in the model matches the curve", () => {
  const h = 1e-6;
  const slope = (L.after(0.3, 0.9, H, R, h) - 0.3) / h;
  near(slope, L.rate(0.3, 9, H, R), 1e-5);
});

test("a bigger coil is slower and more resistance is quicker", () => {
  near(L.timeConstant(2 * H, R), 2 * L.timeConstant(H, R));
  near(L.timeConstant(H, 2 * R), L.timeConstant(H, R) / 2);
});

test("the coil's field holds half of henries times amps squared", () => {
  near(L.energy(H, 0.9), 8.1);
  near(L.energy(H, 1.8), 4 * L.energy(H, 0.9));
});

test("two half steps land where one whole step does", () => {
  near(L.step(L.step(0.1, 0.9, H, R, 0.35), 0.9, H, R, 0.35), L.step(0.1, 0.9, H, R, 0.7));
});
