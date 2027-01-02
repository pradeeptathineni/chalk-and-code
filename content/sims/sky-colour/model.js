// Why the sky is blue: how much of each color the air scatters out of sunlight. No drawing in here.
//
// Small molecules scatter short waves far more: the share goes as one over the wavelength to the fourth power
// (Rayleigh). The sky seen away from the Sun is the scattered part of what got that far; the Sun seen directly is
// what was left. Dust, haze, clouds, ozone, light scattered twice, and how the eye adapts are all left out.

(() => {
  const BANDS = [
    { name: "violet", nm: 420, rgb: [110, 40, 220] },
    { name: "blue", nm: 470, rgb: [30, 110, 255] },
    { name: "green", nm: 530, rgb: [40, 200, 70] },
    { name: "yellow", nm: 580, rgb: [250, 210, 20] },
    { name: "red", nm: 660, rgb: [235, 45, 30] },
  ];
  // Optical depth of clear air straight overhead at sea level, at 550 nm
  const depth = (nm) => 0.098 * (550 / nm) ** 4;
  // How much more air a low Sun's light crosses than a high one's (Kasten and Young)
  const path = (height) => 1 / (Math.sin((Math.max(0, height) * Math.PI) / 180) + 0.50572 * (Math.max(0, height) + 6.07995) ** -1.6364);
  const left = (nm, height, air) => Math.exp(-depth(nm) * air * path(height));
  const scattered = (nm, height, air) => left(nm, height, air) * (1 - Math.exp(-depth(nm) * air));
  globalThis.SkyModel = { BANDS, depth, path, left, scattered };
})();
