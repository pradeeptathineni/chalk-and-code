// The cloud chamber: which tracks appear, how often, and what shape each kind has. No drawing in here.
// The chamber is seen from above. Lengths are in centimeters, angles in radians, rates in tracks each second.

function cloudChamberModel() {
  const box = { wide: 20, tall: 12 };
  const holder = { x: 4, y: 6 }; // where a source sits
  const pace = 0.5; // centimeters between the points of a track

  // What goes on in an empty chamber: particles from space most of all, a stray electron now and then,
  // and rarely an alpha from the trace of radon in any air
  const empty = { alpha: 0.03, beta: 0.15, muon: 0.5 };
  // What each source adds. Gamma rays leave no track of their own: now and then one knocks an electron
  // out of an atom in the air, and that electron leaves a short thin track somewhere in the chamber.
  const sources = {
    none: { name: "Nothing", alpha: 0, beta: 0, knocked: 0 },
    alpha: { name: "Alpha source", alpha: 2, beta: 0, knocked: 0 },
    beta: { name: "Beta source", alpha: 0, beta: 2.5, knocked: 0 },
    gamma: { name: "Gamma source", alpha: 0, beta: 0, knocked: 0.6 },
  };
  // Tracks each second of each kind with a source in place
  const rates = (key) => ({ alpha: empty.alpha + sources[key].alpha, beta: empty.beta + sources[key].beta + sources[key].knocked, muon: empty.muon });

  // One track as a list of points. from: "source" starts at the holder, "air" anywhere in the chamber,
  // "sky" at an edge heading across. magnet: true curls charged particles, the light slow ones most.
  function track(kind, r, { from = "air", magnet = false } = {}) {
    let x = from === "source" ? holder.x : r() * box.wide, y = from === "source" ? holder.y : r() * box.tall, way = 2 * Math.PI * r();
    let steps, wobble, curl;
    if (kind === "alpha") { steps = Math.round((3.7 + 0.6 * r()) / pace); wobble = 0; curl = magnet ? -0.004 : 0; }
    else if (kind === "beta") { steps = Math.round((from === "knocked" ? 2 + 3 * r() : 7 + 13 * r()) / pace); wobble = 0.6; curl = magnet ? 0.2 : 0; }
    else {
      // From the sky: start on the left or top edge and head across
      if (r() < 0.5) { x = 0; y = r() * box.tall; way = (r() - 0.5) * 1.2; } else { x = r() * box.wide; y = 0; way = Math.PI / 2 + (r() - 0.5) * 1.2; }
      steps = Math.ceil((box.wide + box.tall) / pace); wobble = 0; curl = magnet ? 0.0015 : 0;
    }
    if (from === "knocked") { x = r() * box.wide; y = r() * box.tall; }
    const points = [[x, y]];
    for (let n = 0; n < steps; n += 1) {
      way += curl + wobble * (2 * r() - 1);
      const dx = pace * Math.cos(way), dy = pace * Math.sin(way);
      // If this step would leave the chamber, stop exactly at the wall, still on the same line
      const part = Math.min(1, dx > 0 ? (box.wide - x) / dx : dx < 0 ? -x / dx : 1, dy > 0 ? (box.tall - y) / dy : dy < 0 ? -y / dy : 1);
      x += dx * part; y += dy * part;
      if (part < 1) { points.push([Math.max(0, Math.min(box.wide, x)), Math.max(0, Math.min(box.tall, y))]); break; }
      points.push([x, y]);
    }
    return { kind, points };
  }

  // A track's length along its path, and how straight it is: 1 for a ruled line, less the more it wanders
  const length = (points) => points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);
  const straightness = (points) => { const [a, b] = [points[0], points[points.length - 1]], path = length(points); return path === 0 ? 1 : Math.hypot(b[0] - a[0], b[1] - a[1]) / path; };
  // How far round a track turns in all, counting one way as positive and the other as negative
  function turning(points) {
    let total = 0;
    for (let i = 2; i < points.length; i += 1) {
      const a = Math.atan2(points[i - 1][1] - points[i - 2][1], points[i - 1][0] - points[i - 2][0]), b = Math.atan2(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]);
      total += Math.atan2(Math.sin(b - a), Math.cos(b - a));
    }
    return total;
  }

  // The tracks that begin in the next `dt` seconds with this source in place
  function arrivals(key, dt, r, magnet = false) {
    const out = [], s = sources[key];
    const maybe = (rate, make) => { if (r() < rate * dt) out.push(make()); };
    maybe(empty.muon, () => track("muon", r, { magnet }));
    maybe(empty.alpha, () => track("alpha", r, { magnet }));
    maybe(empty.beta, () => track("beta", r, { magnet }));
    maybe(s.alpha, () => track("alpha", r, { from: "source", magnet }));
    maybe(s.beta, () => track("beta", r, { from: "source", magnet }));
    maybe(s.knocked, () => track("beta", r, { from: "knocked", magnet }));
    return out;
  }

  return { box, holder, pace, empty, sources, rates, track, length, straightness, turning, arrivals };
}

globalThis.CloudChamberModel = cloudChamberModel();
