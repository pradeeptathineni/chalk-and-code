// A ringing circuit (coil, capacitor, and resistance in one loop) pushed by signals at chosen frequencies.
// Volts, amps, henries, farads, ohms, hertz, and seconds throughout.

function tuningModel() {
  const HENRIES = 20; // the coil stays the same; the capacitor does the tuning
  // Three signals that push on the circuit all the time, each one volt at its peak
  const STATIONS = [0.4, 0.7, 1.1];

  // The frequency the circuit rings at when left alone
  const ringsAt = (farads, henries = HENRIES) => 1 / (2 * Math.PI * Math.sqrt(henries * farads));
  // The capacitor that makes it ring at a chosen frequency
  const capacitorFor = (hertz, henries = HENRIES) => 1 / ((2 * Math.PI * hertz) ** 2 * henries);

  // How much current a steady push of `volts` at a frequency builds up. At the circuit's own frequency the
  // coil and the capacitor cancel each other and only the resistance holds the current back. Away from it,
  // one or the other gets in the way
  function current(hertz, farads, ohms, volts = 1, henries = HENRIES) {
    const w = 2 * Math.PI * hertz;
    const blocked = w * henries - 1 / (w * farads);
    return { amps: volts / Math.hypot(ohms, blocked), lag: Math.atan2(blocked, ohms) };
  }

  // The same, as a share of the most the push could build: 1 when the push is exactly in time
  const share = (hertz, farads, ohms, henries = HENRIES) => current(hertz, farads, ohms, 1, henries).amps * ohms;

  // How wide a band of frequencies gets through at better than half power: ohms over (2 pi henries).
  // Less resistance means a narrower, sharper peak
  const bandwidth = (ohms, henries = HENRIES) => ohms / (2 * Math.PI * henries);

  // The current in the loop at a moment, with all three stations pushing at once
  function loopCurrent(seconds, farads, ohms) {
    let sum = 0;
    for (const hertz of STATIONS) {
      const { amps, lag } = current(hertz, farads, ohms);
      sum += amps * Math.cos(2 * Math.PI * hertz * seconds - lag);
    }
    return sum;
  }

  // Which station is getting through best, and how many times stronger it is than the runner-up
  function strongest(farads, ohms) {
    const ranked = STATIONS.map((hertz) => ({ hertz, share: share(hertz, farads, ohms) })).sort((a, b) => b.share - a.share);
    return { hertz: ranked[0].hertz, share: ranked[0].share, lead: ranked[0].share / ranked[1].share };
  }

  return { HENRIES, STATIONS, ringsAt, capacitorFor, current, share, bandwidth, loopCurrent, strongest };
}

globalThis.TuningModel = tuningModel();
