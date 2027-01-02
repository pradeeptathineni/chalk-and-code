// dot-guess/model.js - Dots to guess and then count by tens, and prices to round before paying.

(() => {
  // Rounds of a price in cents to whole dollars
  const round = (cents, way) => (way === "up" ? Math.ceil(cents / 100) : way === "down" ? Math.floor(cents / 100) : Math.round(cents / 100));
  const total = (prices) => prices.reduce((a, b) => a + b, 0);
  const estimate = (prices, way) => prices.reduce((a, p) => a + round(p, way), 0);
  const BASKETS = [[420, 340, 430, 240, 430, 230], [480, 690, 270, 530], [320, 210, 440, 130, 520]];
  // Places for n dots in a field, no two touching
  function dots(n, r = Math.random) {
    const cells = Array.from({ length: 12 * 10 }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    return cells.slice(0, n).map((c) => ({ x: (c % 12) + 0.25 + r() * 0.5, y: Math.floor(c / 12) + 0.25 + r() * 0.5 }));
  }
  globalThis.GuessCountModel = { BASKETS, round, total, estimate, dots };
})();
