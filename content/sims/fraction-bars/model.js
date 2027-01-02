// Fractions as parts of one whole. No drawing in here.
//
// A fraction n/d is n parts out of d EQUAL parts of one whole.
// Compare:  n1/d1 = n2/d2 exactly when n1 × d2 = n2 × d1 (no rounding needed).
// Add:      cut both wholes into L parts, L = least common multiple of d1 and d2,
//           then count: n1/d1 + n2/d2 = (n1 × L/d1 + n2 × L/d2) / L
// Multiply: "n1/d1 of n2/d2" is an area: (n1 × n2) / (d1 × d2)

function fractionModel() {
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const lcm = (a, b) => (a * b) / gcd(a, b);
  // The simplest form, as "1/2" or a whole number
  const simplest = (n, d) => {
    const g = gcd(n, d) || 1;
    return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`;
  };
  // " = 1/2", or nothing when it is already simplest
  const alsoSimplest = (n, d) => (simplest(n, d) === `${n}/${d}` ? "" : ` = ${simplest(n, d)}`);
  const compare = (a, b, c, d) => (a * d === c * b ? "=" : a * d > c * b ? ">" : "<");
  function add(a, b, c, d) {
    const parts = lcm(b, d), first = (a * parts) / b, second = (c * parts) / d;
    return { parts, first, second, sum: first + second };
  }
  // Building with unit pieces: every size on offer fits a whole cut into 24
  const SIZES = [2, 3, 4, 6, 8, 12];
  const total = (pieces) => pieces.reduce((sum, d) => sum + 24 / d, 0); // in twenty-fourths
  const sizes = (pieces) => new Set(pieces).size;
  const targets = [
    { ask: "Make one whole using three different sizes.", done: (p) => total(p) === 24 && sizes(p) >= 3 },
    { ask: "Make 3/4 using two different sizes.", done: (p) => total(p) === 18 && sizes(p) >= 2 },
    { ask: "Make 1/2 without using a half.", done: (p) => total(p) === 12 && p.length > 0 && !p.includes(2) },
    { ask: "Make 5/6 with as few pieces as you can.", done: (p) => total(p) === 20 && p.length === 2 },
    { ask: "Make one and a quarter.", done: (p) => total(p) === 30 },
    { ask: "Make 2/3 using only pieces smaller than a quarter.", done: (p) => total(p) === 16 && p.every((d) => d > 4) },
    { ask: "Make 7/8 with three pieces.", done: (p) => total(p) === 21 && p.length === 3 },
  ];

  return { gcd, lcm, simplest, alsoSimplest, compare, add, SIZES, total, sizes, targets };
}

globalThis.FractionModel = fractionModel();
