// tools/tests/park-model.test.mjs - Checks on the park planner's arithmetic: node --test tools/tests
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/park-planner/model.js";

const M = globalThis.ParkModel;
const close = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) <= slack, `${a} is not ${b}`);

test("a rectangle's area and edge follow the scale", () => {
  const lawn = { kind: "lawn", x: 0, y: 0, w: 6, h: 4 };
  assert.equal(M.area(lawn, 1), 24);
  assert.equal(M.area(lawn, 2), 96); // double the scale, four times the area
  assert.equal(M.area(lawn, 5), 600);
  assert.equal(M.edge(lawn, 2), 40);
});

test("a pond uses pi", () => {
  const pond = { kind: "pond", x: 5, y: 5, r: 2 };
  close(M.area(pond, 2), Math.PI * 16);
  close(M.edge(pond, 2), Math.PI * 8);
  const [water, edging] = M.lines(pond, 2);
  close(water.cost, Math.PI * 16 * 110);
  close(edging.cost, Math.PI * 8 * 30);
});

test("the bill adds like parts and the fence", () => {
  const items = [
    { kind: "lawn", x: 0, y: 0, w: 5, h: 2 },
    { kind: "lawn", x: 0, y: 3, w: 5, h: 2 },
    { kind: "tree", x: 9, y: 9 },
    { kind: "tree", x: 10, y: 9 },
    { kind: "bench", x: 12, y: 9 },
  ];
  const { rows, total } = M.bill(items, 2, true);
  const by = Object.fromEntries(rows.map((row) => [row.label, row]));
  assert.equal(by.Lawn.amount, 80);
  assert.equal(by.Lawn.cost, 640);
  assert.equal(by.Tree.amount, 2);
  assert.equal(by.Tree.cost, 360);
  assert.equal(by.Fence.amount, 160); // 2 × (48 + 32) meters
  assert.equal(by.Fence.cost, 4480);
  assert.equal(total, 640 + 360 + 350 + 4480);
  assert.equal(M.bill(items, 2, false).total, 640 + 360 + 350);
});

test("ground can only be one thing", () => {
  const lawn = { kind: "lawn", x: 2, y: 2, w: 4, h: 4 };
  assert.ok(M.clash(lawn, { kind: "path", x: 5, y: 3, w: 4, h: 1 }));
  assert.ok(!M.clash(lawn, { kind: "path", x: 6, y: 3, w: 4, h: 1 })); // edges touch
  const pond = { kind: "pond", x: 12, y: 8, r: 2 };
  assert.ok(M.clash(pond, { kind: "lawn", x: 13, y: 8, w: 3, h: 3 }));
  assert.ok(!M.clash(pond, { kind: "lawn", x: 14, y: 8, w: 3, h: 3 }));
  assert.ok(!M.clash(pond, { kind: "lawn", x: 14, y: 10, w: 2, h: 2 })); // near the corner, but outside the circle
  assert.ok(M.clash(pond, { kind: "pond", x: 15, y: 8, r: 2 }));
  assert.ok(!M.clash(pond, { kind: "pond", x: 16, y: 8, r: 2 }));
});

test("trees and benches stand on anything but water or each other", () => {
  const lawn = { kind: "lawn", x: 2, y: 2, w: 4, h: 4 };
  const pond = { kind: "pond", x: 12, y: 8, r: 2 };
  assert.ok(!M.clash(lawn, { kind: "tree", x: 3, y: 3 }));
  assert.ok(M.clash(pond, { kind: "tree", x: 12, y: 8 }));
  assert.ok(M.clash({ kind: "tree", x: 3, y: 3 }, { kind: "bench", x: 3, y: 3 }));
});

test("nothing leaves the plot or shrinks to nothing", () => {
  assert.ok(M.inside({ kind: "lawn", x: 18, y: 12, w: 6, h: 4 }));
  assert.ok(!M.inside({ kind: "lawn", x: 19, y: 12, w: 6, h: 4 }));
  assert.ok(!M.inside({ kind: "lawn", x: 1, y: 1, w: 0, h: 4 }));
  assert.ok(!M.inside({ kind: "pond", x: 1, y: 5, r: 2 }));
  assert.ok(M.inside({ kind: "tree", x: 23, y: 15 }));
  assert.ok(!M.inside({ kind: "tree", x: 24, y: 15 }));
});

test("a new part lands in the first free place", () => {
  const items = [{ kind: "lawn", x: 0, y: 0, w: 6, h: 4 }];
  assert.deepEqual(M.place(items, "lawn"), { kind: "lawn", x: 6, y: 0, w: 6, h: 4 });
  assert.deepEqual(M.place([], "pond"), { kind: "pond", x: 2, y: 2, r: 2 });
  const full = [{ kind: "lawn", x: 0, y: 0, w: 24, h: 16 }];
  assert.equal(M.place(full, "play"), null);
  assert.deepEqual(M.place(full, "tree"), { kind: "tree", x: 0, y: 0 });
});

test("cover is a share of the plot", () => {
  const cover = M.cover([{ kind: "lawn", x: 0, y: 0, w: 12, h: 8 }, { kind: "path", x: 0, y: 8, w: 24, h: 1 }]);
  assert.equal(cover.lawn, 0.25);
  assert.equal(cover.path, 1 / 16);
});

test("a route's length uses the Pythagorean theorem on a slant", () => {
  const route = [{ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 3, y: 10 }];
  assert.equal(M.routeLength(route, 1), 11);
  assert.equal(M.routeLength(route, 5), 55);
  assert.equal(M.routeLength([{ x: 1, y: 1 }], 5), 0);
});

test("timed walks are repeatable and believable", () => {
  const a = M.random(7), b = M.random(7);
  for (let i = 0; i < 5; i++) assert.equal(M.timedWalk(100, a), M.timedWalk(100, b));
  const rnd = M.random(1);
  for (let i = 0; i < 500; i++) {
    const seconds = M.timedWalk(100, rnd);
    assert.ok(seconds > 55 && seconds < 105, `${seconds} s for 100 m`);
  }
});

test("the best line through the origin finds the walking pace", () => {
  assert.equal(M.bestSlope([{ x: 10, y: 8 }, { x: 20, y: 16 }, { x: 50, y: 40 }]), 0.8);
  const rnd = M.random(3);
  const points = [];
  for (let i = 0; i < 400; i++) {
    const x = 20 + Math.floor(rnd() * 19) * 10;
    points.push({ x, y: M.timedWalk(x, rnd) });
  }
  const slope = M.bestSlope(points);
  assert.ok(slope > 0.7 && slope < 0.8, `slope ${slope}`); // about 1.35 meters a second
  assert.ok(M.typicalMiss(points, slope) < M.typicalMiss(points, 1));
});

test("the usual best-fit line recovers a known line", () => {
  const { slope, start } = M.bestLine([{ x: 0, y: 3 }, { x: 1, y: 5 }, { x: 2, y: 7 }, { x: 5, y: 13 }]);
  close(slope, 2);
  close(start, 3);
});

test("a park packs into short values and comes back the same", () => {
  const park = { scale: 5, fenced: true, budget: 65000, slope: 0.72, items: [{ kind: "lawn", x: 2, y: 2, w: 8, h: 6 }, { kind: "pond", x: 18, y: 5, r: 2 }, { kind: "tree", x: 23, y: 15 }], route: [{ x: 0, y: 0 }, { x: 24, y: 16 }] };
  const kept = M.pack(park);
  assert.ok(Object.keys(kept).length <= 16);
  assert.ok(Object.values(kept).every((v) => typeof v !== "string" || v.length <= 200));
  assert.deepEqual(M.unpack(kept), park);
});
test("a full plot of trees still fits in what can be kept", () => {
  const items = [];
  for (let y = 0; y < M.ROWS; y++) for (let x = 0; x < M.COLS; x++) if ((x + y) % 2 === 0) items.push({ kind: "tree", x, y });
  const kept = M.pack({ scale: 1, fenced: false, budget: 40000, slope: 1, items, route: [] });
  assert.ok(Object.keys(kept).length <= 16);
  assert.equal(M.unpack(kept).items.length, items.length);
});
test("what comes back is checked: nonsense, overlaps, and parts off the plot are dropped", () => {
  assert.deepEqual(M.unpack(null).items, []);
  assert.deepEqual(M.unpack({ parts1: "<script>.l2286.l3344.tzz.o115.q1111", scale: 7, budget: "lots", route: "zz00" }), { scale: 2, fenced: false, budget: 20000, slope: 1, items: [{ kind: "lawn", x: 2, y: 2, w: 8, h: 6 }], route: [{ x: 0, y: 0 }] });
});

test("the typical miss as a share, and a give or take most honest walks land inside", () => {
  const M = globalThis.ParkModel ?? Park;
  const points = [{ x: 40, y: 30 }, { x: 60, y: 41 }, { x: 100, y: 72 }, { x: 120, y: 80 }, { x: 150, y: 108 }];
  assert.ok(Math.abs(M.missShare(points, 0.7) - 12 / 329) < 1e-9);
  assert.ok(Math.abs(M.giveOrTake(points, 0.7, 154) - 2 * (12 / 329) * 154) < 1e-9);
  assert.equal(M.missShare([], 0.7), 0);
  let held = 0;
  for (let i = 0; i < 400; i++) {
    const rnd = M.random(i * 7 + 1), walks = [];
    for (let k = 0; k < 15; k++) { const x = 20 + Math.floor(rnd() * 19) * 10; walks.push({ x, y: M.timedWalk(x, rnd) }); }
    const slope = M.bestSlope(walks);
    if (Math.abs(M.timedWalk(160, rnd) - slope * 160) <= M.giveOrTake(walks, slope, slope * 160)) held++;
  }
  assert.ok(held / 400 > 0.75, `held ${held} of 400`);
});
