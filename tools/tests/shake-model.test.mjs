// Checks on the shaken charge and its wave: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/shake-a-charge/model.js";

const S = globalThis.ShakeModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);

test("the news takes distance over speed to arrive: 5 seconds to cross 20 squares", () => {
  near(S.delay(20), 5);
});

test("one wave is as long as the news travels in one shake: speed over frequency", () => {
  near(S.wavelength(0.5), 8);
  near(S.wavelength(1), 4);
  near(S.wavelength(1) * 1, S.SPEED); // wavelength times frequency is always the speed
});

test("shaking twice as fast makes the acceleration, and so the wave, four times as strong", () => {
  const slow = S.shaken(1, 0.5, 0.5); // a quarter of a shake in: the top of the swing
  const fast = S.shaken(1, 1, 0.25);
  near(slow.place, 1);
  near(fast.place, 1);
  near(fast.acceleration, 4 * slow.acceleration);
});

test("the acceleration in the model is the rate of change of the rate of change of the place", () => {
  const h = 1e-4;
  for (const t of [0.1, 0.33, 0.8]) {
    const second = (S.shaken(1, 0.5, t + h).place - 2 * S.shaken(1, 0.5, t).place + S.shaken(1, 0.5, t - h).place) / (h * h);
    near(S.shaken(1, 0.5, t).acceleration, second, 1e-5);
    const jerk = (S.jerked(1, t - 0.3 + h).place - 2 * S.jerked(1, t - 0.3).place + S.jerked(1, t - 0.3 - h).place) / (h * h);
    near(S.jerked(1, t - 0.3).acceleration, jerk, 1e-4);
  }
});

test("the push points against the acceleration and fades in step with distance", () => {
  assert.ok(S.push(3, 5) < 0);
  near(S.push(3, 10), S.push(3, 5) / 2);
  assert.equal(Math.abs(S.push(0, 5)), 0); // a charge that is not speeding up or slowing down sends no wave
});

test("a jerk is over quickly: long before and long after, the charge is at rest and sends nothing", () => {
  assert.ok(Math.abs(S.jerked(1, -2).acceleration) < 1e-12);
  assert.ok(Math.abs(S.jerked(1, 2).acceleration) < 1e-12);
  near(S.jerked(1, 0).place, 1);
});

test("real waves: a station at 1,000 kHz has waves 300 meters long, and one at 100 MHz, 3 meters", () => {
  near(S.realWavelength(1e6), 299.79, 1e-4);
  near(S.realWavelength(1e8), 2.998, 1e-3);
});

test("real delays: sunlight is about 8 minutes old, and a signal crosses a 100 km to a radio in a third of a millisecond", () => {
  near(S.realDelay(1.496e11), 499, 1e-3);
  near(S.realDelay(1e5), 3.336e-4, 1e-3);
});
