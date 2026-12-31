// tools/tests/focus-block-model.test.mjs - tests for the focus block: the plan, the clock, and the kept log.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/focus-block/model.js";
const F = globalThis.FocusModel;
const folder = new URL("../../content/sims/focus-block/", import.meta.url);

test("a plan needs a task and a first step, and only takes the lengths and cues on offer", () => {
  assert.equal(F.missing(F.plan("", "x", "Right now", 10)), "Name the task.");
  assert.match(F.missing(F.plan("Essay", " ", "Right now", 10)), /first step/);
  const p = F.plan(" History essay. ", "Write the title: and three headings\n", "At noon", 99);
  assert.deepEqual(p, { task: "History essay", step: "Write the title, and three headings", cue: "Right now", minutes: 10 });
  assert.equal(F.missing(p), "");
  assert.equal(F.sentence(F.plan("Essay", "Open the book", "At 4:00", 15)), "At 4:00, I will open the book.");
  assert.equal(F.clean("x".repeat(300)).length, F.LONG);
});
test("the clock counts from real time and never past the block", () => {
  assert.equal(F.left(0, 0, 10), 600);
  assert.equal(F.left(0, 30500, 1), 30);
  assert.equal(F.left(0, 999999999, 25), 0);
  assert.equal(F.face(600), "10:00");
  assert.equal(F.face(65), "1:05");
  assert.equal(F.face(0), "0:00");
  assert.equal(F.spent(0, 7 * 60000 + 20000, 15), 7);
  assert.equal(F.spent(0, 99 * 60000, 15), 15);
});
test("a kept line comes back, and the log adds up", () => {
  const p = F.plan("Fractions homework", "Do question 1", "Right now", 15);
  const log = [F.line(1, p, 15, 3, "part"), F.line(2, p, 10, 1, "done"), F.line(3, p, 0, 0, "none")];
  assert.equal(log[1], "Block 2: 10 min on Fractions homework. First step: Do question 1. Drifted 1 time. Finished the step.");
  assert.deepEqual(F.cleanLog(log.join("\n")), log);
  assert.deepEqual(F.sum(log), { blocks: 3, minutes: 25, drifts: 4, finished: 1 });
});
test("anything else handed back is dropped, and the log stays within what the page keeps", () => {
  const good = F.line(1, F.plan("a", "b", "Right now", 10), 10, 0, "done");
  assert.deepEqual(F.cleanLog(`<script>\nBlock 1: 10 min on a. First step: b. Drifted 0 times. Won.\n${good}\nBlock x`), [good]);
  const long = F.plan("t".repeat(99), "s".repeat(99), "Right now", 25);
  const full = Array.from({ length: 40 }, (_, i) => F.line(i + 1, long, 25, 100, "part"));
  assert.equal(F.cleanLog(full.join("\n")).length, F.MOST);
  assert.ok(F.cleanLog(full.join("\n")).join("\n").length < 8000);
});
test("the page loads its files", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8");
  for (const piece of ["darkreader-lock", "data-stage", "focus.css", "focus.js", "model.js"]) assert.ok(page.includes(piece), piece);
});
