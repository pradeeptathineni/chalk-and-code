// Checks on the magnet and coil: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/induction/model.js";

const F = globalThis.InductionModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-18, `${a} is not ${b}`);

test("the field through the coil is greatest with the magnet in the middle: about 31 microwebers", () => {
  near(F.flux(0), F.MU0 / (2 * 0.02));
  near(F.flux(0), 31.4e-6, 1e-2);
  assert.ok(F.flux(0.01) < F.flux(0));
  near(F.flux(0.05), F.flux(-0.05));
});

test("the slope is the rate the field through the coil changes with position", () => {
  for (const x of [-0.1, -0.03, 0.01, 0.06]) {
    const h = 1e-6;
    near(F.slope(x), (F.flux(x + h) - F.flux(x - h)) / (2 * h), 1e-6);
  }
});

test("a magnet held still makes no voltage, wherever it is", () => {
  for (const x of [-0.1, 0, 0.01, 0.05]) assert.equal(Math.abs(F.voltage(x, 0, 500)), 0);
});

test("a moving magnet makes no voltage at the very middle, where the field through the coil is at its peak", () => {
  assert.equal(Math.abs(F.voltage(0, 0.8, 500)), 0);
});

test("twice as fast, twice the voltage; twice the turns, twice the voltage", () => {
  near(F.voltage(-0.02, 0.4, 200), 2 * F.voltage(-0.02, 0.2, 200));
  near(F.voltage(-0.02, 0.2, 400), 2 * F.voltage(-0.02, 0.2, 200));
});

test("the voltage on the way in is opposite to the voltage on the way out", () => {
  near(F.voltage(-0.02, 0.2, 200), -F.voltage(0.02, 0.2, 200));
});

test("turning the magnet around, or moving it the other way, turns the voltage around", () => {
  near(F.voltage(-0.02, 0.2, 200, -F.MOMENT), -F.voltage(-0.02, 0.2, 200));
  near(F.voltage(-0.02, -0.2, 200), -F.voltage(-0.02, 0.2, 200));
});

test("200 turns at 20 cm a second peaks near 54 millivolts, and the peak is where the model says", () => {
  near(F.peak(0.2, 200), 0.054, 2e-2);
  const top = Math.max(...F.pass(0.2, 200, -0.15, 0.15, 3000).map((s) => Math.abs(s.volts)));
  near(top, F.peak(0.2, 200), 1e-4);
});

test("a fast pass makes a taller, shorter pulse with the same area as a slow one", () => {
  const area = (speed) => {
    const half = F.pass(speed, 200, -0.15, 0, 4000);
    let sum = 0;
    for (let i = 1; i < half.length; i++) sum += ((half[i].volts + half[i - 1].volts) / 2) * (half[i].t - half[i - 1].t);
    return sum;
  };
  near(area(0.2), area(0.8), 1e-6);
  near(Math.abs(area(0.2)), 200 * (F.flux(0) - F.flux(-0.15)), 1e-5); // turns times the change in field through the coil
});
