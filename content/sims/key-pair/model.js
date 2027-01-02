// Two keys: a very small version of RSA, and the guessing it takes to break it. No drawing in here.
// These numbers are far too small to protect anything. Real keys are hundreds of digits long.

(() => {
  // value to the power, keeping only the remainder after dividing by n
  function power(value, exponent, n) {
    let out = 1n, base = BigInt(value) % BigInt(n), e = BigInt(exponent);
    for (; e > 0n; e >>= 1n) { if (e & 1n) out = (out * base) % BigInt(n); base = (base * base) % BigInt(n); }
    return Number(out);
  }
  // Each pair: the public key is (e, n); the private number d comes from the two primes that make n
  const KEYS = [
    { name: "tiny", e: 3, n: 33, d: 7, p: 3, q: 11 },
    { name: "small", e: 17, n: 3233, d: 2753, p: 61, q: 53 },
    { name: "bigger", e: 5, n: 1022117, d: 816077, p: 1009, q: 1013 },
  ];
  // A second pair that belongs to someone listening in
  const EVE = { name: "Eve's", e: 3, n: 55, d: 27, p: 5, q: 11 };
  const lock = (number, key) => power(number, key.e, key.n);
  const unlock = (number, key) => power(number, key.d, key.n);
  // A signature is made with the private number and checked with the public key
  const sign = (number, key) => power(number, key.d, key.n);
  const checks = (number, mark, key) => power(mark, key.e, key.n) === number;
  // How many numbers have to be tried, 2, 3, 4 and so on, before one divides n
  function tries(n) { for (let i = 2; i * i <= n; i++) if (n % i === 0) return { count: i - 1, found: i }; return { count: 0, found: n }; }
  globalThis.KeyModel = { KEYS, EVE, power, lock, unlock, sign, checks, tries };
})();
