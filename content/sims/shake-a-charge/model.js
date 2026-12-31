// A shaken charge and the wave that leaves it, with no drawing in it.
// Distances on the board are in squares and times in seconds; real-world helpers are in meters and hertz.

function shakeModel() {
  const SPEED = 4; // squares each second: the wave slowed down enormously so it can be watched
  const LIGHT = 299792458; // meters each second: the speed of every real one

  // Where a steadily shaken charge is, and how hard it is speeding up or slowing down, at a moment.
  // The acceleration grows with the square of the frequency: shake twice as fast and it is four times as hard
  const shaken = (size, hertz, seconds) => {
    const w = 2 * Math.PI * hertz;
    return { place: size * Math.sin(w * seconds), acceleration: -size * w * w * Math.sin(w * seconds) };
  };

  // One sharp jerk up and back, centered on a moment: a smooth bump, and its acceleration
  const jerked = (size, seconds, width = 0.18) => {
    const u = seconds / width;
    const bump = Math.exp(-u * u);
    return { place: size * bump, acceleration: (size * bump * (4 * u * u - 2)) / (width * width) };
  };

  // How long the news takes to reach a distance
  const delay = (squares) => squares / SPEED;

  // The traveling part of the push at a distance, from the acceleration the charge had when the news left it.
  // It points against that acceleration and fades in step with distance
  const push = (accelerationThen, squares) => -accelerationThen / squares;

  // The length of one whole wave: how far the news gets in the time of one shake
  const wavelength = (hertz) => SPEED / hertz;

  // The same for real waves, in meters, and how long a real one takes to cross a distance
  const realWavelength = (hertz) => LIGHT / hertz;
  const realDelay = (meters) => meters / LIGHT;

  return { SPEED, LIGHT, shaken, jerked, delay, push, wavelength, realWavelength, realDelay };
}

globalThis.ShakeModel = shakeModel();
