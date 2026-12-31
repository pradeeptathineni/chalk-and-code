// Checks on the jiggle watch: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/jiggle-watch/model.js";

const J = globalThis.JiggleModel;
const run = (world, seconds) => { for (let n = 0; n < seconds * 120; n += 1) J.step(world, 1 / 120); return world; };

test("with no molecules the speck stays exactly where it is", () => {
  const world = run(J.make({ count: 0 }), 5);
  assert.equal(world.speck.x, J.box.wide / 2);
  assert.equal(world.speck.y, J.box.tall / 2);
  assert.equal(world.hits, 0);
});

test("with molecules it is knocked hundreds of times and does not stay put", () => {
  const world = run(J.make({ seed: 11 }), 5);
  assert.ok(world.hits > 100, `${world.hits} knocks`);
  assert.ok(Math.hypot(world.speck.x - J.box.wide / 2, world.speck.y - J.box.tall / 2) > 2);
});

test("a knock loses nothing: the energy of motion of everything together never changes", () => {
  const world = J.make({ seed: 5 });
  const before = J.energy(world);
  run(world, 5);
  assert.ok(Math.abs(J.energy(world) / before - 1) < 1e-9);
});

test("one knock hands over push fairly: what the molecule loses the speck gains", () => {
  const world = J.make({ count: 0, radius: 12 });
  world.molecules.push({ x: world.speck.x - 13, y: world.speck.y, vx: 100, vy: 0 });
  const before = 100;
  J.step(world, 1 / 120);
  const m = world.molecules[0];
  assert.equal(world.hits, 1);
  assert.ok(m.vx < 0, "the molecule bounces back");
  assert.ok(world.speck.vx > 0, "the speck moves on");
  assert.ok(Math.abs(m.vx + world.speck.mass * world.speck.vx - before) < 1e-9);
});

test("nothing leaves the box", () => {
  const world = run(J.make({ seed: 9, celsius: 450, radius: 6 }), 10);
  for (const m of world.molecules) assert.ok(m.x >= 0 && m.x <= J.box.wide && m.y >= 0 && m.y <= J.box.tall);
  assert.ok(world.speck.x >= 6 && world.speck.x <= J.box.wide - 6 && world.speck.y >= 6 && world.speck.y <= J.box.tall - 6);
});

test("molecules move faster in hotter air, and a wider speck is heavier", () => {
  assert.ok(J.speed(450) > 2 * J.speed(-150));
  assert.ok(Math.abs(J.speed(20) - 150) < 1e-9);
  assert.equal(J.mass(24), 4 * J.mass(12));
});

test("over many goes a small speck wanders farther than a big one, and hot air drives it farther than cold", () => {
  const small = J.wander({ seed: 100, goes: 24, radius: 6 }), big = J.wander({ seed: 100, goes: 24, radius: 24 });
  assert.ok(small > 1.8 * big, `${small} against ${big}`);
  const hot = J.wander({ seed: 200, goes: 36, celsius: 450 }), cold = J.wander({ seed: 200, goes: 36, celsius: -150 });
  assert.ok(hot > 1.2 * cold, `${hot} against ${cold}`);
});

test("the same seed gives the same jiggle, a different seed a different one", () => {
  const a = run(J.make({ seed: 42 }), 2), b = run(J.make({ seed: 42 }), 2), c = run(J.make({ seed: 43 }), 2);
  assert.equal(a.speck.x, b.speck.x);
  assert.notEqual(a.speck.x, c.speck.x);
});
