// A magnet dropped down a pipe. In a metal pipe the falling magnet drives currents around the wall,
// and those currents push back on the magnet (Lenz's law), so it sinks at a slow, steady speed.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/pipe-model.test.mjs.
//
// The braking push is in step with the magnet's speed: twice as fast, twice the current, twice the push.
// It is also in step with how well the wall conducts, and with the square of the magnet's strength
// (a stronger magnet drives more current, and that current then pushes on a stronger magnet).

(function () {
  const G = 9.81; // meters per second per second
  const LENGTH = 1; // the pipe, meters
  const MASS = 0.03; // the magnet, kilograms
  const COPPER_RATE = 65; // braking for each unit of speed, per kilogram, for the strong magnet in copper: 1/seconds
  const PIPES = { plastic: 0, aluminum: 0.59, copper: 1 }; // how well each conducts, with copper as 1
  const MAGNETS = { weak: 0.5, strong: 1 }; // strength, with the strong one as 1

  // Braking push for each unit of speed and each kilogram, in 1/seconds. Zero means no braking at all.
  const rate = ({ pipe, magnet }) => COPPER_RATE * PIPES[pipe] * MAGNETS[magnet] ** 2;

  // The steady speed it settles to, where the braking push equals its weight. Infinity with no braking.
  const steady = (set) => (rate(set) === 0 ? Infinity : G / rate(set));

  // Speed (m/s) and depth (m) a time after letting go
  function at(set, time) {
    const k = rate(set);
    if (k === 0) return { speed: G * time, depth: 0.5 * G * time * time };
    const top = G / k;
    const fade = Math.exp(-k * time);
    return { speed: top * (1 - fade), depth: top * time - (top / k) * (1 - fade) };
  }

  // How long it takes to come out of the bottom, seconds
  function fallTime(set) {
    let low = 0;
    let high = 60;
    for (let n = 0; n < 60; n++) { const mid = (low + high) / 2; at(set, mid).depth < LENGTH ? (low = mid) : (high = mid); }
    return (low + high) / 2;
  }

  // The pushes on the magnet at a speed, newtons: its weight down, the braking push up
  const pushes = (set, speed) => ({ weight: MASS * G, brake: MASS * rate(set) * speed });

  // Where the energy has gone by the time it leaves the pipe, joules
  function energy(set) {
    const out = at(set, fallTime(set)).speed;
    const lost = MASS * G * LENGTH;
    const moving = 0.5 * MASS * out * out;
    return { lost, moving, heat: lost - moving };
  }

  function say(set) {
    if (rate(set) === 0) return "Plastic doesn't conduct, so no current can flow around the pipe. Nothing pushes back, and the magnet falls freely, faster and faster.";
    const e = energy(set);
    const name = set.pipe === "copper" ? "copper" : "aluminum";
    return `The falling magnet drives currents around the ${name} wall, and they push up on it. Within a blink the push matches its weight, and it sinks at a steady ${(steady(set) * 100).toFixed(0)} cm each second. ${e.heat / e.lost > 0.995 ? "Nearly all" : `${Math.round((e.heat / e.lost) * 100)}%`} of the energy it loses in falling ends up warming the pipe.`;
  }

  globalThis.PipeModel = { G, LENGTH, MASS, PIPES, MAGNETS, rate, steady, at, fallTime, pushes, energy, say };
})();
