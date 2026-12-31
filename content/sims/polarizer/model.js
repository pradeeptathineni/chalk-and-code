// polarizer/model.js - Light through polarizing filters in a row: how much is left after each one.
// No drawing in here, so every number can be tested in Node (tools/tests/polarizer-model.test.mjs).
//
// What the model leaves out: a real filter also soaks up a little of the light it should pass, and lets a trace of
// the wrong direction through. Here a filter is perfect.

function polarizerModel() {
  const START = { last: 0, middle: 45, withMiddle: false };
  const rad = (degrees) => (degrees * Math.PI) / 180;
  // The share of already-lined-up light that a filter passes when it is turned by this angle from the light's direction
  const passes = (angle) => Math.cos(rad(angle)) ** 2;
  // The filters in order, as angles from straight up. The first one always stands at 0.
  const filters = (set) => (set.withMiddle ? [0, set.middle, set.last] : [0, set.last]);
  // How much of the lamp's light is left after each filter, and which way it shakes there.
  // The lamp's light shakes every way at once, so the first filter passes half of it.
  function steps(set) {
    let share = 0.5;
    const angles = filters(set);
    const out = [{ angle: angles[0], share }];
    for (let k = 1; k < angles.length; k++) {
      share *= passes(angles[k] - angles[k - 1]);
      if (share < 1e-12) share = 0;
      out.push({ angle: angles[k], share });
    }
    return out;
  }
  const through = (set) => steps(set).at(-1).share;

  return { START, passes, filters, steps, through };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Polarizer = polarizerModel();
