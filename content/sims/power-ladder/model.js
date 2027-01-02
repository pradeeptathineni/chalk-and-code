// Up and down the powers: a base multiplied by itself, including zero and negative exponents. No drawing in here.

(() => {
  const value = (base, n) => base ** n;
  // The value written as a whole number or a fraction
  const words = (base, n) => (n >= 0 ? (base ** n).toLocaleString("en-US") : `1/${(base ** -n).toLocaleString("en-US")}`);
  // Written out: 2 × 2 × 2, or 1 ÷ 2 ÷ 2
  const long = (base, n) => (n > 0 ? Array(n).fill(base).join(" × ") : n === 0 ? "1" : `1${` ÷ ${base}`.repeat(-n)}`);
  globalThis.PowerModel = { value, words, long };
})();
