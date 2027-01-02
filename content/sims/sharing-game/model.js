// Share or keep: two players choose at the same time, round after round. Sharing costs you 1 coin and gives the other 3.
// No drawing here. The idea is the repeated prisoner's dilemma, studied since the 1950s.

(() => {
  const COST = 1, GIFT = 3;
  function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  // Each rule sees what the other player has done so far (true is share) and says whether to share now
  const RULES = {
    sharer: { name: "Always share", short: "Share", plays: () => true },
    keeper: { name: "Always keep", short: "Keep", plays: () => false },
    mirror: { name: "Copy their last move", short: "Copy", plays: (theirs) => theirs.length === 0 || theirs[theirs.length - 1] },
    grudge: { name: "Share until they keep once", short: "Grudge", plays: (theirs) => theirs.every(Boolean) },
    patient: { name: "Keep only after two keeps in a row", short: "Patient", plays: (theirs) => theirs.length < 2 || theirs[theirs.length - 1] || theirs[theirs.length - 2] },
  };
  const NAMES = Object.keys(RULES);

  const pay = (mine, theirs) => (theirs ? GIFT : 0) - (mine ? COST : 0);

  // slip: the chance that a share is dropped and comes out as a keep
  function match(a, b, { rounds = 10, slip = 0 } = {}, r = Math.random) {
    const did = [[], []];
    const score = [0, 0];
    for (let n = 0; n < rounds; n++) {
      const x = RULES[a].plays(did[1]) && !(slip && r() < slip);
      const y = RULES[b].plays(did[0]) && !(slip && r() < slip);
      did[0].push(x);
      did[1].push(y);
      score[0] += pay(x, y);
      score[1] += pay(y, x);
    }
    return { did, score };
  }

  // Average coins per round for each rule against each rule, over enough games to even out the slips
  function table({ rounds = 10, slip = 0 } = {}, seed = 9) {
    const r = random(seed), games = slip ? 300 : 1;
    const t = {};
    for (const a of NAMES) {
      t[a] = {};
      for (const b of NAMES) {
        let sum = 0;
        for (let g = 0; g < games; g++) sum += match(a, b, { rounds, slip }, r).score[0];
        t[a][b] = sum / games / rounds;
      }
    }
    return t;
  }

  // Each rule meets each rule once, itself too: its average coins per round
  function league(options) {
    const t = table(options);
    return Object.fromEntries(NAMES.map((a) => [a, NAMES.reduce((sum, b) => sum + t[a][b], 0) / NAMES.length]));
  }

  // A crowd: how many follow each rule. Everyone meets everyone else, then the lowest scorers copy the highest.
  function generation(crowd, t, swap = 2) {
    const people = NAMES.flatMap((a) => Array.from({ length: crowd[a] ?? 0 }, () => a));
    const total = people.length;
    const score = {};
    for (const a of NAMES) {
      if (!crowd[a]) continue;
      score[a] = (NAMES.reduce((sum, b) => sum + (crowd[b] ?? 0) * t[a][b], 0) - t[a][a]) / (total - 1);
    }
    const ranked = people.map((a, i) => ({ a, i, s: score[a] })).sort((x, y) => y.s - x.s || x.i - y.i);
    const moved = Math.min(swap, Math.floor(total / 2));
    const next = { ...crowd };
    for (let i = 0; i < moved; i++) {
      const out = ranked[total - 1 - i], into = ranked[i];
      if (into.s - out.s < 1e-9) continue;
      next[out.a]--;
      next[into.a] = (next[into.a] ?? 0) + 1;
    }
    return next;
  }

  const api = { COST, GIFT, RULES, NAMES, pay, match, table, league, generation, random };
  globalThis.SharingModel = api;
})();
