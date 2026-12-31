// tools/tests/pipe-model.test.mjs - a magnet braked by the currents it drives in a metal pipe
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/pipe-drop/model.js";

const M = globalThis.PipeModel;
const near = (a, b, slack = 1e-6) => assert.ok(Math.abs(a - b) <= slack * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const copper = { pipe: "copper", magnet: "strong" };
const plastic = { pipe: "plastic", magnet: "strong" };

test("in plastic it is plain free fall: 1 meter in 0.45 seconds", () => {
  near(M.fallTime(plastic), Math.sqrt(2 / 9.81));
  near(M.at(plastic, 0.2).speed, 1.962);
  assert.equal(M.steady(plastic), Infinity);
});

test("copper is slower than aluminum, which is slower than plastic", () => {
  const times = ["plastic", "aluminum", "copper"].map((pipe) => M.fallTime({ pipe, magnet: "strong" }));
  assert.ok(times[0] < times[1] && times[1] < times[2]);
  assert.ok(times[2] > 6 && times[2] < 7); // several seconds for a meter of copper
});

test("at the steady speed the braking push equals the weight", () => {
  for (const pipe of ["aluminum", "copper"]) for (const magnet of ["weak", "strong"]) {
    const set = { pipe, magnet };
    const { weight, brake } = M.pushes(set, M.steady(set));
    near(brake, weight);
    near(M.at(set, 30).speed, M.steady(set)); // and it really does settle there
  }
});

test("the braking push goes in step with the speed", () => {
  near(M.pushes(copper, 0.1).brake, 2 * M.pushes(copper, 0.05).brake);
  assert.equal(M.pushes(copper, 0).brake, 0); // a magnet at rest is not held up at all
});

test("a magnet twice as strong is braked four times as hard, so its steady speed is a quarter", () => {
  near(M.rate(copper), 4 * M.rate({ pipe: "copper", magnet: "weak" }));
  near(M.steady(copper), M.steady({ pipe: "copper", magnet: "weak" }) / 4);
});

test("it never stops and never rises: the speed only grows toward the steady speed", () => {
  let last = 0;
  for (let t = 0.01; t < 0.3; t += 0.01) { const { speed } = M.at(copper, t); assert.ok(speed > last && speed < M.steady(copper)); last = speed; }
});

test("the depth is the speed added up over time", () => {
  let depth = 0;
  const dt = 1e-4;
  for (let n = 0; n < 10000; n++) depth += M.at(copper, (n + 0.5) * dt).speed * dt;
  near(depth, M.at(copper, 1).depth, 1e-5);
});

test("energy is all accounted for: what falling gives up is motion plus heat in the pipe", () => {
  const free = M.energy(plastic);
  near(free.heat, 0, 1e-9);
  near(free.moving, free.lost);
  const braked = M.energy(copper);
  near(braked.moving + braked.heat, braked.lost);
  assert.ok(braked.heat / braked.lost > 0.99); // nearly all of it warms the copper
});

test("the words fit each pipe", () => {
  assert.match(M.say(plastic), /falls freely/);
  assert.match(M.say(copper), /copper wall.*steady 15 cm each second.*Nearly all of the energy/);
  assert.match(M.say({ pipe: "aluminum", magnet: "weak" }), /aluminum wall.*95% of the energy/);
});
