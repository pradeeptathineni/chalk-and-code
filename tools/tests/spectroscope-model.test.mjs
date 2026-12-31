// Checks on the spectroscope: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/field-kit/model.js";
import "../../content/sims/spectroscope/model.js";

const S = globalThis.SpectroscopeModel;
// A source of numbers that repeats, so a failing run can be run again
const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

test("a hot wire shows every color and no lines; a gas lamp shows only its own lines", () => {
  assert.equal(S.at(S.lights.bulb, 500), "glow");
  assert.equal(S.at(S.lights.bulb, 589), "glow");
  assert.deepEqual(S.lamp(["sodium"]), [589]);
  assert.deepEqual(S.lamp(["hydrogen"]), [410, 434, 486, 656]);
});

test("sunlight is a rainbow with colors missing, and hydrogen's and sodium's lamp lines fall on dark lines", () => {
  for (const nm of S.lamp(["hydrogen"])) assert.equal(S.at(S.lights.sun, nm), "dark");
  assert.equal(S.at(S.lights.sun, 589), "dark");
  assert.equal(S.at(S.lights.sun, 550), "glow");
  // Neon is not in the Sun's outer layers in any amount that shows: none of its lines is dark
  for (const nm of S.gases.neon.lines) assert.equal(S.at(S.lights.sun, nm), "glow");
});

test("the Sun's edge in an eclipse shows every line of hydrogen and of helium and nothing else, and its yellow line is helium's, not sodium's", () => {
  const edge = S.lights.edge.bright;
  assert.deepEqual([...edge].sort(), S.lamp(["hydrogen", "helium"]));
  assert.ok(S.judge(["helium", "hydrogen"], ["helium", "hydrogen"]).right);
  assert.ok(edge.includes(588) && !edge.includes(589));
  assert.ok(S.gases.helium.lines.includes(588));
  assert.ok(!S.gases.sodium.lines.includes(588));
});

test("a fluorescent tube shows mercury's lines", () => {
  assert.deepEqual([...S.lights.tube.bright].sort(), [...S.gases.mercury.lines].sort());
});

test("a mystery lamp holds one or two gases, never helium with sodium, and only the true pick passes", () => {
  const r = dice(7), keys = Object.keys(S.gases);
  let singles = 0, pairs = 0;
  for (let n = 0; n < 2000; n += 1) {
    const inside = S.mystery(r);
    assert.ok(inside.length === 1 || inside.length === 2);
    assert.equal(new Set(inside).size, inside.length);
    assert.ok(!(inside.includes("helium") && inside.includes("sodium")));
    inside.length === 1 ? (singles += 1) : (pairs += 1);
    assert.ok(S.judge(inside, inside).right);
    // every other pick of one or two gases fails
    for (const a of keys) for (const b of keys) {
      const pick = [...new Set([a, b])].sort();
      const same = pick.length === inside.length && pick.every((key, i) => key === inside[i]);
      assert.equal(S.judge(inside, pick).right, same, `${inside} against ${pick}`);
    }
  }
  assert.ok(singles > 800 && pairs > 800);
  assert.equal(S.judge(["neon"], []).right, false);
});

test("a wrong pick is told which line gives it away", () => {
  assert.match(S.judge(["hydrogen"], ["helium"]).why, /Helium has a line at 588 nm/);
  assert.match(S.judge(["hydrogen", "sodium"], ["hydrogen"]).why, /line at 589 nm that your pick does not explain/);
});

test("the marker steps to the nearest line on either strip and stays put at the ends", () => {
  assert.equal(S.step([[656, 486], [589]], 550, 1), 589);
  assert.equal(S.step([[656, 486], [589]], 550, -1), 486);
  assert.equal(S.step([[656, 486], [589]], 656, 1), 656);
});

test("every line of every lamp falls inside the strip and can be reached by the marker", () => {
  for (const gas of Object.values(S.gases)) for (const nm of gas.lines) assert.ok(nm > S.range.from && nm < S.range.to && nm >= 400 && nm <= 710, `${gas.name} ${nm}`);
});

test("colors run violet to red, and no part leaves 0 to 255", () => {
  const [r1, , b1] = S.color(420), [r2, g2, b2] = S.color(530), [r3, g3, b3] = S.color(660);
  assert.ok(b1 > r1 && g2 > r2 && g2 > b2 && r3 > g3 && r3 > b3);
  for (let nm = S.range.from; nm <= S.range.to; nm += 1) for (const part of S.color(nm)) assert.ok(part >= 0 && part <= 255 && Number.isInteger(part));
});
