// chance-bag/model.js - Counters drawn from a bag: the chance of two draws in a row, and what a handful
// says about a whole bag. No drawing in here, so every number can be tested in Node (tools/tests/chance-bag-model.test.mjs).
//
// What the model leaves out: every counter is as likely to be drawn as any other. A real bag has to be shaken
// for that to hold.

function chanceBagModel() {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // A fraction in simplest form, with its value
  function frac(top, bottom) {
    const g = gcd(top, bottom) || 1;
    return { top: top / g, bottom: bottom / g, value: bottom ? top / bottom : 0 };
  }
  const show = (f) => (f.top === 0 ? "0" : f.bottom === 1 ? String(f.top) : `${f.top}/${f.bottom}`);

  // Two draws from a bag of `red` and `blue` counters. `back` says whether the first counter goes back in.
  // first: the chance of each color on the first draw. second: the chance of each color on the second draw,
  // given the first. ends: the four results, each with the two fractions multiplied along its path.
  function tree(red, blue, back) {
    const all = red + blue;
    const left = back ? all : all - 1;
    const first = { R: { top: red, bottom: all }, B: { top: blue, bottom: all } };
    const second = {
      R: { R: { top: back ? red : red - 1, bottom: left }, B: { top: blue, bottom: left } },
      B: { R: { top: red, bottom: left }, B: { top: back ? blue : blue - 1, bottom: left } },
    };
    const ends = {};
    for (const a of "RB")
      for (const b of "RB") {
        const top = first[a].top * second[a][b].top;
        const bottom = first[a].bottom * second[a][b].bottom;
        ends[a + b] = { top, bottom, value: bottom ? top / bottom : 0 };
      }
    return { first, second, ends };
  }

  // The chance of any of the picked results, such as ["RB", "BR"] for one of each: their chances added
  function chance(t, picked) {
    const bottom = t.ends.RR.bottom;
    const top = picked.reduce((sum, key) => sum + t.ends[key].top, 0);
    return frac(top, bottom);
  }

  // A stream of numbers from 0 up to 1 that is the same every time for the same seed, so a test can repeat a run
  function stream(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // One go at two draws: "RR", "RB", "BR", or "BB"
  function draw(red, blue, back, rand = Math.random) {
    const a = rand() * (red + blue) < red ? "R" : "B";
    const r = back ? red : red - (a === "R" ? 1 : 0);
    const b = back ? blue : blue - (a === "B" ? 1 : 0);
    return a + (rand() * (r + b) < r ? "R" : "B");
  }
  // Many goes, counted by result
  function run(red, blue, back, goes, rand = Math.random) {
    const counts = { RR: 0, RB: 0, BR: 0, BB: 0 };
    for (let i = 0; i < goes; i++) counts[draw(red, blue, back, rand)]++;
    return counts;
  }

  // Big bags whose share of red the learner has to estimate. Each holds 200 counters.
  const bags = [
    { name: "Mystery bag 1", all: 200, red: 70 },
    { name: "Mystery bag 2", all: 200, red: 124 },
    { name: "Mystery bag 3", all: 200, red: 36 },
  ];
  // A handful of `size` counters taken out together (none goes back until the count is done): how many are red
  function sample(bag, size, rand = Math.random) {
    let red = bag.red;
    let all = bag.all;
    let got = 0;
    for (let i = 0; i < Math.min(size, bag.all); i++) {
      if (rand() * all < red) {
        got++;
        red--;
      }
      all--;
    }
    return got;
  }
  // A share as a whole percent
  const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);
  // The lowest and highest of a list of percents, and the gap between them
  function range(list) {
    if (!list.length) return { low: 0, high: 0, wide: 0 };
    const low = Math.min(...list);
    const high = Math.max(...list);
    return { low, high, wide: high - low };
  }
  // How far a typical handful's percent sits from the bag's true percent (the standard deviation, for the test and
  // the lesson's rule that four times the handful halves the wobble)
  function wobble(bag, size) {
    const p = bag.red / bag.all;
    const shrink = (bag.all - size) / (bag.all - 1);
    return 100 * Math.sqrt(((p * (1 - p)) / size) * shrink);
  }

  return { frac, show, tree, chance, stream, draw, run, bags, sample, percent, range, wobble };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ChanceBag = chanceBagModel();
