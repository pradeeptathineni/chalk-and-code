// tools/tests/claim-check-model.test.mjs - tests for the claim check: every post can be settled by a check, the verdicts are spread, and the chart's numbers are the lesson's.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/claim-check/model.js";
const C = globalThis.ClaimModel;
const folder = new URL("../../content/sims/claim-check/", import.meta.url);

test("eight posts, every verdict used, and only one of them is fine to share", () => {
  assert.equal(C.POSTS.length, 8);
  const tally = {};
  for (const post of C.POSTS) tally[post.verdict] = (tally[post.verdict] || 0) + 1;
  assert.deepEqual(tally, { twisted: 3, holds: 1, made: 3, unknown: 1 });
  assert.deepEqual(C.VERDICTS.filter((v) => v.share).map((v) => v.id), ["holds"]);
});
test("every post has a finding for all four checks, and at least one check that settles it", () => {
  const settlers = new Set();
  for (const post of C.POSTS) {
    for (const check of C.CHECKS) assert.ok(post.finds[check.id].length > 15, `${post.id} ${check.id}`);
    assert.ok(post.settles.length >= 1 && post.settles.every((id) => post.finds[id].length > 30), post.id);
    post.settles.forEach((id) => settlers.add(id));
    assert.ok(post.why.length > 80, post.id);
  }
  // Each of the four checks is the one that matters for some post
  assert.deepEqual([...settlers].sort(), ["first", "others", "picture", "source"]);
});
test("the verdict is judged, the settling check is named when it was skipped, and sharing is only for what holds", () => {
  for (const post of C.POSTS) for (const v of C.VERDICTS) {
    const skipped = C.CHECKS.map((c) => c.id).filter((id) => !post.settles.includes(id)).slice(0, 1);
    const out = C.judge(post, v.id, skipped);
    assert.equal(out.right, v.id === post.verdict);
    assert.equal(out.hit, false);
    assert.ok(out.lines.some((line) => line.startsWith("The check that settles it")));
    assert.equal(out.lines.at(-1), post.verdict === "holds" ? "Fine to share." : "Don't share it.");
    assert.equal(C.judge(post, v.id, post.settles).lines.some((line) => line.startsWith("The check that settles it")), false);
  }
});
test("the chart's numbers: 11 more thefts, about 2 in 100, and a cut scale that makes the bar look nearly twice as tall", () => {
  assert.equal(503 - 492, 11);
  assert.equal(Math.round((11 / 492) * 100), 2);
  const [a, b] = C.bars(480), [c, d] = C.bars(0);
  assert.deepEqual([a, b, c, d], [40, 77, 96, 99]);
  assert.ok(b / a > 1.9 && d / c < 1.04);
  assert.match(C.byId.chart.finds.first, /492 bike thefts last year and 503 this year\. That is 11 more, about 2 in every 100/);
});
test("the score counts judged posts", () => {
  assert.deepEqual(C.score({}), { done: 0, right: 0, of: 8 });
  assert.deepEqual(C.score({ flood: true, quote: false, water: true }), { done: 3, right: 2, of: 8 });
});
test("nothing is real: sites end in .example, and the page has no box to type in", () => {
  const model = readFileSync(new URL("model.js", folder), "utf8");
  for (const site of model.match(/[a-z0-9-]+\.(com|org|net|gov|example|test)\b/g) || []) assert.match(site, /\.(example|test)$/, site);
  assert.doesNotMatch(model, /\d{3}-\d{3}-\d{4}|https?:\/\//);
  for (const name of ["index.html", "claim.js", "model.js"]) {
    const text = readFileSync(new URL(name, folder), "utf8");
    assert.doesNotMatch(text, /<input|<textarea|contenteditable|"input"|"textarea"|localStorage|sessionStorage|fetch\(/, name);
  }
});
