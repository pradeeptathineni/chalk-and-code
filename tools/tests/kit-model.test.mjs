// tools/tests/kit-model.test.mjs - a circuit built from loose parts on nine posts, solved for any shape
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/circuit-kit/model.js";

const M = globalThis.KitModel;
const near = (a, b, slack = 1e-3) => assert.ok(Math.abs(a - b) <= slack * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const gap = (name) => M.GAPS.findIndex((g) => g.name === name);
// A loop around the left square: gaps 0 (top), 8 (middle side, upper), 2 (middle row, left), 6 (left side, upper)
const loop = (top, right, bottom, left) => { const b = M.empty(); b[0] = top; b[8] = right; b[2] = bottom; b[6] = left; return b; };
const wire = () => ({ part: "wire" });

test("twelve gaps, each between two neighboring posts, each with its own name", () => {
  assert.equal(M.GAPS.length, 12);
  assert.equal(new Set(M.GAPS.map((g) => g.name)).size, 12);
  assert.equal(gap("left side, upper gap"), 6);
});

test("the starter board has an open switch, so nothing flows and the bulb is dark", () => {
  const s = M.look(M.starter());
  assert.equal(s.flowing, false);
  assert.equal(s.lit, 0);
  assert.match(M.say(M.starter()), /no complete loop/);
  assert.match(M.say(M.starter()), /open switch/);
});

test("closing the switch lights the bulb: 1.5 volts through about 10.4 ohms", () => {
  const b = M.starter();
  b[0].open = false;
  const s = M.look(b);
  assert.equal(s.lit, 1);
  near(s.most, 1.5 / (10 + 0.3 + 6 * 0.02));
  near(s.bulbs[0].amps, s.most);
  assert.match(M.say(b), /One bulb is lit/);
});

test("the same current everywhere in a single loop, and it leaves the battery's + end", () => {
  const b = loop(wire(), { part: "bulb" }, wire(), { part: "battery" });
  const { amps, volts } = M.solve(b);
  near(Math.abs(amps[0]), Math.abs(amps[8]));
  near(Math.abs(amps[8]), Math.abs(amps[2]));
  assert.ok(volts[0] > volts[3], "the + end, at the gap's first post, is the higher one");
  assert.ok(amps[0] > 0, "current leaves the + post along the top");
});

test("turning the battery around turns the current around, and the bulb glows the same", () => {
  const one = loop(wire(), { part: "bulb" }, wire(), { part: "battery" });
  const other = loop(wire(), { part: "bulb" }, wire(), { part: "battery", flipped: true });
  near(M.solve(one).amps[0], -M.solve(other).amps[0]);
  near(M.look(one).bulbs[0].watts, M.look(other).bulbs[0].watts);
});

test("two batteries the same way push twice as hard; turned against each other they cancel", () => {
  const two = loop({ part: "battery", flipped: true }, { part: "bulb" }, wire(), { part: "battery" });
  near(M.look(two).most, 3 / (10 + 0.6 + 0.02));
  const against = loop({ part: "battery" }, { part: "bulb" }, wire(), { part: "battery" });
  assert.equal(M.look(against).flowing, false);
  assert.equal(M.look(against).cancel, true);
  assert.match(M.say(against), /pushes cancel/);
  assert.equal(M.look(M.starter()).cancel, false);
});

test("two bulbs in one loop share the push and are dimmer; side by side each is as bright as one alone", () => {
  const series = loop({ part: "bulb" }, { part: "bulb" }, wire(), { part: "battery" });
  const s = M.look(series);
  assert.equal(s.lit, 2);
  assert.ok(s.bulbs[0].watts < M.ONE / 3);
  assert.match(M.say(series), /dimmer/);
  const side = M.empty(); // battery on the left, a bulb down the middle, a bulb down the right
  side[6] = { part: "battery" }; side[0] = wire(); side[2] = wire(); side[8] = { part: "bulb" };
  side[1] = wire(); side[3] = wire(); side[10] = { part: "bulb" };
  const p = M.look(side);
  assert.equal(p.lit, 2);
  near(p.bulbs[0].watts, M.ONE, 0.08);
  assert.ok(p.most > 1.8 * s.most * 2, "the battery gives each bulb its own current");
});

test("a wire across the battery is a short circuit, and the bulb beside it goes dark", () => {
  const b = loop(wire(), wire(), wire(), { part: "battery" });
  const s = M.look(b);
  assert.equal(s.short, true);
  assert.ok(s.most > 4);
  assert.match(M.say(b), /short circuit/);
  const by = M.empty();
  by[6] = { part: "battery" }; by[0] = wire(); by[2] = wire(); by[8] = wire(); by[1] = wire(); by[3] = wire(); by[10] = { part: "bulb" };
  assert.equal(M.look(by).short, true);
  assert.equal(M.look(by).lit, 0);
  assert.match(M.say(by), /stays dark/);
});

test("a part that hangs off the loop by one end carries nothing", () => {
  const b = loop(wire(), { part: "bulb" }, wire(), { part: "battery" });
  b[1] = { part: "bulb" }; // sticks out to the right, going nowhere
  const s = M.look(b);
  assert.equal(s.lit, 1);
  assert.equal(s.amps[1], 0);
  assert.match(M.say(b), /One bulb is dark/);
});

test("no battery, and an empty board, each get their own words", () => {
  assert.match(M.say(M.empty()), /empty/);
  assert.match(M.say(loop(wire(), { part: "bulb" }, wire(), wire())), /no battery/);
  assert.match(M.list(M.starter()), /an open switch in the top row, left gap/);
  assert.equal(M.list(M.empty()), "");
});

test("current into every post equals current out of it", () => {
  const b = M.starter();
  b[0].open = false; b[8] = { part: "bulb" }; b[2] = wire(); b[3] = { part: "bulb" };
  const { amps } = M.solve(b);
  for (let post = 0; post < 9; post++) {
    let net = 0;
    M.GAPS.forEach((g, i) => { if (g.from === post) net -= amps[i]; if (g.to === post) net += amps[i]; });
    assert.ok(Math.abs(net) < 1e-6, `post ${post}: ${net}`);
  }
});
