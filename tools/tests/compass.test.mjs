// tools/tests/compass.test.mjs - Checks on the compass and straightedge geometry: node --test tools/tests
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/compass-and-straightedge/model.js";

const G = globalThis.GeoModel;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const board = (points, shapes = []) => ({ points, shapes });

test("two lines cross once, unless they are parallel", () => {
  const b = board([{ x: 0, y: 0, label: "A" }, { x: 4, y: 4, label: "B" }, { x: 0, y: 4, label: "C" }, { x: 4, y: 0, label: "D" }, { x: 1, y: 0, label: "E" }, { x: 5, y: 4, label: "F" }]);
  const [x] = G.crossings(b, { kind: "line", a: "A", b: "B" }, { kind: "line", a: "C", b: "D" });
  near(x.x, 2); near(x.y, 2);
  assert.equal(G.crossings(b, { kind: "line", a: "A", b: "B" }, { kind: "line", a: "E", b: "F" }).length, 0);
});

test("a line meets a circle twice, once, or not at all", () => {
  const b = board([{ x: 0, y: 0, label: "O" }, { x: 5, y: 0, label: "R" }, { x: -9, y: 3, label: "A" }, { x: 9, y: 3, label: "B" }, { x: -9, y: 5, label: "C" }, { x: 9, y: 5, label: "D" }, { x: -9, y: 7, label: "E" }, { x: 9, y: 7, label: "F" }]);
  const circle = { kind: "circle", c: "O", p: "R" };
  const two = G.crossings(b, { kind: "line", a: "A", b: "B" }, circle);
  assert.equal(two.length, 2);
  near(Math.abs(two[0].x), 4); near(two[0].y, 3); // a 3-4-5 triangle
  assert.equal(G.crossings(b, circle, { kind: "line", a: "C", b: "D" }).length, 1);
  assert.equal(G.crossings(b, circle, { kind: "line", a: "E", b: "F" }).length, 0);
});

test("two circles of radius AB cross at the tips of equal-sided triangles", () => {
  const b = board([{ x: 0, y: 0, label: "A" }, { x: 2, y: 0, label: "B" }]);
  const found = G.crossings(b, { kind: "circle", c: "A", p: "B" }, { kind: "circle", c: "B", p: "A" });
  assert.equal(found.length, 2);
  for (const q of found) { near(q.x, 1); near(Math.abs(q.y), Math.sqrt(3)); }
});

test("a tap prefers a point, then a crossing, then a shape", () => {
  const b = G.start("triangle");
  G.apply(b, { circle: ["A", "B"] });
  G.apply(b, { circle: ["B", "A"] });
  assert.equal(G.snap(b, { x: -12.5, y: 8.4 }, 1).kind, "point");
  const top = G.snap(b, { x: 0.3, y: -14.2 }, 1);
  assert.equal(top.kind, "crossing");
  near(top.x, 0);
  assert.equal(G.snap(b, { x: -13, y: -17.5 }, 1).kind, "shape");
  assert.equal(G.snap(b, { x: 40, y: -28 }, 1).kind, "free");
});

test("the same line or circle is not drawn twice", () => {
  const b = G.start("triangle");
  assert.equal(G.addLine(b, "B", "A"), b.shapes[0]);
  G.addCircle(b, "A", "B");
  G.addCircle(b, "A", "B");
  assert.equal(b.shapes.length, 2);
});

for (const [name, challenge] of Object.entries(G.CHALLENGES)) {
  if (!challenge.steps.length) continue;
  test(`${name}: the written steps solve it, and not before the last step`, () => {
    const b = G.start(name);
    assert.ok(!challenge.solved(b));
    challenge.steps.forEach((step, i) => {
      assert.ok(G.apply(b, step), `step ${i + 1} made nothing`);
      assert.equal(challenge.solved(b), i === challenge.steps.length - 1, `after step ${i + 1}`);
    });
  });
}

test("a point placed by eye doesn't count", () => {
  const b = G.start("triangle");
  G.mark(b, { x: 0, y: 8 - 22.5167 }, "C"); // very nearly the tip
  G.addLine(b, "A", "C");
  G.addLine(b, "B", "C");
  assert.ok(!G.CHALLENGES.triangle.solved(b));
});
