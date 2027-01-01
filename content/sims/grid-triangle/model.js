// grid-triangle/model.js - Squared distances between grid points, and what they say about a triangle's corners.
// No drawing in here, so every number can be tested in Node (tools/tests/grid-triangle-model.test.mjs).

function gridTriangleModel() {
  // Whole-number coordinates keep every squared length exact
  const square = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const length = (n) => {
    const r = Math.sqrt(n);
    return Number.isInteger(r) ? String(r) : `√${n}, about ${r.toFixed(2)}`;
  };
  // Is the triangle with these corners square-cornered? The longest squared side against the other two
  function test(A, B, C) {
    const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const sides = [
      { name: "AB", n: square(A, B), opposite: "C" },
      { name: "BC", n: square(B, C), opposite: "A" },
      { name: "AC", n: square(A, C), opposite: "B" },
    ];
    const order = [...sides].sort((x, y) => x.n - y.n);
    const long = order[2];
    const sum = order[0].n + order[1].n;
    const kind = area === 0 ? "none" : long.n === sum ? "right" : long.n > sum ? "obtuse" : "acute";
    return { sides, long, short: order.slice(0, 2), sum, kind, corner: long.opposite };
  }
  return { square, length, test };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.GridTriangle = gridTriangleModel();
