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

  // The flight, in the drawing's own units. A planet and a moon are { x, y, vx, vy, m, r }; K is gravity's size here
  const K = 660000;

  // One short step of time, both pulled. A body held by a finger is not moved. True when the two have met
  function fly(a, b, h, held) {
    const dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy);
    if (r < a.r + b.r) return true;
    const f = K / (r * r * r);
    if (held !== a) { a.vx += f * b.m * dx * h; a.vy += f * b.m * dy * h; }
    if (held !== b) { b.vx -= f * a.m * dx * h; b.vy -= f * a.m * dy * h; }
    for (const o of [a, b]) if (held !== o) { o.x += o.vx * h; o.y += o.vy * h; }
    return false;
  }

  // The energy of one about the other: above zero, they never come back
  const energy = (a, b) => ((b.vx - a.vx) ** 2 + (b.vy - a.vy) ** 2) / 2 - (K * (a.m + b.m)) / Math.hypot(b.x - a.x, b.y - a.y);

  // Sideways speeds that make the two circle their shared center
  function circle(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy), all = a.m + b.m;
    const v = Math.sqrt((K * all) / r), ux = -dy / r, uy = dx / r;
    b.vx = (ux * v * a.m) / all; b.vy = (uy * v * a.m) / all;
    a.vx = (-ux * v * b.m) / all; a.vy = (-uy * v * b.m) / all;
  }

  // How far round b has gone about a since `last`, in radians
  function turned(a, b, last) {
    let d = Math.atan2(b.y - a.y, b.x - a.x) - last;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return d;
  }

  // Where a throw would go, worked out with the same steps as the flight: "hit", "round", or "gone", and the path of b
  function foresee(planet, moon, far) {
    const a = { ...planet }, b = { ...moon }, path = [];
    let angle = Math.atan2(b.y - a.y, b.x - a.x), turn = 0;
    for (let n = 0; n < 480 * 14; n++) {
      if (fly(a, b, 1 / 480)) return { end: "hit", path };
      if (n % 8 === 0) path.push([b.x, b.y]);
      const d = turned(a, b, angle);
      angle += d;
      turn += d;
      if (energy(a, b) > 0 && Math.hypot(b.x - a.x, b.y - a.y) > far) return { end: "gone", path };
      if (Math.abs(turn) > 2 * Math.PI) return { end: "round", path };
    }
    return { end: Math.abs(turn) > Math.PI ? "round" : "gone", path };
  }

  return { G, EARTH, MOON, pull, speedingUp, surfaceGravity, worlds, K, fly, energy, circle, turned, foresee };
}

globalThis.PullModel = pullModel();
