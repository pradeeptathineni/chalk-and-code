// tools/tests/wire-model.test.mjs - the field of a wire and a coil, and the compass in it
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/wire-field/model.js";

const M = globalThis.WireModel;
const near = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) <= slack * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

test("a wire's field: 1 amp at 1 centimeter is 20 microteslas", () => {
  near(M.wire(1, 0.01), 20e-6);
  near(M.wire(5, 0.05), 20e-6);
});

test("the field goes in step with the current and falls as one over the distance", () => {
  near(M.wire(6, 0.03), 2 * M.wire(3, 0.03));
  near(M.wire(4, 0.06), M.wire(4, 0.03) / 2);
});

test("the field circles the wire: counterclockwise for a current toward the viewer", () => {
  const east = M.at(3, 0.05, 0, false); // east of the wire it points north
  near(east.x, 0);
  assert.ok(east.y > 0);
  const north = M.at(3, 0, 0.05, false); // north of the wire it points west
  assert.ok(north.x < 0);
  near(north.y, 0);
  const back = M.at(-3, 0, 0.05, false); // and the other way for the other current
  assert.ok(back.x > 0);
});

test("the field is at right angles to the line from the wire, everywhere", () => {
  for (const [x, y] of [[0.02, 0.01], [-0.03, 0.04], [0.05, -0.02]]) {
    const field = M.at(2, x, y, false);
    near(field.x * x + field.y * y, 0, 1e-12);
  }
});

test("the compass turns 45 degrees where the wire's field equals Earth's", () => {
  near(M.needle(5, 0.05), 45, 1e-9);
  near(M.needle(-5, 0.05), -45, 1e-9);
  assert.equal(M.needle(0, 0.05), 0);
});

test("the compass works as a meter: the angle gives back the current", () => {
  for (const amps of [0.5, 2, 7.5]) near(M.currentFor(M.needle(amps, 0.04), 0.04), amps, 1e-9);
});

test("no current is ever enough to turn the needle a full 90 degrees", () => {
  assert.ok(M.needle(10, 0.02) < 90);
  assert.ok(M.needle(10, 0.02) > 75);
});

test("a long coil: 1,000 turns a meter and 1 amp gives about 1.26 milliteslas", () => {
  near(M.coil(1000, 1), 1.2566e-3, 1e-4);
  near(M.coil(2000, 1), 2 * M.coil(1000, 1));
  near(M.coil(1000, 3), 3 * M.coil(1000, 1));
});

test("numbers and words read the way a person would say them", () => {
  assert.equal(M.tidy(20e-6), "20 µT");
  assert.equal(M.tidy(4e-6), "4.0 µT");
  assert.equal(M.tidy(1.2566e-3), "1.26 mT");
  assert.match(M.say({ mode: "wire", amps: 5, centimeters: 5 }), /45° from north\. At 45°/);
  assert.match(M.say({ mode: "wire", amps: -2, centimeters: 5 }), /clockwise.*east/);
  assert.match(M.say({ mode: "coil", amps: 1, turns: 10 }), /to the right.*63 times/);
  assert.match(M.say({ mode: "wire", amps: 0, centimeters: 5 }), /north/);
  assert.match(M.say({ mode: "wire", amps: 5, centimeters: 5, earth: false }), /lies along a circle.*counterclockwise/);
  assert.doesNotMatch(M.say({ mode: "wire", amps: 5, centimeters: 5, earth: false }), /north/);
  assert.doesNotMatch(M.say({ mode: "wire", amps: 0, centimeters: 5, earth: false }), /north/);
  assert.match(M.say({ mode: "coil", amps: 10, turns: 20 }), /about 1,300 times/);
});
