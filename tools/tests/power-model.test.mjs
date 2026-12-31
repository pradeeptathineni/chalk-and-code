// Checks on the power meter's physics: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/power-meter/model.js";

const P = globalThis.PowerModel;
const near = (a, b, part = 1e-9) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not ${b}`);

test("6 V across 12 ohms drives half an amp and gives off 3 watts", () => {
  near(P.current(6, 12), 0.5);
  near(P.power(6, 12), 3);
});

test("twice the voltage across the same resistor is four times the power", () => {
  near(P.power(12, 12), 4 * P.power(6, 12));
});

test("at the same voltage, half the resistance is twice the power", () => {
  near(P.power(6, 6), 2 * P.power(6, 12));
});

test("a watt kept up for an hour is 3600 joules, and a kilowatt-hour is 3.6 million", () => {
  near(P.joules(1, 1), 3600);
  near(P.joules(1000, 1), 3.6e6);
  near(P.kilowattHours(1000, 1), 1);
});

test("a 1500 W kettle run for 4 minutes uses a tenth of a kilowatt-hour, under two cents at 17 cents each", () => {
  near(P.kilowattHours(1500, 4 / 60), 0.1);
  near(P.cost(1500, 4 / 60, 17), 1.7);
});

test("a 1500 W kettle on 120 V draws 12.5 amps through 9.6 ohms", () => {
  const kettle = P.rated(1500, 120);
  near(kettle.amps, 12.5);
  near(kettle.ohms, 9.6);
  near(P.power(120, kettle.ohms), 1500);
});

test("the ladder runs smallest to largest, and each tenfold step is the same height", () => {
  for (let i = 1; i < P.LADDER.length; i++) assert.ok(P.LADDER[i].watts > P.LADDER[i - 1].watts);
  near(P.rung(1) - P.rung(0.1), P.rung(1000) - P.rung(100), 1e-9);
  assert.equal(P.rung(P.FLOOR), 0);
  assert.equal(P.rung(P.CEILING), 1);
});

test("numbers are said the way people say them", () => {
  assert.equal(P.say(0.06, "W"), "60 mW");
  assert.equal(P.say(3, "W"), "3 W");
  assert.equal(P.say(1500, "W"), "1.5 kW");
  assert.equal(P.say(1e-8, "W"), "10 nW");
  assert.equal(P.say(10800, "J"), "10.8 kJ");
  assert.equal(P.say(0.5, "A"), "500 mA");
  assert.equal(P.say(0, "W"), "0 W");
});
