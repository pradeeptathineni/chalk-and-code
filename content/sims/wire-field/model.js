// The magnetic field of a straight wire and of a long coil, and what a compass does in it.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/wire-model.test.mjs.
//
// The wire stands upright through a table and is seen from above, at the origin. North is up the page (+y).
// A positive current flows up, toward the viewer, and its field circles counterclockwise.
// Fields are in teslas, distances in meters, currents in amps.

(function () {
  const MU0 = 4e-7 * Math.PI; // tesla meters per amp
  const EARTH = 20e-6; // the part of Earth's field that runs along the ground, at middle latitudes

  // How strong the field is at a distance from a long straight wire
  const wire = (amps, meters) => (MU0 * Math.abs(amps)) / (2 * Math.PI * meters);

  // How strong the field is inside a long coil: turns for each meter of its length, times the current
  const coil = (turnsPerMeter, amps) => MU0 * turnsPerMeter * Math.abs(amps);

  // The field at a spot on the table: the wire's own, plus Earth's when `earth` is true
  function at(amps, x, y, earth = true) {
    const r = Math.hypot(x, y);
    const size = r > 0 ? (MU0 * amps) / (2 * Math.PI * r) : 0;
    return { x: r > 0 ? (-y / r) * size : 0, y: (r > 0 ? (x / r) * size : 0) + (earth ? EARTH : 0) };
  }

  // A compass due north of the wire: how many degrees its needle turns away from north.
  // Positive is toward the west (counterclockwise seen from above).
  function needle(amps, meters) {
    const field = at(amps, 0, meters, true);
    return (Math.atan2(-field.x, field.y) * 180) / Math.PI;
  }

  // The current that turns a compass by this many degrees at this distance: the compass as a meter
  const currentFor = (degrees, meters) => (Math.tan((degrees * Math.PI) / 180) * EARTH * 2 * Math.PI * meters) / MU0;

  function tidy(teslas) {
    const size = Math.abs(teslas);
    if (size === 0) return "0 µT";
    if (size < 1e-3) return `${(size * 1e6).toFixed(size < 1e-5 ? 1 : 0)} µT`;
    return `${(size * 1e3).toFixed(size < 1e-2 ? 2 : 1)} mT`;
  }

  function say(set) {
    if (set.mode === "coil") {
      if (set.amps === 0) return "No current, so the coil makes no field.";
      const times = coil(set.turns * 100, set.amps) / EARTH;
      const round = times < 10 ? times.toFixed(1) : times < 100 ? String(Math.round(times)) : `about ${Number(times.toPrecision(2)).toLocaleString("en-US")}`;
      return `Inside the coil the field is the same everywhere and points to the ${set.amps > 0 ? "right" : "left"}, along the coil. It is ${round} times the pull of Earth's field on a compass. Only the current and the turns in each centimeter matter.`;
    }
    if (set.earth === false) return set.amps === 0
      ? "No current and no Earth's field, so nothing turns the needles. They are left out."
      : `With Earth's field left out, every needle lies along a circle around the wire, pointing ${set.amps > 0 ? "counterclockwise" : "clockwise"}. None points at the wire or away from it.`;
    if (set.amps === 0) return "No current. Every needle points north, along Earth's field.";
    const turn = Math.abs(needle(set.amps, set.centimeters / 100));
    const way = set.amps > 0 ? "counterclockwise" : "clockwise";
    return `The wire's field circles it ${way}. At the compass it points ${set.amps > 0 ? "west" : "east"}, across Earth's field, and the needle settles between the two, ${turn.toFixed(0)}° from north.${Math.abs(turn - 45) < 1.5 ? " At 45° the wire's field and Earth's are equal." : ""}`;
  }

  globalThis.WireModel = { MU0, EARTH, wire, coil, at, needle, currentFor, tidy, say };
})();
