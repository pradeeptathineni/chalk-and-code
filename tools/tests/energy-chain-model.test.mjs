// Checks on the energy chain: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/energy-chain/model.js";

const E = globalThis.ChainModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("every joule that goes in comes out somewhere, for every chain and strength", () => {
  for (const s of Object.keys(E.sources)) for (const c of Object.keys(E.converters)) for (const u of Object.keys(E.users)) for (const strength of [0.1, 0.5, 1]) {
    const f = E.flow(s, c, u, strength);
    near(f.useful + f.heatAtConverter + f.heatAtUser + f.unused, f.supplied);
  }
});

test("sunlight through a panel into an LED lamp: 1000 in, 200 electrical, 80 of light", () => {
  const f = E.flow("sun", "panel", "led");
  near(f.electric, 200);
  near(f.useful, 80);
  near(f.heatAtConverter, 800);
  near(f.heatAtUser, 120);
  near(f.share, 0.08);
});

test("a converter that can't take the supply passes nothing on", () => {
  const f = E.flow("river", "panel", "fan");
  assert.equal(f.fits, false);
  near(f.useful, 0);
  near(f.unused, 600);
});

test("each supply has exactly one converter that fits it", () => {
  for (const s of Object.keys(E.sources)) assert.equal(Object.keys(E.converters).filter((c) => E.flow(s, c, "led").fits).length, 1);
});

test("a heater turns all its electricity into what it is for, and a filament bulb a twentieth", () => {
  near(E.flow("rider", "dynamo", "heater").heatAtUser, 0);
  near(E.flow("rider", "dynamo", "heater").useful, 90);
  near(E.flow("rider", "dynamo", "bulb").useful, 4.5);
});

test("half the supply gives half of everything", () => {
  const whole = E.flow("river", "turbine", "fan");
  const half = E.flow("river", "turbine", "fan", 0.5);
  near(half.useful, whole.useful / 2);
  near(half.heatAtConverter, whole.heatAtConverter / 2);
});
