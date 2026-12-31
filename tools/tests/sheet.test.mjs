// tools/tests/sheet.test.mjs - Checks on the small spreadsheet: node --test tools/tests
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/sheet/model.js";

const S = globalThis.SheetModel;
const value = (cells, name) => S.evaluate(cells)[name];

test("numbers, words, and empty cells", () => {
  const out = S.evaluate({ A1: "12", A2: " 3.5 ", A3: "Lawn", A4: "1,250" });
  assert.deepEqual(out.A1, { value: 12 });
  assert.deepEqual(out.A2, { value: 3.5 });
  assert.deepEqual(out.A3, { text: "Lawn" });
  assert.deepEqual(out.A4, { value: 1250 });
  assert.deepEqual(out.B1, { text: "" });
});

test("a formula follows the order of operations", () => {
  assert.equal(value({ A1: "=3+4*2" }, "A1").value, 11);
  assert.equal(value({ A1: "=(3+4)*2" }, "A1").value, 14);
  assert.equal(value({ A1: "=2*3^2" }, "A1").value, 18);
  assert.equal(value({ A1: "=20-6-4" }, "A1").value, 10);
  assert.equal(value({ A1: "=-3+5" }, "A1").value, 2);
  assert.equal(value({ A1: "=2^3^2" }, "A1").value, 512);
});

test("a formula reads other cells, in any order, in either case", () => {
  const cells = { A1: "=B1*2", B1: "=C1+1", C1: "4", D1: "=a1 + b1" };
  assert.equal(value(cells, "A1").value, 10);
  assert.equal(value(cells, "D1").value, 15);
  assert.equal(value({ A1: "=B1+1" }, "A1").value, 1); // an empty cell counts as 0
});

test("SUM and friends work over a block and skip words and gaps", () => {
  const cells = { A1: "Price", A2: "10", A3: "20", A4: "", A5: "30", B1: "=SUM(A1:A5)", B2: "=AVERAGE(A2:A5)", B3: "=MAX(A1:A5)-MIN(A1:A5)", B4: "=COUNT(A1:A5)", B5: "=SUM(A2,A3)*2" };
  const out = S.evaluate(cells);
  assert.equal(out.B1.value, 60);
  assert.equal(out.B2.value, 20);
  assert.equal(out.B3.value, 20);
  assert.equal(out.B4.value, 3);
  assert.equal(out.B5.value, 60);
});

test("problems are named, not hidden", () => {
  assert.match(value({ A1: "=A2", A2: "=A1" }, "A1").error, /circle/);
  assert.match(value({ A1: "=4/0" }, "A1").error, /zero/);
  assert.match(value({ A1: "=B1+1", B1: "Lawn" }, "A1").error, /words/);
  assert.ok(value({ A1: "=3+" }, "A1").error);
  assert.ok(value({ A1: "=F1" }, "A1").error);
  assert.ok(value({ A1: "=A99" }, "A1").error);
  assert.ok(value({ A1: "=HELLO(A2)" }, "A1").error);
  assert.ok(value({ A1: "=3 # 4" }, "A1").error);
});

test("copying a formula down moves its cell names", () => {
  assert.equal(S.shift("=A1*B1", 1), "=A2*B2");
  assert.equal(S.shift("=SUM(A1:A3)+2", 2), "=SUM(A3:A5)+2");
  assert.equal(S.shift("=A1*2", 0, 1), "=B1*2");
  assert.equal(S.shift("12", 3), "12");
  const cells = S.fillDown({ A1: "1", A2: "=A1*2" }, "A2");
  assert.equal(cells.A3, "=A2*2");
  assert.equal(cells.A10, "=A9*2");
  assert.equal(S.evaluate(cells).A10.value, 512);
});

test("values are shown tidily", () => {
  assert.equal(S.show({ value: 1234.5 }), "1,234.5");
  assert.equal(S.show({ value: 0.126 }), "0.13");
  assert.equal(S.show({ value: 1048576 }), "1,048,576");
  assert.equal(S.show({ text: "Lawn" }), "Lawn");
  assert.equal(S.show({ error: "x" }), "?");
});

test("STDEV gives the spread of a column of readings", () => {
  const cells = { A1: "2", A2: "4", A3: "4", A4: "4", A5: "5", A6: "5", A7: "7", A8: "9", B1: "=STDEV(A1:A8)", B2: "=STDEV(A1:A1)", B3: "=STDEV(A1:A8)/COUNT(A1:A8)^0.5" };
  const out = S.evaluate(cells);
  assert.ok(Math.abs(out.B1.value - Math.sqrt(32 / 7)) < 1e-12);
  assert.match(out.B2.error, /two numbers/);
  assert.ok(Math.abs(out.B3.value - Math.sqrt(32 / 7) / Math.sqrt(8)) < 1e-12);
});
