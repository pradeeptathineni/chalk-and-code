// Wire resistance: how many ohms a length of wire has. No drawing in here.
// Length is in meters, cross-section area in square millimeters, resistance in ohms.

function wireModel() {
  // The ohms of a piece 1 m long and 1 square millimeter across, at room temperature (rounded)
  const materials = {
    copper: { name: "Copper", each: 0.017 },
    aluminum: { name: "Aluminum", each: 0.027 },
    iron: { name: "Iron", each: 0.097 },
    nichrome: { name: "Nichrome", each: 1.0 },
  };

  // More length means more ohms. More area means more room for charge to get through, so fewer ohms
  const resistance = (made, length, area) => (materials[made].each * length) / area;

  // Ohms written with three figures or so
  const ohms = (r) => `${r.toFixed(r >= 100 ? 0 : r >= 10 ? 1 : r >= 1 ? 2 : r >= 0.01 ? 3 : 4)} Ω`;

  return { materials, resistance, ohms };
}

globalThis.WireModel = wireModel();
