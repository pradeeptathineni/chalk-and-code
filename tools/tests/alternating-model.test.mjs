// Checks on the turning coil: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/alternating-current/model.js";

const A = globalThis.AcModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);

test("200 turns at one turn a second peaks at about half a volt", () => {
  near(A.peak(200, 1), 200 * 0.2 * 0.002 * 2 * Math.PI);
  near(A.peak(200, 1), 0.503, 1e-2);
});

test("turning twice as fast doubles the peak and halves the time for a cycle", () => {
  near(A.peak(200, 1), 2 * A.peak(200, 0.5));
  near(A.period(1), A.period(0.5) / 2);
  near(A.period(60), 1 / 60);
});

test("the voltage is turns times how fast the field through the coil is changing", () => {
  for (const t of [0, 0.1, 0.37, 0.8]) {
    const h = 1e-6;
    const rate = (A.flux(A.angleAt(0.5, t + h)) - A.flux(A.angleAt(0.5, t - h))) / (2 * h);
    near(A.voltage(200, 0.5, t), 200 * rate, 1e-6);
  }
});

test("the voltage is greatest with the coil edge on and zero as it faces the field", () => {
  near(A.voltage(200, 1, 0), A.peak(200, 1)); // edge on: nothing passes through, but it is changing fastest
  assert.ok(Math.abs(A.voltage(200, 1, 0.25)) < 1e-12); // a quarter turn on: the most passes through, changing least
  near(A.flux(Math.PI / 2), A.FIELD * A.AREA);
});

test("it swings both ways equally: half a turn later the voltage is the same size, the other way", () => {
  near(A.voltage(200, 1, 0.6), -A.voltage(200, 1, 0.1));
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += A.voltage(200, 1, i / 1000);
  assert.ok(Math.abs(sum / 1000) < 1e-9);
});

test("with the connections swapped every half turn the voltage never turns around", () => {
  let sum = 0;
  for (let i = 0; i < 1000; i++) {
    const volts = A.voltage(200, 1, i / 1000, true);
    assert.ok(volts >= 0);
    sum += volts;
  }
  near(sum / 1000, (2 / Math.PI) * A.peak(200, 1), 1e-3);
});

test("a wall socket's 120 V is the steady equal of a swing that peaks near 170 V", () => {
  near(A.steadyEqual(170), 120.2, 1e-3);
});
