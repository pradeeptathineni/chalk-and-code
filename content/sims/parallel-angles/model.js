// parallel-angles/model.js - Lines that never meet: two lines crossed by a third, and the eight angles that makes.
// No drawing in here, so every number can be tested in Node (tools/tests/parallel-angles-model.test.mjs).

function parallelAnglesModel() {
  // cross: the angle the crossing line makes with the top line. tilt: how far the bottom line is turned (0 is parallel)
  const START = { cross: 60, tilt: 0 };
  const START_TRIANGLE = { a: 50, b: 60 };
  const PAIRS = { corresponding: ["a", "e"], alternate: ["c", "e"], sameSide: ["d", "e"] };
  const NAMES = { corresponding: "Corresponding", alternate: "Alternate", sameSide: "Same side" };

  // Letters go round each crossing: a upper right, b upper left, c lower left, d lower right; e to h the same below
  function angles(set) {
    const [top, bottom] = [set.cross, set.cross - set.tilt];
    return { a: top, b: 180 - top, c: top, d: 180 - top, e: bottom, f: 180 - bottom, g: bottom, h: 180 - bottom };
  }
  const parallel = (set) => set.tilt === 0;
  // Turned one way the lines lean together on the right, turned the other way on the left
  const meet = (set) => (set.tilt === 0 ? "never" : set.tilt > 0 ? "right" : "left");
  function pair(set, kind) {
    const all = angles(set);
    const [first, second] = PAIRS[kind];
    const [x, y] = [all[first], all[second]];
    const say = kind === "sameSide"
      ? `${first} + ${second} = ${x}° + ${y}° = ${x + y}°`
      : x === y ? `${first} and ${second} are both ${x}°` : `${first} is ${x}° but ${second} is ${y}°`;
    return { first, second, x, y, say };
  }
  function verdict(set) {
    if (parallel(set)) return "The lines are parallel. They never meet.";
    return `The lines are not parallel. They meet on the ${meet(set)}, at an angle of ${Math.abs(set.tilt)}°.`;
  }
  // The triangle view: angles at A and B are chosen, and C is what is left of 180
  function triangle(set) {
    const c = 180 - set.a - set.b;
    return { a: set.a, b: set.b, c, line: `${set.a}° + ${c}° + ${set.b}° = 180°`, outside: 180 - set.b, far: `${set.a}° + ${c}° = ${set.a + c}°` };
  }
  return { START, START_TRIANGLE, PAIRS, NAMES, angles, parallel, meet, pair, verdict, triangle };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ParallelAngles = parallelAnglesModel();
