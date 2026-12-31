// share-bar/model.js - Share bar: an amount cut into equal parts, to find a fraction of it, or to find the whole
// amount when only some of the parts are known.
// No drawing in here, so every number can be tested in Node (tools/tests/share-bar-model.test.mjs).

function shareBarModel() {
  const START = { amount: 20, top: 3, bottom: 4 };
  const START_WHOLE = { known: 15, top: 3, bottom: 4 };

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  // n over d as a whole number, a fraction, or a mixed number, in lowest terms: 15/2 is "7 1/2"
  function mixed(n, d) {
    const g = gcd(n, d);
    const [top, bottom] = [n / g, d / g];
    if (bottom === 1) return `${top}`;
    const whole = Math.floor(top / bottom);
    return whole === 0 ? `${top}/${bottom}` : `${whole} ${top - whole * bottom}/${bottom}`;
  }
  const parts = (n) => (n === 1 ? "1 part" : `${n} parts`);
  // The top can't be more than the bottom here: the shaded parts are some of the bar
  const tidy = (set) => ({ ...set, top: Math.min(set.top, set.bottom) });

  // Forwards: share the amount into equal parts, then take some of them
  function of(raw) {
    const set = tidy(raw);
    const one = mixed(set.amount, set.bottom);
    const taken = mixed(set.amount * set.top, set.bottom);
    return {
      ...set, one, taken, whole: `${set.amount}`,
      share: `${set.amount} ÷ ${set.bottom} = ${one}`,
      count: `${set.top} × ${one} = ${taken}`,
      say: `${set.top}/${set.bottom} of ${set.amount} is ${taken}`,
    };
  }
  // Backwards: the shaded parts are known, so share that into the top number of parts, then count all the parts
  function whole(raw) {
    const set = tidy(raw);
    const one = mixed(set.known, set.top);
    const all = mixed(set.known * set.bottom, set.top);
    return {
      ...set, one, taken: `${set.known}`, whole: all,
      share: `${set.known} ÷ ${set.top} = ${one}`,
      count: `${set.bottom} × ${one} = ${all}`,
      say: `${set.top}/${set.bottom} of ${all} is ${set.known}`,
    };
  }
  return { START, START_WHOLE, gcd, mixed, parts, tidy, of, whole };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ShareBar = shareBarModel();
