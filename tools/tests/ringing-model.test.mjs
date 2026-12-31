// Checks on the ringing circuit: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/ringing/model.js";

const R = globalThis.RingModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);
const H = 20;
const C = 0.005;
const run = (seconds, ohms, start = { volts: 9, amps: 0 }) => {
  let s = start;
  for (let i = 0; i < seconds * 60; i++) s = R.step(s, H, C, ohms, 1 / 60);
  return s;
};

test("20 henries and 5 millifarads ring at about half a swing each second", () => {
  near(R.frequency(H, C), 0.5033, 1e-3);
  near(R.period(H, C), 1.987, 1e-3);
});

test("four times the capacitor, or four times the coil, halves the frequency", () => {
  near(R.frequency(H, 4 * C), R.frequency(H, C) / 2);
  near(R.frequency(4 * H, C), R.frequency(H, C) / 2);
});

test("with no resistance the energy only moves between the two and none is lost", () => {
  const start = R.energy({ volts: 9, amps: 0 }, H, C);
  near(start, 0.2025);
  near(R.energy(run(20, 0), H, C), start, 1e-7);
});

test("a quarter of a swing after letting go, the capacitor is empty and the coil has it all", () => {
  let s = { volts: 9, amps: 0 };
  s = R.step(s, H, C, 0, R.period(H, C) / 4);
  assert.ok(Math.abs(s.volts) < 1e-6);
  near(s.amps, R.peakCurrent(9, H, C), 1e-7); // 142 mA
  near(R.inCoil(s, H), 0.2025, 1e-6);
});

test("half a swing after letting go, the capacitor is full again the other way around", () => {
  const s = R.step({ volts: 9, amps: 0 }, H, C, 0, R.period(H, C) / 2);
  near(s.volts, -9, 1e-7);
  assert.ok(Math.abs(s.amps) < 1e-6);
});

test("after one whole swing it is back where it started", () => {
  const s = R.step({ volts: 9, amps: 0 }, H, C, 0, R.period(H, C));
  near(s.volts, 9, 1e-7);
});

test("resistance turns the energy into heat, and the swings shrink to 37% in twice henries over ohms", () => {
  near(R.fadeTime(H, 2), 20);
  assert.equal(R.fadeTime(H, 0), Infinity);
  assert.ok(R.energy(run(10, 2), H, C) < 0.5 * 0.2025);
  // After one fade time the size of the swing is e^-1 of the start, so the energy is e^-2
  const left = R.energy(R.step({ volts: 9, amps: 0 }, H, C, 2, 20), H, C);
  near(left, 0.2025 * Math.exp(-2), 2e-2);
});

test("one long step lands where many short ones do", () => {
  const a = R.step({ volts: 9, amps: 0 }, H, C, 1, 0.5);
  let b = { volts: 9, amps: 0 };
  for (let i = 0; i < 125; i++) b = R.step(b, H, C, 1, 0.004);
  near(a.volts, b.volts, 1e-9);
});
