// Gravity between two bodies. No drawing in here. Kilograms, meters, newtons, and meters per second squared.

function pullModel() {
  const G = 6.674e-11; // the size of gravity: newtons for two 1 kg masses 1 m apart
  const EARTH = 5.972e24; // kilograms
  const MOON = 7.342e22;

  // Every mass pulls every other. The pull grows with each mass and falls with the square of the distance between centers
  const pull = (m1, m2, distance) => (G * m1 * m2) / (distance * distance);

  // The same force gives the lighter body the bigger change in motion
  const speedingUp = (force, mass) => force / mass;

  // How fast things fall at a world's surface: its pull on one kilogram there
  const surfaceGravity = (mass, radius) => (G * mass) / (radius * radius);

  const worlds = {
    earth: { name: "Earth", mass: EARTH, radius: 6.371e6 },
    moon: { name: "the Moon", mass: MOON, radius: 1.737e6 },
    mars: { name: "Mars", mass: 6.417e23, radius: 3.39e6 },
    jupiter: { name: "Jupiter", mass: 1.898e27, radius: 6.991e7 },
  };

  return { G, EARTH, MOON, pull, speedingUp, surfaceGravity, worlds };
}

globalThis.PullModel = pullModel();
