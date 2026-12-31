// Checks on getting a message back from a carrier with a diode: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/detector/model.js";

const D = globalThis.DetectorModel;
const near = (a, b, slack) => assert.ok(Math.abs(a - b) <= slack, `${a} is not ${b}`);
const good = { volts: 1, diode: "germanium", smooth: 0.3 };

test("the carrier's swings are biggest when the message is highest and smallest when it is lowest", () => {
  near(D.size(1, 0.5), 1.6, 1e-9);
  near(D.size(1, 1.5), 0.4, 1e-9);
});

test("the incoming signal averages to nothing over whole swings", () => {
  const xs = [];
  for (let k = 0; k < 6000; k++) xs.push(D.incoming(1, k * 0.001));
  near(D.mean(xs), 0, 1e-3);
});

test("after the diode nothing is below zero, and the tops are lower by the diode's step", () => {
  for (let k = 0; k < 6000; k++) assert.ok(D.afterDiode(1, k * 0.001, "germanium") >= 0);
  near(D.afterDiode(1, 0.525, "germanium"), D.incoming(1, 0.525) - 0.2, 1e-9);
});

test("with no diode the earpiece hears nothing", () => {
  const none = { volts: 1, diode: null, smooth: 0.3 };
  assert.ok(D.sound(none) < 0.01);
  assert.ok(D.sound(good) > 0.3);
});

test("with a diode and the right smoothing the earpiece follows the message", () => {
  assert.ok(D.follows(good) > 0.95, `${D.follows(good)}`);
});

test("a copy with its bottom cut off scores well below a whole one", () => {
  const whole = D.copy(good);
  const cut = D.copy({ volts: 1, diode: "silicon", smooth: 0.3 });
  assert.ok(whole > 0.75, `${whole}`);
  assert.ok(cut < 0.8 * whole, `${cut} against ${whole}`);
  assert.ok(D.copy({ volts: 1, diode: null, smooth: 0.3 }) < 0.02);
});

test("too little smoothing leaves big bumps, more smoothing leaves small ones", () => {
  assert.ok(D.ripple({ ...good, smooth: 0.02 }) > 0.4);
  assert.ok(D.ripple(good) < 0.2);
  assert.ok(D.ripple({ ...good, smooth: 2 }) < D.ripple(good));
});

test("too much smoothing cannot follow the message down, so the sound shrinks", () => {
  assert.ok(D.sound({ ...good, smooth: 3 }) < 0.6 * D.sound(good));
});

test("a weak signal gets through germanium and not through silicon", () => {
  const weak = { volts: 0.3, diode: "germanium", smooth: 0.3 };
  assert.ok(D.sound(weak) > 0.05);
  assert.equal(D.sound({ ...weak, diode: "silicon" }), 0);
});

test("the words name what is wrong", () => {
  assert.match(D.say({ ...good, diode: null }), /No diode/);
  assert.match(D.say({ volts: 0.3, diode: "silicon", smooth: 0.3 }), /never clears/);
  assert.match(D.say({ volts: 1, diode: "silicon", smooth: 0.3 }), /quiet parts/);
  assert.match(D.say({ ...good, smooth: 0.02 }), /bumps/);
  assert.match(D.say({ ...good, smooth: 2 }), /too slowly/);
  assert.match(D.say(good), /That is the sound/);
});
