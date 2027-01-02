// Drop two things: gravity, and the air pushing back. No drawing in here.
//
// dv/dt = g − k·v², with k = ½ × air density × drag coefficient × area ÷ mass. The shapes and sizes are round
// figures. Spin, wind, and a thing turning as it falls are left out, which matters for a real feather or sheet.

(() => {
  const WORLDS = [
    { id: "earth", name: "Earth", g: 9.8, air: 1.2 },
    { id: "moon", name: "Moon", g: 1.6, air: 0 },
    { id: "mars", name: "Mars", g: 3.7, air: 0.02 },
  ];
  const THINGS = [
    { id: "ball", name: "Steel ball", kg: 1, cd: 0.47, m2: 0.003 },
    { id: "pebble", name: "Pebble", kg: 0.05, cd: 0.6, m2: 0.001 },
    { id: "paper", name: "Flat paper", kg: 0.005, cd: 1.2, m2: 0.06 },
    { id: "wad", name: "Crumpled paper", kg: 0.005, cd: 0.6, m2: 0.003 },
    { id: "feather", name: "Feather", kg: 0.001, cd: 1.2, m2: 0.005 },
  ];
  const drag = (thing, air) => (0.5 * air * thing.cd * thing.m2) / thing.kg;
  // Where it is after t seconds, dropped from rest, worked in small steps
  function fall(thing, world, t) {
    const k = drag(thing, world.air);
    let v = 0, d = 0;
    for (let at = 0; at < t; at += 0.002) {
      const h = Math.min(0.002, t - at);
      const next = v + (world.g - k * v * v) * h;
      d += ((v + next) / 2) * h;
      v = next;
    }
    return { d, v };
  }
  function landing(thing, world, meters) {
    const k = drag(thing, world.air);
    let v = 0, d = 0, t = 0;
    while (d < meters && t < 60) {
      const next = v + (world.g - k * v * v) * 0.002;
      d += ((v + next) / 2) * 0.002;
      v = next;
      t += 0.002;
    }
    return t;
  }
  globalThis.FallingModel = { WORLDS, THINGS, fall, landing };
})();
