// histogram/model.js - Sorts values into equal-width bins, and finds the middle of a data set.
// No drawing in here, so every number can be tested in Node (tools/tests/histogram-model.test.mjs).

function histogramModel() {
  // Invented data sets. A value on a boundary belongs to the bin that starts there.
  const SETS = [
    { key: "trips", name: "Trips to school", unit: "minutes", values: [3, 4, 5, 5, 6, 7, 8, 8, 9, 10, 11, 12, 12, 13, 14, 15, 16, 18, 19, 21, 22, 24, 27, 31, 33, 38, 44, 52] },
    { key: "heights", name: "Heights", unit: "cm", values: [131, 136, 138, 141, 142, 144, 145, 146, 147, 148, 149, 150, 150, 151, 152, 153, 154, 155, 156, 158, 159, 162, 164, 169] },
    { key: "quiz", name: "Quiz scores", unit: "points out of 50", values: [12, 21, 27, 31, 34, 36, 38, 39, 41, 42, 43, 43, 44, 45, 45, 46, 46, 47, 48, 48, 49, 50] },
    { key: "pool", name: "Ages at a pool", unit: "years", values: [3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 9, 11, 29, 31, 33, 34, 34, 35, 36, 37, 38, 41] },
  ];
  const set = (key) => SETS.find((s) => s.key === key) || SETS[0];

  // Bins of one width, starting at a multiple of the width, with empty bins in the middle kept
  function bins(values, width) {
    const start = Math.floor(Math.min(...values) / width) * width;
    const count = Math.floor((Math.max(...values) - start) / width) + 1;
    const out = Array.from({ length: count }, (_, i) => ({ from: start + i * width, to: start + (i + 1) * width, n: 0 }));
    for (const v of values) out[Math.floor((v - start) / width)].n++;
    return out;
  }

  const median = (values) => {
    const s = [...values].sort((a, b) => a - b);
    const h = Math.floor(s.length / 2);
    return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  };
  const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
  const tallest = (list) => list.reduce((a, b) => (b.n > a.n ? b : a));

  return { SETS, set, bins, median, mean, tallest };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Histogram = histogramModel();
