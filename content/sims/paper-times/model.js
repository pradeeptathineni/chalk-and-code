// paper-times/model.js - A whole number multiplied on paper: by one digit with every carry, and by a two-digit number
// in two rows, one for the ones digit and one for the tens digit, added at the end.
// No drawing in here, so every number can be tested in Node (tools/tests/paper-times-model.test.mjs).

function paperTimesModel() {
  const START = { hundreds: 3, rest: 47, by: 6 };
  const START_TWO = { hundreds: 2, rest: 36, tens: 2, ones: 4, noZero: false };
  const COLUMNS = ["10,000", "1,000", "100", "10", "1"];
  const NAMES = ["ten thousands", "thousands", "hundreds", "tens", "ones"];

  const amount = (hundreds, rest) => hundreds * 100 + rest;
  // The five digits of a number, ten thousands first
  const digits = (count) => [10000, 1000, 100, 10, 1].map((size) => Math.floor(count / size) % 10);
  // As a person writes it, with a comma before the last three digits: 2,082
  function name(count) {
    const text = String(count);
    return text.length > 3 ? `${text.slice(0, -3)},${text.slice(-3)}` : text;
  }

  // A number times one digit, column by column from the right. carried[i] is what was carried into column i,
  // and steps says each column's sum in words
  function byDigit(top, digit) {
    const d = digits(top);
    const carried = [0, 0, 0, 0, 0];
    const steps = [];
    const first = Math.max(0, Math.min(4, d.findIndex((x) => x > 0) < 0 ? 4 : d.findIndex((x) => x > 0)));
    let carry = 0;
    for (let i = 4; i >= first; i--) {
      const made = d[i] * digit + carry;
      steps.push({ column: i, sum: `${d[i]} × ${digit}${carry ? ` + ${carry}` : ""} = ${made}`, made, write: made % 10, carry: Math.floor(made / 10) });
      carry = Math.floor(made / 10);
      if (carry && i > 0) carried[i - 1] = carry;
    }
    return { total: top * digit, carried, steps };
  }

  // The same product as parts of a rectangle: 347 × 6 = 1,800 + 240 + 42
  function parts(top, digit) {
    const d = digits(top);
    const list = [];
    d.forEach((x, i) => x > 0 && list.push(x * 10 ** (4 - i) * digit));
    return list;
  }
  const partsLine = (top, digit) => (parts(top, digit).length ? `${parts(top, digit).map(name).join(" + ")} = ${name(top * digit)}` : "0");

  // A number times a two-digit number, in two rows. The second row is the number times the tens digit, so it counts
  // tens: it ends in a 0. Leaving that 0 out is the usual slip, and wrong shows what that gives
  function byTwo(top, tens, ones) {
    const by = tens * 10 + ones;
    const [rowOnes, rowTens] = [top * ones, top * tens * 10];
    return { by, rowOnes, rowTens, total: rowOnes + rowTens, slipRow: top * tens, slipTotal: rowOnes + top * tens };
  }

  // Rounded first, to see whether the answer is the right size: the top number to its first digit, and so is a two-digit multiplier
  function leading(count) {
    if (count < 10) return count;
    const size = 10 ** (String(count).length - 1);
    return Math.round(count / size) * size;
  }
  const estimate = (top, by) => `${name(leading(top))} × ${name(leading(by))} = ${name(leading(top) * leading(by))}`;

  return { START, START_TWO, COLUMNS, NAMES, amount, digits, name, byDigit, parts, partsLine, byTwo, leading, estimate };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.PaperTimes = paperTimesModel();
