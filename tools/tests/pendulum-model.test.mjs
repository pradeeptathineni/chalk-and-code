// Checks on the pendulum: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/pendulum/model.js";

const P = globalThis.PendulumModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);
const deg = (d) => (d * Math.PI) / 180;

// Run the stepper and time one full swing: from release to the second time the speed turns from negative to positive
function timedPeriod(length, g, start, drag = 0) {
  let s = { angle: start, speed: 0 };
  const dt = 0.0005;
  let t = 0;
  let turns = 0;
  for (;;) {
    const next = P.step(s, dt, length, g, drag);
    t += dt;
    if (s.speed < 0 && next.speed >= 0) turns += 1; // far side
    if (s.speed > 0 && next.speed <= 0) {
      // back where it started: fine-tune inside the step
      return t - dt + (dt * s.speed) / (s.speed - next.speed);
    }
    s = next;
    if (t > 100) throw new Error("never came back");
  }
}

test("a 1 m pendulum on Earth swings in 2.006 s", () => {
  near(P.smallPeriod(1), 2.0061, 1e-4);
});

test("four times the length doubles the period", () => {
  near(P.smallPeriod(4), 2 * P.smallPeriod(1));
});

test("a seconds pendulum is 0.994 m long", () => {
  near(P.lengthFor(2), 0.9940, 1e-4);
  near(P.smallPeriod(P.lengthFor(2)), 2);
});

test("on the Moon the same pendulum takes about two and a half times as long", () => {
  near(P.smallPeriod(1, 1.62) / P.smallPeriod(1), Math.sqrt(9.81 / 1.62));
});

test("small swings: the exact period matches the simple rule", () => {
  near(P.period(1, 9.81, deg(2)), P.smallPeriod(1), 1e-4);
});

test("wide swings take longer: 1.7% at 30 degrees, 7.3% at 60, 18% at 90", () => {
  near(P.period(1, 9.81, deg(30)) / P.smallPeriod(1), 1.01741, 1e-5);
  near(P.period(1, 9.81, deg(60)) / P.smallPeriod(1), 1.07318, 1e-5);
  near(P.period(1, 9.81, deg(90)) / P.smallPeriod(1), 1.18034, 1e-5);
});

test("the stepper swings with the exact period", () => {
  near(timedPeriod(1, 9.81, deg(10)), P.period(1, 9.81, deg(10)), 1e-5);
  near(timedPeriod(0.5, 9.81, deg(60)), P.period(0.5, 9.81, deg(60)), 1e-5);
  near(timedPeriod(1.5, 1.62, deg(30)), P.period(1.5, 1.62, deg(30)), 1e-5);
});

test("without drag the energy holds, and mass only scales it", () => {
  let s = { angle: deg(40), speed: 0 };
  const start = P.energy(s, 1, 9.81, 1).total;
  for (let i = 0; i < 20000; i++) s = P.step(s, 0.001, 1, 9.81);
  near(P.energy(s, 1, 9.81, 1).total, start, 1e-8);
  near(P.energy(s, 1, 9.81, 3).total, 3 * P.energy(s, 1, 9.81, 1).total);
});

test("with drag the swings shrink but keep nearly the same time", () => {
  let s = { angle: deg(20), speed: 0 };
  for (let i = 0; i < 20000; i++) s = P.step(s, 0.001, 1, 9.81, 0.1);
  assert.ok(P.energy(s, 1, 9.81, 1).total < 0.2 * P.energy({ angle: deg(20), speed: 0 }, 1, 9.81, 1).total);
  near(timedPeriod(1, 9.81, deg(20), 0.1), P.period(1, 9.81, deg(20)), 5e-3);
});

test("gravity comes back from a length and a period", () => {
  near(P.gravityFrom(1, P.smallPeriod(1)), 9.81);
  near(P.gravityFrom(0.8, 1.79), 9.857, 1e-3);
});
