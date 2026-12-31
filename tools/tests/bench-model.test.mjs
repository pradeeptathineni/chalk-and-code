// Checks on the robot bench's gears, battery and meter: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/robot-bench/model.js";
import { loadYard } from "./yard-load.mjs";

const B = globalThis.BenchModel;
const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
const fine = { on: true, broken: null, battery: "fresh", load: 0 };

test("the bench's three gearings give the yard's three top speeds", () => {
  const yard = loadYard();
  for (const [name, [driving, driven]] of Object.entries(B.GEARINGS)) near(B.freeSpeed(B.ratio(driving, driven)), 20 * yard.GEARS[name].speed);
  assert.deepEqual(Object.values(B.GEARINGS).map(([a, b]) => B.ratio(a, b)), [2, 3, 5]);
});

test("gearing down divides the speed and multiplies the push by the same number", () => {
  near(B.freeSpeed(1), 60);
  near(B.freeSpeed(5), 12);
  near(B.stallPush(5), 1);
  for (const r of [1, 1.5, 2, 3, 5, 7.5]) near(B.freeSpeed(r) * B.stallPush(r), 60 * 0.2);
});

test("a motor slows in step with its load and stops at its most push", () => {
  near(B.speedUnder(2, 0), 30);
  near(B.speedUnder(2, 0.2), 15);
  near(B.speedUnder(2, 0.38), 1.5);
  near(B.speedUnder(2, 0.4), 0);
  near(B.speedUnder(2, 0.9), 0);
  near(B.kept(3, 0.38), 1 - 0.38 / 0.6);
  near(B.kept(5, 0.38), 0.62);
});

test("a stalled motor draws the most current, and the battery sags under it", () => {
  near(B.stallAmps(B.BATTERIES.fresh), 9 / 5.6);
  near(B.amps(B.BATTERIES.fresh, 0), 0.15);
  assert.ok(B.amps(B.BATTERIES.fresh, 1) > 10 * B.amps(B.BATTERIES.fresh, 0));
  near(B.terminal(B.BATTERIES.fresh, B.amps(B.BATTERIES.fresh, 0)), 8.91);
  near(B.terminal(B.BATTERIES.fresh, B.stallAmps(B.BATTERIES.fresh)), 9 - (9 / 5.6) * 0.6);
  const tired = B.BATTERIES.tired;
  assert.ok(B.terminal(tired, B.stallAmps(tired)) < 5.5, "a tired battery falls furthest under load");
  assert.ok(B.terminal(tired, 0) - B.terminal(B.BATTERIES.fresh, 0) > -1.3, "and looks nearly healthy at rest");
});

test("with the loop whole, the meter shows the battery across the motor and nothing along a wire", () => {
  near(B.volts("M+", "M−", fine), 8.91);
  near(B.volts("B+", "B−", fine), 8.91);
  near(B.volts("2", "3", fine), 0);
  near(B.volts("M−", "M+", fine), -8.91);
  near(B.current(fine), 0.15);
});

test("with a wire broken no current flows, and the whole battery voltage shows across the break", () => {
  for (const wire of B.WIRES) {
    const state = { ...fine, broken: wire };
    const link = B.LINKS.find((l) => l.wire === wire);
    assert.equal(B.current(state), 0);
    near(Math.abs(B.volts(link.from, link.to, state)), 9);
    for (const other of B.LINKS.filter((l) => l.wire && l.wire !== wire)) near(B.volts(other.from, other.to, state), 0);
  }
  near(B.volts("M+", "M−", { ...fine, broken: "4 to 5" }), 0);
});

test("with the switch off the battery's volts stand across the switch", () => {
  near(B.volts("1", "2", { ...fine, on: false }), 9);
  near(B.volts("M+", "M−", { ...fine, on: false }), 0);
});

test("continuity follows the wires and the motor's coil, and stops at a break or the switch", () => {
  const off = { ...fine, on: false };
  assert.equal(B.continuity("2", "B−", off), true);
  assert.equal(B.continuity("B+", "1", off), true);
  assert.equal(B.continuity("1", "2", off), false);
  const cut = { ...off, broken: "M− to 4" };
  assert.equal(B.continuity("2", "B−", cut), false);
  assert.equal(B.continuity("2", "M−", cut), true);
  assert.equal(B.continuity("4", "B−", cut), true);
  assert.equal(B.continuity("M−", "4", cut), false);
});

test("halving finds any broken wire on the far side of the switch in three probes or fewer", () => {
  const run = ["2", "3", "M+", "M−", "4", "5", "B−"];
  for (const wire of B.WIRES.filter((w) => w !== "B+ to 1")) {
    const state = { ...fine, on: false, broken: wire };
    let [low, high, probes] = [0, run.length - 1, 0];
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      probes++;
      if (B.continuity(run[low], run[mid], state)) low = mid;
      else high = mid;
    }
    const found = B.LINKS.find((l) => l.from === run[low] && l.to === run[high]);
    assert.equal(found.wire, wire);
    assert.ok(probes <= 3, `${wire} took ${probes}`);
  }
});
