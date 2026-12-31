// Checks on filling and emptying a capacitor: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/fill-and-empty/model.js";

const T = globalThis.TimingModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);
const R = 5000;
const C = 400e-6;

test("5 kilohms and 400 microfarads make a time constant of 2 seconds", () => {
  near(T.timeConstant(R, C), 2);
});

test("filling from empty on 9 V reaches 63.2% after one time constant", () => {
  near(T.after(0, 9, R, C, 2), 9 * 0.63212, 1e-4);
  near(T.share(1), 0.63212, 1e-4);
});

test("after five time constants it is more than 99% of the way", () => {
  assert.ok(T.after(0, 9, R, C, 10) > 0.99 * 9);
  assert.ok(T.after(0, 9, R, C, 10) < 9);
});

test("emptying loses the same fraction in every equal stretch of time", () => {
  const a = T.after(9, 0, R, C, 1);
  const b = T.after(9, 0, R, C, 2);
  const c = T.after(9, 0, R, C, 3);
  near(b / a, a / 9);
  near(c / b, a / 9);
  near(T.after(9, 0, R, C, 2), 9 * 0.36788, 1e-4);
});

test("two half steps land where one whole step does", () => {
  const half = T.step(T.step(1, 9, R, C, 0.35), 9, R, C, 0.35);
  near(half, T.step(1, 9, R, C, 0.7));
});

test("the current starts at battery volts over ohms and has fallen to 37% after one time constant", () => {
  near(T.current(0, 9, R), 9 / R); // 1.8 mA
  near(T.current(T.after(0, 9, R, C, 2), 9, R), (9 / R) * 0.36788, 1e-4);
});

test("when emptying, the current runs the other way", () => {
  assert.ok(T.current(9, 0, R) < 0);
  near(T.current(9, 0, R), -9 / R);
});

test("halfway takes about 0.69 time constants, whatever the voltage", () => {
  near(T.timeTo(0.5, R, C), 2 * Math.LN2);
  near(T.after(0, 9, R, C, T.timeTo(0.5, R, C)), 4.5);
  near(T.after(0, 3, R, C, T.timeTo(0.5, R, C)), 1.5);
});

test("twice the resistance or twice the capacitance doubles the time", () => {
  near(T.timeConstant(2 * R, C), 2 * T.timeConstant(R, C));
  near(T.timeConstant(R, 2 * C), 2 * T.timeConstant(R, C));
});
