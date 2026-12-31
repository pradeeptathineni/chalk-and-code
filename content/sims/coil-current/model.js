// Current building and dying in a coil with a resistor, with no drawing in it.
// Volts, ohms, henries, amps, joules, and seconds throughout.

function inductorModel() {
  // The time constant: henries over ohms comes out in seconds. A bigger coil takes longer; more resistance, less
  const timeConstant = (henries, ohms) => henries / ohms;

  // The current a time after it starts at `from` and heads for `target` (battery volts over ohms with the
  // battery in the loop, zero with the battery out). The gap left to close shrinks by the same fraction in
  // every equal time
  const after = (from, target, henries, ohms, seconds) => target + (from - target) * Math.exp(-seconds / timeConstant(henries, ohms));

  // One step forward in time. Exact for any step length
  const step = (amps, target, henries, ohms, dt) => after(amps, target, henries, ohms, dt);

  // The voltage across the coil: whatever the battery's push has left after the resistor takes its share.
  // It is the coil pushing back against the change, and it fades as the current settles
  const coilVolts = (amps, supply, ohms) => supply - amps * ohms;

  // How fast the current is changing: the coil's voltage over its inductance, in amps each second
  const rate = (amps, supply, henries, ohms) => coilVolts(amps, supply, ohms) / henries;

  // The energy held in the coil's magnetic field: half of henries times amps squared
  const energy = (henries, amps) => 0.5 * henries * amps * amps;

  return { timeConstant, after, step, coilVolts, rate, energy };
}

globalThis.InductorModel = inductorModel();
