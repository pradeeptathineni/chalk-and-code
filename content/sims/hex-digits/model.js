// hex-digits/model.js - A byte as two hexadecimal digits, and a screen color as three bytes. No drawing in here,
// so every number can be tested in Node (tools/tests/hex-digits-model.test.mjs).
//
// What the model leaves out: a real screen's red, green, and blue lights are not equally bright to the eye, so two
// colors with the same total can look lighter or darker than each other.

function hexDigitsModel() {
  const DIGITS = "0123456789ABCDEF";
  // One hexadecimal digit for a number from 0 to 15, and back
  const digit = (n) => DIGITS[n];
  const value = (d) => DIGITS.indexOf(String(d).toUpperCase());
  // The four bits of a number from 0 to 15, as a string such as "1010"
  const nibble = (n) => n.toString(2).padStart(4, "0");
  // A byte (0 to 255) as two hexadecimal digits, as eight bits, and split into its two halves
  const hex = (byte) => digit(byte >> 4) + digit(byte & 15);
  const bits = (byte) => byte.toString(2).padStart(8, "0");
  const halves = (byte) => ({ high: byte >> 4, low: byte & 15 });
  // Two hexadecimal digits back to a number: the left digit counts sixteens
  const fromHex = (pair) => value(pair[0]) * 16 + value(pair[1]);
  // Flip one bit of a byte. Place 7 is the leftmost bit and place 0 the rightmost.
  const flip = (byte, place) => byte ^ (1 << place);
  // One more or one less, going around at the ends as a counter does
  const step = (byte, by) => (byte + by + 256) & 255;
  // The sum a learner checks a conversion with, such as "10 × 16 + 6 = 166"
  const sum = (byte) => `${byte >> 4} × 16 + ${byte & 15} = ${byte}`;
  // The sixteen digits beside their bits, for the lookup table
  const table = DIGITS.split("").map((d, n) => ({ digit: d, bits: nibble(n), value: n }));

  // Targets for the learner to make, the same list every time so a lesson can name the first
  const targets = [0x3e, 0xa5, 0x7f, 0xc0, 0x1b, 0xd9, 0x48, 0xf6];

  // A screen color: red, green, and blue, each a byte
  const code = (r, g, b) => `#${hex(r)}${hex(g)}${hex(b)}`;
  const parse = (text) => ({ r: fromHex(text.slice(1, 3)), g: fromHex(text.slice(3, 5)), b: fromHex(text.slice(5, 7)) });
  // The six digits of a code as numbers, and a code with one digit moved up or down (it stops at 0 and F)
  const digits = (text) => text.slice(1).split("").map(value);
  function nudge(text, place, by) {
    const d = digits(text);
    d[place] = Math.max(0, Math.min(15, d[place] + by));
    return `#${d.map(digit).join("")}`;
  }
  // How many colors three bytes can name
  const colors = 256 * 256 * 256;
  // Colors to match by eye, each channel a multiple of 33 in hexadecimal so the big digit does most of the work
  const mysteries = ["#FF9900", "#3366CC", "#00CC66", "#990099", "#CCCCCC", "#663300"];
  // For each channel, whether the learner's color is too low, too high, or a match
  function compare(mine, theirs) {
    const [a, b] = [parse(mine), parse(theirs)];
    const say = (x, y) => (x < y ? "too low" : x > y ? "too high" : "a match");
    return { r: say(a.r, b.r), g: say(a.g, b.g), b: say(a.b, b.b), same: mine === theirs };
  }

  return { digit, value, nibble, hex, bits, halves, fromHex, flip, step, sum, table, targets, code, parse, digits, nudge, colors, mysteries, compare };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.HexDigits = hexDigitsModel();
