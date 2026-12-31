// Checks on the push between charges and the pull between masses: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/inverse-square/model.js";

const I = globalThis.InverseModel;
const near = (a, b, part = 1e-3) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

test("two charges of 50 nC, 5 cm apart, push with about 9 thousandths of a newton", () => {
  near(I.charges(50e-9, 50e-9, 0.05), 8.9875e-3);
});

test("like charges push apart, unlike pull together, and no charge gives no force", () => {
  assert.equal(I.way(I.charges(1e-9, 1e-9, 0.1)), "apart");
  assert.equal(I.way(I.charges(1e-9, -1e-9, 0.1)), "together");
  assert.equal(I.way(I.charges(-2e-9, -3e-9, 0.1)), "apart");
  assert.equal(I.way(I.charges(0, 5e-9, 0.1)), "none");
});

test("twice as far gives a quarter of the push, and three times as far a ninth", () => {
  const start = I.charges(20e-9, 30e-9, 0.1);
  near(I.charges(20e-9, 30e-9, 0.2), start / 4);
  near(I.charges(20e-9, 30e-9, 0.3), start / 9);
  near(I.atDistance(36, 3), 4);
  near(I.atDistance(36, 0.5), 144);
});

test("doubling one charge doubles the push, and doubling both makes it four times", () => {
  const start = I.charges(10e-9, 10e-9, 0.1);
  near(I.charges(20e-9, 10e-9, 0.1), 2 * start);
  near(I.charges(20e-9, 20e-9, 0.1), 4 * start);
});

test("two 10 tonne boulders 2 meters apart pull with under 2 thousandths of a newton", () => {
  near(I.masses(1e4, 1e4, 2), 1.6685e-3);
});

test("the Earth pulls a 1 kilogram mass at its surface with about 9.8 newtons", () => {
  near(I.masses(5.972e24, 1, 6.371e6), 9.82, 5e-3);
});

test("forces are named by an everyday weight", () => {
  assert.equal(I.about(0.01), "about the weight of a paperclip");
  assert.equal(I.about(0.09), "about 2 times the weight of a sheet of paper");
  assert.equal(I.about(0.00225), "about a quarter of the weight of a paperclip");
  assert.equal(I.about(0.000104), "about half the weight of a grain of rice");
  assert.equal(I.about(0.00167), "about a sixth of the weight of a paperclip");
  assert.equal(I.about(0), "nothing at all");
  assert.match(I.about(1e-9), /far less/);
});

test("forces are written with a sensible unit", () => {
  assert.equal(I.tidy(0.0089875), "8.99 mN");
  assert.equal(I.tidy(-0.225), "225 mN");
  assert.equal(I.tidy(1.6685e-3), "1.67 mN");
  assert.equal(I.tidy(4.2e-7), "420 nN");
  assert.equal(I.tidy(2.5), "2.50 N");
});
