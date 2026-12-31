// Checks on tuning a ringing circuit: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/tuning/model.js";

const T = globalThis.TuningModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);

test("20 henries and 5 millifarads ring at about half a hertz", () => {
  near(T.ringsAt(0.005), 0.5033, 1e-3);
});

test("the capacitor for a station makes the circuit ring at that station", () => {
  for (const hertz of T.STATIONS) near(T.ringsAt(T.capacitorFor(hertz)), hertz);
  near(T.capacitorFor(0.7), 2.585e-3, 1e-3);
});

test("a push exactly in time builds the most current: volts over ohms, with no lag", () => {
  const tuned = T.current(0.7, T.capacitorFor(0.7), 4);
  near(tuned.amps, 0.25);
  assert.ok(Math.abs(tuned.lag) < 1e-9);
  assert.ok(T.current(0.69, T.capacitorFor(0.7), 4).amps < tuned.amps);
  assert.ok(T.current(0.71, T.capacitorFor(0.7), 4).amps < tuned.amps);
});

test("the dial reaches all three stations", () => {
  assert.ok(T.ringsAt(0.010) < T.STATIONS[0]);
  assert.ok(T.ringsAt(0.001) > T.STATIONS[2]);
});

test("tuned to the middle station with 4 ohms, the other two are held to under a tenth", () => {
  const c = T.capacitorFor(0.7);
  near(T.share(0.7, c, 4), 1);
  assert.ok(T.share(0.4, c, 4) < 0.1);
  assert.ok(T.share(1.1, c, 4) < 0.1);
  assert.equal(T.strongest(c, 4).hertz, 0.7);
  assert.ok(T.strongest(c, 4).lead > 10);
});

test("the band that gets through at half power or better is ohms over 2 pi henries wide", () => {
  near(T.bandwidth(4), 0.0318, 1e-2);
  const c = T.capacitorFor(0.7);
  // Half power is a share of 0.707. Find the two edges and measure between them
  const edge = (low, high) => {
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      if ((T.share(mid, c, 4) > Math.SQRT1_2) === (T.share(low, c, 4) > Math.SQRT1_2)) low = mid;
      else high = mid;
    }
    return low;
  };
  near(edge(0.7, 0.9) - edge(0.7, 0.5), T.bandwidth(4), 1e-6);
});

test("more resistance makes a broader peak that lets the neighbors in", () => {
  const c = T.capacitorFor(0.7);
  assert.ok(T.share(0.4, c, 20) > 3 * T.share(0.4, c, 4));
  assert.ok(T.strongest(c, 20).lead < T.strongest(c, 4).lead);
});

test("tuned in, the current in the loop is very nearly the one station alone", () => {
  const c = T.capacitorFor(0.7);
  let worst = 0;
  for (let i = 0; i < 400; i++) {
    const t = i * 0.05;
    worst = Math.max(worst, Math.abs(T.loopCurrent(t, c, 4) - 0.25 * Math.cos(2 * Math.PI * 0.7 * t)));
  }
  assert.ok(worst < 0.25 * 0.15, `off by ${worst}`);
});

test("between stations nothing builds up", () => {
  assert.ok(T.strongest(0.005, 4).share < 0.3);
});
