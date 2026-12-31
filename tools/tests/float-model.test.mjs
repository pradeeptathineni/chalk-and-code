// Checks on float or sink: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/float-or-sink/model.js";

const F = globalThis.FloatModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

test("the liquid's push is the push up on the bottom less the push down on the top, and equals the weight of liquid pushed aside", () => {
  // a 10 cm cube wholly under, its top 5 cm down
  near(F.push(100, 5, 15, "fresh"), 1000);
  near(F.push(100, 5, 15, "fresh"), F.aside(1000, "fresh"));
  // deeper makes no difference once it is all under
  near(F.push(100, 40, 50, "fresh"), 1000);
  // floating with 6 cm under: the top is in the air
  near(F.push(100, -4, 6, "fresh"), F.aside(600, "fresh"));
  near(F.push(100, 5, 15, "dead"), 1240);
});

test("what decides is density, not weight: a big block of pine floats and a small one of steel sinks", () => {
  assert.ok(F.mass(1000, "pine") > F.mass(50, "steel"));
  assert.ok(F.floats("pine", 0, "fresh") && !F.floats("steel", 0, "fresh"));
  for (const key of Object.keys(F.materials)) assert.equal(F.floats(key, 0, "fresh"), F.materials[key].dense < 1);
});

test("a floating block sinks in until it has pushed aside its own weight", () => {
  for (const [material, liquid] of [["pine", "fresh"], ["ice", "fresh"], ["ice", "sea"], ["cork", "alcohol"], ["steel", "mercury"]]) {
    const share = F.under(material, 0, liquid);
    near(F.aside(400 * share, liquid), F.mass(400, material));
  }
  near(F.under("ice", 0, "fresh"), 0.92);
  near(F.under("pine", 0, "fresh"), 0.5);
  assert.ok(F.under("ice", 0, "sea") < F.under("ice", 0, "fresh"));
  near(F.under("steel", 0, "fresh"), 1);
});

test("a hollow steel box floats once enough of it is air", () => {
  assert.ok(!F.floats("steel", 0.8, "fresh"));
  assert.ok(F.floats("steel", 0.9, "fresh"));
  near(F.density("steel", 0.9), 0.78);
  near(F.under("steel", 0.9, "fresh"), 0.78);
  near(F.mass(1000, "steel", 0.9), 780);
});

test("ice floats on water and sinks in rubbing alcohol; an egg-like thing floats in the Dead Sea; steel floats on mercury", () => {
  assert.ok(F.floats("ice", 0, "fresh") && !F.floats("ice", 0, "alcohol"));
  assert.ok(F.floats("steel", 0, "mercury") && !F.floats("gold", 0, "mercury"));
});

test("held under water a block loses as many grams as the cubic centimeters it has", () => {
  near(F.inAir(200, "aluminum"), 540);
  near(F.heldUnder(200, "aluminum", 0, "fresh"), 340);
  near(F.heldUnder(200, "pine", 0, "fresh"), 0);
  const found = F.fromScale(540, 340);
  near(found.size, 200); near(found.dense, 2.7);
  assert.equal(found.material, "aluminum");
});

test("every mystery block can be named from its two scale readings", () => {
  const r = dice(11);
  for (let n = 0; n < 60; n += 1) {
    const hidden = F.mystery(r), air = F.inAir(hidden.size, hidden.material), wet = F.heldUnder(hidden.size, hidden.material, 0, "fresh");
    assert.equal(F.fromScale(air, wet).material, hidden.material);
    assert.ok(F.judge(hidden, hidden.material).right && !F.judge(hidden, "cork").right);
  }
});

test("dropped in, a block settles where the sums say: floating at its share, or on the bottom", () => {
  const settle = (material, hollow, liquid, side = 8) => { let s = { depth: -3, speed: 0 }; for (let n = 0; n < 6000; n += 1) s = F.step(s, 1 / 600, side, material, hollow, liquid, 30); return s; };
  near(settle("pine", 0, "fresh").depth, 4, 0.05);
  near(settle("ice", 0, "fresh").depth, 8 * 0.92, 0.05);
  near(settle("steel", 0, "fresh").depth, 30, 1e-9);
  near(settle("gold", 0, "mercury").depth, 30, 1e-9);
  near(settle("steel", 0.9, "fresh").depth, 8 * 0.78, 0.05);
  assert.ok(Math.abs(settle("cork", 0, "dead").speed) < 0.01);
});

test("the greater force always has the longer arrow: every solid block that sinks, in every liquid and size, on both layouts", () => {
  for (const [px, most, sy] of [[8.5, 110, 112], [8, 120, 104]]) {
    for (const material of Object.keys(F.materials)) for (const liquid of Object.keys(F.liquids)) for (let size = 100; size <= 1000; size += 50) {
      if (F.floats(material, 0, liquid)) continue;
      const side = Math.cbrt(size), bottom = sy + 25 * px, middle = bottom - (side * px) / 2, room = Math.max(20, sy + 30 * px - 6 - middle);
      const { down, up } = F.arrows(F.mass(size, material), F.aside(size, liquid), most, room);
      assert.ok(down > up * 1.02, `${material} ${size} in ${liquid}: ${down} against ${up}`);
      assert.ok(down <= most + 1e-9 && down <= room + 1e-9 && down >= 3);
    }
  }
  const even = F.arrows(250, 250, 110, 200);
  near(even.down, even.up);
});
