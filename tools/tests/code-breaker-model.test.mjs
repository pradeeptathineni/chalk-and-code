// tools/tests/code-breaker-model.test.mjs - tests for the code breaker: shift and swapped-letter codes, what counting finds, and every number the lesson quotes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/code-breaker/model.js";
const M = globalThis.CodeModel;
const folder = new URL("../../content/sims/code-breaker/", import.meta.url);
const coded = (n) => M.shift(M.NOTES[n].plain, M.NOTES[n].key);

test("a shift code locks and unlocks, wraps past Z, and leaves other marks alone", () => {
  assert.equal(M.shift("ZOO, A-Z!", 3), "CRR, D-C!");
  for (const { plain, key } of M.NOTES) for (let k = 0; k < 26; k++) assert.equal(M.shift(M.shift(plain, k), -k), plain);
  assert.equal(M.shift(M.shift("NOTE", 3), 5), M.shift("NOTE", 8));
  assert.equal(M.ORDER.slice(0, 12), "ETAOINSHRDLC");
});
test("counting the commonest letter breaks the long notes at once and the short ones in a few tries", () => {
  // The lesson quotes these: letters in each note, its commonest letter, and how many guesses E, T, A, O... takes
  const facts = M.NOTES.map((note, n) => [M.total(M.counts(note.plain)), M.ranked(note.plain)[0], M.triesNeeded(coded(n), note.key)]);
  assert.deepEqual(facts, [[78, "E", 1], [90, "E", 1], [28, "A", 3], [83, "E", 1], [44, "O", 4], [113, "E", 1]]);
  assert.equal(M.counts(M.NOTES[0].plain)[4], 19);
  assert.equal(M.counts(M.NOTES[2].plain)[0], 12);
  // Pressing the tallest bar of note 1 says "L is really E", which is key 7
  assert.equal(M.ranked(coded(0))[0], "L");
  assert.equal(M.guesses(coded(0))[0], 7);
});
test("fitting the whole chart finds every key, and only the right key reads as the note", () => {
  M.NOTES.forEach((note, n) => {
    assert.equal(M.bestFit(coded(n)), note.key, `note ${n + 1}`);
    for (let k = 0; k < 26; k++) assert.equal(M.shift(coded(n), -k) === note.plain, k === note.key);
  });
});
test("with a key as long as the note the counts go flat and no slide reads", () => {
  const plain = M.NOTES[5].plain, locked = M.longKey(plain), count = M.counts(locked);
  assert.equal(M.total(count), 113);
  // Plain English piles 27 of the 113 letters on E; here no letter gets more than 8
  assert.equal(Math.max(...M.counts(plain)), 27);
  assert.equal(Math.max(...count), 8);
  for (let k = 0; k < 26; k++) assert.notEqual(M.shift(locked, -k), plain);
  assert.equal(locked.replace(/[A-Z]/g, "x"), plain.replace(/[A-Z]/g, "x"));
});
test("each swapped-letter note uses a scrambled alphabet with no letter left in place, and unlocks", () => {
  M.PUZZLES.forEach((_, n) => {
    const z = M.puzzle(n);
    assert.equal([...z.alphabet].sort().join(""), M.LETTERS.join(""));
    assert.ok([...z.alphabet].every((ch, i) => ch !== M.LETTERS[i]));
    assert.equal(M.reading(z.cipher, z.answer), z.plain);
    assert.deepEqual(M.mark(z.cipher, z.answer, z.answer), { need: 20, placed: 20, right: 20, solved: true });
    assert.equal(M.mark(z.cipher, z.answer, {}).solved, false);
  });
  assert.equal(M.scrambles(), 403291461126605635584000000n);
});
test("the clues a code breaker uses are there, and they point the right way", () => {
  const facts = M.PUZZLES.map((_, n) => {
    const z = M.puzzle(n), clue = M.clues(z.cipher);
    // The commonest three-letter word is THE in all three, and every one-letter word is A or I
    assert.equal(M.reading(clue.three.word, z.answer), "THE");
    for (const one of clue.ones) assert.match(z.answer[one], /^[AI]$/);
    for (const pair of clue.doubles) assert.match(z.answer[pair[0]], /^[LOE]$/);
    return [M.total(M.counts(z.plain)), z.answer[M.ranked(z.cipher)[0]], clue.three.times];
  });
  // Note 1's commonest letter is T, not E: the lesson uses that
  assert.deepEqual(facts, [[128, "T", 4], [136, "E", 6], [147, "E", 4]]);
});
test("giving a letter away always gives a right one, commonest first, until the note is read", () => {
  const z = M.puzzle(0), guess = { [M.ranked(z.cipher)[0]]: "E" };
  let given = 0;
  for (let ch = M.nextHint(z.cipher, z.answer, guess); ch; ch = M.nextHint(z.cipher, z.answer, guess)) { guess[ch] = z.answer[ch]; given++; }
  assert.equal(given, 20);
  assert.equal(M.mark(z.cipher, z.answer, guess).solved, true);
});
test("the page has no box to type in, and the model has no place for a secret", () => {
  for (const name of ["index.html", "break.js", "model.js"]) {
    const text = readFileSync(new URL(name, folder), "utf8");
    assert.doesNotMatch(text, /<input|<textarea|contenteditable|"input"|"textarea"|localStorage|sessionStorage|fetch\(/, name);
  }
});
