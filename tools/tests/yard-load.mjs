// Loads the robot yard's model (everything above its page code) for tests
import { readFileSync } from "node:fs";

export function loadYard() {
  const source = readFileSync(new URL("../../content/sims/robot-yard/sketch.js", import.meta.url), "utf8");
  const module = { exports: {} };
  new Function("module", source)(module);
  return module.exports;
}

const quiet = { print() {}, beep() {}, speak() {}, picture() {} };

// Run a program to its end, or until the time is up or the rescue referee calls it. Returns the world.
export function play(yard, scene, code, { seconds = 200, wobble = false, noise = false, heavy = false, unplugged = false, out = quiet, ...options } = {}) {
  const world = yard.makeWorld(scene, options);
  world.wobble = wobble;
  world.noise = noise;
  world.heavy = heavy;
  world.unplugged = unplugged;
  const runner = yard.makeRunner(code, world, out);
  while (world.time < seconds && !(runner.done && !world.left && !world.right && !yard.coasting(world)) && !(world.score && world.score.time !== null)) runner.advance(1 / 60);
  return world;
}
