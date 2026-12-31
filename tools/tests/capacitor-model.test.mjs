// Checks on the capacitor's physics: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/capacitor/model.js";

const C = globalThis.CapacitorModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

test("100 square centimeters, 2 mm apart, holds about 44 pF", () => {
  near(C.capacitance(100, 2), 44.27e-12, 1e-3);
});

test("twice the area holds twice as much; twice the gap holds half", () => {
  near(C.capacitance(200, 2), 2 * C.capacitance(100, 2));
  near(C.capacitance(100, 4), C.capacitance(100, 2) / 2);
});

test("on a 6 V battery: charge is capacitance times voltage, and energy is half of charge times voltage", () => {
  const s = C.state({ cm2: 100, mm: 2, volts: 6 });
  near(s.coulombs, 44.27e-12 * 6, 1e-3); // 0.27 nC
  near(s.joules, 0.5 * s.coulombs * 6);
  near(s.field, 3000); // 6 V across 2 mm
});

test("with the battery away the charge stays, so pulling the plates apart raises the voltage and the energy", () => {
  const before = C.state({ cm2: 100, mm: 2, volts: 6 });
  const after = C.state({ cm2: 100, mm: 4, volts: 6, charge: before.coulombs });
  near(after.coulombs, before.coulombs);
  near(after.volts, 12);
  near(after.joules, 2 * before.joules); // the work of pulling them apart
  near(after.field, before.field); // same charge, same push in the gap
});

test("with the battery on, pulling the plates apart halves the charge instead", () => {
  const before = C.state({ cm2: 100, mm: 2, volts: 6 });
  const after = C.state({ cm2: 100, mm: 4, volts: 6 });
  near(after.volts, 6);
  near(after.coulombs, before.coulombs / 2);
});

test("filling reaches 63% after one time constant and emptying falls to 37%", () => {
  const farads = 100e-6;
  const ohms = 10e3; // one second
  near(C.timeConstant(ohms, farads), 1);
  near(C.filling(9, ohms, farads, 1), 9 * (1 - 1 / Math.E));
  near(C.emptying(9, ohms, farads, 1), 9 / Math.E);
  assert.ok(C.filling(9, ohms, farads, 5) > 0.99 * 9);
});
