// bracket-area/model.js - Brackets as a rectangle: the height is the number outside, the width is what is inside,
// and the area can be written with the brackets or without them.
// No drawing in here, so every number can be tested in Node (tools/tests/bracket-area-model.test.mjs).

function bracketAreaModel() {
  const START = { outside: 3, inside: 4, x: 5, takeAway: false };
  const START_FACTOR = { xs: 6, ones: 9, height: 3 };

  // 1x is written x
  const lots = (n) => (n === 1 ? "x" : `${n}x`);
  const sign = (set) => (set.takeAway ? "−" : "+");
  const withBrackets = (set) => `${set.outside}(x ${sign(set)} ${set.inside})`;
  const opened = (set) => `${lots(set.outside)} ${sign(set)} ${set.outside * set.inside}`;
  // The width of the whole rectangle. Taking away needs x to be the bigger number, or there is no rectangle to draw
  const width = (set) => (set.takeAway ? set.x - set.inside : set.x + set.inside);
  const drawable = (set) => width(set) > 0;
  // The area worked out both ways: the height times the whole width, and the two parts added or taken away
  function areas(set) {
    const [first, second] = [set.outside * set.x, set.outside * set.inside];
    return { first, second, whole: set.outside * width(set), parts: set.takeAway ? first - second : first + second };
  }
  const check = (set) => {
    const a = areas(set);
    return `${set.outside} × ${width(set)} = ${a.whole}, and ${a.first} ${sign(set)} ${a.second} = ${a.parts}`;
  };
  // The slip the lesson is about: the outside number reaches only the first part
  const slip = (set) => `${lots(set.outside)} ${sign(set)} ${set.inside}`;

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const expression = (set) => `${lots(set.xs)} + ${set.ones}`;
  // A height works when it divides both parts evenly. The greatest one that works leaves nothing more to take out
  function factor(set) {
    const [fitsX, fitsOnes] = [set.xs % set.height === 0, set.ones % set.height === 0];
    const fits = fitsX && fitsOnes;
    const greatest = gcd(set.xs, set.ones);
    const inside = fits ? `${lots(set.xs / set.height)} + ${set.ones / set.height}` : null;
    const written = !fits ? null : greatest === 1 ? expression(set) : `${set.height}(${inside})`;
    const say = !fits
      ? `${set.height} does not divide ${!fitsX && !fitsOnes ? `${set.xs} or ${set.ones}` : !fitsX ? `${set.xs}` : `${set.ones}`} evenly, so ${set.height} can't come out with whole numbers left inside.`
      : set.height === greatest
        ? greatest === 1
          ? `Only 1 divides both ${set.xs} and ${set.ones}, so there is nothing to take out.`
          : `${set.height} is the greatest number that divides both ${set.xs} and ${set.ones}. Nothing more can come out.`
        : `It works, but ${greatest / set.height} still divides both parts inside. Try a height of ${greatest}.`;
    return { fits, fitsX, fitsOnes, greatest, full: fits && set.height === greatest, inside, written, say, across: fits ? [lots(set.xs / set.height), `${set.ones / set.height}`] : null };
  }

  return { START, START_FACTOR, lots, withBrackets, opened, width, drawable, areas, check, slip, gcd, expression, factor };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.BracketArea = bracketAreaModel();
