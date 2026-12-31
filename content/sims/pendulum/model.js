// A pendulum: a bob on a light string. No drawing in here.
// Meters, seconds, kilograms, and radians throughout.

function pendulumModel() {
  const worlds = {
    earth: { name: "Earth", g: 9.81 },
    moon: { name: "Moon", g: 1.62 },
    mars: { name: "Mars", g: 3.71 },
    jupiter: { name: "Jupiter", g: 24.8 },
  };

  // The period for small swings: only the length and the pull of gravity come into it
  const smallPeriod = (length, g = 9.81) => 2 * Math.PI * Math.sqrt(length / g);

  // The true period for a swing of any size. Wide swings take a little longer. The exact answer divides the
  // small-swing period by the "arithmetic-geometric mean" of 1 and cos(half the start angle): average the two
  // numbers both ways, again and again, until they agree
  const period = (length, g, startAngle) => {
    let a = 1;
    let b = Math.cos(startAngle / 2);
    for (let i = 0; i < 12; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
    return smallPeriod(length, g) / a;
  };

  // How the angle speeds up: gravity pulls the bob back along its arc, and `drag` (per second) slows it.
  // The mass is not in here at all: a heavier bob is pulled harder and is harder to move, by the same factor
  const pull = (angle, speed, length, g, drag) => -(g / length) * Math.sin(angle) - drag * speed;

  // One step forward in time (fourth-order Runge-Kutta: four looks at the slope, blended)
  function step(state, dt, length, g, drag = 0) {
    const f = (s) => ({ angle: s.speed, speed: pull(s.angle, s.speed, length, g, drag) });
    const add = (s, k, h) => ({ angle: s.angle + k.angle * h, speed: s.speed + k.speed * h });
    const k1 = f(state);
    const k2 = f(add(state, k1, dt / 2));
    const k3 = f(add(state, k2, dt / 2));
    const k4 = f(add(state, k3, dt));
    return {
      angle: state.angle + (dt / 6) * (k1.angle + 2 * k2.angle + 2 * k3.angle + k4.angle),
      speed: state.speed + (dt / 6) * (k1.speed + 2 * k2.speed + 2 * k3.speed + k4.speed),
    };
  }

  // The string's length that gives a wanted small-swing period: a "seconds pendulum" ticks once each way
  const lengthFor = (seconds, g = 9.81) => g * (seconds / (2 * Math.PI)) ** 2;

  // Gravity, worked back from a measured length and period
  const gravityFrom = (length, seconds) => (4 * Math.PI ** 2 * length) / seconds ** 2;

  // Energy of the bob: of height, of motion, and both, in joules
  const energy = (state, length, g, mass) => {
    const height = mass * g * length * (1 - Math.cos(state.angle));
    const motion = 0.5 * mass * (length * state.speed) ** 2;
    return { height, motion, total: height + motion };
  };

  return { worlds, smallPeriod, period, pull, step, lengthFor, gravityFrom, energy };
}

globalThis.PendulumModel = pendulumModel();
