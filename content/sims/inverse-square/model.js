// How hard two charges push, and how hard two masses pull: the same rule with different numbers.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/inverse-model.test.mjs.
//
// Both forces are (a constant) × (one amount) × (the other amount) ÷ (distance × distance), acting along the
// line between the two, the same size on each. Charges can push or pull; masses only pull.

(() => {
  const K = 8.9875e9; // newtons, meters squared per coulomb squared
  const G = 6.674e-11; // newtons, meters squared per kilogram squared

  // Newtons between two charges in coulombs, meters apart. Positive pushes them apart, negative pulls them together
  const charges = (q1, q2, meters) => (K * q1 * q2) / (meters * meters);

  // Newtons pulling two masses in kilograms together, meters apart (center to center)
  const masses = (m1, m2, meters) => (G * m1 * m2) / (meters * meters);

  // What happens to the force when the distance is multiplied by `times`: it is divided by times × times
  const atDistance = (force, times) => force / (times * times);

  // "apart", "together", or "none"
  const way = (force) => (force > 0 ? "apart" : force < 0 ? "together" : "none");

  // An everyday weight about as big as a force in newtons
  const WEIGHTS = [
    [1e-6, "a speck of dust"], [2.5e-4, "a grain of rice"], [0.01, "a paperclip"], [0.05, "a sheet of paper"],
    [1, "an apple"], [10, "a bag of sugar"],
  ];
  function about(newtons) {
    const size = Math.abs(newtons);
    if (size === 0) return "nothing at all";
    if (size < WEIGHTS[0][0] / 3) return "far less than the weight of a speck of dust";
    let best = WEIGHTS[0];
    for (const entry of WEIGHTS) if (Math.abs(Math.log(size / entry[0])) < Math.abs(Math.log(size / best[0]))) best = entry;
    const times = size / best[0];
    if (times > 0.7 && times < 1.5) return `about the weight of ${best[1]}`;
    if (times >= 1.5) return `about ${Math.round(times)} times the weight of ${best[1]}`;
    const part = Math.round(1 / times);
    return `about ${["", "", "half", "a third of", "a quarter of", "a fifth of", "a sixth of", "a seventh of", "an eighth of", "a ninth of", "a tenth of"][part] ?? `one ${part}th of`} the weight of ${best[1]}`;
  }

  // A force written with a sensible unit
  function tidy(newtons) {
    const size = Math.abs(newtons);
    const show = (n) => (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2));
    if (size === 0) return "0 N";
    if (size >= 1) return `${show(size)} N`;
    if (size >= 1e-3) return `${show(size * 1e3)} mN`;
    if (size >= 1e-6) return `${show(size * 1e6)} µN`;
    return `${show(size * 1e9)} nN`;
  }

  globalThis.InverseModel = { K, G, charges, masses, atDistance, way, about, tidy };
})();
