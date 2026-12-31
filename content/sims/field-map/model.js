// The field map's physics: the electric field and voltage around point charges, with no drawing in it.
// Distances are in meters, charges in nanocoulombs, fields in newtons per coulomb (the same as volts per meter).

function fieldModel() {
  const K = 8.988e9; // Coulomb's constant, newton meters squared per coulomb squared
  const NANO = 1e-9;

  // The push on one coulomb of positive charge at (x, y) from one charge: k q / r squared, straight away from a
  // positive charge and straight toward a negative one
  function from(charge, x, y) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const r = Math.hypot(dx, dy);
    if (r === 0) return { x: 0, y: 0 };
    const size = (K * charge.nc * NANO) / (r * r);
    return { x: (size * dx) / r, y: (size * dy) / r };
  }

  // The whole field: each charge's arrow, and their sum. Arrows add side by side, x with x and y with y
  function at(charges, x, y) {
    const parts = charges.map((c) => from(c, x, y));
    const total = parts.reduce((sum, v) => ({ x: sum.x + v.x, y: sum.y + v.y }), { x: 0, y: 0 });
    return { parts, total };
  }

  const size = (v) => Math.hypot(v.x, v.y);

  // Voltage: k q / r from each charge, added as plain numbers
  function voltage(charges, x, y) {
    return charges.reduce((sum, c) => sum + (K * c.nc * NANO) / Math.hypot(x - c.x, y - c.y), 0);
  }

  // Which way an arrow points, in words and in degrees counted counterclockwise from "right". y grows upward here
  const WORDS = ["right", "up and right", "up", "up and left", "left", "down and left", "down", "down and right"];
  function direction(v) {
    if (size(v) < 1e-9) return { degrees: 0, words: "nowhere: the pushes cancel" };
    const degrees = (Math.round((Math.atan2(v.y, v.x) * 180) / Math.PI) + 360) % 360;
    return { degrees, words: WORDS[Math.round(degrees / 45) % 8] };
  }

  return { K, from, at, size, voltage, direction };
}

globalThis.fieldModel = fieldModel;
globalThis.FieldModel = fieldModel();
