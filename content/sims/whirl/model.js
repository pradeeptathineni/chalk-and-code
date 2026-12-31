// A ball on a string, whirled in a circle on a smooth table, seen from above. No drawing in here.
// Kilograms, meters, seconds, and newtons throughout.

function whirlModel() {
  const BREAKS = 30; // newtons this string can take

  // The inward pull that keeps a mass on a circle: mass times speed squared, divided by the radius
  const pull = (mass, speed, radius) => (mass * speed * speed) / radius;

  // How fast the direction of the velocity is changing: speed squared over the radius, toward the center
  const inward = (speed, radius) => (speed * speed) / radius;

  // Time for one lap: the distance round the circle divided by the speed
  const lap = (radius, speed) => (2 * Math.PI * radius) / speed;

  // Where the ball is on its circle. It starts at the right and goes counterclockwise. `y` grows upward
  function onCircle(radius, speed, t) {
    const angle = (speed / radius) * t;
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), angle };
  }

  // After the string is cut at angle `angle`, nothing pulls on the ball, so it keeps the velocity it had:
  // a straight line along the tangent, at the same speed
  function afterCut(radius, speed, angle, t) {
    return {
      x: radius * Math.cos(angle) - speed * Math.sin(angle) * t,
      y: radius * Math.sin(angle) + speed * Math.cos(angle) * t,
    };
  }

  const snaps = (mass, speed, radius) => pull(mass, speed, radius) > BREAKS;

  return { BREAKS, pull, inward, lap, onCircle, afterCut, snaps };
}

globalThis.WhirlModel = whirlModel();
