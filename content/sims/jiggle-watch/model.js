// The jiggle watch: a speck of smoke in air, knocked about by molecules too small to see. No drawing in here.
// Lengths are in tenths of a micrometer, times in seconds. The speck is a disc and each molecule a much lighter
// one. Real molecules are thousands of times smaller and far more crowded than this, and real time runs
// far faster: the model keeps what matters, which is that every knock is fair and none is aimed.

function jiggleModel() {
  const box = { wide: 600, tall: 360 };
  const small = 1.5; // a molecule's radius
  // A molecule's typical speed at a temperature in °C: it goes with the square root of the temperature
  // counted from absolute zero (-273 °C)
  const speed = (celsius) => 150 * Math.sqrt((celsius + 273) / 293);
  // A speck's mass, counted in molecules: a disc twice as wide weighs four times as much
  const mass = (radius) => (radius * radius) / 8;

  // A source of numbers from 0 up to 1 that repeats for the same seed
  const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  function make({ seed = 1, count = 2000, celsius = 20, radius = 12 } = {}) {
    const r = dice(seed), v = speed(celsius);
    const speck = { x: box.wide / 2, y: box.tall / 2, vx: 0, vy: 0, radius, mass: mass(radius) };
    const molecules = [];
    while (molecules.length < count) {
      const x = small + r() * (box.wide - 2 * small), y = small + r() * (box.tall - 2 * small);
      if (Math.hypot(x - speck.x, y - speck.y) < radius + small + 1) continue;
      // Speeds are scattered round the typical one, directions are anyone's guess
      const pace = v * (0.4 + 1.2 * r()), way = 2 * Math.PI * r();
      molecules.push({ x, y, vx: pace * Math.cos(way), vy: pace * Math.sin(way) });
    }
    return { speck, molecules, time: 0, hits: 0 };
  }

  // Move everything on by dt seconds. Returns how many molecules struck the speck.
  function step(world, dt) {
    const { speck, molecules } = world;
    let struck = 0;
    for (const m of molecules) {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x < small) { m.x = small; m.vx = Math.abs(m.vx); } else if (m.x > box.wide - small) { m.x = box.wide - small; m.vx = -Math.abs(m.vx); }
      if (m.y < small) { m.y = small; m.vy = Math.abs(m.vy); } else if (m.y > box.tall - small) { m.y = box.tall - small; m.vy = -Math.abs(m.vy); }
    }
    speck.x += speck.vx * dt; speck.y += speck.vy * dt;
    if (speck.x < speck.radius) { speck.x = speck.radius; speck.vx = Math.abs(speck.vx); } else if (speck.x > box.wide - speck.radius) { speck.x = box.wide - speck.radius; speck.vx = -Math.abs(speck.vx); }
    if (speck.y < speck.radius) { speck.y = speck.radius; speck.vy = Math.abs(speck.vy); } else if (speck.y > box.tall - speck.radius) { speck.y = box.tall - speck.radius; speck.vy = -Math.abs(speck.vy); }
    const reach = speck.radius + small;
    for (const m of molecules) {
      const dx = m.x - speck.x, dy = m.y - speck.y, gap = Math.hypot(dx, dy);
      if (gap >= reach || gap === 0) continue;
      const nx = dx / gap, ny = dy / gap;
      // How fast the two are closing along the line between their centers
      const closing = (m.vx - speck.vx) * nx + (m.vy - speck.vy) * ny;
      if (closing >= 0) continue;
      // A bounce that loses nothing: what the molecule gives up, the speck takes
      const push = (2 * closing) / (1 + 1 / speck.mass);
      m.vx -= push * nx; m.vy -= push * ny;
      speck.vx += (push / speck.mass) * nx; speck.vy += (push / speck.mass) * ny;
      struck += 1;
    }
    world.time += dt;
    world.hits += struck;
    return struck;
  }

  // Energy of motion of everything, and the push (momentum) of everything, for the checks
  const energy = (world) => world.molecules.reduce((sum, m) => sum + 0.5 * (m.vx ** 2 + m.vy ** 2), 0) + 0.5 * world.speck.mass * (world.speck.vx ** 2 + world.speck.vy ** 2);

  // How far the speck ends from where it began after `seconds`, averaged over several goes
  function wander({ seed = 1, goes = 10, seconds = 5, celsius = 20, radius = 12, count = 2000 }) {
    let total = 0;
    for (let go = 0; go < goes; go += 1) {
      const world = make({ seed: seed + go * 7919, count, celsius, radius });
      for (let n = 0; n < seconds * 120; n += 1) step(world, 1 / 120);
      total += Math.hypot(world.speck.x - box.wide / 2, world.speck.y - box.tall / 2);
    }
    return total / goes;
  }

  return { box, small, speed, mass, dice, make, step, energy, wander };
}

globalThis.JiggleModel = jiggleModel();
