// Getting the message back: a carrier whose size carries a message, a diode, and a capacitor that smooths.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/detector-model.test.mjs.
//
// Everything is slowed down a hundred thousand times so the swings can be seen: the carrier swings 10 times a
// second instead of a million, and the message rises and falls once every two seconds instead of hundreds of
// times a second. The sizes in volts are the real ones for a strong signal in a crystal set.

(() => {
  const TAU = 2 * Math.PI;
  const CARRIER = 10; // hertz
  const MESSAGE = 0.5; // hertz
  const DEPTH = 0.6; // how far the message swells and shrinks the carrier, as a share of its size
  const KNEES = { germanium: 0.2, silicon: 0.6 }; // volts a diode needs before it lets much through
  const FILL = 0.004; // seconds: how fast the capacitor fills through a conducting diode
  const SPAN = 6; // seconds shown
  const STEP = 0.001;

  // The message alone, between -1 and 1
  const message = (t) => Math.sin(TAU * MESSAGE * t);

  // The size of the carrier's swings at a moment: the message riding on it
  const size = (volts, t) => volts * (1 + DEPTH * message(t));

  // What the antenna and tuned circuit hand over
  const incoming = (volts, t) => size(volts, t) * Math.sin(TAU * CARRIER * t);

  // Straight after the diode, with nothing to smooth it: only the tops, and only what clears the knee
  const afterDiode = (volts, t, diode) => (diode ? Math.max(0, incoming(volts, t) - KNEES[diode]) : incoming(volts, t));

  // The voltage across the earpiece and its capacitor, stepped through time.
  // With a diode: the capacitor fills fast whenever the incoming swing is above it by the knee, and
  // empties slowly through the earpiece the rest of the time.
  // With no diode: the capacitor is pushed both ways equally, so it only follows the average.
  function trace(setup, seconds = SPAN, step = STEP) {
    const out = [];
    let v = 0;
    for (let k = 0; k * step <= seconds + 1e-9; k++) {
      const t = k * step;
      const vin = incoming(setup.volts, t);
      if (setup.diode) {
        const reach = vin - KNEES[setup.diode];
        if (reach > v) v += (reach - v) * (1 - Math.exp(-step / FILL));
        v *= Math.exp(-step / setup.smooth);
      } else {
        v += (vin - v) * (1 - Math.exp(-step / setup.smooth));
      }
      out.push(v);
    }
    return out;
  }

  // The average of a list of numbers
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

  // How well the earpiece voltage follows the message, from -1 to 1 (1 is a perfect copy in shape),
  // judged over the last four seconds so the start-up doesn't count
  function follows(setup) {
    const out = trace(setup);
    const from = Math.round(2 / STEP);
    const xs = out.slice(from);
    const ms = xs.map((_, k) => message((from + k) * STEP));
    const mx = mean(xs);
    const mm = mean(ms);
    let top = 0;
    let a = 0;
    let b = 0;
    for (let k = 0; k < xs.length; k++) {
      top += (xs[k] - mx) * (ms[k] - mm);
      a += (xs[k] - mx) ** 2;
      b += (ms[k] - mm) ** 2;
    }
    return a < 1e-12 ? 0 : top / Math.sqrt(a * b);
  }

  // How well the earpiece copies the message, from 0 to 1: the right shape, and all of its rise and fall.
  // A copy with its bottom cut off has nearly the right shape but less swing than the message had
  function copy(setup) {
    const whole = setup.volts * DEPTH;
    return Math.max(0, follows(setup)) * Math.min(1, sound(setup) / whole);
  }

  // How big the sound is: half the swing of the earpiece voltage over the last four seconds, in volts
  function sound(setup) {
    const xs = trace(setup).slice(Math.round(2 / STEP));
    // Average over each carrier swing first, so leftover carrier ripple doesn't count as sound
    const per = Math.round(1 / CARRIER / STEP);
    const slow = [];
    for (let k = 0; k + per <= xs.length; k += per) slow.push(mean(xs.slice(k, k + per)));
    return (Math.max(...slow) - Math.min(...slow)) / 2;
  }

  // The size of the leftover carrier bumps on the earpiece voltage, in volts, near the message's peak
  function ripple(setup) {
    const out = trace(setup);
    const at = Math.round(2.5 / STEP); // the message peaks at 0.5 s, 2.5 s, 4.5 s
    const per = Math.round(1 / CARRIER / STEP);
    const xs = out.slice(at - per, at + per);
    return (Math.max(...xs) - Math.min(...xs)) / 2;
  }

  function say(setup) {
    if (!setup.diode) return "No diode. The swings go up as much as they go down, so they average to nothing, and the earpiece is silent.";
    // Only when the quiet parts fall clearly below the step: at the step itself the cut is too small to matter
    if (size(setup.volts, 1.5) < 0.75 * KNEES[setup.diode]) return setup.volts * (1 + DEPTH) <= KNEES[setup.diode]
      ? "The signal never clears this diode's step, so almost nothing gets through."
      : "The quiet parts of the signal don't clear this diode's step, so the bottom of the message is cut off.";
    if (setup.smooth < 0.06) return "The capacitor empties between one swing and the next, so the line is all bumps. Smooth it more.";
    if (setup.smooth > 1) return "The capacitor empties too slowly to follow the message down. Smooth it less.";
    return "The line at the earpiece rises and falls with the message. That is the sound.";
  }

  globalThis.DetectorModel = { CARRIER, MESSAGE, DEPTH, KNEES, SPAN, STEP, message, size, incoming, afterDiode, trace, mean, follows, copy, sound, ripple, say };
})();
