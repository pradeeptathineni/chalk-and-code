// Warming blanket: the ground, one layer of air, and space. No drawing in here.
// Energy is in watts for each square meter of Earth, averaged over the whole planet and the whole day and night.
//
// The layer lets sunlight through. It catches a share of the infrared the ground shines up (0 to 1),
// and shines what it caught half up to space and half back down. So of the ground's infrared,
// 1 - share / 2 ends up leaving. The ground's temperature stops changing when what leaves equals the sunlight soaked in.

function warmingBlanketModel() {
  const sigma = 5.67e-8; // Stefan-Boltzmann constant: how much a surface shines for its temperature
  const arriving = 340; // sunlight reaching the top of the air (NASA)
  const reflected = 0.29; // share sent straight back by clouds, air, and bright ground (NASA)
  const soaked = arriving * (1 - reflected);
  const today = 0.77; // the share caught, chosen so that this one-layer model settles at today's 15 °C
  const zero = 273.15;

  const groundShines = (temp) => sigma * (temp + zero) ** 4;
  const leaving = (temp, share) => groundShines(temp) * (1 - share / 2);
  // Every flow, as parts of 100 parts of sunlight soaked in
  function flows(temp, share) {
    const up = (100 * groundShines(temp)) / soaked;
    return { sun: 100, up, past: up * (1 - share), caught: up * share, back: (up * share) / 2, outFromAir: (up * share) / 2, out: up * (1 - share / 2) };
  }
  // The temperature at which leaving equals soaked in
  const settled = (share) => (soaked / (1 - share / 2) / sigma) ** 0.25 - zero;
  // The temperature a little later. Real ground and oceans take far longer; only the direction and the end matter here
  function step(temp, share, seconds) {
    let t = temp;
    for (let left = seconds; left > 1e-9; left -= 0.05) t += 0.12 * (soaked - leaving(t, share)) * Math.min(0.05, left);
    return t;
  }

  return { sigma, arriving, reflected, soaked, today, groundShines, leaving, flows, settled, step };
}

globalThis.WarmingBlanketModel = warmingBlanketModel();
