// diode-lab/model.js - A diode in series with a 100 ohm resistor: how much current gets through for each battery voltage.
// No drawing in here, so every number can be tested in Node (tools/tests/diode-lab-model.test.mjs).
//
// What the model leaves out: a real diode breaks down at a large enough backward voltage, warms up, and has a little
// resistance of its own. The curve here is the plain rule for a junction: current grows by the same factor for each
// equal step of voltage.

function diodeLabModel() {
  const RESISTOR = 100; // ohms, in series with the diode
  const STEP = 0.05; // volts: each 0.05 V more across the diode multiplies the current by e, about 2.7
  // Each kind's knee: the voltage across it when 1 mA flows
  const KINDS = {
    si: { name: "Silicon", knee: 0.6 },
    ge: { name: "Germanium", knee: 0.25 },
    red: { name: "Red LED", knee: 1.8, led: true },
    blue: { name: "Blue LED", knee: 2.9, led: true },
  };
  const START = { kind: "si", battery: 0, swing: 3 };

  // Current through the diode, in milliamps, for a voltage across it. Backward, it levels off at a tiny leak.
  const leak = (kind) => Math.exp(-KINDS[kind].knee / STEP);
  const current = (kind, across) => leak(kind) * (Math.exp(across / STEP) - 1);
  // The battery's voltage is shared: some across the diode, the rest across the resistor. Find the share that fits both.
  function share(kind, battery) {
    let [low, high] = battery >= 0 ? [0, battery] : [battery, 0];
    for (let n = 0; n < 60; n++) {
      const mid = (low + high) / 2;
      if (mid + (current(kind, mid) * RESISTOR) / 1000 > battery) high = mid;
      else low = mid;
    }
    const diode = (low + high) / 2;
    const mA = current(kind, diode);
    return { diode, mA, resistor: (mA * RESISTOR) / 1000 };
  }
  // What to call it: 1.00 mA on the readout counts as conducting, and under a hundredth of a milliamp as blocked
  const state = (kind, battery) => {
    const { mA } = share(kind, battery);
    return mA >= 0.995 ? "conducting" : mA >= 0.01 ? "barely conducting" : "blocking";
  };
  // How wide the empty layer at the junction is, against its width with no battery. It closes as the knee is reached.
  const layer = (kind, across) => Math.sqrt(Math.max(0, 1 - across / KINDS[kind].knee));
  // An LED glows when about a milliamp or more flows; 0 is dark and 1 is full
  const glow = (kind, battery) => (KINDS[kind].led ? Math.min(1, share(kind, battery).mA / 20) : 0);
  // A source that swings both ways: the voltage across the resistor at each moment of one swing, and its highest value
  const wave = (kind, swing, points = 120) =>
    Array.from({ length: points + 1 }, (_, k) => {
      const source = swing * Math.sin((2 * Math.PI * k) / points);
      return { source, out: share(kind, source).resistor };
    });
  const peak = (kind, swing) => share(kind, swing).resistor;

  return { RESISTOR, STEP, KINDS, START, leak, current, share, state, layer, glow, wave, peak };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.DiodeLab = diodeLabModel();
