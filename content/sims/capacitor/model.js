// The capacitor's physics, with no drawing in it: two flat plates facing each other across a gap of air.
// Area in square centimeters, gap in millimeters, time in seconds; everything returned is in plain SI units.

function capacitorModel() {
  const EPS0 = 8.854e-12; // farads per meter

  // Capacitance: how much charge the plates hold for each volt. Bigger plates hold more; a wider gap holds less
  const capacitance = (cm2, mm) => (EPS0 * cm2 * 1e-4) / (mm * 1e-3);

  // Everything about the plates at one moment. With the battery on, the voltage is the battery's and the charge
  // follows. With it off, the charge is stuck on the plates and the voltage follows
  function state({ cm2, mm, volts, charge }) {
    const farads = capacitance(cm2, mm);
    const held = charge === undefined ? farads * volts : charge;
    const across = charge === undefined ? volts : held / farads;
    return {
      farads,
      coulombs: held,
      volts: across,
      field: across / (mm * 1e-3), // volts per meter between the plates, the same everywhere in the gap
      joules: 0.5 * held * across, // the energy stored: half of charge times voltage
    };
  }

  // Filling through a resistor from a battery: the voltage climbs fast at first, then ever more slowly.
  // After one "time constant" (ohms times farads) it is 63% of the way there
  const filling = (volts, ohms, farads, seconds) => volts * (1 - Math.exp(-seconds / (ohms * farads)));
  // Emptying through a resistor: it loses the same fraction in every equal stretch of time
  const emptying = (volts, ohms, farads, seconds) => volts * Math.exp(-seconds / (ohms * farads));
  const timeConstant = (ohms, farads) => ohms * farads;

  return { EPS0, capacitance, state, filling, emptying, timeConstant };
}

globalThis.capacitorModel = capacitorModel;
globalThis.CapacitorModel = capacitorModel();
