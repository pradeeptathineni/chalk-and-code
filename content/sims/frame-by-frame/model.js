// A strobe picture of something moving along a level track, and the sums that turn it into speeds. No drawing in here.
// Meters, seconds, and meters per second throughout.

function frameModel() {
  const TRACK = 2; // meters of ruler in the picture
  const FLASH = 0.25; // seconds between flashes
  const SOUND = 343; // meters per second, the speed of sound in room air

  // Three motions. Each starts at `x0` with speed `v0` and a steady acceleration `a`
  const scenes = {
    steady: { x0: 0.1, v0: 0.6, a: 0 },
    pulled: { x0: 0.05, v0: 0, a: 0.4 },
    sliding: { x0: 0.05, v0: 1.2, a: -0.4 },
  };

  // Where the thing is at time t. A sliding block stops when its speed reaches zero and stays there
  function where(scene, t) {
    const { x0, v0, a } = scenes[scene];
    const stop = a < 0 ? -v0 / a : Infinity;
    const time = Math.min(t, stop);
    return x0 + v0 * time + 0.5 * a * time * time;
  }

  // One entry per flash while the thing is on the ruler and still moving: [{ n, t, x }]
  function flashes(scene) {
    const { v0, a } = scenes[scene];
    const stop = a < 0 ? -v0 / a : Infinity;
    const out = [];
    for (let n = 0; n < 40; n++) {
      const t = n * FLASH;
      const x = where(scene, t);
      if (x > TRACK - 0.05 || t > stop + 1e-9) break;
      out.push({ n, t, x });
    }
    return out;
  }

  // Average speed between each pair of neighboring rows, placed at the time halfway between them
  function speeds(rows) {
    const out = [];
    for (let i = 1; i < rows.length; i++) {
      const dt = rows[i].t - rows[i - 1].t;
      if (dt > 0) out.push({ t: (rows[i].t + rows[i - 1].t) / 2, v: (rows[i].x - rows[i - 1].x) / dt });
    }
    return out;
  }

  // The straight line that passes closest to a set of points: { slope, start }, or null with fewer than two points
  function bestLine(points) {
    const n = points.length;
    if (n < 2) return null;
    const mx = points.reduce((s, q) => s + q[0], 0) / n;
    const my = points.reduce((s, q) => s + q[1], 0) / n;
    const top = points.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0);
    const bottom = points.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
    if (bottom === 0) return null;
    return { slope: top / bottom, start: my - (top / bottom) * mx };
  }

  // A motion sensor sends a click of sound and times the echo. The sound goes out and comes back, so it travels twice the distance
  const echoTime = (distance) => (2 * distance) / SOUND;
  const distanceFromEcho = (seconds) => (SOUND * seconds) / 2;

  // The same small wobble every time for the same seed, between -1 and 1
  function wobble(seed) {
    let s = (seed * 2654435761) >>> 0;
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return (s / 4294967295) * 2 - 1;
  }

  return { TRACK, FLASH, SOUND, scenes, where, flashes, speeds, bestLine, echoTime, distanceFromEcho, wobble };
}

globalThis.FrameModel = frameModel();
