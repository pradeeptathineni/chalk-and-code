// How it catches on: a field of people, one of whom starts something that can pass to the people they meet. No drawing here.
// A toy model: everyone passes it on for one day only, and everyone is equally likely to catch it.

(() => {
  const COLS = 17, ROWS = 15, N = COLS * ROWS;
  const WELL = 0, HAS = 1, HAD = 2, SAFE = 3;
  function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  // safe: the part of the field that cannot catch it, spread out at random
  function field({ safe = 0, seed = 3 } = {}) {
    const r = random(seed);
    const order = Array.from({ length: N }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]);
    const state = new Array(N).fill(WELL);
    for (const [, i] of order.slice(0, Math.round(safe * N))) state[i] = SAFE;
    return { state, day: 0, started: 0 };
  }

  function start(f, i) {
    if (f.state[i] === HAS) return false;
    f.state[i] = HAS;
    f.started++;
    return true;
  }

  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function neighbors(i, count) {
    const x = i % COLS, y = Math.floor(i / COLS);
    return (count === 8 ? SIDES.concat(CORNERS) : SIDES)
      .map(([dx, dy]) => [x + dx, y + dy])
      .filter(([a, b]) => a >= 0 && a < COLS && b >= 0 && b < ROWS)
      .map(([a, b]) => b * COLS + a);
  }

  // One day: everyone who has it tries each contact once, then is done with it. Returns the passes, as [from, to].
  function day(f, { chance, meets = 4, anyone = false }, r = Math.random) {
    const carriers = [];
    f.state.forEach((s, i) => s === HAS && carriers.push(i));
    const passes = [];
    for (const i of carriers) {
      const met = anyone ? Array.from({ length: meets }, () => { const j = Math.floor(r() * (N - 1)); return j < i ? j : j + 1; }) : neighbors(i, meets);
      for (const j of met) {
        if (f.state[j] !== WELL || r() >= chance) continue;
        f.state[j] = HAS;
        passes.push([i, j]);
      }
    }
    for (const i of carriers) f.state[i] = HAD;
    if (carriers.length) f.day++;
    return passes;
  }

  const count = (f, s) => f.state.reduce((n, v) => n + (v === s), 0);
  const reached = (f) => count(f, HAS) + count(f, HAD);

  // Start it many times in the middle, each time afresh: how often did it reach more than half of those who could catch it?
  function tries(options, times = 100, seed = 11) {
    const r = random(seed);
    let big = 0;
    for (let t = 0; t < times; t++) {
      const f = field({ safe: options.safe, seed: seed + t });
      const middle = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2);
      f.state[middle] = HAS;
      const could = N - count(f, SAFE);
      while (count(f, HAS)) day(f, options, r);
      if (reached(f) * 2 > could) big++;
    }
    return big;
  }

  const api = { COLS, ROWS, N, WELL, HAS, HAD, SAFE, field, start, neighbors, day, count, reached, tries, random };
  globalThis.SpreadModel = api;
})();
