// The power meter's physics, with no drawing in it: one battery, one resistor, and how fast energy leaves.
// Volts, ohms, amps, watts, and joules throughout; time is in hours where it says so.

function powerModel() {
  // Ohm's law: the current a push drives through a resistance
  const current = (volts, ohms) => volts / ohms;
  // Power: how many joules leave each second. Volts times amps, which for a resistor is volts squared over ohms
  const power = (volts, ohms) => volts * current(volts, ohms);
  // Energy: power kept up for a time
  const joules = (watts, hours) => watts * hours * 3600;
  // The unit on an electricity bill: one kilowatt kept up for one hour, which is 3.6 million joules
  const kilowattHours = (watts, hours) => (watts * hours) / 1000;
  const cost = (watts, hours, centsEach) => kilowattHours(watts, hours) * centsEach;
  // What a label tells you: a part rated in watts at a voltage draws this current and has this resistance while it runs
  const rated = (watts, volts) => ({ amps: watts / volts, ohms: (volts * volts) / watts });

  // Everyday powers, smallest first. Round figures for typical cases, not measurements of one product
  const LADDER = [
    { watts: 1e-8, name: "sound from a radio with no battery" },
    { watts: 1e-3, name: "a laser pointer's beam" },
    { watts: 0.06, name: "a small indicator light" },
    { watts: 1, name: "a pocket flashlight" },
    { watts: 9, name: "a room's LED bulb" },
    { watts: 100, name: "a person sitting still" },
    { watts: 1500, name: "an electric kettle" },
  ];
  const FLOOR = 1e-9;
  const CEILING = 1e4;
  // Where a power sits on the ladder, 0 at the bottom and 1 at the top. Each equal step up is ten times the power
  const rung = (watts) => Math.max(0, Math.min(1, Math.log10(watts / FLOOR) / Math.log10(CEILING / FLOOR)));

  // A number with the unit prefix people would say: 0.06 W reads as 60 mW
  function say(amount, unit) {
    const steps = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"]];
    if (amount === 0) return `0 ${unit}`;
    const [size, prefix] = steps.find(([s]) => Math.abs(amount) >= s * 0.9995) ?? steps[steps.length - 1];
    const n = amount / size;
    const digits = Math.abs(n) >= 99.95 ? 0 : Math.abs(n) >= 9.995 ? 1 : 2;
    return `${Number(n.toFixed(digits))} ${prefix}${unit}`;
  }

  return { current, power, joules, kilowattHours, cost, rated, rung, say, LADDER, FLOOR, CEILING };
}

globalThis.PowerModel = powerModel();
