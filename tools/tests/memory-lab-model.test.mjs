// tools/tests/memory-lab-model.test.mjs - tests for the memory lab: the model keeps to the findings its lesson states, and the lesson's numbers are its own.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/memory-lab/model.js";
const M = globalThis.MemoryModel;
const folder = new URL("../../content/sims/memory-lab/", import.meta.url);

test("with no review almost nothing is left by test day", () => {
  assert.deepEqual(M.score([], "quiz", 7), { test: 3, later: 0 });
});
test("cramming works for the next morning and is gone a month later", () => {
  for (const test of M.TESTS) for (const kind of ["quiz", "reread"]) {
    const s = M.score(M.PLANS.cram(test, 3), kind, test);
    assert.ok(s.test >= 70 && s.test <= 85, `${test} ${kind} ${s.test}`);
    assert.equal(s.later, 0);
  }
  assert.deepEqual(M.score([6, 6, 6], "quiz", 7), { test: 81, later: 0 });
});
test("the same three reviews spread out beat cramming on both days", () => {
  assert.deepEqual(M.score([1, 3, 6], "quiz", 7), { test: 98, later: 48 });
  assert.deepEqual(M.score([1, 3, 6], "reread", 7), { test: 95, later: 20 });
  for (const test of M.TESTS) {
    const spread = M.score(M.PLANS.growing(test, 3), "quiz", test), cram = M.score(M.PLANS.cram(test, 3), "quiz", test);
    assert.ok(spread.test > cram.test && spread.later > cram.later + 40, String(test));
  }
});
test("a quiz beats reading again on the same days, mostly a month later", () => {
  for (const test of M.TESTS) for (const days of [M.PLANS.growing(test, 3), M.PLANS.growing(test, 4), M.best(test, 3, "quiz").days]) {
    const quiz = M.score(days, "quiz", test), reread = M.score(days, "reread", test);
    assert.ok(quiz.test >= reread.test && quiz.later > reread.later, `${test} ${days}`);
    assert.ok(quiz.later - reread.later > quiz.test - reread.test, `${test} ${days}`);
  }
});
test("a far test wants longer gaps, and a first review that waits too long is learning it again", () => {
  const near = M.best(7, 3, "quiz").days, far = M.best(30, 3, "quiz").days;
  assert.deepEqual(near, [1, 4, 6]);
  assert.deepEqual(far, [2, 9, 29]);
  assert.ok(far[1] - far[0] > near[1] - near[0]);
  assert.ok(far[0] <= 2 && near[0] <= 2);
  assert.deepEqual(M.score([10, 19, 29], "quiz", 30), { test: 61, later: 0 });
  assert.deepEqual(M.score([4, 12, 29], "quiz", 30), { test: 99, later: 76 });
});
test("the ready plans stay inside the days before the test, in order", () => {
  for (const test of M.TESTS) for (const n of [1, 2, 3, 4]) for (const name of Object.keys(M.PLANS)) {
    const days = M.PLANS[name](test, n);
    assert.equal(days.length, n);
    assert.ok(days.every((d, i) => d >= 1 && d < test && (i === 0 || d >= days[i - 1])), `${name} ${test} ${n} ${days}`);
  }
});
test("settings from the address are cleaned", () => {
  assert.deepEqual(M.clean({ test: "99", kind: "<b>", days: "0,3,x,40,5" }), { test: 7, kind: "quiz", days: [3, 5] });
  assert.deepEqual(M.clean({ test: "30", kind: "reread", days: "2,9,29,1,1,1" }), { test: 30, kind: "reread", days: [2, 9, 29, 1] });
  assert.deepEqual(M.clean({}).days, [6, 6, 6]);
});
test("the page has no box to type in", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8") + readFileSync(new URL("lab.js", folder), "utf8");
  assert.ok(!/<input|"input"|textarea/.test(page));
  assert.ok(page.includes("darkreader-lock") && page.includes("data-stage"));
});
