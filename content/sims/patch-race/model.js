// The update race: forty-eight devices, a flaw that is now public, and updates arriving sooner or later. No drawing in here.
// A toy model: real attacks do not move neighbor to neighbor on a grid, and the chances here are made up.

(() => {
  const COLS = 8, ROWS = 6, N = COLS * ROWS;
  // Devices too old to get any update
  const OLD = [10, 29, 44];
  function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  // auto: parts in a hundred that update by themselves, the day after the fix. wait: days until everyone else restarts (null: never)
  function run({ auto = 0, wait = null, isolate = false }, days, seed = 7) {
    const next = random(seed), order = Array.from({ length: N }, () => next());
    const state = Array.from({ length: N }, () => "open");
    state[0] = "taken";
    for (let day = 1; day <= days; day++) {
      for (let i = 0; i < N; i++) {
        if (state[i] !== "open" || OLD.includes(i)) continue;
        const isAuto = order[i] < auto / 100;
        if ((isAuto && day >= 1) || (!isAuto && wait !== null && day >= wait)) state[i] = "patched";
      }
      const reach = [];
      for (let i = 0; i < N; i++) {
        if (state[i] !== "taken") continue;
        const x = i % COLS, y = Math.floor(i / COLS);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = x + dx, b = y + dy, j = b * COLS + a;
          if (a >= 0 && a < COLS && b >= 0 && b < ROWS && state[j] === "open" && !(isolate && OLD.includes(j)) && next() < 0.6) reach.push(j);
        }
      }
      // Attackers also try from outside, so a device that can never be updated does not stay lucky for ever
      for (let i = 0; i < N; i++) if (state[i] === "open" && !(isolate && OLD.includes(i)) && next() < 0.08) reach.push(i);
      for (const j of reach) state[j] = "taken";
    }
    return state;
  }
  const count = (state, what) => state.filter((s) => s === what).length;
  globalThis.PatchModel = { COLS, ROWS, N, OLD, run, count };
})();
