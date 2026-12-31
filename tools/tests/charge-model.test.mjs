// tools/tests/charge-model.test.mjs - a moving charge curving in a magnetic field
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/charge-curve/model.js";

const M = globalThis.ChargeModel;
const near = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) <= slack * Math.max(1e-30, Math.abs(b)), `${a} is not ${b}`);

test("an electron at 30,000 km/s in 1 mT circles with a radius near 17 cm", () => {
  near(M.radius(3e7, 1e-3), 0.1706, 1e-3);
});

test("the radius goes up with speed and mass, and down with the field", () => {
  near(M.radius(4e7, 2e-3), 2 * M.radius(2e7, 2e-3));
  near(M.radius(2e7, 4e-3), M.radius(2e7, 2e-3) / 2);
  near(M.radius(2e7, 2e-3, 2 * M.MASS), 2 * M.radius(2e7, 2e-3));
});

test("the time for one circle doesn't depend on the speed", () => {
  for (const speed of [1e7, 3e7, 5e7]) near((2 * Math.PI * M.radius(speed, 2e-3)) / speed, M.period(2e-3));
  near(M.period(1e-3), 3.572e-8, 1e-3);
});

test("the push is charge times speed times field", () => {
  near(M.force(3e7, 1e-3), 4.806e-15, 1e-9);
  assert.equal(M.force(3e7, 0), 0);
});

test("the speed never changes, and the path is a circle of the right radius", () => {
  const set = { speed: 3e7, tesla: 2e-3, sign: -1 };
  const r = M.radius(set.speed, set.tesla);
  for (let k = 0; k <= 40; k++) {
    const here = M.at(set, (k / 40) * M.period(set.tesla));
    near(Math.hypot(here.vx, here.vy), set.speed);
    near(Math.hypot(here.x, here.y - M.turn(-1, 2e-3) * r), r, 1e-9);
  }
  const back = M.at(set, M.period(set.tesla));
  assert.ok(Math.hypot(back.x, back.y) < r * 1e-9); // once around, it is back where it began
});

test("the push is always at right angles to the motion", () => {
  const set = { speed: 2e7, tesla: -3e-3, sign: 1 };
  const dt = M.period(set.tesla) / 1e6;
  for (const part of [0.1, 0.37, 0.8]) {
    const t = part * M.period(set.tesla);
    const a = M.at(set, t);
    const b = M.at(set, t + dt);
    const pushX = (b.vx - a.vx) / dt;
    const pushY = (b.vy - a.vy) / dt;
    assert.ok(Math.abs(pushX * a.vx + pushY * a.vy) / (Math.hypot(pushX, pushY) * set.speed) < 1e-5);
  }
});

test("an electron and a positive particle curve opposite ways, and so do opposite fields", () => {
  assert.equal(M.turn(+1, 1e-3), -1); // positive charge moving right, field toward you: pushed down the page, clockwise
  assert.equal(M.turn(-1, 1e-3), +1);
  assert.equal(M.turn(-1, -1e-3), -1);
  assert.equal(M.turn(-1, 0), 0);
  assert.ok(M.at({ speed: 3e7, tesla: 1e-3, sign: -1 }, 1e-9).y > 0);
  assert.ok(M.at({ speed: 3e7, tesla: 1e-3, sign: +1 }, 1e-9).y < 0);
});

test("with no field it goes straight on", () => {
  const here = M.at({ speed: 3e7, tesla: 0, sign: -1 }, 2e-9);
  near(here.x, 0.06);
  assert.equal(here.y, 0);
  assert.equal(M.radius(3e7, 0), Infinity);
  assert.match(M.say({ speed: 3e7, tesla: 0, sign: -1 }), /straight/);
});

test("numbers read the way a person would say them", () => {
  assert.equal(M.tidy(0.1706, "m"), "17 cm");
  assert.equal(M.tidy(0.0341, "m"), "3.4 cm");
  assert.equal(M.tidy(Infinity, "m"), "no curve: a straight line");
  assert.equal(M.tidy(3.572e-8, "s"), "36 billionths of a second");
  assert.match(M.say({ speed: 3e7, tesla: 1e-3, sign: -1 }), /electron.*counterclockwise/);
});
