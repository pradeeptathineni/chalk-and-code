// Checks on the flat mirror: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/flat-mirror/model.js";

const M = globalThis.FlatMirrorModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const ben = { out: 0.9, along: 1.6 };
// Every setting the two sliders can reach
const rooms = [];
for (let out = 0.5; out <= 2; out += 0.25) for (let along = 0.4; along < 1.61; along += 0.2) rooms.push([{ out, along: 0 }, { out: 1.8, along }]);

test("light leaves the mirror at the tilt it arrived", () => {
  for (const [thing, ana] of rooms) for (const eye of [ana, ben]) {
    const spot = M.bounce(thing, eye);
    near(M.tilt(spot, thing), M.tilt(spot, eye));
    assert.ok(spot.along > 0 && spot.along < eye.along);
  }
});

test("the bounce takes the shortest way from thing to mirror to eye", () => {
  const long = (a, b) => Math.hypot(a.out - b.out, a.along - b.along);
  for (const [thing, ana] of rooms) {
    const spot = M.bounce(thing, ana), by = (shift) => { const s = { out: 0, along: spot.along + shift }; return long(thing, s) + long(s, ana); };
    assert.ok(by(0) < by(0.05) && by(0) < by(-0.05));
  }
});

test("lines traced back meet straight behind the mirror, as far behind as the thing is in front, wherever Ana stands", () => {
  for (const [thing, ana] of rooms) {
    const image = M.trace(thing, ana, ben);
    near(image.out, -thing.out);
    near(image.along, 0);
  }
});

test("a mirror turns toward into away and leaves along alone", () => {
  assert.deepEqual(M.reflect({ out: -1, along: 0 }), { out: 1, along: 0 });
  assert.deepEqual(M.reflect({ out: 0, along: 1 }), { out: 0, along: 1 });
});
