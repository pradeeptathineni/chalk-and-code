// The cold glass: water molecules landing on a surface and leaving it. No drawing in here.
// Temperatures are in °C. "Damp" is the room's humidity: the water vapor in the air as a percent of
// the most it can hold at the room's temperature.
//
// Rates are counted so that 100 is what leaves water at room temperature. Then the number landing
// is the room's humidity, and the number leaving follows the glass's temperature alone.

function coldGlassModel() {
  const room = 22;
  // Saturation vapor pressure of water in hectopascals (the formula the US National Weather Service publishes)
  const vapor = (t) => 6.11 * 10 ** ((7.5 * t) / (237.3 + t));
  const landing = (damp) => damp;
  const leaving = (glass) => (100 * vapor(glass)) / vapor(room);
  // The glass temperature at which the two are equal: the dew point
  function dewPoint(damp) {
    const log = Math.log10((vapor(room) * damp) / 100 / 6.11);
    return (237.3 * log) / (7.5 - log);
  }
  // Water on the glass, 0 (dry) to 1 (running with drops), a little later
  const step = (water, damp, glass, seconds) =>
    Math.max(0, Math.min(1, water + 0.004 * (landing(damp) - leaving(glass)) * seconds));

  return { room, vapor, landing, leaving, dewPoint, step };
}

globalThis.ColdGlassModel = coldGlassModel();
