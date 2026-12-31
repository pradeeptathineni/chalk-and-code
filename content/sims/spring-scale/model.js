// A spring hanging from a stand, with things hung on it. No drawing in here.
// Newtons, meters, kilograms, and joules throughout.

function springModel() {
  const worlds = { earth: 9.8, moon: 1.6 }; // newtons of weight for each kilogram

  // Two springs. `k` is the spring constant: the newtons it takes to stretch the spring one meter.
  // Past `limit` meters a spring stops following the rule
  const springs = {
    a: { k: 10, limit: 0.42 },
    b: { k: 25, limit: 0.42 },
  };

  // Things whose mass the learner has to find, in kilograms
  const things = { stone: 0.23, apple: 0.17, mug: 0.31 };

  const weight = (mass, world = "earth") => mass * worlds[world];

  // How far a force stretches a spring. Up to the limit, stretch is force divided by k (Hooke's law).
  // Past it the coils start to open for good, and each extra newton stretches it more than before
  function stretch(spring, force) {
    const { k, limit } = springs[spring];
    const straight = force / k;
    return straight <= limit ? straight : limit + 1.6 * (straight - limit);
  }

  const pastLimit = (spring, force) => force / springs[spring].k > springs[spring].limit;

  // The spring constant from one measurement: force divided by stretch
  const constantFrom = (force, meters) => force / meters;

  // The force a spring pulls back with at a given stretch, within its limit
  const pull = (k, meters) => k * meters;

  // Energy stored in a stretched spring: half of k times the stretch squared. It is the area of the triangle
  // under the force-against-stretch line
  const stored = (k, meters) => 0.5 * k * meters * meters;

  return { worlds, springs, things, weight, stretch, pastLimit, constantFrom, pull, stored };
}

globalThis.SpringModel = springModel();
