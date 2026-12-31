// Two carts on a level track with almost no friction. No drawing in here.
// Kilograms, meters per second (to the right is positive), and joules throughout.

function collisionModel() {
  // Momentum: mass times velocity. It has a direction, so a cart going left has negative momentum
  const momentum = (mass, velocity) => mass * velocity;
  const energy = (mass, velocity) => 0.5 * mass * velocity * velocity;

  // What two carts do when they meet. `bounce` says how springy the bumpers are:
  // 1 means they part as fast as they closed, 0 means they stick together, and between is between.
  // Whatever the bumpers, the two momentums add to the same total before and after
  function collide(m1, u1, m2, u2, bounce = 1) {
    const total = m1 * u1 + m2 * u2;
    const closing = u1 - u2;
    return {
      v1: (total - m2 * bounce * closing) / (m1 + m2),
      v2: (total + m1 * bounce * closing) / (m1 + m2),
    };
  }

  // Two carts at rest with a squeezed spring between them. Let go, and the spring's energy becomes their motion.
  // They start with no momentum between them, so they must end with none: the light one leaves faster
  function springApart(m1, m2, joules) {
    const v2 = Math.sqrt((2 * joules * m1) / (m2 * (m1 + m2)));
    return { v1: (-m2 * v2) / m1, v2 };
  }

  // The speed of the pair's balance point. A collision between the two can't change it
  const centerSpeed = (m1, u1, m2, u2) => (m1 * u1 + m2 * u2) / (m1 + m2);

  // A force acting for a time changes momentum by force times time. The steady force that does a given change in a given time
  const forceFor = (changeInMomentum, seconds) => changeInMomentum / seconds;

  return { momentum, energy, collide, springApart, centerSpeed, forceFor };
}

globalThis.CollisionModel = collisionModel();
