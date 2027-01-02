// The push a magnet gives a wire that carries current, and the loop it turns, with no drawing in it.
// Teslas, amps, meters, newtons, radians, and seconds throughout.

function motorModel() {
  const LENGTH = 0.05; // meters of wire inside the magnet's field
  const ARM = 0.02; // meters from the axle to each side of the loop
  // Picked so the loop turns at a speed you can watch, not measured from a real motor
  const INERTIA = 8e-5;
  const FRICTION = 1.6e-4;

  // The push on a straight wire lying across a field: field × current × length.
  // Looking along the wire with the field pointing right, a current coming toward you is pushed up (positive)
  const push = (teslas, amps, meters = LENGTH) => teslas * amps * meters;

  // The wire's own field at a spot `right` and `up` from it, circling counterclockwise for a current toward you.
  // It is far stronger here than in life, or it could not be seen beside the magnet's: a real 2 A wire makes only
  // 0.04 mT at 1 cm. Distances are in widths of the wire as drawn
  const DRAWN = 0.1;
  function wireField(amps, right, up) {
    const far2 = Math.max(right * right + up * up, 1);
    return { right: (-DRAWN * amps * up) / far2, up: (DRAWN * amps * right) / far2 };
  }

  // The current in the first side of the loop. A commutator swaps the connections every half turn, so the
  // side that is on the left always carries current the same way
  const sideCurrent = (amps, angle, commutator) => (commutator && Math.cos(angle) < 0 ? -amps : amps);

  // The turning effect on the loop. Its two sides carry opposite currents, so one is pushed up and the other
  // down. With the loop lying flat across the field (angle 0) the pushes have the longest lever. With it
  // standing upright they only pull the sides apart
  function turning(teslas, amps, angle, commutator = false) {
    return 2 * push(teslas, sideCurrent(amps, angle, commutator)) * ARM * Math.cos(angle);
  }

  // One step of the loop's motion: the turning effect speeds it up, friction slows it down
  function step(state, teslas, amps, commutator, dt) {
    const pieces = Math.max(1, Math.ceil(dt / 0.002));
    const h = dt / pieces;
    let { angle, speed } = state;
    for (let i = 0; i < pieces; i++) {
      speed += ((turning(teslas, amps, angle, commutator) - FRICTION * speed) / INERTIA) * h;
      angle += speed * h;
    }
    return { angle, speed };
  }

  return { LENGTH, ARM, push, wireField, sideCurrent, turning, step };
}

globalThis.MotorModel = motorModel();
