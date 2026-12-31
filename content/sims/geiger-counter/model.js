// The Geiger counter: how many clicks to expect from a source at a distance behind a shield, and the luck in
// any one count. No drawing in here. Distances are in centimeters, times in seconds.
// The random count comes from the field kit's model, so a count here scatters the way it does in the final project.

function geigerModel(poisson) {
  // Clicks each second with no source at all: rocks, air, and particles from space
  const background = 0.4;
  // Alpha particles are stopped by this much air
  const alphaReach = 4.5;

  // What each source sends into the tube each second when it sits 5 cm away with nothing in the way
  const sources = {
    none: { name: "Nothing", alpha: 0, beta: 0, gamma: 0 },
    alpha: { name: "Alpha source", alpha: 30, beta: 0, gamma: 0 },
    beta: { name: "Beta source", alpha: 0, beta: 40, gamma: 0 },
    gamma: { name: "Gamma source", alpha: 0, beta: 0, gamma: 20 },
    rock: { name: "Uranium ore", alpha: 6, beta: 10, gamma: 6 },
    banana: { name: "Banana", alpha: 0, beta: 0.003, gamma: 0.001 },
    mystery: { name: "Mystery source", alpha: 0, beta: 0, gamma: 0 },
  };

  // The share of each kind that gets through each shield. A centimeter of lead halves gamma rays.
  const shields = {
    none: { name: "Nothing", alpha: 1, beta: 1, gamma: 1 },
    paper: { name: "A sheet of paper", alpha: 0, beta: 0.9, gamma: 1 },
    aluminum: { name: "Aluminum, 3 mm", alpha: 0, beta: 0, gamma: 0.95 },
    lead1: { name: "Lead, 1 cm", alpha: 0, beta: 0, gamma: 0.5 },
    lead2: { name: "Lead, 2 cm", alpha: 0, beta: 0, gamma: 0.25 },
    lead4: { name: "Lead, 4 cm", alpha: 0, beta: 0, gamma: 0.0625 },
  };

  // A mystery source: any one, two, or all three kinds. r gives numbers from 0 up to 1.
  function mystery(r = Math.random) {
    const pick = 1 + Math.floor(r() * 7); // 1 to 7: one bit for each kind, never none
    return { name: "Mystery source", alpha: pick & 1 ? 30 : 0, beta: pick & 2 ? 40 : 0, gamma: pick & 4 ? 20 : 0 };
  }

  // Clicks each second to expect from the source alone, at `cm` behind a shield.
  // Radiation spreads out: twice as far, a quarter as much. Alpha also dies in a few centimeters of air.
  function fromSource(source, cm, shield) {
    const spread = (5 / cm) ** 2, s = shields[shield];
    return spread * ((cm <= alphaReach ? source.alpha * s.alpha : 0) + source.beta * s.beta + source.gamma * s.gamma);
  }
  // Clicks each second to expect in all, the room included
  const rate = (source, cm, shield) => background + fromSource(source, cm, shield);

  // One count: how many clicks really come in `seconds`. Never the same twice.
  const count = (source, cm, shield, seconds, r = Math.random) => poisson(rate(source, cm, shield) * seconds, r);

  // How far a count of about n usually strays from its average: the square root of n
  const scatter = (n) => Math.sqrt(Math.max(n, 1));

  // Does a pick of kinds match what the mystery source gives out? Returns { right, why }.
  function judge(source, picked) {
    const kinds = ["alpha", "beta", "gamma"], has = (kind) => source[kind] > 0;
    if (picked.length === 0) return { right: false, why: "Tick at least one kind first." };
    const extra = picked.find((kind) => !has(kind)), missed = kinds.find((kind) => has(kind) && !picked.includes(kind));
    if (extra) return { right: false, why: { alpha: "Not alpha. Compare 2 cm with nothing in the way against 2 cm behind paper: paper stops all alpha, and almost nothing else.", beta: "Not beta. Compare paper with aluminum at the same distance: aluminum stops beta and lets nearly all gamma through.", gamma: "Not gamma. Behind aluminum this source counts no more than the empty room." }[extra] };
    if (missed) return { right: false, why: { alpha: "There is more. At 2 cm, a sheet of paper cuts the count more than it should for beta or gamma alone.", beta: "There is more. Going from paper to aluminum cuts the count, and only beta is stopped by that step.", gamma: "There is more. Behind aluminum the count is still well above the empty room, and each centimeter of lead halves what is left." }[missed] };
    return { right: true, why: "Right. Each kind gave itself away by what stopped it." };
  }

  return { background, alphaReach, sources, shields, mystery, fromSource, rate, count, scatter, judge };
}

globalThis.GeigerModel = geigerModel(globalThis.FieldKitModel.poisson);
