// Chain reaction: whether splitting atoms set off more splitting than they use up. No drawing in here.
// The lump is a ball of uranium of the kind that splits easily; its width is in centimeters.

function chainReactionModel() {
  // Each split throws out 2 or 3 neutrons, 2.5 on average
  const freed = 2.5;
  // Of the neutrons that do strike an atom, this share split it; the rest are soaked up without a split
  const splits = 0.72;
  // The share of neutrons that strike an atom before they reach the surface: more in a wider lump, because
  // each has farther to go to get out. The 13.6 makes a bare ball 17 cm wide just enough, as for real uranium-235.
  const stays = (width) => width / (width + 13.6);

  // The chance that one neutron goes on to split another atom. rods is the share soaked up by control rods (0 to 0.8).
  const chance = (width, rods = 0) => splits * stays(width) * (1 - rods);
  // How many new splits each split leads to, on average. Below 1 the reaction dies, at 1 it holds, above 1 it grows.
  const each = (width, rods = 0) => freed * chance(width, rods);
  // The width at which a bare lump just keeps going
  const justEnough = 13.6 / (freed * splits - 1);

  // One generation: `now` atoms split; returns how many splits their neutrons cause. r gives numbers from 0 up to 1.
  function next(now, width, rods, r = Math.random) {
    const p = chance(width, rods);
    if (now > 400) {
      // A big crowd: the average, with the scatter a crowd that size has, from which neutrons split and
      // from whether each split threw out 2 or 3 (variance 0.25)
      const mean = now * freed * p, spread = Math.sqrt(now * (freed * p * (1 - p) + 0.25 * p * p));
      const bell = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      return Math.max(0, Math.round(mean + spread * bell));
    }
    let count = 0;
    for (let n = 0; n < now; n += 1) { const out = r() < 0.5 ? 2 : 3; for (let k = 0; k < out; k += 1) if (r() < p) count += 1; }
    return count;
  }

  // A whole run from `start` splits: the number of splits in each generation, until none are left, the
  // limit is passed, or `most` generations have gone by
  function run(start, width, rods, r = Math.random, { most = 60, limit = 100000 } = {}) {
    const list = [start];
    while (list.length < most && list[list.length - 1] > 0 && list[list.length - 1] < limit) list.push(next(list[list.length - 1], width, rods, r));
    return list;
  }

  return { freed, splits, stays, chance, each, justEnough, next, run };
}

globalThis.ChainReactionModel = chainReactionModel();
