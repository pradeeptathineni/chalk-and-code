// Checks on the spring scale: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/spring-scale/model.js";

const S = globalThis.SpringModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("100 g weighs 0.98 N on Earth and 0.16 N on the Moon", () => {
  near(S.weight(0.1), 0.98);
  near(S.weight(0.1, "moon"), 0.16);
});

test("within the limit, twice the force gives twice the stretch", () => {
  for (const spring of ["a", "b"]) for (const f of [0.49, 0.98, 1.47]) near(S.stretch(spring, 2 * f), 2 * S.stretch(spring, f));
});

test("the constant found from any reading within the limit is the spring's own", () => {
  for (const [spring, { k }] of Object.entries(S.springs)) for (const grams of [50, 150, 300]) {
    const f = S.weight(grams / 1000);
    near(S.constantFrom(f, S.stretch(spring, f)), k);
  }
});

test("spring A passes its limit above 400 g on Earth, and spring B never does with 500 g", () => {
  assert.equal(S.pastLimit("a", S.weight(0.4)), false);
  assert.equal(S.pastLimit("a", S.weight(0.45)), true);
  assert.equal(S.pastLimit("b", S.weight(0.5)), false);
  assert.ok(S.stretch("a", S.weight(0.5)) > S.weight(0.5) / 10);
});

test("every unknown thing can be weighed on either spring without passing the limit", () => {
  for (const mass of Object.values(S.things)) for (const spring of ["a", "b"]) {
    const f = S.weight(mass);
    assert.equal(S.pastLimit(spring, f), false);
    near(S.pull(S.springs[spring].k, S.stretch(spring, f)), f);
  }
});

test("stored energy is half of k times the stretch squared, so twice the stretch stores four times as much", () => {
  near(S.stored(10, 0.2), 0.2);
  near(S.stored(10, 0.4), 4 * S.stored(10, 0.2));
});
