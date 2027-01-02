// mean-gaps/model.js - The mean of a few numbers, each one's distance from it, and the average of those distances.
// No drawing in here, so every number can be tested in Node (tools/tests/mean-gaps-model.test.mjs).

function meanGapsModel() {
  const START = [6, 9, 11, 14];
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const gaps = (a) => a.map((v) => Math.abs(v - mean(a)));
  const averageGap = (a) => mean(gaps(a));
  // At most two places, with no trailing zeros
  const say = (n) => String(Math.round(n * 100) / 100);
  return { START, mean, gaps, averageGap, say };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.MeanGaps = meanGapsModel();
