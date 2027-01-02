// Fireflies in step: each one counts up to its own flash, and a flash it can see pushes its count ahead. No drawing in here.
// A toy model after pulse-coupled clocks (Mirollo and Strogatz, 1990). Real fireflies differ from species to species.

(() => {
  // Seconds from one flash to the next when left alone
  const PERIOD = 1.6;
  const W = 340, H = 220;
  function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  // A swarm: where each one sits, and how far through its count it is (0 just flashed, 1 flashes now)
  function swarm(n, seed = 5) {
    const r = random(seed);
    return Array.from({ length: n }, () => ({ x: 8 + r() * (W - 16), y: 8 + r() * (H - 16), at: r(), lit: 0 }));
  }

  const near = (a, b, sees) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= sees * sees;

  // One tick. push: how far ahead a seen flash moves a count, as a part of where it already is. Returns how many flashed.
  function tick(flies, dt, { push = 0, sees = 60 } = {}) {
    let flashed = 0;
    const due = [];
    for (const f of flies) {
      f.lit = Math.max(0, f.lit - dt * 4);
      f.at += dt / PERIOD;
      if (f.at >= 1) due.push(f);
    }
    // A push can bring a neighbor to its flash at once, and that flash pushes others in turn
    for (const f of due) { f.at = 0; f.lit = 1; }
    for (let i = 0; i < due.length; i++) {
      flashed++;
      if (!push) continue;
      for (const g of flies) {
        // at === 0: it has flashed in this tick already
        if (g.at === 0 || !near(due[i], g, sees)) continue;
        g.at += push * g.at;
        if (g.at >= 1) { g.at = 0; g.lit = 1; due.push(g); }
      }
    }
    return flashed;
  }

  // How closely the swarm keeps time, 0 to 1: the length of the average of every count drawn as a hand on a dial
  function together(flies) {
    let x = 0, y = 0;
    for (const f of flies) { x += Math.cos(f.at * 2 * Math.PI); y += Math.sin(f.at * 2 * Math.PI); }
    return flies.length ? Math.hypot(x, y) / flies.length : 0;
  }

  // Give every firefly within a circle a new count, as if someone had walked through with a lamp
  function scramble(flies, x, y, across, r = Math.random) {
    let n = 0;
    for (const f of flies) if (near(f, { x, y }, across)) { f.at = r(); f.lit = 0; n++; }
    return n;
  }

  const api = { PERIOD, W, H, swarm, tick, together, scramble, random };
  globalThis.FireflyModel = api;
})();
