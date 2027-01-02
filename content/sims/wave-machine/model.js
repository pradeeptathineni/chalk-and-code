// A rope as a row of points. No drawing in here. Displacements are in centimeters.
// The time step is the time a wave takes to cross one gap, and then the wave equation comes out exact: each point's
// next place is its two neighbors' places now, less its own a step ago. A little damping keeps a shaken rope that is
// tied at the far end from growing without limit.

function waveModel() {
  const GAPS = 176; // 8.8 m of rope, a point every 5 cm
  const GAP = 0.05;
  const DAMP = 0.001;

  const rope = () => ({ now: new Float64Array(GAPS + 1), before: new Float64Array(GAPS + 1) });

  // The time one step stands for, at a wave speed in meters a second
  const stepTime = (speed) => GAP / speed;

  // One step. `left` is where a hand holds the near end, or null when nothing holds it and a wave runs off.
  // `far` is "open" (runs off), "wall" (tied fast), or "ring" (free to slide)
  function step(r, left, far) {
    const { now, before } = r, next = new Float64Array(GAPS + 1);
    for (let i = 1; i < GAPS; i++) next[i] = (now[i - 1] + now[i + 1] - (1 - DAMP) * before[i]) / (1 + DAMP);
    next[0] = left ?? now[1];
    if (far === "open") next[GAPS] = now[GAPS - 1];
    else if (far === "ring") next[GAPS] = (2 * now[GAPS - 1] - (1 - DAMP) * before[GAPS]) / (1 + DAMP);
    r.before = now;
    r.now = next;
  }

  // A single hump, `height` high, that starts at the point `at` and travels one way: 1 to the right, -1 to the left
  function pulse(r, at, way, height) {
    const hump = (i) => height * Math.exp(-(((i - at) / 8) ** 2));
    for (let i = 0; i <= GAPS; i++) {
      r.now[i] += hump(i);
      r.before[i] += hump(i + way);
    }
  }

  return { GAPS, GAP, rope, stepTime, step, pulse };
}

globalThis.WaveModel = waveModel();
