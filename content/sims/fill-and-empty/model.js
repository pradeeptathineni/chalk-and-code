// Filling and emptying a capacitor through a resistor, with no drawing in it.
// Volts, ohms, farads, amps, and seconds throughout.

function timingModel() {
  // The time constant: ohms times farads comes out in seconds. It sets the pace of everything here
  const timeConstant = (ohms, farads) => ohms * farads;

  // The capacitor's voltage a time after it starts at `from` and heads for `target` (the battery's voltage
  // when filling, zero when emptying). The gap left to close shrinks by the same fraction in every equal time
  const after = (from, target, ohms, farads, seconds) => target + (from - target) * Math.exp(-seconds / timeConstant(ohms, farads));

  // One step forward in time. Exact for any step length, so two half steps land where one whole step does
  const step = (volts, target, ohms, farads, dt) => after(volts, target, ohms, farads, dt);

  // The current in the resistor: what is left of the push, across the resistance. Positive flows into the capacitor
  const current = (volts, target, ohms) => (target - volts) / ohms;

  // How much of the way it has gone after so many time constants: 0.632 after one, 0.993 after five
  const share = (constants) => 1 - Math.exp(-constants);

  // How long it takes to go a given share of the way
  const timeTo = (part, ohms, farads) => -timeConstant(ohms, farads) * Math.log(1 - part);

  return { timeConstant, after, step, current, share, timeTo };
}

globalThis.TimingModel = timingModel();
