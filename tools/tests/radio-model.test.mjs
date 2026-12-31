// Checks on the radio bench's physics: node --test tools/tests
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/radio-bench/model.js";

const M = globalThis.RadioModel;
const base = { ...M.DEFAULTS };
const near = (a, b, part) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not within ${part * 100}% of ${b}`);

// The capacitor setting that brings one station up most
function tuneTo(index, setup = base) {
  let best = { volts: 0 };
  for (let pf = 20; pf <= 365; pf++) {
    const volts = M.carriers({ ...setup, picofarads: pf })[index];
    if (volts > best.volts) best = { volts, picofarads: pf };
  }
  return { ...setup, picofarads: best.picofarads };
}

test("Bessel functions match the tables", () => {
  near(M.lnI0(1), Math.log(1.2660658778), 1e-6);
  near(M.lnI0(10), Math.log(2815.716628), 1e-6);
  near(M.besselRatio(1), 0.5651591040 / 1.2660658778, 1e-6);
  near(M.besselRatio(10), 2670.988304 / 2815.716628, 1e-6);
});

test("60 turns on a 65 mm former is about 250 microhenries", () => {
  near(M.coil(60).henries, 253e-6, 0.01);
});

test("the coil and capacitor ring where the formula says", () => {
  const setup = { ...base, picofarads: 150 };
  let peak = { gain: 0 };
  for (let hz = 300e3; hz < 2500e3; hz += 500) {
    const gain = M.gain(setup, hz);
    if (gain > peak.gain) peak = { gain, hz };
  }
  near(peak.hz, M.tunedTo(setup), 0.02);
});

test("the dial reaches all three stations, and each stands clear when tuned", () => {
  M.STATIONS.forEach((station, i) => {
    const setup = tuneTo(i);
    near(M.tunedTo(setup), station.hz, 0.06);
    const volts = M.carriers(setup);
    volts.forEach((v, k) => k === i || assert.ok(volts[i] > 2.5 * v, `${station.name} over ${M.STATIONS[k].name}: ${volts[i]} against ${v}`));
  });
});

test("the detector settles where its steady answer says", () => {
  const setup = tuneTo(0);
  const volts = M.carriers(setup);
  const detector = M.detector(setup, 44100);
  let out = 0;
  for (let i = 0; i < 44100; i++) out = detector.step(volts);
  near(out, detector.settle(volts), 1e-3);
});

test("the detector's load on the coil lies between its two limits", () => {
  const diode = M.DIODES.germanium;
  const faint = (diode.n * M.THERMAL) / diode.is;
  near(M.loading({ ...base, antenna: false }), faint, 0.01);
  const strong = M.loading(tuneTo(0, { ...base, meters: 20 }));
  assert.ok(strong > M.EAR_OHMS / 2 && strong < faint * 0.9, `${strong}`);
});

test("it never gives the earpiece more power than the wave can supply", () => {
  for (const meters of [3, 8, 30]) {
    M.STATIONS.forEach((station, i) => {
      const setup = tuneTo(i, { ...base, meters });
      const antenna = M.antenna(setup, station.hz);
      const available = M.STATIONS.reduce((sum, s) => sum + (s.field * antenna.height) ** 2 / (8 * antenna.ohms), 0);
      const out = M.detector(setup, 1).settle(M.carriers(setup));
      assert.ok(out ** 2 / M.EAR_OHMS < available, `${meters} m on ${station.name}`);
    });
  }
});

test("each part is needed", () => {
  const tuned = tuneTo(0);
  const level = (setup) => M.detector(setup, 1).settle(M.carriers(setup));
  const whole = level(tuned);
  assert.ok(whole > 0.01, `${whole}`);
  assert.equal(level({ ...tuned, diode: null }), 0); // swings both ways average to nothing
  assert.equal(level({ ...tuned, coil: false }), 0); // no way back for the steady current
  assert.ok(level({ ...tuned, antenna: false }) < whole / 1000);
  assert.ok(level({ ...tuned, ground: false }) < whole / 5);
  // With no capacitor the coil rings with the antenna alone, stuck in one place
  const stuck = { ...tuned, capacitor: false };
  assert.equal(M.tunedTo(stuck), M.tunedTo({ ...stuck, picofarads: 365 }));
});

test("on a short antenna silicon misses a station that germanium picks up", () => {
  const weak = tuneTo(0, { ...base, meters: 2 });
  const level = (setup) => M.detector(setup, 1).settle(M.carriers(setup));
  assert.ok(level(weak) > 20 * level({ ...weak, diode: "silicon" }));
});

test("each station plays, within -1 to 1", () => {
  M.STATIONS.forEach((_, i) => {
    let peak = 0;
    for (let n = 0; n < 8 * 8000; n++) peak = Math.max(peak, Math.abs(M.program(i, n / 8000)));
    assert.ok(peak > 0.5 && peak <= 1, `${peak}`);
  });
});
