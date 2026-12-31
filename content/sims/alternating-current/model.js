// A coil turning in a magnet's field, and the back-and-forth voltage that makes, with no drawing in it.
// Teslas, square meters, hertz (turns each second), radians, seconds, and volts throughout.

function acModel() {
  const FIELD = 0.2; // teslas, taken as even across the gap
  const AREA = 0.04 * 0.05; // the coil's opening: 4 cm wide and 5 cm long

  // The field passing through the coil's opening at an angle. Angle 0 is the coil lying flat along the field,
  // edge on, with nothing passing through; a quarter turn later it faces the field and the most passes through
  const flux = (angle) => FIELD * AREA * Math.sin(angle);

  // The angle the coil has reached after a time, turning steadily
  const angleAt = (hertz, seconds) => 2 * Math.PI * hertz * seconds;

  // The biggest voltage in each turn: turns × field × area × how fast the angle changes.
  // Turning twice as fast changes the field through the coil twice as fast, so it doubles
  const peak = (turns, hertz) => turns * FIELD * AREA * 2 * Math.PI * hertz;

  // Faraday's law for the turning coil: turns × how fast the field through it is changing. It is greatest as
  // the coil passes edge on, where the field through it is changing fastest, and zero as it faces the field.
  // A commutator swaps the connections every half turn, so the voltage never goes negative
  function voltage(turns, hertz, seconds, swap = false) {
    const volts = peak(turns, hertz) * Math.cos(angleAt(hertz, seconds));
    return swap ? Math.abs(volts) : volts;
  }

  // The time for one whole swing there and back
  const period = (hertz) => 1 / hertz;

  // The steady voltage that would heat a lamp as much as this swinging one: the peak over the square root of 2.
  // The 120 V of a wall socket is this kind of figure; its peak is about 170 V
  const steadyEqual = (peakVolts) => peakVolts / Math.SQRT2;

  return { FIELD, AREA, flux, angleAt, peak, voltage, period, steadyEqual };
}

globalThis.AcModel = acModel();
