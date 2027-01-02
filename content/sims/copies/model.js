// Where copies go: a post passed on from person to person, and what deleting your own takes back. No drawing in here.
// The chance of passing it on is made up to show the pattern, not measured.

(() => {
  // The same run every time for the same seed
  function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  const PEOPLE = 40;
  // You send to `friends` people. Each round, everyone who got it last round may pass it to two more.
  function spread(friends, chance, rounds, seed = 3) {
    const next = random(seed), have = [];
    let front = [];
    for (let i = 0; i < friends; i++) { have.push({ at: i, from: -1, round: 0 }); front.push(i); }
    for (let r = 1; r <= rounds; r++) {
      const newly = [];
      for (const from of front) for (let k = 0; k < 2; k++) {
        if (have.length >= PEOPLE || next() >= chance) continue;
        newly.push(have.length);
        have.push({ at: have.length, from, round: r });
      }
      front = newly;
      if (!front.length) break;
    }
    return have;
  }
  const CLUES = [{ id: "uniform", name: "School uniform", tells: "your school" }, { id: "sign", name: "Street sign", tells: "your street" }, { id: "time", name: "Practice time", tells: "when you are out" }];
  // What a stranger can work out from the clues left in
  function worked(ids) {
    const told = CLUES.filter((c) => ids.includes(c.id)).map((c) => c.tells);
    return told.length ? told.join(", ") : "nothing about where to find you";
  }
  globalThis.CopiesModel = { PEOPLE, CLUES, spread, worked };
})();
