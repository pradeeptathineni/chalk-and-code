// balance-point/model.js - Where the weight of a loaded plank acts, and when a cabinet on a slope tips over.
// No drawing in here, so every number can be tested in Node (tools/tests/balance-point-model.test.mjs).
//
// What the model leaves out: the plank and the cabinet are stiff and even, the blocks are small enough to count as
// sitting at one mark, and the cabinet never slides. A real cabinet on a steep enough board slides before it tips.

function balancePointModel() {
  const G = 9.8; // newtons for each kilogram
  const PLANK = { length: 200, mass: 2 }; // centimeters and kilograms
  const CABINET = { height: 160, mass: 20 };
  const START = {
    plank: { massA: 4, atA: 20, massB: 2, atB: 160, pivot: 100 },
    tip: { width: 60, load: 20, shelf: 40, tilt: 0 },
  };

  // Everything with weight, and the mark each one sits at. The plank's own weight counts as sitting at its middle.
  const things = (set) => [{ mass: PLANK.mass, at: PLANK.length / 2 }, { mass: set.massA, at: set.atA }, { mass: set.massB, at: set.atB }].filter((t) => t.mass > 0);
  const total = (set) => things(set).reduce((sum, t) => sum + t.mass, 0);
  // The balance point: each mark counted as many times as the kilograms on it, then shared out
  const center = (set) => things(set).reduce((sum, t) => sum + t.mass * t.at, 0) / total(set);
  // Turning effects about the pivot, in newton meters: what turns the left end down, and what turns the right end down
  function turning(set) {
    let [left, right] = [0, 0];
    for (const t of things(set)) {
      const arm = (t.at - set.pivot) / 100;
      if (arm < 0) left += t.mass * G * -arm;
      else right += t.mass * G * arm;
    }
    return { left, right };
  }
  // Balanced when the pivot is within half a centimeter of the balance point
  function verdict(set) {
    const off = center(set) - set.pivot;
    return Math.abs(off) <= 0.5 ? "balanced" : off < 0 ? "left" : "right";
  }

  // The cabinet: its own weight sits halfway up, and the load sits at its shelf's height
  const centerHeight = (set) => (CABINET.mass * (CABINET.height / 2) + set.load * set.shelf) / (CABINET.mass + set.load);
  // The tilt at which the center of mass stands exactly over the downhill edge of the base, in degrees
  const tipAngle = (set) => (Math.atan2(set.width / 2, centerHeight(set)) * 180) / Math.PI;
  // How far inside the base's downhill edge a line straight down from the center of mass lands, in centimeters
  const inside = (set) => set.width / 2 - centerHeight(set) * Math.tan((set.tilt * Math.PI) / 180);
  const tips = (set) => inside(set) < 0;

  return { G, PLANK, CABINET, START, things, total, center, turning, verdict, centerHeight, tipAngle, inside, tips };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.BalancePoint = balancePointModel();
