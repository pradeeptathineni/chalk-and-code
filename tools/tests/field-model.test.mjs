// Checks on the field map's physics: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/field-map/model.js";

const F = globalThis.FieldModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part + 1e-12, `${a} is not ${b}`);

test("1 nC pushes with about 900 N/C at 10 cm, straight away from it", () => {
  const v = F.from({ x: 0, y: 0, nc: 1 }, 0.1, 0);
  near(v.x, 898.8, 1e-6);
  near(v.y, 0);
});

test("twice as far, a quarter the push; twice the charge, twice the push", () => {
  const at = (nc, x) => F.size(F.from({ x: 0, y: 0, nc }, x, 0));
  near(at(1, 0.2), at(1, 0.1) / 4);
  near(at(2, 0.1), at(1, 0.1) * 2);
});

test("a negative charge pulls the test charge toward it", () => {
  assert.ok(F.from({ x: 0, y: 0, nc: -1 }, 0.1, 0).x < 0);
});

test("arrows add x with x and y with y", () => {
  const field = F.at([{ x: 0, y: 0, nc: 1 }, { x: 0.2, y: 0.1, nc: 1 }], 0.2, 0);
  near(field.total.x, field.parts[0].x + field.parts[1].x);
  near(field.total.y, field.parts[0].y + field.parts[1].y);
  // 1 nC at 20 cm to the left (225 N/C right) and 1 nC at 10 cm above (899 N/C down)
  near(F.size(field.total), Math.hypot(898.8 / 4, 898.8), 1e-6);
  assert.equal(F.direction(field.total).words, "down"); // 76 degrees below "right": nearer down than down and right
  assert.equal(F.direction(field.total).degrees, 284);
});

test("halfway between two equal charges the pushes cancel", () => {
  const field = F.at([{ x: 0, y: 0, nc: 2 }, { x: 0.4, y: 0, nc: 2 }], 0.2, 0);
  assert.ok(F.size(field.total) < 1e-9);
  assert.match(F.direction(field.total).words, /cancel/);
});

test("halfway between opposite charges the pushes agree", () => {
  const field = F.at([{ x: 0, y: 0, nc: 2 }, { x: 0.4, y: 0, nc: -2 }], 0.2, 0);
  near(F.size(field.total), 2 * F.size(field.parts[0]));
  assert.equal(F.direction(field.total).words, "right");
});

test("voltage is 90 V at 10 cm from 1 nC, and falls as 1 over distance", () => {
  near(F.voltage([{ x: 0, y: 0, nc: 1 }], 0.1, 0), 89.88, 1e-6);
  near(F.voltage([{ x: 0, y: 0, nc: 1 }], 0.2, 0), 44.94, 1e-6);
});

test("the voltages the voltage lesson quotes: 180, 90, and 45 V around 2 nC", () => {
  const a = [{ x: 0, y: 0, nc: 2 }];
  assert.equal(Math.round(F.voltage(a, 0.1, 0)), 180);
  assert.equal(Math.round(F.voltage(a, 0.2, 0)), 90);
  assert.equal(Math.round(F.voltage(a, 0.4, 0)), 45);
});

test("voltage is zero everywhere on the line midway between equal and opposite charges, though the push is not", () => {
  const pair = [{ x: 0, y: 0, nc: 2 }, { x: 0.3, y: 0, nc: -2 }];
  for (const y of [0, 0.1, 0.25]) near(F.voltage(pair, 0.15, y), 0);
  assert.ok(F.size(F.at(pair, 0.15, 0).total) > 1000);
});

test("the push is how steeply the voltage falls: volts per meter equal newtons per coulomb", () => {
  const a = [{ x: 0, y: 0, nc: 2 }];
  const slope = (F.voltage(a, 0.2 - 1e-5, 0) - F.voltage(a, 0.2 + 1e-5, 0)) / 2e-5;
  near(slope, F.at(a, 0.2, 0).total.x, 1e-6);
});
