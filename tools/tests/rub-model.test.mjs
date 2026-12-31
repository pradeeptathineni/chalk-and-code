// tools/tests/rub-model.test.mjs - charge moved by rubbing: a balloon and a sweater, and a spark to a doorknob
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/rub-and-spark/model.js";

const M = globalThis.RubModel;

test("rubbing moves charge and makes none: the totals never change", () => {
  let moved = 0;
  for (let i = 0; i < 8; i++) {
    const c = M.counts(moved);
    assert.equal(c.sweater.net + c.balloon.net, 0);
    assert.equal(c.sweater.plus + c.balloon.plus, 2 * M.START);
    assert.equal(c.sweater.minus + c.balloon.minus, 2 * M.START);
    assert.equal(c.sweater.net, moved);
    moved = M.rub(moved);
  }
  assert.equal(moved, M.MOST, "the sweater runs out of loose electrons");
});

test("only electrons move: the + never change", () => {
  assert.equal(M.counts(6).sweater.plus, M.START);
  assert.equal(M.counts(6).balloon.plus, M.START);
  assert.equal(M.counts(6).balloon.minus, M.START + 6);
});

test("a balloon that was never rubbed is pulled by nothing and just drops", () => {
  assert.deepEqual(M.pulls(0, 0.5), { toSweater: 0, toWall: 0 });
  assert.equal(M.letGo(0, 0.9), "falls");
});

test("near the sweater it goes back; near the wall it goes to the wall", () => {
  assert.equal(M.letGo(6, 0.2), "sweater");
  assert.equal(M.letGo(6, 0.5), "sweater", "halfway, the charged sweater still wins over the uncharged wall");
  assert.equal(M.letGo(6, 0.9), "wall");
});

test("the wall's pull is the weaker one at equal distance, and grows fast up close", () => {
  const mid = M.pulls(6, 0.5);
  assert.ok(mid.toWall < mid.toSweater);
  assert.ok(M.pulls(6, 0.95).toWall > 4 * M.pulls(6, 0.5).toWall);
});

test("twice the charge moved, four times each pull", () => {
  assert.ok(Math.abs(M.pulls(8, 0.3).toSweater / M.pulls(4, 0.3).toSweater - 4) < 1e-9);
});

test("with too little charge the balloon slides down the wall", () => {
  assert.equal(M.letGo(2, 0.95), "slides");
  assert.equal(M.letGo(M.STICK, 0.95), "wall");
});

test("the wall's surface charge shifts more when the balloon is closer, and not at all with no charge", () => {
  assert.equal(M.shift(0, 0.9), 0);
  assert.ok(M.shift(8, 0.95) > M.shift(8, 0.5));
  assert.ok(M.shift(10, 1) <= 1);
});

test("ten scuffs on a dry day: 10,000 volts, a spark across 3.3 mm", () => {
  assert.equal(M.volts(10, false), 10000);
  assert.ok(Math.abs(M.reach(10, false) - 10 / 3) < 1e-9);
  assert.equal(M.jumps(10, false, 3), true);
  assert.equal(M.jumps(10, false, 4), false);
  assert.equal(M.jumps(0, false, 0.5), false);
});

test("on a damp day the same walk gives a spark too small to feel", () => {
  assert.equal(M.volts(10, true), 1500);
  assert.ok(M.volts(M.MOST_STEPS, true) < M.FEEL);
  assert.equal(M.jumps(10, true, 1), false);
  assert.equal(M.jumps(10, true, 0.5), true);
});

test("the words fit each case", () => {
  assert.match(M.sayBalloon(0, 0.2, null), /neutral/);
  assert.match(M.sayBalloon(6, 0.2, null), /6 extra −/);
  assert.match(M.sayBalloon(6, 0.9, "wall"), /no extra charge/);
  assert.match(M.sayBalloon(2, 0.9, "slides"), /slides down/);
  assert.match(M.sayBalloon(10, 0.2, null), /no more loose electrons/);
  assert.match(M.sayKnob(0, false, 10, null), /nothing to jump/);
  assert.match(M.sayKnob(10, false, 10, null), /10,000 volts/);
  assert.match(M.sayKnob(0, false, 3, { volts: 10000, gap: 3 }), /You felt that one/);
  assert.match(M.sayKnob(0, true, 0.5, { volts: 1500, gap: 0.5 }), /too small to feel/);
});
