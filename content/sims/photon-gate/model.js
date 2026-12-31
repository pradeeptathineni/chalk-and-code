// photon-gate/model.js - Light shining on a metal: whether electrons come out, how many, and how fast.
// No drawing in here, so every number can be tested in Node (tools/tests/photon-gate-model.test.mjs).
//
// What the model leaves out: in a real metal only a small share of packets frees an electron, and most electrons lose
// some energy on the way out. Here every packet with enough energy frees one, and the number given is the most an
// electron can leave with. Brightness counts packets, so the same brightness means the same number at every color.

function photonGateModel() {
  const HC = 1240; // a packet's energy in electron volts is 1240 divided by its wavelength in nanometers
  // The energy it takes to pull one electron out of each metal, in electron volts
  const METALS = {
    na: { name: "Sodium", needs: 2.3 },
    zn: { name: "Zinc", needs: 4.3 },
    cu: { name: "Copper", needs: 4.7 },
  };
  const START = { metal: "na", nm: 620, bright: 5 };

  const energy = (nm) => HC / nm;
  const frees = (metal, nm) => energy(nm) > METALS[metal].needs;
  // The most energy an electron can leave with: what the packet brought, less what getting out cost
  const left = (metal, nm) => Math.max(0, energy(nm) - METALS[metal].needs);
  // Electrons out each moment: one for each packet, or none at all
  const out = (set) => (frees(set.metal, set.nm) ? set.bright : 0);
  // The longest wavelength that still frees electrons from a metal
  const longest = (metal) => HC / METALS[metal].needs;
  // The everyday name for a wavelength
  const BANDS = [[400, "ultraviolet"], [450, "violet"], [495, "blue"], [570, "green"], [590, "yellow"], [620, "orange"], [701, "red"]];
  const band = (nm) => BANDS.find(([below]) => nm < below)[1];

  return { HC, METALS, START, energy, frees, left, out, longest, band };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.PhotonGate = photonGateModel();
