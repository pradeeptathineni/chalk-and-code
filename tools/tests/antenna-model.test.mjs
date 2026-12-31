// Checks on a wire antenna and its ground: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/antenna-wire/model.js";

const A = globalThis.AntennaModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-18, `${a} is not ${b}`);

test("a 1,000 kHz wave is about 300 meters long, and a quarter of it about 75", () => {
  near(A.wavelength(1e6), 299.79, 1e-4);
  near(A.quarterWave(1e6), 74.95, 1e-3);
});

test("the wave gives a short wire its push times half the wire's length", () => {
  near(A.pickup(8), 0.02);
  near(A.pickup(16), 2 * A.pickup(8));
  near(A.pickup(10, 0.002), 0.01);
});

test("an 8 meter wire is a capacitor of about 51 picofarads", () => {
  near(A.wireFarads(8), 51.3e-12, 1e-2);
});

test("a longer wire is a bigger capacitor, a little less than in step with its length", () => {
  const ratio = A.wireFarads(16) / A.wireFarads(8);
  assert.ok(ratio > 1.8 && ratio < 2);
});

test("with no ground wire the path is smaller than the set's own 20 picofarads", () => {
  assert.ok(A.pathFarads(8, false) < A.NO_GROUND_FARADS);
  assert.ok(A.pathFarads(30, false) < A.NO_GROUND_FARADS);
  near(A.pathFarads(8, true), A.wireFarads(8));
});

test("8 meters with a ground gives about 6.4 millionths of an amp at 1,000 kHz", () => {
  near(A.current(8, 1e6, true), 6.44e-6, 1e-2);
});

test("taking the ground wire off cuts the current to well under half", () => {
  assert.ok(A.current(8, 1e6, false) < 0.4 * A.current(8, 1e6, true));
});

test("twice the wire gives between three and four times the current", () => {
  const ratio = A.current(16, 1e6, true) / A.current(8, 1e6, true);
  assert.ok(ratio > 3 && ratio < 4, `${ratio}`);
});

test("a 30 meter wire is still short beside a 1,000 kHz wave, and 40 meters is not", () => {
  assert.ok(A.short(29.9, 1e6));
  assert.ok(!A.short(40, 1e6));
});

test("the words change with the ground and the length", () => {
  assert.match(A.say(8, 1e6, false), /No ground wire/);
  assert.match(A.say(2, 1e6, true), /short wire/);
  assert.match(A.say(25, 1e6, true), /long wire/);
});
