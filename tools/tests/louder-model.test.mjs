// tools/tests/louder-model.test.mjs - one transistor after the detector: a copy of the signal, made bigger by a battery
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/louder/model.js";

const M = globalThis.LouderModel;
const near = (a, b, slack = 1e-6) => assert.ok(Math.abs(a - b) <= slack * Math.max(1e-12, Math.abs(b)), `${a} is not ${b}`);
const good = { gain: 100, rest: 7.5e-6, signal: 3e-6 }; // resting halfway, a small signal

test("the most the battery can push through the earpiece is 1.5 mA", () => {
  near(M.MOST, 1.5e-3);
});

test("a well-set transistor copies the signal, gain times bigger", () => {
  near(M.through(good, 0), 0.75e-3); // the resting current, halfway
  near(M.through(good, 0.25), 1.05e-3); // top of the swing
  near(M.through(good, 0.75), 0.45e-3); // bottom of the swing
  near(M.swing(good), 100 * 3e-6, 1e-3);
  assert.deepEqual(M.clipped(good), { bottom: false, top: false });
});

test("the sound power is the gain squared times what went in, when both resistances match", () => {
  const p = M.power(good);
  near(p.in, (3e-6) ** 2 * 2000 / 2);
  near(p.times, 100 * 100, 1e-3);
});

test("the extra power comes from the battery, which always supplies more than the sound takes", () => {
  const p = M.power(good);
  near(p.battery, 3 * 0.75e-3, 1e-6);
  assert.ok(p.battery > p.out * 10);
  assert.ok(p.out > p.in);
});

test("with no resting current half of every swing is missing", () => {
  const set = { gain: 100, rest: 0, signal: 3e-6 };
  assert.equal(M.through(set, 0.75), 0);
  assert.equal(M.through(set, 0.6), 0);
  near(M.through(set, 0.25), 0.3e-3);
  assert.deepEqual(M.clipped(set), { bottom: true, top: false });
  assert.match(M.say(set), /half of the wave is missing/);
});

test("too high a resting current cuts the top off", () => {
  const set = { gain: 100, rest: 14e-6, signal: 3e-6 };
  assert.equal(M.through(set, 0.25), M.MOST);
  assert.deepEqual(M.clipped(set), { bottom: false, top: true });
  assert.match(M.say(set), /top of the wave is cut off/);
});

test("too big a signal is cut off at both ends, and no setting gives more than the battery allows", () => {
  const set = { gain: 200, rest: 3.75e-6, signal: 10e-6 };
  assert.deepEqual(M.clipped(set), { bottom: true, top: true });
  for (let k = 0; k < 100; k++) { const now = M.through(set, k / 100); assert.ok(now >= 0 && now <= M.MOST); }
  assert.ok(M.swing(set) <= M.MOST / 2 + 1e-12);
});

test("no signal, no sound", () => {
  const set = { gain: 100, rest: 7.5e-6, signal: 0 };
  assert.equal(M.power(set).out, 0);
  assert.equal(M.swing(set), 0);
  assert.match(M.say(set), /no sound/);
});

test("numbers and words read the way a person would say them", () => {
  assert.equal(M.tidy(7.5e-6, "A"), "7.5 µA");
  assert.equal(M.tidy(0.75e-3, "A"), "0.75 mA");
  assert.equal(M.tidy(9e-9, "W"), "9.0 billionths of a watt");
  assert.equal(M.tidy(90e-6, "W"), "90 millionths of a watt");
  assert.equal(M.tidy(2.25e-3, "W"), "2.3 thousandths of a watt");
  assert.match(M.say(good), /100 times bigger.*about 10,000 times.*battery/);
});
