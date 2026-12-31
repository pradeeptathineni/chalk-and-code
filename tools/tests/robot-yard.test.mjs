// The robot yard's model: every lesson program runs, and the rescue run can be finished
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadYard, play } from "./yard-load.mjs";

const yard = loadYard();
const fixture = (name) => readFileSync(new URL(`../fixtures/${name}`, import.meta.url), "utf8");

test("every starter program runs to its end without an error", () => {
  for (const [key, program] of Object.entries(yard.PROGRAMS)) {
    if (key === "tictactoe") continue; // waits for an answer
    const world = play(yard, program.scene, program.code, { seed: 7, shuffle: true, noise: Boolean(program.noise), heavy: Boolean(program.heavy), unplugged: Boolean(program.unplugged), seconds: key === "unsafe" ? 20 : 185 });
    assert.ok(world.time > 0, key);
  }
});

test("the same seed gives the same run, noise and wobble included", () => {
  const run = () => play(yard, "rescue", yard.PROGRAMS.rescue.code, { seed: 11, shuffle: true, noise: true, wobble: true });
  const [a, b] = [run(), run()];
  assert.equal(a.x, b.x);
  assert.equal(a.score.time, b.score.time);
});

function passes(code, gear, runs) {
  let home = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const world = play(yard, "rescue", code, { seed, shuffle: true, gear, noise: true, wobble: true, seconds: 185 });
    if (world.score.home && world.score.falseAlarms === 0) home++;
  }
  return home;
}

test("the full rescue robot comes home with wobble and noise on, balanced and strong", () => {
  assert.ok(passes(yard.PROGRAMS.rescue.code, "balanced", 20) >= 18);
  assert.ok(passes(fixture("rescue-strong.py"), "strong", 20) >= 18);
});

test("a fast robot can finish by the long way, less surely", () => {
  assert.ok(passes(fixture("rescue-fast.py"), "fast", 20) >= 12);
});

test("a fast robot sticks on the gravel and a strong one does not slow", () => {
  const drive = "while timeRemaining(6):\n    forward(1)\nstop()";
  const fast = play(yard, "rescue", drive, { seed: 1, gear: "fast" });
  const strong = play(yard, "rescue", drive, { seed: 1, gear: "strong" });
  assert.ok(fast.x < 72 && fast.bumps >= 1);
  assert.ok(strong.x > 95);
});

test("the earlier stages stop where their lessons say", () => {
  const one = play(yard, "rescue", yard.PROGRAMS.rescue1.code, { seed: 3, shuffle: true });
  assert.ok(one.score.crossed && !one.score.signalled);
  const two = play(yard, "rescue", yard.PROGRAMS.rescue2.code, { seed: 3, shuffle: true });
  assert.ok(two.score.signalled && !two.score.home);
});

test("a beep at the wrong card is a false alarm", () => {
  const world = yard.makeWorld("rescue", { seed: 2, shuffle: true });
  const wrong = yard.CARD_SPOTS.find(([x, y]) => x + 3 !== world.red[0] || y + 7 !== world.red[1]);
  world.x = wrong[0] - 20;
  world.y = wrong[1] + 7;
  const runner = yard.makeRunner("beep(0.2, 880)", world, { print() {}, beep() {}, speak() {}, picture() {} });
  for (let i = 0; i < 60; i++) runner.advance(1 / 60);
  assert.equal(world.score.falseAlarms, 1);
  assert.equal(world.score.signalled, false);
});

test("still readings are steady without noise and jitter with it", () => {
  const code = "for i in range(40):\n    log(\"front\", getObstacle(\"center\"))";
  const calm = play(yard, "bench", code, { seed: 4 }).log.map((r) => r.value);
  const noisy = play(yard, "bench", code, { seed: 4, noise: true }).log.map((r) => r.value);
  assert.equal(new Set(calm).size, 1);
  assert.ok(new Set(noisy).size > 20);
  assert.ok(noisy.includes(0), "now and then a reading is missed");
  const middle = noisy.slice().sort((a, b) => a - b)[20];
  assert.ok(Math.abs(middle - calm[0]) < 150, "the middle value stays near the truth");
});

test("a heavy robot bumps when it is only on or off, and glides in when the move shrinks with the error", () => {
  const blunt = play(yard, "wall", yard.PROGRAMS.onoff.code, { seed: 1, heavy: true });
  assert.ok(blunt.bumps >= 1);
  const smooth = play(yard, "wall", yard.PROGRAMS.steer.code, { seed: 1, heavy: true });
  assert.equal(smooth.bumps, 0);
  assert.ok(Math.abs(smooth.log.at(-1).value) < 50);
  const flips = (gain) => {
    const e = play(yard, "wall", yard.PROGRAMS.steer.code.replace("gain = 0.0003", `gain = ${gain}`), { seed: 1, heavy: true }).log.map((r) => r.value);
    return e.filter((v, i) => i && v * e[i - 1] < 0).length;
  };
  assert.ok(flips(0.003) > flips(0.0003) + 4, "too big a gain overshoots and comes back, again and again");
});

test("the log comes out as a table", () => {
  const world = play(yard, "wall", yard.PROGRAMS.steer.code, { seed: 1 });
  const lines = yard.logText(world).trim().split("\n");
  assert.equal(lines[0], "time,name,value");
  assert.equal(lines.length, world.log.length + 1);
  assert.ok(Math.abs(world.log.at(-1).value) < 100, "the error has shrunk to nearly nothing");
});

test("the wall follower holds its distance at a good gain and wanders at a low one", () => {
  const spread = (gain) => {
    const world = play(yard, "hall", yard.PROGRAMS.wallfollow.code.replace("gain = 0.0005", `gain = ${gain}`), { seed: 1, heavy: true });
    const part = world.log.filter((r) => r.t > 5 && r.t < 8).map((r) => r.value);
    return Math.sqrt(part.reduce((a, v) => a + v * v, 0) / part.length);
  };
  assert.ok(spread(0.0005) < 200);
  assert.ok(spread(0.00003) > 400);
});

test("the square brings the robot back, and wobble leaves it somewhere else", () => {
  const steady = play(yard, "mark", yard.PROGRAMS.where.code, { seed: 1 });
  assert.ok(Math.hypot(steady.x - steady.start[0], steady.y - steady.start[1]) < 1);
  const shaky = play(yard, "mark", yard.PROGRAMS.where.code, { seed: 1, wobble: true });
  assert.ok(Math.hypot(shaky.x - shaky.start[0], shaky.y - shaky.start[1]) > 2);
});

test("the search finds the lamp, the posts are passed, and the long wall traps", () => {
  const at = (key, seed) => {
    const world = play(yard, yard.PROGRAMS[key].scene, yard.PROGRAMS[key].code, { seed, seconds: 70 });
    return Math.hypot(world.x - world.lamp[0], world.y - world.lamp[1]);
  };
  assert.ok(at("states", 1) < 60);
  assert.ok(at("wins", 1) < 40);
  assert.ok(at("trap", 1) > 80);
});

test("with the front sensor unplugged, the unchecked program pushes on the wall and the checked one lets go", () => {
  const said = [];
  const out = { print: (text) => said.push(text), beep() {}, speak() {}, picture() {} };
  const blind = play(yard, "bench", yard.PROGRAMS.unsafe.code, { seed: 1, unplugged: true, seconds: 20, out });
  assert.ok(blind.stall && blind.left > 0, "still pushing after 20 seconds");
  const safe = play(yard, "bench", yard.PROGRAMS.safety.code, { seed: 1, unplugged: true, seconds: 20, out });
  assert.ok(!safe.left && !safe.right && safe.time < 5);
  assert.equal(said.at(-1), "Stopped: stalled");
  const sees = play(yard, "bench", yard.PROGRAMS.safety.code, { seed: 1, seconds: 20, out });
  assert.equal(said.at(-1), "Stopped: reached the wall");
  assert.equal(sees.bumps, 0);
});

test("a kept robot from an earlier stage brings its quarter turn, and a finished one opens whole", () => {
  const { rescue, rescue1, rescue2 } = yard.PROGRAMS;
  const early = rescue1.code.replace("quarter = 0.6", "quarter = 1.0");
  const next = yard.carryOver(early, rescue2.code);
  assert.equal(next.whole, false);
  assert.ok(next.code.includes("quarter = 1.0") && next.code.includes("def redAt"));
  assert.equal(yard.carryOver(rescue.code, rescue2.code).whole, true);
  assert.equal(yard.carryOver(rescue.code, rescue.code).code, rescue.code);
  assert.equal(yard.carryOver(early, rescue1.code).code, early);
});

test("sorted gives a new list in order, and round follows Python", () => {
  const lines = [];
  const out = { print: (text) => lines.push(text), beep() {}, speak() {}, picture() {} };
  play(yard, "open", "r = [3, 0, 2]\ns = sorted(r)\nprint(r, s, s[len(s) // 2])\nprint(round(2.5), round(3.5), round(3.14159, 2), round(-7.4))", { out });
  assert.deepEqual(lines, ["[3, 0, 2] [0, 2, 3] 2", "2 4 3.14 -7"]);
});

test("only the rescue run takes its design from the menus: the hall keeps its own side sensors", () => {
  assert.deepEqual(yard.designFor("hall", "balanced", 40), {});
  assert.deepEqual(yard.designFor("rescue", "strong", 70), { gear: "strong", side: 70 });
  const hall = yard.makeWorld("hall", { seed: 1, ...yard.designFor("hall", "balanced", 40) });
  assert.equal(hall.side, 70);
  assert.equal(yard.obstacleSensors(hall)[2], 5319, "the reading Follow a wall starts from");
});

test("the bench's three gearings give the yard's three top speeds", async () => {
  await import("../../content/sims/robot-bench/model.js");
  const B = globalThis.BenchModel;
  const yard = loadYard();
  for (const [name, [driving, driven]] of Object.entries(B.GEARINGS)) assert.ok(Math.abs(B.freeSpeed(B.ratio(driving, driven)) - 20 * yard.GEARS[name].speed) < 1e-9, name);
});
