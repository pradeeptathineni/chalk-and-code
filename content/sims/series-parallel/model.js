// Series and parallel. No drawing in here.
//
// Ideal model: a 3 V battery, and bulbs that each behave like a 6 ohm resistor.
// (A real filament's resistance rises as it heats, so real numbers differ a little.)
//   series   : one path. Resistances add, so current = V / (n × R), the same everywhere.
//              One bulb out breaks the only path.
//   parallel : one path per bulb. Each bulb gets the full V, so each carries V / R.
//              The battery supplies the sum of the branch currents.
// A bare wire across the battery has almost no resistance, and the fuse in the battery's lead blows.

function wiringModel() {
  const VOLTS = 3, OHMS = 6;
  // `out` says which bulbs are unscrewed; only the first `count` are in the circuit
  function currents(parallel, count, out, blown = false) {
    const missing = out.slice(0, count).some(Boolean);
    return Array.from({ length: count }, (_, i) => (blown ? 0 : parallel ? (out[i] ? 0 : VOLTS / OHMS) : missing ? 0 : VOLTS / (count * OHMS)));
  }
  const battery = (parallel, list) => (parallel ? list.reduce((a, b) => a + b, 0) : list[0]);
  return { VOLTS, OHMS, currents, battery };
}

globalThis.WiringModel = wiringModel();
