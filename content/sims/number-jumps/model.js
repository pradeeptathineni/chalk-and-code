// number-jumps/model.js - Getting from one number to another in jumps. The fewest jumps with the sizes offered.

(() => {
  // Each problem starts somewhere and should land on "to"; the sum or difference it stands for is in "words"
  const PROBLEMS = [
    { words: "38 + 25", from: 38, to: 63, sizes: [10, 1] },
    { words: "56 + 29", from: 56, to: 85, sizes: [10, 1, -1] },
    { words: "72 − 48, counting up from 48", from: 48, to: 72, sizes: [10, 1, -1], gap: true },
    { words: "300 − 298, counting up from 298", from: 298, to: 300, sizes: [100, 10, 1, -1, -10], gap: true },
  ];
  function fewest(distance, sizes) {
    const seen = new Set([0]);
    let edge = [0];
    for (let jumps = 0; jumps < 60; jumps++) {
      if (seen.has(distance)) return jumps;
      const next = [];
      for (const at of edge) for (const s of sizes) {
        const to = at + s;
        if (Math.abs(to - distance) <= 400 && !seen.has(to)) { seen.add(to); next.push(to); }
      }
      edge = next;
    }
    return Infinity;
  }
  function random(r = Math.random) {
    const a = 20 + Math.floor(r() * 60), b = 15 + Math.floor(r() * 70);
    return { words: `${a} + ${b}`, from: a, to: a + b, sizes: [100, 10, 1, -1, -10] };
  }
  globalThis.JumpsModel = { PROBLEMS, fewest, random };
})();
