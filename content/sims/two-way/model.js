// two-way/model.js - The totals of a two-by-two table of counts, and each cell as a share of its row, column, or all.
// No drawing in here, so every number can be tested in Node (tools/tests/two-way-model.test.mjs).

function twoWayModel() {
  // Invented counts
  const SETS = [
    { key: "walk", name: "Getting to school", rows: ["Younger", "Older"], cols: ["Walk", "Ride"], counts: [[12, 8], [30, 50]] },
    { key: "hand", name: "Hands and glasses", rows: ["Left-handed", "Right-handed"], cols: ["Glasses", "None"], counts: [[6, 14], [24, 56]] },
    { key: "test", name: "Practice and a test", rows: ["Practiced", "Did not"], cols: ["Passed", "Not yet"], counts: [[36, 4], [9, 11]] },
  ];
  const set = (key) => SETS.find((s) => s.key === key) || SETS[0];
  const rowTotals = (c) => c.map((r) => r[0] + r[1]);
  const colTotals = (c) => [c[0][0] + c[1][0], c[0][1] + c[1][1]];
  const total = (c) => c[0][0] + c[0][1] + c[1][0] + c[1][1];
  // A share as a percent to one decimal place
  const percent = (part, whole) => (whole ? `${Math.round((part * 1000) / whole) / 10}%` : "–");
  // The text of cell (i, j), where row or column 2 holds the totals. show: counts, row, column, or all
  function cell(counts, i, j, show) {
    const n = i < 2 && j < 2 ? counts[i][j] : i < 2 ? rowTotals(counts)[i] : j < 2 ? colTotals(counts)[j] : total(counts);
    if (show === "row") return percent(n, i < 2 ? rowTotals(counts)[i] : total(counts));
    if (show === "column") return percent(n, j < 2 ? colTotals(counts)[j] : total(counts));
    if (show === "all") return percent(n, total(counts));
    return String(n);
  }
  return { SETS, set, rowTotals, colTotals, total, percent, cell };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.TwoWay = twoWayModel();
