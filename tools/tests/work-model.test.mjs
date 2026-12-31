// Checks on the work meter: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/work-meter/model.js";

const W = globalThis.WorkModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("a straight lift needs the crate's whole weight", () => near(W.pullNeeded(20, 1), 196));

test("a smooth ramp four times as long needs a quarter of the force", () => near(W.pullNeeded(20, 4), 49));

test("on a smooth ramp the work is the same for every length, and equals the height energy gained", () => {
  for (const mass of [5, 20, 50]) for (const length of [1, 1.5, 2, 3.5, 5]) near(W.work(W.pullNeeded(mass, length), length), W.gained(mass), 1e-9);
});

test("a rough ramp always costs more work, and more the longer it is", () => {
  let last = W.gained(20);
  for (const length of [1.5, 2, 3, 4, 5]) {
    const joules = W.work(W.pullNeeded(20, length, true), length);
    assert.ok(joules > last, `${length} m`);
    last = joules;
  }
  near(W.pullNeeded(20, 1, true), 196);
});

test("power is work divided by time: the same lift in half the time takes twice the power", () => {
  near(W.power(196, 4), 49);
  near(W.power(196, 2), 2 * W.power(196, 4));
});
