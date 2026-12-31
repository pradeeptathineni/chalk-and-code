// tools/tests/sure-or-not-model.test.mjs - tests for "Sure or not": fair rounds, sums that add up, and a kept log that takes nothing else.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/sure-or-not/model.js";
const S = globalThis.SureModel;
const folder = new URL("../../content/sims/sure-or-not/", import.meta.url);

test("the bank is half true and half false, with a reason for each and no statement twice", () => {
  assert.equal(S.BANK.filter((s) => s.truth).length, 18);
  assert.equal(S.BANK.filter((s) => !s.truth).length, 18);
  assert.equal(new Set(S.BANK.map((s) => s.words)).size, S.BANK.length);
  assert.ok(S.BANK.every((s) => s.why.length > 15 && s.words.endsWith(".")));
});
test("a round is six true and six false, never four the same in a row, and new statements come first", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const set = S.round(seed);
    assert.equal(set.length, 12);
    assert.equal(set.filter((s) => s.truth).length, 6);
    assert.equal(new Set(set.map((s) => s.id)).size, 12);
    assert.ok(set.every((s, i) => i < 3 || ![1, 2, 3].every((k) => set[i - k].truth === s.truth)));
    const next = S.round(seed + 1, set.map((s) => s.id));
    assert.equal(next.filter((s) => set.includes(s)).length, 0);
  }
});
test("the result counts each level and finds what was certain and wrong", () => {
  const ids = S.BANK.slice(0, 6).map((s) => s.id).concat(S.BANK.slice(18, 24).map((s) => s.id));
  const answers = ids.map((id, i) => ({ id, said: true, sure: [100, 75, 50][i % 3] }));
  const r = S.result(answers);
  assert.equal(r.right, 6);
  assert.equal(r.pct, 50);
  assert.equal(r.felt, 75);
  assert.equal(r.gap, 25);
  assert.deepEqual(r.levels.map((l) => [l.id, l.said, l.right]), [[50, 4, 2], [75, 4, 2], [100, 4, 2]]);
  assert.equal(r.sureWrong.length, 2);
  assert.ok(r.sureWrong.every((s) => s.truth === false));
  assert.match(S.verdict(r), /more sure than right/);
  assert.match(S.verdict(S.result(ids.map((id) => ({ id, said: S.BANK[id].truth, sure: 50 })))), /knew more than you felt/);
  assert.match(S.verdict(S.result(ids.map((id) => ({ id, said: S.BANK[id].truth, sure: 100 })))), /close/);
});
test("the kept log holds only lines the tool wrote, and at most twelve", () => {
  const r = S.result([{ id: 0, said: true, sure: 100 }]);
  const line = S.line(3, 8, r);
  assert.deepEqual(S.cleanLog(`${line}\n<script>\nRound x\n${line}`), [line, line]);
  assert.equal(S.cleanLog(Array.from({ length: 30 }, () => line).join("\n")).length, 12);
  assert.ok(Array.from({ length: 12 }, () => S.line(999, 12, r)).join("\n").length < 8000);
});
test("the page has no box to type in", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8") + readFileSync(new URL("sure.js", folder), "utf8");
  assert.ok(!/<input|"input"|textarea/.test(page));
  assert.ok(page.includes("darkreader-lock") && page.includes("data-stage") && page.includes("sure.css"));
});
