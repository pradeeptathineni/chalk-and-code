// three-sticks/model.js - Whether three lengths close into a triangle, and where its third corner is.
// No drawing in here, so every number can be tested in Node (tools/tests/three-sticks-model.test.mjs).

function threeSticksModel() {
  // Shortest first
  const sorted = (lengths) => [...lengths].sort((a, b) => a - b);
  // "triangle", "flat" (the two short ones only just reach), or "short"
  function fit(lengths) {
    const [a, b, c] = sorted(lengths);
    return a + b > c ? "triangle" : a + b === c ? "flat" : "short";
  }
  // The third corner when the side c lies from (0, 0) to (c, 0), the side a starts at the left end and b at the right
  function corner(a, b, c) {
    const x = (a * a - b * b + c * c) / (2 * c);
    return [x, Math.sqrt(Math.max(0, a * a - x * x))];
  }
  return { sorted, fit, corner };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ThreeSticks = threeSticksModel();
