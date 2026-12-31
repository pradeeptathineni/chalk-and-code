// Checks on a multimeter and the circuit it disturbs: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/meter-bench/model.js";

const M = globalThis.MeterModel;

test("the words about volts in the loop match the reading", () => {
  assert.match(M.say({ ohms: 100, mode: "volts", place: "loop", meter: "digital" }), /nearly the whole battery/);
  assert.match(M.say({ ohms: 10e6, mode: "volts", place: "loop", meter: "digital" }), /only its own share/);
  assert.match(M.say({ ohms: 10e6, mode: "volts", place: "loop", meter: "needle" }), /only its own share/);
  assert.match(M.say({ ohms: 10e3, mode: "volts", place: "resistor", meter: "needle" }), /not a hundred times/);
});
const near = (a, b, part = 1e-3) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-15, `${a} is not ${b}`);
const base = { ohms: 10e3, mode: "volts", place: "resistor", meter: "digital" };

test("with no meter, two equal 10 kΩ resistors share the 9 volts and carry 0.45 mA", () => {
  const real = M.truth(10e3);
  near(real.resistor, 4.5, 1e-3);
  near(real.amps, 0.00045, 1e-3);
});

test("a digital meter across a 10 kΩ resistor reads within a tenth of a percent", () => {
  const result = M.read(base);
  assert.ok(M.off(result) < 0.001);
  near(result.reading, 4.5, 2e-3);
});

test("the same meter across a 10 MΩ resistor reads 3 volts where 4.5 were", () => {
  const result = M.read({ ...base, ohms: 10e6 });
  near(result.reading, 3, 1e-3);
  near(result.was, 4.5, 1e-3);
  near(M.off(result), 1 / 3, 1e-2);
});

test("an old needle meter is far too low across 1 MΩ, and fine across 1 kΩ", () => {
  assert.ok(M.off(M.read({ ...base, ohms: 1e6, meter: "needle" })) > 0.6);
  assert.ok(M.off(M.read({ ...base, ohms: 100e3, meter: "needle" })) > 0.15);
  assert.ok(M.off(M.read({ ...base, ohms: 1e3, meter: "needle" })) < 0.01);
});

test("set to amps in the loop it reads the current, a little low when the loop's resistance is small", () => {
  near(M.read({ ...base, mode: "amps", place: "loop" }).reading, 0.00045, 1e-3);
  const small = M.read({ ...base, ohms: 10, mode: "amps", place: "loop" });
  near(small.reading, 9 / 22, 1e-6);
  near(small.was, 9 / 21, 1e-6);
  assert.ok(M.off(small) > 0.04);
});

test("set to volts in the loop it reads nearly the whole battery and nearly stops the current", () => {
  const result = M.read({ ...base, place: "loop" });
  assert.ok(result.reading > 8.9);
  assert.ok(result.loop < 1e-6);
  assert.equal(result.was, null);
});

test("set to amps across the battery it blows its fuse", () => {
  const result = M.read({ ...base, mode: "amps", place: "battery" });
  assert.equal(result.fuse, true);
  assert.equal(result.reading, 0);
  assert.ok(result.wouldBe > 4);
});

test("set to amps across a 10 kΩ resistor it cuts that resistor out and reads twice the true current", () => {
  const result = M.read({ ...base, mode: "amps", place: "resistor" });
  assert.equal(result.fuse, false);
  near(result.reading, 0.0009, 2e-3);
  assert.equal(result.was, null);
});

test("readings are written with sensible units", () => {
  assert.equal(M.tidy(4.4978, "V"), "4.50 V");
  assert.equal(M.tidy(0.00045, "A"), "450 µA");
  assert.equal(M.tidy(0.409, "A"), "409 mA");
  assert.equal(M.tidy(10e6, "Ω"), "10 MΩ");
  assert.equal(M.tidy(0.045, "V"), "45.0 mV");
});

test("the words name each mistake", () => {
  assert.match(M.say(base), /trust the reading/);
  assert.match(M.say({ ...base, ohms: 10e6 }), /second path/);
  assert.match(M.say({ ...base, place: "loop" }), /Volts are measured across/);
  assert.match(M.say({ ...base, mode: "amps", place: "battery" }), /fuse blows/);
  assert.match(M.say({ ...base, mode: "amps", place: "resistor" }), /easy path/);
  assert.match(M.say({ ...base, mode: "amps", place: "loop" }), /trust the reading/);
  assert.match(M.say({ ...base, ohms: 10, mode: "amps", place: "loop" }), /less than the current/);
});
