// protractor/model.js - What the two scales of a half-circle protractor read for an angle.
// No drawing in here, so every number can be tested in Node (tools/tests/protractor-model.test.mjs).

function protractorModel() {
  // The angles to measure and the angles to draw, in the order the buttons give them
  const MEASURE = [40, 125, 70, 155, 95, 25];
  const DRAW = [65, 140, 30, 105, 170, 55];
  // The outer scale counts from the left end, the inner scale from the right end
  const readings = (turn, fromLeft) => (fromLeft ? { outer: turn, inner: 180 - turn } : { outer: 180 - turn, inner: turn });
  // Where the second side points, counted in degrees from the right end of the base line
  const direction = (turn, fromLeft) => (fromLeft ? 180 - turn : turn);
  const kind = (turn) => (turn === 0 ? "no turn" : turn < 90 ? "acute" : turn === 90 ? "right" : turn < 180 ? "obtuse" : "straight");
  return { MEASURE, DRAW, readings, direction, kind };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Protractor = protractorModel();
