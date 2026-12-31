// A crate moved up to a loading dock, straight up or along a ramp. No drawing in here.
// Kilograms, meters, seconds, newtons, joules, and watts throughout.

function workModel() {
  const G = 9.8; // newtons of weight for each kilogram
  const RISE = 1; // meters from the ground to the dock
  const GRIP = 0.2; // friction on the rough ramp, as a share of the push between crate and ramp

  const weight = (mass) => mass * G;

  // The steady pull that moves the crate up a ramp of this length. A ramp as long as the rise is a straight lift.
  // Along the ramp, gravity pulls back with only rise/length of the weight. A rough ramp adds friction
  function pullNeeded(mass, length, rough = false) {
    const along = weight(mass) * (RISE / length);
    const base = Math.sqrt(Math.max(0, length * length - RISE * RISE));
    const rub = rough ? GRIP * weight(mass) * (base / length) : 0;
    return along + rub;
  }

  // Work: force times the distance moved along the force
  const work = (force, distance) => force * distance;

  // Height energy the crate has gained at the top: weight times rise, whatever the route
  const gained = (mass) => weight(mass) * RISE;

  // Power: work done each second
  const power = (joules, seconds) => joules / seconds;

  return { G, RISE, GRIP, weight, pullNeeded, work, gained, power };
}

globalThis.WorkModel = workModel();
