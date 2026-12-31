// Melt and boil: what a pot of water is doing for any amount of heat put into it. No drawing in here.
// Heat is in joules, counted from ice at -20 °C. Amounts are in grams, temperatures in °C.
// The five numbers below are measured values for water at ordinary air pressure.

function meltAndBoilModel() {
  const water = {
    ice: 2.1, // joules to warm 1 g of ice by 1 °C
    melt: 334, // joules to melt 1 g of ice at 0 °C
    liquid: 4.2, // joules to warm 1 g of water by 1 °C
    boil: 2260, // joules to boil away 1 g of water at 100 °C
    steam: 2.0, // joules to warm 1 g of steam by 1 °C
  };
  const start = -20, coldest = -40, hottest = 140;

  // The four amounts of heat, for 1 g, at which something changes: melting begins, melting ends,
  // boiling begins, boiling ends
  const marks = (() => {
    const a = water.ice * (0 - start), b = a + water.melt, c = b + water.liquid * 100, d = c + water.boil;
    return { a, b, c, d };
  })();
  // The least and most heat the pot is allowed to hold, for 1 g
  const least = water.ice * (coldest - start), most = marks.d + water.steam * (hottest - 100);

  // What `grams` of water is doing after `heat` joules have gone in.
  // Returns the temperature, a name for the stage, and how much of it is solid, liquid, and gas (adding to 1).
  function state(heat, grams) {
    const h = Math.max(least, Math.min(most, heat / grams)), { a, b, c, d } = marks;
    if (h < a) return { temp: start + h / water.ice, stage: "ice", solid: 1, liquid: 0, gas: 0 };
    if (h < b) { const done = (h - a) / water.melt; return { temp: 0, stage: "melting", solid: 1 - done, liquid: done, gas: 0 }; }
    if (h < c) return { temp: (h - b) / water.liquid, stage: "water", solid: 0, liquid: 1, gas: 0 };
    if (h < d) { const done = (h - c) / water.boil; return { temp: 100, stage: "boiling", solid: 0, liquid: 1 - done, gas: done }; }
    return { temp: 100 + (h - d) / water.steam, stage: "steam", solid: 0, liquid: 0, gas: 1 };
  }

  // Heat after a heater of `watts` (joules each second; negative takes heat out) has run for `seconds` more
  const heatAfter = (heat, grams, watts, seconds) => Math.max(least * grams, Math.min(most * grams, heat + watts * seconds));

  // The heat each stretch of the journey takes for `grams`, in joules
  const stretches = (grams) => ({
    warmIce: marks.a * grams, melt: water.melt * grams, warmWater: water.liquid * 100 * grams, boil: water.boil * grams,
  });

  return { water, start, coldest, hottest, marks, least, most, state, heatAfter, stretches };
}

globalThis.MeltAndBoilModel = meltAndBoilModel();
