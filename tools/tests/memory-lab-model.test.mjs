// tools/tests/memory-lab-model.test.mjs - tests for the memory lab: the model keeps to the findings its lesson states, and the lesson's numbers are its own.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/memory-lab/model.js";
const M = globalThis.MemoryModel;
const folder = new URL("../../content/sims/memory-lab/", import.meta.url);

test("a week after one sitting, the model keeps what the study in the lesson found", () => {
  // Roediger and Karpicke (2006): read twice 42%, read once and recalled 56%, a week later
  assert.equal(Math.round(100 * M.run([0.01], "reread").at(7)), 41);
  assert.equal(Math.round(100 * M.run([0.01], "quiz").at(7)), 56);
});
test("forgetting is fast at first and has a long tail", () => {
  assert.deepEqual(M.score([], "quiz", 7), { test: 30, later: 14 });
  const left = [1, 2, 7, 30, 365].map((t) => M.recall(M.FIRST, t));
  assert.ok(left[0] < 0.7 && left[1] > 0.45 && left[3] > 0.1 && left[4] > 0.03, String(left));
  assert.ok(1 - left[1] > left[1] - left[3], "more slips in the first two days than in the next four weeks");
});
test("cramming works for the next morning and loses more than half within a month", () => {
  for (const test of M.TESTS) for (const kind of ["quiz", "reread"]) {
    const s = M.score(M.PLANS.cram(test, 3), kind, test);
    assert.ok(s.test >= 80 && s.test <= 95, `${test} ${kind} ${s.test}`);
    assert.ok(s.later < s.test / 2, `${test} ${kind} ${s.later}`);
  }
  assert.deepEqual(M.score([6, 6, 6], "quiz", 7), { test: 94, later: 44 });
  assert.deepEqual(M.score([29, 29, 29], "quiz", 30), { test: 92, later: 37 });
});
test("the same three reviews spread out beat cramming on both days", () => {
  assert.deepEqual(M.score([1, 3, 6], "quiz", 7), { test: 99, later: 72 });
  assert.deepEqual(M.score([1, 3, 6], "reread", 7), { test: 94, later: 43 });
  assert.deepEqual(M.score([10, 19, 29], "quiz", 30), { test: 99, later: 75 });
  for (const test of M.TESTS) {
    const spread = M.score(M.PLANS.growing(test, 3), "quiz", test), cram = M.score(M.PLANS.cram(test, 3), "quiz", test);
    assert.ok(spread.test > cram.test && spread.later > cram.later + 25, String(test));
  }
});
test("repeats in one sitting add little after the first", () => {
  const one = M.run([6], "quiz").at(37), three = M.run([6, 6, 6], "quiz").at(37), spread = M.run([2, 4, 6], "quiz").at(37);
  assert.ok(three - one < 0.15 && spread - three > 0.25, `${one} ${three} ${spread}`);
});
test("a quiz beats reading again on the same days, mostly a month later", () => {
  for (const test of M.TESTS) for (const days of [M.PLANS.growing(test, 3), M.PLANS.growing(test, 4), M.PLANS.even(test, 3), M.best(test, 3, "quiz").days]) {
    const quiz = M.score(days, "quiz", test), reread = M.score(days, "reread", test);
    assert.ok(quiz.test >= reread.test && quiz.later > reread.later, `${test} ${days}`);
    assert.ok(quiz.later - reread.later > quiz.test - reread.test, `${test} ${days}`);
  }
});
test("reviews bunched at the start fade before a far test, and a far test wants longer gaps", () => {
  assert.deepEqual(M.score([1, 2, 3], "quiz", 30), { test: 73, later: 59 });
  assert.deepEqual(M.score([10], "quiz", 30), { test: 45, later: 30 });
  const near = M.best(7, 3, "quiz").days, far = M.best(30, 3, "quiz").days;
  assert.deepEqual(near, [1, 3, 6]);
  assert.deepEqual(far, [1, 6, 29]);
  assert.ok(far[1] - far[0] > near[1] - near[0]);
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
