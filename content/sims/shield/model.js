// A charge near a hollow metal ball: how the metal's own charges rearrange until there is no push inside.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/shield-model.test.mjs.
//
// The ball is a thin metal shell with no charge of its own, and the picture is a slice through its middle.
// The exact answer outside a metal ball near a point charge is the charge itself plus two stand-in charges
// inside the ball (the method of images): one of the opposite sign, off-center toward the charge, and one of
// the same sign at the center that keeps the ball's total at zero. Inside the metal and its hollow, the push is zero.

(() => {
  const K = 8.9875e9; // newtons, meters squared per coulomb squared
  const EPS0 = 8.854e-12; // farads per meter
  const R = 0.06; // the ball's radius, meters

  // The push on a test charge at (x, y) from a point charge at (cx, cy): newtons per coulomb
  function from(charge, cx, cy, x, y) {
    const dx = x - cx;
    const dy = y - cy;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) return { x: 0, y: 0 };
    const size = (K * charge) / r2;
    const r = Math.sqrt(r2);
    return { x: (size * dx) / r, y: (size * dy) / r };
  }

  // The stand-in charges for a ball at the origin and a charge q at distance d to its left
  const images = (q, d) => [{ charge: (-q * R) / d, x: -(R * R) / d }, { charge: (q * R) / d, x: 0 }];

  // The push at (x, y). setup: { q: coulombs, d: meters from the ball's center, shell: is the ball there }
  function field(setup, x, y) {
    if (setup.shell && Math.hypot(x, y) < R) return { x: 0, y: 0 };
    const total = from(setup.q, -setup.d, 0, x, y);
    if (setup.shell) {
      for (const image of images(setup.q, setup.d)) {
        const part = from(image.charge, image.x, 0, x, y);
        total.x += part.x;
        total.y += part.y;
      }
    }
    return total;
  }

  const size = (v) => Math.hypot(v.x, v.y);

  // Charge on the ball's surface at an angle (0 is the far side, pi is the side facing the charge),
  // in coulombs per square meter: the push straight out of the surface times a constant
  function surface(setup, angle) {
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const just = field({ ...setup, shell: true }, nx * R * 1.000001, ny * R * 1.000001);
    return EPS0 * (just.x * nx + just.y * ny);
  }

  // The part of the push that runs along the surface, which must be zero on metal
  function along(setup, angle) {
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const just = field({ ...setup, shell: true }, nx * R * 1.000001, ny * R * 1.000001);
    return -just.x * ny + just.y * nx;
  }

  // All the charge on the ball's surface, added up over the whole ball, in coulombs
  function totalOnSurface(setup, steps = 2000) {
    let sum = 0;
    for (let k = 0; k < steps; k++) {
      const angle = ((k + 0.5) / steps) * Math.PI;
      sum += surface(setup, angle) * 2 * Math.PI * R * R * Math.sin(angle) * (Math.PI / steps);
    }
    return sum;
  }

  function say(setup) {
    if (setup.q === 0) return "No charge outside, so there is no push anywhere and the metal's charges stay evenly spread.";
    if (!setup.shell) return "No metal. The push from the charge goes straight through the place where the ball was.";
    return `The metal's own charges have moved: ${setup.q > 0 ? "negative" : "positive"} toward the charge outside, ${setup.q > 0 ? "positive" : "negative"} to the far side. Inside, their push cancels the outside charge's push exactly.`;
  }

  globalThis.ShieldModel = { K, R, from, images, field, size, surface, along, totalOnSurface, say };
})();
