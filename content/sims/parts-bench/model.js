// What each small part does with a battery. No drawing in here. The numbers are typical of small hobby parts; a real
// part's data sheet or label is the thing to trust.
//
//   LED           one way only, about 2 V, with a 330 ohm resistor: I = (V − 2) / 330
//   Motor         made for about 3 V: turns faster with more volts, backwards if swapped
//   Buzzer        one way only, made for 3 to 5 V
//   Light sensor  its resistance falls in bright light. In a divider with a fixed
//                 10 kilohm resistor:   out = V × 10000 / (10000 + sensor)

function partsModel() {
  // Sensor resistance in ohms: 100 kilohm in the dark down to 1 kilohm in bright light
  const sensorOhms = (light) => 100000 * Math.pow(0.01, light / 100);
  const dividerOut = (volts, light) => (volts * 10000) / (10000 + sensorOhms(light));
  const ledMilliamps = (volts) => (Math.max(volts - 2, 0) / 330) * 1000;

  // What a part is doing. `leads` is "right" or "swapped" for a connected part, anything else for one that isn't.
  // `out` is how strongly it does its thing: 0 to 1, or for the motor its speed and direction
  function doing(part, { volts, light = 50, leads = "right", burnt = false }) {
    if (part === "light") {
      const out = dividerOut(volts, light);
      return { out, say: `output ${out.toFixed(1)} V of ${volts.toFixed(1)} V`, current: `${((volts / (10000 + sensorOhms(light))) * 1000).toFixed(2)} mA` };
    }
    if (leads !== "right" && leads !== "swapped") return { out: 0, say: "not connected", current: "none" };
    const back = leads === "swapped";
    if (part === "led") {
      if (burnt) return { out: 0, say: "burnt out: too much current for too long", current: "0.0 mA" };
      const mA = back ? 0 : ledMilliamps(volts);
      const say = back ? "dark: an LED passes current one way only" : mA === 0 ? "dark: under about 2 V" : mA > 20 ? "over 20 mA: too much for it" : "lit";
      return { out: Math.min(mA / 15, 1), say, current: `${mA.toFixed(1)} mA`, strained: mA > 20 };
    }
    if (part === "motor") {
      const turning = volts >= 1;
      const say = !turning ? "not enough push to get it turning" : volts > 4.5 ? "far above 3 V: it will overheat and wear out" : back ? "turning the other way" : "turning";
      return { out: turning ? (back ? -volts : volts) / 3 : 0, say, current: "depends on the load" };
    }
    const say = back ? "silent: connected backwards" : volts < 3 ? "too little voltage to sound properly" : volts > 5 ? "above its 5 V rating" : "beeping";
    return { out: !back && volts >= 3 ? 1 : 0, say, current: volts >= 3 && !back ? "a few tens of mA" : "none" };
  }

  return { sensorOhms, dividerOut, ledMilliamps, doing };
}

globalThis.PartsModel = partsModel();
