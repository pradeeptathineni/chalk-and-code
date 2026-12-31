// A stretched string, shaken at its left end. No drawing in here.
// Meters, seconds, newtons, and kilograms per meter throughout.

function stringModel() {
  const LENGTH = 6; // meters of string
  const POINTS = 121; // beads along it, 5 cm apart
  const DX = LENGTH / (POINTS - 1);
  const DT = 0.003; // seconds per step: short enough that the fastest wave here crosses less than one bead a step
  const MASS_PER_METER = 0.1;

  // A wave's speed on a string: a tighter string snaps back harder, a heavier one is slower to move
  const speed = (tension, massPerMeter = MASS_PER_METER) => Math.sqrt(tension / massPerMeter);

  // Wavelength from speed and how often the end is shaken
  const wavelength = (v, hertz) => v / hertz;

  // The shake rates at which a string held at both ends stands in 1, 2, 3... loops:
  // a whole number of half wavelengths has to fit the string
  const standing = (loops, v, length = LENGTH) => (loops * v) / (2 * length);
  // With one end loose, an odd number of quarter wavelengths has to fit instead
  const standingLoose = (k, v, length = LENGTH) => ((2 * k - 1) * v) / (4 * length);

  // Time for a pulse to reach the far end and come back
  const roundTrip = (v, length = LENGTH) => (2 * length) / v;

  const make = () => ({ y: new Float64Array(POINTS), old: new Float64Array(POINTS), t: 0 });

  // One hand movement: up and back down, smoothly, over `lasts` seconds
  const bump = (t, height, lasts) => (t < 0 || t > lasts ? 0 : height * Math.sin((Math.PI * t) / lasts) ** 2);

  // One step forward. Each bead is pulled toward the line between its two neighbors: that pull is the string's
  // tension, and it is all there is. `end` is what holds the far end: "fixed" (clamped), "loose" (a ring free
  // to slide up and down a pole), or "none" (the string carries on, so nothing comes back).
  // `hand` is where the shaken end is at the new moment
  function step(s, { v, damping = 0, end = "fixed", hand = 0 }) {
    const c2 = ((v * DT) / DX) ** 2;
    const b = (damping * DT) / 2;
    const next = new Float64Array(POINTS);
    for (let i = 1; i < POINTS - 1; i++) {
      next[i] = (2 * s.y[i] - (1 - b) * s.old[i] + c2 * (s.y[i + 1] - 2 * s.y[i] + s.y[i - 1])) / (1 + b);
    }
    next[0] = hand;
    const last = POINTS - 1;
    if (end === "fixed") next[last] = 0;
    else if (end === "loose") next[last] = (2 * s.y[last] - (1 - b) * s.old[last] + 2 * c2 * (s.y[last - 1] - s.y[last])) / (1 + b);
    else {
      // No end: the last bead copies what a wave leaving to the right would do
      const c = (v * DT) / DX;
      next[last] = s.y[last - 1] + ((c - 1) / (c + 1)) * (next[last - 1] - s.y[last]);
    }
    s.old = s.y;
    s.y = next;
    s.t += DT;
    return s;
  }

  // The bead furthest from rest: where it is along the string, and how far it is displaced
  function peak(s) {
    let at = 0;
    for (let i = 1; i < POINTS; i++) if (Math.abs(s.y[i]) > Math.abs(s.y[at])) at = i;
    return { x: at * DX, y: s.y[at] };
  }

  return { LENGTH, POINTS, DX, DT, MASS_PER_METER, speed, wavelength, standing, standingLoose, roundTrip, make, bump, step, peak };
}

globalThis.StringModel = stringModel();
