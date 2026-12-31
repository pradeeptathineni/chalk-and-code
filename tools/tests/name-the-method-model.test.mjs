// tools/tests/name-the-method-model.test.mjs - tests for "Name the method": the two rounds are fair, and the comparison says what the numbers show.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/name-the-method/model.js";
const M = globalThis.MethodModel;
const folder = new URL("../../content/sims/name-the-method/", import.meta.url);

test("every round has four of each method, with no problem used twice and every blank filled", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const { blocked, mixed } = M.rounds(seed);
    for (const round of [blocked, mixed]) for (const m of M.METHODS) assert.equal(round.filter((p) => p.method === m.id).length, M.EACH);
    const starts = [...blocked, ...mixed].map((p) => p.words.replace(/\d+/g, "#"));
    assert.equal(new Set(starts).size, starts.length);
    assert.ok([...blocked, ...mixed].every((p) => !/[{}]/.test(p.words) && p.why.length > 10));
  }
});
test("the blocked round runs four of a kind at a time, and the mixed round never runs three", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const { blocked, mixed } = M.rounds(seed);
    for (let i = 0; i < blocked.length; i += M.EACH) assert.equal(new Set(blocked.slice(i, i + M.EACH).map((p) => p.method)).size, 1);
    assert.ok(mixed.every((p, i) => i < 2 || !(p.method === mixed[i - 1].method && p.method === mixed[i - 2].method)));
  }
});
test("a problem's words never name its method, and volume problems are the only ones with a third length", () => {
  for (const [method, list] of Object.entries(M.BANK)) for (const [words] of list) {
    assert.ok(!/\b(area|perimeter|volume)\b/i.test(words), words);
    assert.equal(words.includes("{c}"), method === "volume", words);
  }
});
test("the result adds up and the words under it follow the numbers", () => {
  const round = (right, ms) => M.sum(Array.from({ length: 12 }, (_, i) => ({ right: i < right, ms })));
  assert.deepEqual(round(11, 2540), { right: 11, of: 12, seconds: 2.5 });
  assert.match(M.verdict(round(12, 2000), round(10, 4000)), /took longer and had more misses/);
  assert.match(M.verdict(round(12, 2000), round(12, 4000)), /took longer for each problem/);
  assert.match(M.verdict(round(12, 2000), round(9, 2000)), /had more misses/);
  assert.match(M.verdict(round(12, 2000), round(12, 2100)), /as well mixed as in blocks/);
});
test("the page has no box to type in", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8") + readFileSync(new URL("method.js", folder), "utf8");
  assert.ok(!/<input|"input"|textarea/.test(page));
  assert.ok(page.includes("darkreader-lock") && page.includes("data-stage") && page.includes("method.css"));
});
