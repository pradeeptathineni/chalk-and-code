// A wire antenna and its ground: what a passing radio wave does to a wire much shorter than the wave.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/antenna-model.test.mjs.
//
// The wire stands straight up. The wave's push (volts per meter) acts all along it, but current has to be zero
// at the open tip, so on average the wire feels the push over half its length. The wire and the earth also make a
// small capacitor, and every bit of current the wire delivers has to go through that capacitor. The ground wire
// is the other half of the path: without one, the current can only return through the set's own few picofarads
// to the earth.

(() => {
  const TAU = 2 * Math.PI;
  const EPS0 = 8.854e-12; // farads per meter
  const LIGHT = 299792458; // meters per second
  const WIRE_RADIUS = 0.0005; // meters
  const GROUND_OHMS = 30; // a rod or a cold-water pipe
  const NO_GROUND_FARADS = 20e-12; // the set's stray capacitance to the earth
  const FIELD = 0.005; // volts per meter: a strong local station a few kilometers off

  const wavelength = (hertz) => LIGHT / hertz;
  const quarterWave = (hertz) => wavelength(hertz) / 4;

  // Volts the wave gives a short upright wire: the push times half the wire's length
  const pickup = (meters, field = FIELD) => (field * meters) / 2;

  // The wire as one plate of a capacitor, the earth as the other
  const wireFarads = (meters) => (TAU * EPS0 * meters) / (Math.log(meters / WIRE_RADIUS) - 1);

  // The capacitance the current really has to pass through, there and back
  function pathFarads(meters, grounded) {
    const own = wireFarads(meters);
    return grounded ? own : (own * NO_GROUND_FARADS) / (own + NO_GROUND_FARADS);
  }

  // Amps the wire drives through a set that is a plain wire to the ground: volts over the path's opposition
  function current(meters, hertz, grounded, field = FIELD) {
    const reactance = 1 / (TAU * hertz * pathFarads(meters, grounded));
    const ohms = grounded ? GROUND_OHMS : 0;
    return pickup(meters, field) / Math.hypot(ohms, reactance);
  }

  // Is the wire short enough for the half-length rule? Past about a tenth of a wave it starts to fail
  const short = (meters, hertz) => meters <= wavelength(hertz) / 10;

  function say(meters, hertz, grounded) {
    if (!grounded) return "No ground wire. The wave still pushes the wire's charges, but they have almost nowhere to go, so very little current flows through the set.";
    if (meters < 3) return "A short wire. The wave pushes over only a little length, and a small wire holds little charge, so the current is tiny.";
    if (meters >= 20) return "A long wire and a good ground. This is what a set with no battery needs: all its power has to come out of the air.";
    return "The wave pushes the wire's charges up and down, and the ground gives them somewhere to go. That current is the signal.";
  }

  globalThis.AntennaModel = { LIGHT, FIELD, GROUND_OHMS, NO_GROUND_FARADS, wavelength, quarterWave, pickup, wireFarads, pathFarads, current, short, say };
})();
