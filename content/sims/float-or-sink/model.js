// Float or sink: a block lowered into a liquid. No drawing here.
// Sizes are in cubic centimeters, masses in grams, densities in grams for each cubic centimeter, depths in centimeters.

(() => {
  // How many grams one cubic centimeter of each has
  const materials = {
    cork: { name: "Cork", dense: 0.24 },
    pine: { name: "Pine wood", dense: 0.5 },
    ice: { name: "Ice", dense: 0.92 },
    brick: { name: "Brick", dense: 1.9 },
    glass: { name: "Glass", dense: 2.5 },
    aluminum: { name: "Aluminum", dense: 2.7 },
    steel: { name: "Steel", dense: 7.8 },
    brass: { name: "Brass", dense: 8.5 },
    gold: { name: "Gold", dense: 19.3 },
  };
  const liquids = {
    alcohol: { name: "Rubbing alcohol", dense: 0.87 },
    fresh: { name: "Fresh water", dense: 1 },
    sea: { name: "Sea water", dense: 1.03 },
    dead: { name: "Dead Sea water", dense: 1.24 },
    mercury: { name: "Mercury", dense: 13.6 },
  };

  // A block that is partly hollow has the same outside and less stuff in it
  const mass = (size, material, hollow = 0) => size * materials[material].dense * (1 - hollow);
  // Density of the whole block, hollow part and all: its mass shared over its outside size
  const density = (material, hollow = 0) => materials[material].dense * (1 - hollow);

  // The extra squeeze the liquid gives at a depth: the weight of liquid above each square centimeter, in grams
  const squeeze = (depth, liquid) => liquids[liquid].dense * Math.max(0, depth);
  // The liquid's push on a block with flat top and bottom: up on the bottom face, less the push down on the top face.
  // It comes to the weight of the liquid the block has pushed aside.
  function push(area, top, bottom, liquid) { return area * (squeeze(bottom, liquid) - squeeze(top, liquid)); }
  // The same thing straight from the size under the surface
  const aside = (sizeUnder, liquid) => liquids[liquid].dense * sizeUnder;

  const floats = (material, hollow, liquid) => density(material, hollow) < liquids[liquid].dense;
  // The share of a floating block under the surface at rest; a block that sinks is all under
  const under = (material, hollow, liquid) => Math.min(1, density(material, hollow) / liquids[liquid].dense);

  // What a scale reads with the block hanging from it: in air, and held wholly under the liquid.
  // A block that floats needs no holding up, so the scale reads nothing.
  const inAir = (size, material, hollow = 0) => mass(size, material, hollow);
  const heldUnder = (size, material, hollow, liquid) => Math.max(0, mass(size, material, hollow) - aside(size, liquid));

  // Which material has this density? The nearest one, by ratio.
  function nearest(dense) {
    let best = null;
    for (const [key, m] of Object.entries(materials)) if (!best || Math.abs(Math.log(m.dense / dense)) < Math.abs(Math.log(materials[best].dense / dense))) best = key;
    return best;
  }
  // A mystery block: a solid lump of one of the metals, of a size that gives nothing away. r gives numbers from 0 up to 1.
  function mystery(r = Math.random) {
    const pick = ["aluminum", "steel", "brass", "gold"][Math.floor(r() * 4)];
    return { material: pick, size: 100 + 50 * Math.floor(r() * 9) };
  }
  // Working out what a block is from two readings of the scale, the way Archimedes is said to have tested a crown
  function fromScale(air, underWater) {
    const size = air - underWater; // in fresh water each cubic centimeter pushed aside takes one gram off the reading
    return { size, dense: air / size, material: nearest(air / size) };
  }
  function judge(hidden, guess) {
    const real = materials[hidden.material];
    return guess === hidden.material
      ? { right: true, why: `Yes, it is ${real.name.toLowerCase()}: ${real.dense} grams in each cubic centimeter.` }
      : { right: false, why: "Not that. The grams the scale loses in fresh water are the block's size in cm³. Divide its mass by its size. Grams in each cm³: aluminum 2.7, steel 7.8, brass 8.5, gold 19.3." };
  }

  // One small step of the block's motion. depth is how far its bottom is below the surface (negative is above it),
  // speed is downward. The liquid drags on it, so it settles. Returns the new depth and speed.
  function step({ depth, speed }, dt, side, material, hollow, liquid, floor) {
    const size = side ** 3, wet = Math.max(0, Math.min(side, depth)) * side * side;
    const m = Math.max(1, mass(size, material, hollow));
    const pull = 980 * (1 - aside(wet, liquid) / m); // cm each second, each second
    const drag = wet > 0 ? 4 + 2 * liquids[liquid].dense : 0;
    let v = (speed + pull * dt) / (1 + drag * dt), d = depth + v * dt;
    if (d >= floor) { d = floor; v = 0; }
    return { depth: d, speed: v };
  }

  // How long to draw the two arrows, in the picture's own units. Both grow with the square root of the force, and both are
  // shrunk by the same factor until the longest fits `most` and the weight arrow fits the `room` under the block, so the
  // greater force always has the longer arrow.
  function arrows(weight, lift, most, room) {
    const down = 26 * Math.sqrt(weight / 100), up = 26 * Math.sqrt(lift / 100);
    const fit = Math.min(1, most / Math.max(down, up, 1e-9), room / Math.max(down, 1e-9));
    return { down: down * fit, up: up * fit };
  }

  globalThis.FloatModel = { arrows,  materials, liquids, mass, density, squeeze, push, aside, floats, under, inAir, heldUnder, nearest, mystery, fromScale, judge, step };
})();
