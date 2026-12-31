// A capacitor and a coil in one loop, with a little resistance: the energy swings between them.
// Volts, amps, henries, farads, ohms, joules, hertz, and seconds throughout.

function ringModel() {
  // How many swings each second the loop makes when left alone: 1 over (2 pi times the square root of
  // henries times farads). A bigger coil or a bigger capacitor swings more slowly
  const frequency = (henries, farads) => 1 / (2 * Math.PI * Math.sqrt(henries * farads));
  const period = (henries, farads) => 1 / frequency(henries, farads);

  // The energy in each part: the capacitor holds half of farads times volts squared, the coil half of
  // henries times amps squared
  const inCapacitor = (state, farads) => 0.5 * farads * state.volts * state.volts;
  const inCoil = (state, henries) => 0.5 * henries * state.amps * state.amps;
  const energy = (state, henries, farads) => inCapacitor(state, farads) + inCoil(state, henries);

  // The biggest current in a swing that starts with the capacitor at a voltage: all its energy moved into the coil
  const peakCurrent = (volts, henries, farads) => volts * Math.sqrt(farads / henries);

  // How long the swings take to shrink to 37% of their size: twice henries over ohms. With no resistance, never
  const fadeTime = (henries, ohms) => (ohms === 0 ? Infinity : (2 * henries) / ohms);

  // How the two change. The capacitor's voltage falls as current leaves it; the coil's current grows with
  // whatever voltage is left across it after the resistance takes its share
  const slopes = (s, henries, farads, ohms) => ({ volts: -s.amps / farads, amps: (s.volts - s.amps * ohms) / henries });

  // One step forward in time, in pieces short enough to stay accurate (fourth-order Runge-Kutta)
  function step(state, henries, farads, ohms, dt) {
    const pieces = Math.max(1, Math.ceil(dt / 0.004));
    const h = dt / pieces;
    let s = { volts: state.volts, amps: state.amps };
    const move = (from, k, part) => ({ volts: from.volts + k.volts * part, amps: from.amps + k.amps * part });
    for (let i = 0; i < pieces; i++) {
      const k1 = slopes(s, henries, farads, ohms);
      const k2 = slopes(move(s, k1, h / 2), henries, farads, ohms);
      const k3 = slopes(move(s, k2, h / 2), henries, farads, ohms);
      const k4 = slopes(move(s, k3, h), henries, farads, ohms);
      s = {
        volts: s.volts + (h / 6) * (k1.volts + 2 * k2.volts + 2 * k3.volts + k4.volts),
        amps: s.amps + (h / 6) * (k1.amps + 2 * k2.amps + 2 * k3.amps + k4.amps),
      };
    }
    return s;
  }

  return { frequency, period, inCapacitor, inCoil, energy, peakCurrent, fadeTime, step };
}

globalThis.RingModel = ringModel();
