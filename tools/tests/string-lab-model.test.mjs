// Checks on the shaken string: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/string-lab/model.js";

const S = globalThis.StringModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

// Send one pulse and run until `until` seconds
function pulse(end, tension, until, damping = 0) {
  const s = S.make();
  const v = S.speed(tension);
  while (s.t < until) S.step(s, { v, damping, end, hand: S.bump(s.t + S.DT, 0.3, 0.25) });
  return s;
}

// Shake steadily and report the biggest swing anywhere on the string over the last two seconds
function shaken(end, tension, hertz, seconds = 20, damping = 0.4) {
  const s = S.make();
  const v = S.speed(tension);
  let most = 0;
  while (s.t < seconds) {
    S.step(s, { v, damping, end, hand: 0.02 * Math.sin(2 * Math.PI * hertz * (s.t + S.DT)) });
    if (s.t > seconds - 2) most = Math.max(most, Math.abs(S.peak(s).y));
  }
  return most;
}

test("10 N on a 0.1 kg/m string carries waves at 10 m/s; four times the tension doubles that", () => {
  near(S.speed(10), 10);
  near(S.speed(40), 2 * S.speed(10));
});

test("a pulse travels at the wave speed", () => {
  // The top of the bump leaves the hand at 0.125 s. At 10 m/s it is 3 m along 0.3 s later
  const s = pulse("fixed", 10, 0.425);
  near(S.peak(s).x, 3, 0.04);
  assert.ok(S.peak(s).y > 0.25);
});

test("a fixed end sends the pulse back upside down", () => {
  // Out 6 m and back 3 m: 0.9 s after the top left the hand
  const s = pulse("fixed", 10, 1.025);
  near(S.peak(s).x, 3, 0.05);
  assert.ok(S.peak(s).y < -0.25);
});

test("a loose end sends it back the right way up", () => {
  const s = pulse("loose", 10, 1.025);
  near(S.peak(s).x, 3, 0.05);
  assert.ok(S.peak(s).y > 0.25);
});

test("with no end, almost nothing comes back", () => {
  const s = pulse("none", 10, 1.025);
  assert.ok(Math.abs(S.peak(s).y) < 0.01);
});

test("a loose end swings twice as high as the pulse while it turns round", () => {
  const s = S.make();
  let most = 0;
  while (s.t < 1) {
    S.step(s, { v: 10, end: "loose", hand: S.bump(s.t + S.DT, 0.3, 0.25) });
    most = Math.max(most, s.y[S.POINTS - 1]);
  }
  near(most, 0.6, 0.03);
});

test("out and back takes 1.2 s at 10 m/s", () => {
  near(S.roundTrip(10), 1.2);
});

test("standing-wave rates for 10 m/s on 6 m: 0.833, 1.667, 2.5 Hz held at both ends", () => {
  near(S.standing(1, 10), 10 / 12);
  near(S.standing(2, 10), 2 * S.standing(1, 10));
  near(S.standing(3, 10), 2.5);
});

test("with a loose end: 0.417, 1.25, 2.083 Hz, odd multiples only", () => {
  near(S.standingLoose(1, 10), 10 / 24);
  near(S.standingLoose(2, 10), 3 * S.standingLoose(1, 10));
  near(S.standingLoose(3, 10), 5 * S.standingLoose(1, 10));
});

test("shaking at a standing-wave rate builds a far bigger swing than shaking between two of them", () => {
  const on = shaken("fixed", 10, S.standing(2, 10));
  const off = shaken("fixed", 10, (S.standing(2, 10) + S.standing(3, 10)) / 2);
  assert.ok(on > 4 * off, `${on} against ${off}`);
  assert.ok(on > 0.1);
});

test("the loose end resonates at its own rates, not the fixed end's", () => {
  const own = shaken("loose", 10, S.standingLoose(2, 10));
  const others = shaken("loose", 10, S.standing(1, 10));
  assert.ok(own > 3 * others, `${own} against ${others}`);
});

test("damping makes a travelling pulse shrink", () => {
  const s = pulse("fixed", 10, 0.425, 2);
  assert.ok(S.peak(s).y < 0.25 && S.peak(s).y > 0.1);
});

test("wavelength is speed over rate", () => {
  near(S.wavelength(10, 2.5), 4);
});
