// tools/tests/mind-span-model.test.mjs - tests for "Hold it in mind": the digits give no pattern to lean on, the span rule is the one the lesson states, and scoring counts places.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/mind-span/model.js";
const S = globalThis.SpanModel;

test("plain digits have the asked length, the same for the same seed, and no repeat, run, or there-and-back", () => {
  for (let seed = 1; seed <= 500; seed++) for (const n of [3, 4, 7, 12]) {
    const d = S.digits(seed, n);
    assert.match(d, new RegExp(`^\\d{${n}}$`));
    assert.equal(d, S.digits(seed, n));
    for (let i = 1; i < n; i++) assert.notEqual(d[i], d[i - 1], d);
    for (let i = 0; i + 3 <= n; i++) assert.equal(d.indexOf(d.slice(i, i + 3)), i, d); // no group of three comes twice
    for (let i = 2; i < n; i++) { assert.notEqual(d[i], d[i - 2], d); const a = +d[i - 2], b = +d[i - 1], c = +d[i]; assert.ok(!(b - a === c - b && Math.abs(b - a) <= 2), d); }
  }
});
test("the twelve a learner knows are three different four-digit numbers from the list", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const k = S.known(seed);
    assert.equal(k.length, 3); assert.equal(new Set(k).size, 3); assert.equal(k.join("").length, S.TWELVE);
    assert.ok(k.every((x) => S.KNOWN.includes(x)));
  }
  assert.ok(S.KNOWN.every((x) => /^\d{4}$/.test(x))); assert.equal(new Set(S.KNOWN).size, S.KNOWN.length);
});
test("the span test starts at three, adds one for a right answer, and ends at the second miss in a row at one length", () => {
  let s = S.start();
  assert.equal(s.len, 3);
  s = S.step(s, true); assert.deepEqual([s.len, s.best, s.done], [4, 3, false]);
  s = S.step(s, false); assert.deepEqual([s.len, s.best, s.done], [4, 3, false]);
  s = S.step(s, true); assert.deepEqual([s.len, s.best, s.misses], [5, 4, 0]); // a miss is forgiven by a right answer at that length
  s = S.step(s, false); s = S.step(s, false); assert.deepEqual([s.best, s.done], [4, true]);
  assert.deepEqual(S.step(s, true), s); // nothing changes after the end
  const none = S.step(S.step(S.start(), false), false); assert.deepEqual([none.best, none.done], [0, true]);
  let all = S.start(); while (!all.done) all = S.step(all, true);
  assert.deepEqual([all.best, all.tries], [S.LONGEST, S.LONGEST - S.START + 1]);
});
test("the score counts digits in the right place only", () => {
  assert.equal(S.score("123456789012", "123456789012"), 12);
  assert.equal(S.score("1234", "2341"), 0);
  assert.equal(S.score("1234", "1243"), 2);
  assert.equal(S.score("1234", "12"), 2);
  assert.deepEqual(S.marks("1234", "1243"), [true, true, false, false]);
});
test("the words about a result say what the numbers show", () => {
  assert.match(S.spanSays(7), /held 7/); assert.match(S.spanSays(0), /Try again/); assert.match(S.spanSays(11), /group/);
  assert.match(S.twelveSays(5, 12), /three things in place of twelve/);
  assert.match(S.twelveSays(1, 2), /one thing to hold/); assert.doesNotMatch(S.twelveSays(1, 2), /three things/);
  assert.match(S.twelveSays(5, null), /both/); assert.match(S.twelveSays(9, 6), /unusual/); assert.match(S.twelveSays(12, 12), /grouped/);
});
test("kept lines come back only in the tool's own shape, and at most twelve", () => {
  const lines = [S.line(1, "span", 7), S.line(2, "plain", 5), S.line(3, "known", 12)];
  assert.deepEqual(S.cleanLog(lines.join("\n")), lines);
  assert.deepEqual(S.cleanLog("Round 1: span of 7 digits.\n<b>hello</b>\nRound 2: anything else."), ["Round 1: span of 7 digits."]);
  assert.equal(S.cleanLog(Array.from({ length: 30 }, (_, i) => S.line(i + 1, "span", 6)).join("\n")).length, S.MOST);
});
