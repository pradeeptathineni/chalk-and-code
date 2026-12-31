// A charged particle moving across a steady magnetic field: it is pushed sideways and goes in a circle.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/charge-model.test.mjs.
//
// The page is the x-y plane with y up. The field points straight out of the page (positive tesla, toward
// the viewer) or into it (negative). The particle starts at the origin moving along +x.
// The push is charge times speed times field, at right angles to both the motion and the field.

(function () {
  const E = 1.602e-19; // the size of an electron's charge, coulombs
  const MASS = 9.109e-31; // an electron's mass, kilograms

  // The push on the particle, newtons
  const force = (speed, tesla) => E * speed * Math.abs(tesla);

  // The radius of its circle, meters: mass times speed, over charge times field
  const radius = (speed, tesla, mass = MASS) => (tesla === 0 ? Infinity : (mass * speed) / (E * Math.abs(tesla)));

  // The time to go once around, seconds. Speed cancels out of it.
  const period = (tesla, mass = MASS) => (tesla === 0 ? Infinity : (2 * Math.PI * mass) / (E * Math.abs(tesla)));

  // Which way it curves on the page: +1 counterclockwise, -1 clockwise, 0 straight.
  // sign is +1 for a positive particle and -1 for an electron.
  const turn = (sign, tesla) => (tesla === 0 ? 0 : -Math.sign(sign * tesla));

  // Where it is and how it is moving after a time, in meters and meters per second
  function at({ speed, tesla, sign }, time) {
    const way = turn(sign, tesla);
    if (way === 0) return { x: speed * time, y: 0, vx: speed, vy: 0 };
    const r = radius(speed, tesla);
    const angle = (speed * time) / r;
    return { x: r * Math.sin(angle), y: way * r * (1 - Math.cos(angle)), vx: speed * Math.cos(angle), vy: way * speed * Math.sin(angle) };
  }

  function tidy(value, unit) {
    if (!Number.isFinite(value)) return unit === "m" ? "no curve: a straight line" : "never comes around";
    if (unit === "m") return value < 1 ? `${(value * 100).toFixed(value < 0.1 ? 1 : 0)} cm` : `${value.toFixed(2)} m`;
    if (unit === "s") return `${(value * 1e9).toFixed(value < 1e-8 ? 1 : 0)} billionths of a second`;
    return `${(value / 1e-15).toFixed(value < 1e-14 ? 1 : 0)} millionths of a billionth of a newton`;
  }

  function say(set) {
    if (set.tesla === 0) return "No field, so no push. The particle goes straight on at a steady speed.";
    const way = turn(set.sign, set.tesla) > 0 ? "counterclockwise" : "clockwise";
    return `The field pushes the ${set.sign < 0 ? "electron" : "positive particle"} sideways, always at right angles to the way it is going. So it turns ${way} in a circle and never speeds up or slows down. A faster particle makes a wider circle but takes the same time to go around.`;
  }

  globalThis.ChargeModel = { E, MASS, force, radius, period, turn, at, tidy, say };
})();
