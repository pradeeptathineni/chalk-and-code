// Time, distance, and shielding: how much radiation reaches a person from a small source. No drawing in here.
//
// Dose = rate at 1 meter × time × what the shield lets through ÷ distance². The inverse square holds for gamma
// from a small source. Alpha and beta are also stopped by the air itself: alpha travels only a few centimeters
// and beta a few meters, so the model gives alpha nothing past that. The shield figures are round ones for the
// idea, not for planning real work.

(() => {
  const KINDS = [
    { id: "alpha", name: "Alpha", range: 0.05 },
    { id: "beta", name: "Beta", range: 3 },
    { id: "gamma", name: "Gamma", range: Infinity },
  ];
  const SHIELDS = [
    { id: "none", name: "No shield", through: { alpha: 1, beta: 1, gamma: 1 } },
    { id: "paper", name: "Sheet of paper", through: { alpha: 0, beta: 0.9, gamma: 1 } },
    { id: "metal", name: "Aluminum plate", through: { alpha: 0, beta: 0, gamma: 0.9 } },
    { id: "lead", name: "Thick lead", through: { alpha: 0, beta: 0, gamma: 0.25 } },
  ];
  const AT_ONE_METER = 60; // made-up units a minute, so the sums stay whole
  function rate(kind, shield, meters) {
    const k = KINDS.find((x) => x.id === kind), s = SHIELDS.find((x) => x.id === shield);
    if (meters > k.range) return 0;
    return (AT_ONE_METER * s.through[kind]) / meters ** 2;
  }
  const dose = (kind, shield, meters, minutes) => rate(kind, shield, meters) * minutes;
  globalThis.StandBackModel = { KINDS, SHIELDS, AT_ONE_METER, rate, dose };
})();
