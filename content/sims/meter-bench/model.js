// A multimeter on a simple circuit: a 9 volt battery and two equal resistors in a loop.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/meter-model.test.mjs.
//
// A meter is part of the circuit it measures. Set to volts it is a very large resistance, to be put across a
// part. Set to amps it is a very small resistance, to be put in the loop. Put either one in the other's place
// and it changes the circuit instead of measuring it.

(() => {
  const VOLTS = 9;
  const INSIDE = 1; // ohms inside the battery
  const SHUNT = 1; // ohms of the meter when set to amps
  const FUSE = 0.4; // amps the meter's fuse will carry
  const METERS = { digital: 10e6, needle: 200e3 }; // ohms of the meter when set to volts
  const both = (a, b) => (a * b) / (a + b); // two resistances side by side

  // What is really there with no meter connected: volts across the battery and across one resistor, amps in the loop
  function truth(ohms) {
    const amps = VOLTS / (INSIDE + 2 * ohms);
    return { amps, battery: amps * 2 * ohms, resistor: amps * ohms };
  }

  // What the meter shows. setup: { ohms: each resistor, mode: "volts" | "amps", place: "battery" | "resistor" | "loop", meter: "digital" | "needle" }
  // Returns { reading, unit, was: the true value before the meter (null where the question makes no sense), fuse, loop: amps now flowing in the loop, kind }
  function read(setup) {
    const R = setup.ohms;
    const real = truth(R);
    if (setup.mode === "volts") {
      const meter = METERS[setup.meter];
      if (setup.place === "battery") {
        const load = both(2 * R, meter);
        const reading = (VOLTS * load) / (INSIDE + load);
        return { reading, unit: "V", was: real.battery, fuse: false, loop: reading / (2 * R), kind: "across" };
      }
      if (setup.place === "resistor") {
        const pair = both(R, meter);
        const amps = VOLTS / (INSIDE + R + pair);
        return { reading: amps * pair, unit: "V", was: real.resistor, fuse: false, loop: amps, kind: "across" };
      }
      // A voltmeter in the loop: its own resistance takes nearly all the voltage and nearly stops the current
      const amps = VOLTS / (INSIDE + 2 * R + meter);
      return { reading: amps * meter, unit: "V", was: null, fuse: false, loop: amps, kind: "voltmeter in the loop" };
    }
    if (setup.place === "loop") {
      const amps = VOLTS / (INSIDE + 2 * R + SHUNT);
      return { reading: amps, unit: "A", was: real.amps, fuse: false, loop: amps, kind: "in the loop" };
    }
    // An ammeter across a part is close to a plain wire across it
    const total = setup.place === "battery" ? VOLTS / (INSIDE + both(2 * R, SHUNT)) : VOLTS / (INSIDE + R + both(R, SHUNT));
    const through = setup.place === "battery" ? (total * 2 * R) / (2 * R + SHUNT) : (total * R) / (R + SHUNT);
    const fuse = through > FUSE;
    return { reading: fuse ? 0 : through, unit: "A", was: null, fuse, wouldBe: through, loop: fuse ? real.amps : total, kind: "ammeter across a part" };
  }

  // How far off the reading is, as a share of the true value (0.5 means half too low). Null where there is no true value
  const off = (result) => (result.was === null || result.was === 0 ? null : Math.abs(result.reading - result.was) / result.was);

  // A value with a sensible unit: volts, or amps down to millionths
  function tidy(value, unit) {
    const size = Math.abs(value);
    const show = (n) => (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2));
    if (unit === "V") return size >= 1 || size === 0 ? `${show(size)} V` : `${show(size * 1000)} mV`;
    if (unit === "Ω") return size >= 1e6 ? `${size / 1e6} MΩ` : size >= 1e3 ? `${size / 1e3} kΩ` : `${size} Ω`;
    if (size === 0) return "0 A";
    if (size >= 1) return `${show(size)} A`;
    if (size >= 1e-3) return `${show(size * 1e3)} mA`;
    return `${show(size * 1e6)} µA`;
  }

  function say(setup) {
    const result = read(setup);
    const miss = off(result);
    if (result.kind === "voltmeter in the loop") return result.reading > 0.9 * VOLTS
      ? "A meter set to volts is in the loop. Its huge resistance all but stops the current, and it reads nearly the whole battery. That tells you nothing about the circuit. Volts are measured across a part."
      : "A meter set to volts is in the loop. There it is one more resistance in line with the two resistors, and it reads only its own share of the battery's voltage. That is not the voltage across any part of the circuit. Volts are measured across a part.";
    if (result.kind === "ammeter across a part") return result.fuse
      ? "A meter set to amps is nearly a plain wire, and it is across a part. A big current rushes through the meter and its fuse blows. Amps are measured in the loop."
      : "A meter set to amps is nearly a plain wire, and it is across the resistor. The current takes the easy path through the meter, so the reading is not the current that was flowing. Amps are measured in the loop.";
    if (result.kind === "across") return miss < 0.01
      ? "The meter is across the part, and its own resistance is far bigger than the part's. It barely disturbs the circuit, so you can trust the reading."
      : "The meter's own resistance is not a hundred times bigger than the resistor's. It gives the current a second path, so the voltage it reads is lower than the voltage that was there before.";
    return miss < 0.01
      ? "The meter is in the loop, so all the current passes through it. Its own 1 Ω hardly matters here, so you can trust the reading."
      : "The meter's own 1 Ω adds to the loop, so the current it reads is less than the current that was there before.";
  }

  globalThis.MeterModel = { VOLTS, INSIDE, SHUNT, FUSE, METERS, both, truth, read, off, tidy, say };
})();
