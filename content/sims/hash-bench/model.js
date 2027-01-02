// Fingerprints for words: the lesson's toy hash, and the real SHA-256. No drawing in here.
//
// The toy hash (a=1 to z=26, add, keep the last digit) is for seeing collisions by hand and protects nothing.
// SHA-256 follows FIPS 180-4. Sites storing passwords also need a slow method built for passwords, which this
// bench does not show.

(() => {
  const toy = (word) => [...word.toLowerCase()].reduce((sum, c) => sum + (c >= "a" && c <= "z" ? c.charCodeAt(0) - 96 : 0), 0) % 10;

  function sha256(text) {
    const primes = [];
    for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
    const bits = (x) => Math.floor((x - Math.floor(x)) * 2 ** 32) >>> 0;
    const K = primes.map((p) => bits(Math.cbrt(p))), H = primes.slice(0, 8).map((p) => bits(Math.sqrt(p)));
    const bytes = [...new TextEncoder().encode(text)], length = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(Math.floor(length / 2 ** (8 * i)) & 255);
    const turn = (x, n) => (x >>> n) | (x << (32 - n));
    for (let at = 0; at < bytes.length; at += 64) {
      const w = [];
      for (let i = 0; i < 64; i++) {
        if (i < 16) w[i] = ((bytes[at + 4 * i] << 24) | (bytes[at + 4 * i + 1] << 16) | (bytes[at + 4 * i + 2] << 8) | bytes[at + 4 * i + 3]) >>> 0;
        else w[i] = (w[i - 16] + (turn(w[i - 15], 7) ^ turn(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (turn(w[i - 2], 17) ^ turn(w[i - 2], 19) ^ (w[i - 2] >>> 10))) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const one = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
        const two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        [h, g, f, e, d, c, b, a] = [g, f, e, (d + one) >>> 0, c, b, a, (one + two) >>> 0];
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => (H[i] = (H[i] + v) >>> 0));
    }
    return H.map((v) => v.toString(16).padStart(8, "0")).join("");
  }
  // How many of the 256 bits differ between two hashes
  const changed = (a, b) => [...a].reduce((n, c, i) => { let x = parseInt(c, 16) ^ parseInt(b[i], 16); while (x) { n += x & 1; x >>= 1; } return n; }, 0);

  globalThis.HashModel = { toy, sha256, changed };
})();
