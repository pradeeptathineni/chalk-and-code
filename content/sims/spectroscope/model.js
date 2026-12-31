// The spectroscope: which colors each light holds, and how a mystery lamp is matched. No drawing in here.
// Wavelengths are in nanometers (nm). The five lamp gases and their lines come from the field kit, so the
// lamp a learner studies here is the same one they meet in the final project.

function spectroscopeModel(gases) {
  // The strip runs a little past both ends of what an eye sees well, so that no line sits on its edge
  const range = { from: 390, to: 715 };

  // Dark lines in sunlight, and the element in the Sun's outer layers that takes out each color
  const sunDark = [
    { nm: 656, by: "hydrogen" },
    { nm: 589, by: "sodium" },
    { nm: 527, by: "iron" },
    { nm: 517, by: "magnesium" },
    { nm: 486, by: "hydrogen" },
    { nm: 434, by: "hydrogen" },
    { nm: 410, by: "hydrogen" },
  ];

  // What can go in the top strip. glow: every color, as from something hot and solid. bright: lines on darkness.
  // dark: colors missing from a glow. dim: a faint glow behind bright lines.
  const lights = {
    bulb: { name: "Filament bulb", glow: true, bright: [], dark: [] },
    sun: { name: "The Sun", glow: true, bright: [], dark: sunDark.map((line) => line.nm) },
    // The thin gas at the Sun's edge glows with every line of hydrogen and of helium, strongest first
    edge: { name: "Sun's edge in an eclipse", glow: false, bright: [656, 588, 486, 668, 434, 502, 410, 447, 471, 707], dark: [] },
    tube: { name: "Fluorescent tube", glow: false, dim: true, bright: gases.mercury.lines.slice(), dark: [] },
    mystery: { name: "Mystery lamp", glow: false, bright: [], dark: [] },
  };

  // A lamp holding one gas, or several mixed: every line of every gas in it
  const lamp = (keys) => [...new Set(keys.flatMap((key) => gases[key].lines))].sort((a, b) => a - b);

  // A mystery lamp: one gas, or two mixed. Helium and sodium are never mixed, because their yellow lines
  // stand 1 nm apart and this spectroscope could not split them. r gives numbers from 0 up to 1.
  function mystery(r = Math.random) {
    const keys = Object.keys(gases);
    const first = keys[Math.floor(r() * keys.length)];
    if (r() < 0.5) return [first];
    const others = keys.filter((key) => key !== first && !(["helium", "sodium"].includes(key) && ["helium", "sodium"].includes(first)));
    return [first, others[Math.floor(r() * others.length)]].sort();
  }

  // What stands at one wavelength in a strip: "bright", "dark", "glow", or "nothing"
  function at(light, nm) {
    if (light.dark.includes(nm)) return "dark";
    if (light.bright.includes(nm)) return "bright";
    return light.glow ? "glow" : "nothing";
  }

  // Does a pick of gases explain the mystery lamp? Every line of each picked gas must be there, and no line
  // of the lamp may be left without a gas. Returns { right, why }.
  function judge(inside, picked) {
    if (picked.length === 0) return { right: false, why: "Pick at least one gas first." };
    const lines = lamp(inside);
    for (const key of picked) {
      const missing = gases[key].lines.find((nm) => !lines.includes(nm));
      if (missing !== undefined) return { right: false, why: `${gases[key].name} has a line at ${missing} nm, and the mystery lamp has nothing there. A gas shows all of its lines or none.` };
    }
    const explained = lamp(picked);
    const spare = lines.find((nm) => !explained.includes(nm));
    if (spare !== undefined) return { right: false, why: `The mystery lamp has a line at ${spare} nm that your pick does not explain. Something else is in there too.` };
    return { right: true, why: `Every line in the mystery lamp belongs to ${picked.map((key) => gases[key].name.toLowerCase()).join(" or ")}, and none is left over. That is an identification.` };
  }

  // The next line to the right (way 1) or left (way -1) of nm among several lists, or nm itself if none
  function step(lists, nm, way) {
    const all = [...new Set(lists.flat())].filter((line) => (way > 0 ? line > nm : line < nm)).sort((a, b) => way * (a - b));
    return all.length ? all[0] : nm;
  }

  // The color an eye sees at one wavelength, as red, green, and blue from 0 to 255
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

  return { range, gases, sunDark, lights, lamp, mystery, at, judge, step, color };
}

globalThis.SpectroscopeModel = spectroscopeModel(globalThis.FieldKitModel.gases);
