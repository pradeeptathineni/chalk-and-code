// Sending power down a long line, with a transformer at each end.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/power-line-model.test.mjs.
//
// The transformers are ideal: the voltage changes by the ratio of the turns, and the power going in
// equals the power coming out, so the current changes the opposite way. They work only on current
// that keeps changing (AC). The line is a plain resistance, and what it wastes is current squared times resistance.

(function () {
  const STATION = 10e3; // volts made at the power station
  const OHMS_PER_KM = 0.1; // the line's resistance, out and back, for each kilometer between station and town

  // Voltage out of a transformer. On steady current nothing changes in the core, so nothing comes out.
  const out = (volts, turnsIn, turnsOut, steady = false) => (steady ? 0 : (volts * turnsOut) / turnsIn);

  // Current out of an ideal transformer: the power is the same on both sides
  const currentOut = (amps, turnsIn, turnsOut) => (amps * turnsIn) / turnsOut;

  // The whole trip. set: { watts: power the station sends, turns: turns on the line side for every 100 on the other,
  // km: length of the line, steady: true for DC }
  function trip(set) {
    const ohms = OHMS_PER_KM * set.km;
    if (set.steady) return { ohms, lineVolts: 0, amps: 0, lost: 0, reach: 0, share: 0, townVolts: 0 };
    const lineVolts = out(STATION, 100, set.turns);
    const amps = set.watts / lineVolts; // the line's current, after the step up
    const lost = amps * amps * ohms;
    const reach = set.watts - lost;
    const townVolts = out(lineVolts - amps * ohms, set.turns, 100); // what is left at the far end, stepped back down
    return { ohms, lineVolts, amps, lost, reach, share: reach / set.watts, townVolts };
  }

  function tidy(value, unit) {
    const size = Math.abs(value);
    if (unit === "W") return size >= 1e6 ? `${(size / 1e6).toFixed(size < 1e7 ? 2 : 1)} MW` : size >= 1e3 ? `${(size / 1e3).toFixed(size < 1e4 ? 1 : 0)} kW` : `${size.toFixed(0)} W`;
    if (unit === "V") return size >= 1e3 ? `${(size / 1e3).toFixed(size < 1e4 ? 1 : 0)} kV` : `${size.toFixed(0)} V`;
    return size >= 10 ? `${size.toFixed(0)} A` : `${size.toFixed(1)} A`;
  }

  function say(set) {
    if (set.steady) return "The station is making steady current. Nothing changes in the first transformer's core, so no voltage appears in its second coil, and nothing is sent down the line. A transformer needs current that keeps changing.";
    const t = trip(set);
    const part = Math.round((1 - t.share) * 1000) / 10;
    if (set.turns === 100) return `With no step up, the line carries ${tidy(t.amps, "A")}, and ${part}% of the power is lost heating the wire. The town gets ${tidy(t.townVolts, "V")} where it should get 10 kV.`;
    const times = set.turns / 100;
    const share = times === 2 ? "half" : times === 3 ? "a third" : `1/${times}`;
    return `The first transformer raises the voltage ${times} times, so the same power needs only ${share} of the current. The heating goes as the current squared, so the loss is ${(set.turns / 100) ** 2} times smaller: ${part < 0.1 ? "less than 0.1" : part}% of the power.`;
  }

  globalThis.PowerLineModel = { STATION, OHMS_PER_KM, out, currentOut, trip, tidy, say };
})();
