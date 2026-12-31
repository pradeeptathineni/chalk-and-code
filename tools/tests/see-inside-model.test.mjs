// Checks on seeing inside: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/see-inside/model.js";

const S = globalThis.SeeInsideModel;
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test("bone stops more X-rays than flesh, and air stops none", () => {
  assert.ok(S.stops.metal > S.stops.bone && S.stops.bone > S.stops.flesh && S.stops.flesh > S.stops.lung && S.stops.air === 0);
  const arm = S.slice("leg"), sums = S.shadow(arm, 0);
  const middle = sums[Math.floor((4.5 + 16) / S.cell)], bone = sums[Math.floor((-1.2 + 16) / S.cell)], edge = sums[2]; // flesh alone, flesh with the shin bone, and open air
  assert.equal(edge, 0);
  assert.ok(bone > middle && middle > 0, `${bone} ${middle}`);
  near(S.through(0), 1);
  assert.ok(S.through(bone) < S.through(middle));
});

test("a ray straight through the middle of the chest adds up what it crosses", () => {
  const sums = S.shadow(S.slice("chest"), 90); // rays travel left to right through both lungs
  const row = sums[Math.round((-0.5 + 16) / S.cell)];
  // 28 cm across in all: 2 × 9.2 cm of lung, the rest flesh
  near(row, 18.4 * 0.05 + 9.6 * 0.2, 0.25);
});

test("one shadow can't say which thing is in front: the key hides behind the marble from the front and shows from the side", () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const [, marble, key] = S.parts("parcel", seed);
    assert.equal(marble.x, key.x);
    assert.ok(marble.y > 0 && key.y < 0);
    const grid = S.slice("parcel", seed), front = S.shadow(grid, 0), side = S.shadow(grid, 90);
    const peaks = (sums) => { let count = 0, was = false; for (const s of sums) { const on = s > 1; if (on && !was) count += 1; was = on; } return count; };
    assert.equal(peaks(front), 1, "from the front the two overlap");
    assert.equal(peaks(side), 2, "from the side they stand apart");
  }
});

test("one shadow gives stripes, many shadows give the slice back", () => {
  const chest = S.slice("chest");
  const take = (count) => Array.from({ length: count }, (_, n) => ({ degrees: (n * 180) / count, sums: S.shadow(chest, (n * 180) / count) }));
  const one = S.alike(S.rebuild(take(1)), chest), four = S.alike(S.rebuild(take(4)), chest), many = S.alike(S.rebuild(take(36)), chest);
  assert.ok(many > 0.9, `36 shadows: ${many}`);
  assert.ok(many > four && four > one, `${one} ${four} ${many}`);
  assert.ok(one < 0.6, `one shadow: ${one}`);
  const arm = S.slice("leg");
  const armBack = S.rebuild(Array.from({ length: 36 }, (_, n) => ({ degrees: n * 5, sums: S.shadow(arm, n * 5) })));
  assert.ok(S.alike(armBack, arm) > 0.85, `arm: ${S.alike(armBack, arm)}`);
  // the numbers come back too, not only the pattern: flesh near 0.2 and bone well above it
  const fleshSpot = armBack[32 * S.N + 32], boneSpot = armBack[Math.floor((-1.5 + 16) / S.cell) * S.N + Math.floor((0 + 16) / S.cell)];
  assert.ok(Math.abs(fleshSpot - 0.2) < 0.08, `flesh ${fleshSpot}`);
  assert.ok(boneSpot > 0.33, `bone ${boneSpot}`);
});

test("an echo's time gives its depth: there and back at 1,540 meters a second", () => {
  near(S.depthFrom(100), 7.7);
  const { columns } = S.under("layers");
  const heard = S.echoes(columns[10], 3);
  near(heard[0].time, (2 * 1.5) / 0.154);
  near(S.depthFrom(heard[0].time), 1.5);
});

test("a low pitch reaches deep but blurs two close surfaces into one; a high pitch splits them but can't reach deep", () => {
  const col = S.under("layers").columns[0];
  const low = S.echoes(col, 3), high = S.echoes(col, 8);
  assert.ok(low.some((e) => Math.abs(e.depth - 13) < 0.01), "3 MHz hears the surface at 13 cm");
  assert.equal(low.filter((e) => e.depth > 3.9 && e.depth < 4.1).length, 1, "and shows the thin wall as one echo");
  assert.ok(!high.some((e) => e.depth > 12), "8 MHz can't reach 13 cm");
  assert.equal(high.filter((e) => e.depth > 3.9 && e.depth < 4.1).length, 2, "but splits the thin wall in two");
  for (let mhz = 2; mhz <= 12; mhz += 1) {
    const both = S.echoes(col, mhz);
    assert.ok(!(both.some((e) => e.depth > 12) && both.filter((e) => e.depth > 3.9 && e.depth < 4.1).length === 2), `no one pitch does both: ${mhz}`);
  }
  assert.ok(S.reach(2) > S.reach(10));
  near(S.apart(5), 0.0308);
});

test("nothing is heard from behind a stone", () => {
  const { columns } = S.under("organ");
  const overStone = columns[Math.floor((8 / S.wide) * S.columns)], beside = columns[Math.floor((6.5 / S.wide) * S.columns)];
  const a = S.echoes(overStone, 3), b = S.echoes(beside, 3);
  assert.ok(a[a.length - 1].share === 1, "the stone is the last echo");
  assert.ok(b[b.length - 1].depth > 9, "beside it the far wall of the organ still answers");
});

test("the hidden lump's depth and width can be read from the echoes", () => {
  for (const seed of [1, 2, 3, 4]) {
    const { columns, hidden } = S.under("mystery", seed);
    const c = Math.floor((hidden.x / S.wide) * S.columns), heard = S.echoes(columns[c], 3);
    assert.ok(Math.abs(S.depthFrom(heard[1].time) - hidden.depth) < 0.15, `seed ${seed}`);
    const over = columns.filter((col) => col.length > 1).length * (S.wide / S.columns);
    assert.ok(Math.abs(over - hidden.width) < 0.6);
  }
});

test("water answers at 42.58 MHz for each tesla, so a field that grows across the row gives each place its own pitch", () => {
  near(S.pitch(1.5), 63.87);
  near(S.pitch(3), 127.74);
  near(S.offset(10), 42.58);
  near(S.offset(-5), -21.29);
  near(S.offset(10, false), 0);
  near(S.placeOf(S.offset(7)), 7);
});

test("tuned to a place's pitch the answer follows the water there; with a level field every place answers at once", () => {
  const water = S.row("tubes");
  const full = S.answer(water, S.offset(S.middle(2))), half = S.answer(water, S.offset(S.middle(7))), dry = S.answer(water, S.offset(S.middle(5)));
  assert.ok(full > 0.9 && half > 0.45 && half < 0.6 && dry < 0.1 && S.answer(water, S.offset(-10)) > 0.95, `${full} ${half} ${dry}`);
  const level = S.answer(water, 0, false), sum = water.reduce((a, b) => a + b, 0);
  near(level, sum);
  assert.ok(S.answer(water, 30, false) < 0.01);
});

test("a mystery row has two or three separate pieces of water", () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const water = S.row("mystery", seed), wet = water.filter((w) => w > 0).length;
    assert.ok(wet === 2 || wet === 3);
    water.forEach((w, n) => assert.ok(!(w > 0 && water[n + 1] > 0), "no two pieces touch"));
  }
});
