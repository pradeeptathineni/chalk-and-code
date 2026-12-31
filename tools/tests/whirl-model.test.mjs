// Checks on the whirled ball: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/whirl/model.js";

const W = globalThis.WhirlModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("0.2 kg at 2 m/s on a 0.5 m string needs 1.6 N", () => near(W.pull(0.2, 2, 0.5), 1.6));

test("twice the speed needs four times the pull, and half the radius needs twice", () => {
  near(W.pull(0.2, 4, 0.5), 4 * W.pull(0.2, 2, 0.5));
  near(W.pull(0.2, 2, 0.25), 2 * W.pull(0.2, 2, 0.5));
});

test("one lap takes the distance round divided by the speed", () => near(W.lap(0.5, 2), Math.PI / 2));

test("the ball stays on its circle and is back at the start after one lap", () => {
  for (const t of [0, 0.3, 1.1, 2.7]) {
    const { x, y } = W.onCircle(0.5, 2, t);
    near(Math.hypot(x, y), 0.5);
  }
  const end = W.onCircle(0.5, 2, W.lap(0.5, 2));
  near(end.x, 0.5);
  near(end.y, 0);
});

test("after the cut the ball leaves at right angles to the string, in a straight line, at the same speed", () => {
  const angle = 1.2;
  const a = W.afterCut(0.5, 2, angle, 0);
  const b = W.afterCut(0.5, 2, angle, 1);
  const c = W.afterCut(0.5, 2, angle, 2);
  near((b.x - a.x) * a.x + (b.y - a.y) * a.y, 0);
  near(Math.hypot(b.x - a.x, b.y - a.y), 2);
  near(c.x - b.x, b.x - a.x);
  near(c.y - b.y, b.y - a.y);
});

test("the string snaps above 30 N and not below", () => {
  assert.equal(W.snaps(0.5, 6, 0.5), true);
  assert.equal(W.snaps(0.2, 6, 0.5), false);
  assert.equal(W.snaps(0.2, 2, 0.5), false);
});
