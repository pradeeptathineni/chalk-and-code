// Checks on inside a battery: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/inside-a-battery/model.js";

const C = globalThis.CellModel;

test("the voltages: an alkaline cell starts at 1.5 V and a lithium-ion one sits around 3.7 V", () => {
  assert.equal(C.volts("alkaline", 1), 1.5);
  assert.equal(C.volts("lithium", 0.5).toFixed(1), "3.7");
  assert.equal(C.volts("alkaline", 0), 0);
});

test("using a cell empties it, charging refills only the rechargeable kind, and off changes nothing", () => {
  assert.equal(C.step("alkaline", 0.5, "on", 1), 0);
  assert.equal(C.step("lithium", 0.5, "charge", 0.25), 0.75);
  assert.equal(C.step("lithium", 0.9, "charge", 0.25), 1);
  assert.equal(C.step("alkaline", 0.5, "charge", 0.25), 0.5);
  assert.equal(C.step("lithium", 0.5, "off", 0.25), 0.5);
});

test("charging runs both electrons and ions backward, and a flat cell moves neither", () => {
  assert.deepEqual(C.flow("lithium", 0.5, "on"), { electrons: "plus", ions: "plus" });
  assert.deepEqual(C.flow("lithium", 0.5, "charge"), { electrons: "minus", ions: "minus" });
  assert.deepEqual(C.flow("alkaline", 0.5, "on"), { electrons: "plus", ions: "minus" });
  assert.deepEqual(C.flow("alkaline", 0, "on"), { electrons: null, ions: null });
  assert.deepEqual(C.flow("alkaline", 0.5, "charge"), { electrons: null, ions: null });
});
