// two-slits/model.js - Waves from two openings meeting: where they add, where they cancel, and how far apart
// the bright bands fall. No drawing in here, so every number can be tested in Node (tools/tests/two-slits-model.test.mjs).
//
// What the model leaves out: each opening is treated as a point, so every bright band is equally bright. A real
// slit has some width, which makes the bands fade toward the sides.

function twoSlitsModel() {
  // Straight-line distance between two points
  const far = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

  // The two openings sit on the line x = 0, `gap` apart, one above the middle and one below.
  // paths: how far a point (x, y) is from each opening, and the difference between the two.
  function paths(gap, x, y) {
    const top = far(0, gap / 2, x, y);
    const bottom = far(0, -gap / 2, x, y);
    return { top, bottom, differ: Math.abs(top - bottom) };
  }

  // How many wavelengths one path is longer than the other, and what the two waves do there.
  // Near a whole number they arrive in step and add. Near a half they arrive out of step and cancel.
  function meet(gap, wavelength, x, y) {
    const { top, bottom, differ } = paths(gap, x, y);
    const waves = differ / wavelength;
    const off = Math.abs(waves - Math.round(waves)); // 0 is in step, 0.5 is fully out of step
    const kind = off < 0.15 ? "add" : off > 0.35 ? "cancel" : "between";
    return { top, bottom, differ, waves, kind };
  }

  // Brightness where the two waves meet, from 0 (dark) to 1 (the brightest there is).
  // One opening alone gives 0.25 everywhere: a quarter of the brightest, since two waves in step double the
  // height and brightness goes as the height squared.
  function bright(gap, wavelength, x, y, both = true) {
    if (!both) return 0.25;
    const { differ } = paths(gap, x, y);
    return Math.cos((Math.PI * differ) / wavelength) ** 2;
  }

  // The height of the water (or the push of the light) at a point and a time, from -2 to 2.
  // time counts in wave periods, so 1 is one full rise and fall.
  function height(gap, wavelength, x, y, time, both = true) {
    const { top, bottom } = paths(gap, x, y);
    const wave = (r) => Math.cos(2 * Math.PI * (r / wavelength - time));
    return both ? wave(top) + wave(bottom) : wave(top);
  }

  // How far apart the bright bands fall on a screen `screen` away, for a gap that is small beside that distance.
  // All three lengths in the same unit.
  const spacing = (wavelength, screen, gap) => (wavelength * screen) / gap;
  // The same rule turned around: the wavelength, from a measured spacing
  const wavelengthFrom = (bandSpacing, screen, gap) => (bandSpacing * gap) / screen;

  // Where on the screen the bright bands sit, as distances from the middle, out to `reach` either side
  function bands(wavelength, screen, gap, reach) {
    const step = spacing(wavelength, screen, gap);
    const out = [0];
    for (let k = 1; k * step <= reach; k++) out.push(k * step, -k * step);
    return out.sort((a, b) => a - b);
  }

  // A visible wavelength in nanometers (380 to 740) as red, green, blue from 0 to 255
  function color(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else r = 1;
    // The eye is weak at both ends of the rainbow
    const strength = nm < 420 ? 0.4 + (0.6 * (nm - 380)) / 40 : nm > 680 ? 0.5 + (0.5 * (740 - nm)) / 60 : 1;
    return [r, g, b].map((part) => Math.round(255 * Math.pow(Math.max(0, part) * strength, 0.8)));
  }
  // The everyday name of a wavelength's color
  function nameOf(nm) {
    if (nm < 450) return "violet";
    if (nm < 495) return "blue";
    if (nm < 570) return "green";
    if (nm < 590) return "yellow";
    if (nm < 620) return "orange";
    return "red";
  }

  // Lamps whose wavelength the learner has to find with the ruler
  const mystery = [
    { name: "Mystery lamp 1", nm: 532 },
    { name: "Mystery lamp 2", nm: 650 },
    { name: "Mystery lamp 3", nm: 465 },
  ];

  return { paths, meet, bright, height, spacing, wavelengthFrom, bands, color, nameOf, mystery };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.TwoSlitsModel = twoSlitsModel();
