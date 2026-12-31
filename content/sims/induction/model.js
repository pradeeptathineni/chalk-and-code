// A magnet moving along the center line of a coil, and the voltage that makes, with no drawing in it.
// Meters, seconds, webers (the unit of "how much field passes through"), and volts throughout.

function inductionModel() {
  const MU0 = 4e-7 * Math.PI;
  const MOMENT = 1; // the magnet's strength, in amp square meters: about a 1 cubic centimeter neodymium magnet
  const RADIUS = 0.02; // the coil's radius

  // How much of the magnet's field passes through one turn of the coil when the magnet's middle is a
  // distance x from the coil's middle. Most when the magnet is inside; it falls away fast on either side.
  // (A short magnet on the center line of a ring: mu0 m a^2 / (2 (a^2 + x^2)^(3/2)).)
  const flux = (x, moment = MOMENT, radius = RADIUS) => (MU0 * moment * radius * radius) / (2 * (radius * radius + x * x) ** 1.5);

  // How fast that changes for each meter the magnet moves
  const slope = (x, moment = MOMENT, radius = RADIUS) => (-3 * MU0 * moment * radius * radius * x) / (2 * (radius * radius + x * x) ** 2.5);

  // Faraday's law: the voltage across the coil is the number of turns times how fast the field through it
  // is changing. The minus sign says the voltage opposes the change
  const voltage = (x, speed, turns, moment = MOMENT, radius = RADIUS) => -turns * slope(x, moment, radius) * speed;

  // A whole pass from one side to the other at a steady speed, as a list of moments
  function pass(speed, turns, from = -0.15, to = 0.15, count = 300, moment = MOMENT) {
    const way = Math.sign(to - from);
    const samples = [];
    for (let i = 0; i <= count; i++) {
      const x = from + ((to - from) * i) / count;
      samples.push({ t: Math.abs(x - from) / speed, x, flux: flux(x, moment), volts: voltage(x, way * speed, turns, moment) });
    }
    return samples;
  }

  // The biggest voltage in a pass. It comes when the magnet's middle is half a coil radius from the coil's middle
  const peak = (speed, turns, moment = MOMENT, radius = RADIUS) => Math.abs(voltage(radius / 2, speed, turns, moment, radius));

  return { MU0, MOMENT, RADIUS, flux, slope, voltage, pass, peak };
}

globalThis.InductionModel = inductionModel();
