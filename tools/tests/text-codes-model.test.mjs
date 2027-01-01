// Checks on text as numbers: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/text-codes/model.js";

const T = globalThis.TextCodesModel;

test("UTF-8 bytes match the ones the platform's own encoder makes, across every length", () => {
  const codes = [0, 65, 127, 128, 233, 2047, 2048, 8364, 65535, 65536, 128578, 0x10ffff];
  for (let c = 0; c < 0x11000; c += 97) if (c < 0xd800 || c > 0xdfff) codes.push(c);
  for (const code of codes) assert.deepEqual(T.bytes(code), [...new TextEncoder().encode(String.fromCodePoint(code))], `U+${code.toString(16)}`);
});

test("the numbers the lesson quotes", () => {
  assert.deepEqual(T.rows("Hi!").map((r) => r.code), [72, 105, 33]);
  assert.deepEqual(T.rows("Aa 7").map((r) => r.code), [65, 97, 32, 55]);
  const e = T.rows("é€🙂");
  assert.deepEqual(e.map((r) => r.code), [233, 8364, 128578]);
  assert.deepEqual(e.map((r) => r.bytes.length), [2, 3, 4]);
  assert.deepEqual(e[0].bytes.map((b) => T.hex(b)), ["C3", "A9"]);
  assert.equal(T.rows("café €").reduce((n, r) => n + r.bytes.length, 0), 9);
  assert.equal(T.rows("ok 🙂").length, 4);
});
