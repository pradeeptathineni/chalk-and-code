// One transistor after the crystal set's diode: a small current into the base controls a large
// current from a battery through the earpiece. Pure physics, no drawing.
// Used by sketch.js and checked by tools/tests/louder-model.test.mjs.
//
// The transistor is the simple one from the transistor lessons: the current through it is its gain
// times the current into its base, and it can't be less than zero or more than the battery can push
// through the earpiece. The base current is a steady "resting" part plus the signal from the detector.
// Currents are in amps.

(function () {
  const BATTERY = 3; // volts: two AA cells
  const EARPIECE = 2000; // ohms
  const INPUT = 2000; // ohms the signal sees going into the base
  const MOST = BATTERY / EARPIECE; // the most current the battery can push through the earpiece: 1.5 mA

  // The current through the earpiece at one moment. phase runs from 0 to 1 over one swing of the signal.
  function through(set, phase) {
    const base = set.rest + set.signal * Math.sin(2 * Math.PI * phase);
    return Math.max(0, Math.min(MOST, set.gain * base));
  }

  // Is the wave cut off flat at the bottom (the transistor shuts) or at the top (the battery can give no more)?
  function clipped(set) {
    return { bottom: set.signal > 0 && set.rest - set.signal < 0, top: set.signal > 0 && set.gain * (set.rest + set.signal) > MOST };
  }

  // The swing of the earpiece's current: half the distance from its lowest to its highest
  function swing(set) {
    let low = Infinity;
    let high = -Infinity;
    for (let k = 0; k < 400; k++) { const now = through(set, k / 400); low = Math.min(low, now); high = Math.max(high, now); }
    return (high - low) / 2;
  }

  // Sound power: in from the detector, out in the earpiece (only the changing part makes sound), and what the battery supplies
  function power(set) {
    const steps = 2000;
    let mean = 0;
    for (let k = 0; k < steps; k++) mean += through(set, k / steps) / steps;
    let changing = 0;
    for (let k = 0; k < steps; k++) changing += (through(set, k / steps) - mean) ** 2 / steps;
    const into = (set.signal * set.signal * INPUT) / 2;
    const out = set.signal === 0 ? 0 : changing * EARPIECE;
    return { in: into, out, times: into > 0 ? out / into : 0, battery: BATTERY * mean };
  }

  function tidy(value, unit) {
    const size = Math.abs(value);
    if (unit === "A") return size < 1e-4 ? `${(size * 1e6).toFixed(size < 1e-5 ? 1 : 0)} µA` : `${(size * 1e3).toFixed(2)} mA`;
    if (size === 0) return "nothing";
    if (size < 1e-6) return `${(size * 1e9).toFixed(size < 1e-8 ? 1 : 0)} billionths of a watt`;
    if (size < 1e-3) return `${(size * 1e6).toFixed(size < 1e-5 ? 1 : 0)} millionths of a watt`;
    return `${(size * 1e3).toFixed(size < 1e-2 ? 1 : 0)} thousandths of a watt`;
  }

  function say(set) {
    if (set.signal === 0) return "No signal is coming from the detector, so the earpiece's current is steady and it makes no sound.";
    const { bottom, top } = clipped(set);
    const p = power(set);
    const times = p.times >= 100 ? Math.round(p.times / 100) * 100 : Math.round(p.times);
    if (bottom && top) return "The signal is too big for this transistor and battery. The wave is cut off flat at both ends, so the sound is loud but harsh.";
    if (bottom) return set.rest === 0
      ? "With no resting current, the transistor is shut for half of every swing, and that half of the wave is missing. The sound is rough. Raise the resting current."
      : "The resting current is too small. On each downward swing the transistor shuts completely, and the bottom of the wave is cut off flat.";
    if (top) return "The resting current is too high. On each upward swing the battery can give no more, and the top of the wave is cut off flat.";
    return `The earpiece's current copies the signal's shape, ${set.gain} times bigger. The sound power is about ${times.toLocaleString("en-US")} times what the detector gave, and all of the extra comes from the battery.`;
  }

  globalThis.LouderModel = { BATTERY, EARPIECE, INPUT, MOST, through, clipped, swing, power, tidy, say };
})();
