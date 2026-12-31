// tools/tests/power-line-model.test.mjs - transformers and the loss in a long power line
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/power-line/model.js";

const M = globalThis.PowerLineModel;
const near = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) <= slack * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const base = { watts: 1e6, turns: 100, km: 100, steady: false };

test("a transformer changes voltage by the ratio of its turns", () => {
  near(M.out(120, 500, 50), 12);
  near(M.out(10e3, 100, 4000), 400e3);
  near(M.out(240, 200, 200), 240);
});

test("an ideal transformer hands on all the power: voltage up, current down by the same ratio", () => {
  const volts = M.out(10e3, 100, 1000);
  const amps = M.currentOut(100, 100, 1000);
  near(volts * amps, 10e3 * 100);
  near(amps, 10);
});

test("on steady current a transformer gives nothing", () => {
  assert.equal(M.out(12, 100, 1000, true), 0);
  const t = M.trip({ ...base, steady: true });
  assert.equal(t.reach, 0);
  assert.match(M.say({ ...base, steady: true }), /steady current.*keeps changing/);
});

test("with no step up, 1 MW over 100 km loses a tenth", () => {
  const t = M.trip(base);
  near(t.ohms, 10);
  near(t.amps, 100);
  near(t.lost, 100e3);
  near(t.share, 0.9);
  near(t.townVolts, 9000);
});

test("ten times the voltage means a hundredth of the loss", () => {
  const low = M.trip(base);
  const high = M.trip({ ...base, turns: 1000 });
  near(high.amps, low.amps / 10);
  near(high.lost, low.lost / 100);
  near(high.townVolts, 9990);
});

test("what is sent is what is lost plus what arrives, for every setting", () => {
  for (const watts of [0.5e6, 1e6, 2e6]) for (const turns of [100, 500, 4000]) for (const km of [50, 300]) {
    const t = M.trip({ watts, turns, km, steady: false });
    near(t.lost + t.reach, watts);
    assert.ok(t.share > 0 && t.share < 1);
  }
});

test("a longer line or more power loses a bigger share", () => {
  assert.ok(M.trip({ ...base, km: 300 }).share < M.trip(base).share);
  assert.ok(M.trip({ ...base, watts: 2e6 }).share < M.trip(base).share);
});

test("numbers and words read the way a person would say them", () => {
  assert.equal(M.tidy(1e6, "W"), "1.00 MW");
  assert.equal(M.tidy(100e3, "W"), "100 kW");
  assert.equal(M.tidy(1000, "W"), "1.0 kW");
  assert.equal(M.tidy(400e3, "V"), "400 kV");
  assert.equal(M.tidy(9000, "V"), "9.0 kV");
  assert.equal(M.tidy(2.5, "A"), "2.5 A");
  assert.match(M.say(base), /no step up.*100 A.*10% of the power.*9\.0 kV/);
  assert.match(M.say({ ...base, turns: 1000 }), /10 times.*only 1\/10 of the current.*100 times smaller: 0\.1%/);
  assert.match(M.say({ ...base, turns: 4000 }), /less than 0\.1%/);
  assert.match(M.say({ ...base, turns: 200 }), /only half of the current.*4 times smaller/);
  assert.match(M.say({ ...base, turns: 300 }), /only a third of the current/);
  assert.doesNotMatch(M.say({ ...base, turns: 800 }), /8th/);
});
