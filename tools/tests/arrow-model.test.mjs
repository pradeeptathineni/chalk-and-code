// Checks on arrow parts: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/arrow-parts/model.js";

const A = globalThis.ArrowModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("an arrow of 5 at 30 degrees is about 4.33 across and exactly 2.5 up", () => {
  const { across, up } = A.parts(5, 30);
  near(across, 4.330127, 1e-6);
  near(up, 2.5);
});

test("the parts point the right way in every quarter", () => {
  assert.ok(A.parts(4, 120).across < 0 && A.parts(4, 120).up > 0);
  assert.ok(A.parts(4, 200).across < 0 && A.parts(4, 200).up < 0);
  assert.ok(A.parts(4, 300).across > 0 && A.parts(4, 300).up < 0);
  near(A.parts(4, 90).across, 0);
  near(A.parts(4, 180).up, 0);
});

test("splitting an arrow and building it again gives the same arrow", () => {
  for (const length of [1, 2.5, 8]) for (const degrees of [0, 35, 90, 145, 250, 355]) {
    const { across, up } = A.parts(length, degrees);
    const back = A.fromParts(across, up);
    near(back.length, length);
    near(back.degrees, degrees, 1e-9);
  }
});

test("3 across and 4 up is an arrow of 5 at about 53 degrees", () => {
  const { length, degrees } = A.fromParts(3, 4);
  near(length, 5);
  near(degrees, 53.130102, 1e-6);
});

test("arrows add part by part, and opposite arrows cancel", () => {
  near(A.add([{ length: 3, degrees: 0 }, { length: 4, degrees: 90 }]).length, 5);
  near(A.add([{ length: 6, degrees: 40 }, { length: 6, degrees: 220 }]).length, 0);
  const sum = A.add([{ length: 5, degrees: 30 }, { length: 4, degrees: 120 }]);
  near(sum.across, 5 * A.cosine(30) + 4 * A.cosine(120));
  near(sum.up, 5 * A.sine(30) + 4 * A.sine(120));
});
