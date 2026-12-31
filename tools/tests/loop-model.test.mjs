// tools/tests/loop-model.test.mjs - the two-loop circuit obeys both of Kirchhoff's rules
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/loop-walk/model.js";

const M = globalThis.LoopModel;
const near = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) <= slack, `${a} is not ${b}`);
const sets = [];
for (const v1 of [3, 9, 12]) for (const v2 of [0, 4.5, 12]) for (const r1 of [100, 470]) for (const r2 of [100, 1000]) for (const r3 of [220, 1000]) sets.push({ v1, v2, r1, r2, r3 });

test("what flows into the junction flows out, for every setting", () => {
  for (const set of sets) { const { into, out } = M.junction(set); near(into, out); }
});

test("every loop's rises and drops add to zero, for every setting", () => {
  for (const set of sets) for (const loop of M.LOOPS) near(M.walk(set, loop).at(-1).height, 0);
});

test("with battery 2 at zero it is one battery, with resistors 2 and 3 side by side", () => {
  const set = { v1: 9, v2: 0, r1: 100, r2: 400, r3: 400 };
  const { i1, i2, i3, top } = M.solve(set);
  near(i1, 9 / 300); // 100 Ω then 200 Ω
  near(top, 6);
  near(i2, 0.015);
  near(i3, -0.015); // down through resistor 3
});

test("a worked case by hand: 12 V and 6 V, 100 Ω each side, 200 Ω in the middle", () => {
  const { top, i1, i2, i3 } = M.solve({ v1: 12, v2: 6, r1: 100, r2: 200, r3: 100 });
  near(top, 7.2);
  near(i1, 0.048);
  near(i3, -0.012);
  near(i2, 0.036);
});

test("equal batteries and equal side resistors share the middle current equally", () => {
  const { i1, i2, i3 } = M.solve({ v1: 9, v2: 9, r1: 220, r2: 470, r3: 220 });
  near(i1, i3);
  near(i1 + i3, i2);
});

test("a weaker battery 2 has current driven backward through it, and the words say so", () => {
  const set = { v1: 12, v2: 3, r1: 100, r2: 1000, r3: 100 };
  assert.ok(M.solve(set).i3 < 0);
  assert.match(M.say(set, "outer"), /backward/);
  assert.match(M.say({ ...set, v2: 12 }, "left"), /Both batteries/);
  assert.match(M.say({ v1: 1, v2: 12, r1: 100, r2: 200, r3: 100 }, "left"), /Battery 1 is the weaker/);
  assert.match(M.say({ ...set, v2: 0 }, "left"), /set to zero/);
  assert.match(M.say({ v1: 8, v2: 12, r1: 100, r2: 200, r3: 100 }, "left"), /Battery 1 exactly matches/);
  assert.doesNotMatch(M.say({ ...set, v2: 0 }, "left"), /charged/);
});

test("the walk steps up at a battery and down at a resistor carrying current forward", () => {
  const steps = M.walk({ v1: 9, v2: 9, r1: 100, r2: 100, r3: 100 }, "left");
  assert.deepEqual(steps.map((step) => step.part), ["battery 1", "resistor 1", "resistor 2"]);
  near(steps[0].change, 9);
  assert.ok(steps[1].change < 0 && steps[2].change < 0);
});

test("numbers are written the way a person would", () => {
  assert.equal(M.tidy(0.048, "A"), "48.0 mA");
  assert.equal(M.tidy(0.0045, "A"), "4.5 mA");
  assert.equal(M.tidy(1.5, "A"), "1500.0 mA");
  assert.equal(M.tidy(7.2, "V"), "7.20 V");
  assert.equal(M.tidy(0, "A"), "0.0 mA");
});
