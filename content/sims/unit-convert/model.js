// unit-convert/model.js - One amount measured in two units: a bigger unit and a smaller one, with the fact that links
// them. Going to the smaller unit multiplies the count, and going to the bigger unit divides it.
// No drawing in here, so every number can be tested in Node (tools/tests/unit-convert-model.test.mjs).

function unitConvertModel() {
  // per: how many of the smaller unit make one of the bigger
  const PAIRS = [
    { id: "m-cm", label: "Meters and centimeters", big: ["meter", "meters"], small: ["centimeter", "centimeters"], per: 100 },
    { id: "km-m", label: "Kilometers and meters", big: ["kilometer", "kilometers"], small: ["meter", "meters"], per: 1000 },
    { id: "kg-g", label: "Kilograms and grams", big: ["kilogram", "kilograms"], small: ["gram", "grams"], per: 1000 },
    { id: "l-ml", label: "Liters and milliliters", big: ["liter", "liters"], small: ["milliliter", "milliliters"], per: 1000 },
    { id: "ft-in", label: "Feet and inches", big: ["foot", "feet"], small: ["inch", "inches"], per: 12 },
    { id: "lb-oz", label: "Pounds and ounces", big: ["pound", "pounds"], small: ["ounce", "ounces"], per: 16 },
    { id: "h-min", label: "Hours and minutes", big: ["hour", "hours"], small: ["minute", "minutes"], per: 60 },
  ];
  const START = { pair: "m-cm", amount: 2.5, fromSmall: false };
  const MAX = 5;
  const STEP = 0.25;

  const pair = (id) => PAIRS.find((p) => p.id === id) || PAIRS[0];
  // A count as a person writes it: 1,250 and 2.5 and 0.25, with no zeros left on the end
  function name(count) {
    const [whole, part] = String(Math.round(count * 100) / 100).split(".");
    const grouped = whole.length > 3 ? `${whole.slice(0, -3)},${whole.slice(-3)}` : whole;
    return part ? `${grouped}.${part}` : grouped;
  }
  // 1 meter, 2.5 meters, 0.25 meters: only exactly 1 takes the unit's name for one
  const withUnit = (count, names) => `${name(count)} ${count === 1 ? names[0] : names[1]}`;

  // The amount in the smaller unit. Amounts are whole quarters and every `per` is a multiple of 4, so this is whole
  const inSmall = (set) => Math.round(set.amount * pair(set.pair).per);
  const fact = (id) => `1 ${pair(id).big[0]} = ${withUnit(pair(id).per, pair(id).small)}`;

  function work(set) {
    const p = pair(set.pair);
    const small = inSmall(set);
    // With nothing to measure there is nothing to grow or shrink
    if (set.amount === 0) return { start: withUnit(0, set.fromSmall ? p.small : p.big), end: withUnit(0, set.fromSmall ? p.big : p.small), sum: `0 ${set.fromSmall ? "÷" : "×"} ${name(p.per)} = 0`, why: "Nothing to measure: 0 of either unit", endUnit: (set.fromSmall ? p.big : p.small)[1] };
    return set.fromSmall
      ? { start: withUnit(small, p.small), end: withUnit(set.amount, p.big), sum: `${name(small)} ÷ ${name(p.per)} = ${name(set.amount)}`, why: `Bigger unit, so fewer of them: ÷ ${name(p.per)}`, endUnit: p.big[1] }
      : { start: withUnit(set.amount, p.big), end: withUnit(small, p.small), sum: `${name(set.amount)} × ${name(p.per)} = ${name(small)}`, why: `Smaller unit, so more of them: × ${name(p.per)}`, endUnit: p.small[1] };
  }

  return { PAIRS, START, MAX, STEP, pair, name, withUnit, inSmall, fact, work };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.UnitConvert = unitConvertModel();
