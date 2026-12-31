// tools/tests/restore-test-model.test.mjs - tests for the restore test: what counts toward 3-2-1, what each bad day leaves, what only a test finds, and what is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/restore-test/model.js";
const R = globalThis.RestoreModel;
const folder = new URL("../../content/sims/restore-test/", import.meta.url);
const plan = (places, fixed = []) => ({ places, tested: [...fixed], fixed, ran: [] });
const got = (p, day) => Object.fromEntries(R.after(p, day).rows.map((row) => [row.file, row.untouched ? "same" : row.back ? `${row.from}${row.age}` : "lost"]));

test("a synced folder is a copy but never counts as a backup", () => {
  assert.deepEqual(R.rule(plan({ sync: 1 })), { copies: 1, kinds: 1, away: 0, ok: { copies: false, kinds: false, away: false }, sync: true });
  assert.deepEqual(R.rule(plan({ drawer: 7, cloud: 1 })).ok, { copies: true, kinds: true, away: true });
  assert.deepEqual(R.rule(plan({ plugged: 1, drawer: 7 })).ok, { copies: true, kinds: true, away: false });
});
test("the plan most homes start with loses the project to a mistake and everything to a scrambling program", () => {
  const start = R.starter();
  assert.deepEqual(got(start, "delete"), { photos: "same", project: "lost", budget: "same" });
  assert.deepEqual(got(start, "ransom"), { photos: "lost", project: "lost", budget: "lost" });
  assert.deepEqual(got(start, "rot"), { photos: "lost", project: "same", budget: "same" });
  assert.deepEqual(got(start, "fire"), { photos: "sync0", project: "sync0", budget: "sync0" });
  assert.deepEqual(R.total(start), { back: 13, of: 18, lost: 5, stale: 0 });
});
test("a daily backup with no old versions copies a three-day-old mistake over the good copy", () => {
  assert.equal(got(plan({ plugged: 1 }), "delete").project, "lost");
  assert.equal(got(plan({ plugged: 7 }), "delete").project, "plugged4");
  assert.equal(got(plan({ cloud: 1 }), "delete").project, "cloud4");
  assert.equal(got(plan({ cloud: 1 }, ["cloud"]), "rot").photos, "cloud15");
});
test("a fault stays hidden and does its harm until that place is tested and fixed", () => {
  const untested = plan({ drawer: 7, cloud: 1 });
  assert.equal(got(untested, "fire").photos, "lost");
  assert.equal(got(untested, "theft").photos, "drawer35");
  assert.equal(R.test(untested, "drawer").ok, false);
  assert.equal(R.test(untested, "cloud").ok, false);
  const fixed = plan({ drawer: 7, cloud: 1 }, ["drawer", "cloud"]);
  assert.equal(got(fixed, "fire").photos, "cloud1");
  assert.equal(got(fixed, "theft").photos, "cloud1");
  assert.equal(R.test(fixed, "drawer").ok, true);
  assert.match(R.test(fixed, "drawer").say, /4 days old/);
  assert.deepEqual(R.total(fixed), { back: 18, of: 18, lost: 0, stale: 15 });
  assert.match(R.test(plan({ sync: 1 }), "sync").say, /nothing older/);
});
test("what is attached to the laptop goes down with it", () => {
  assert.equal(got(plan({ plugged: 1 }), "ransom").budget, "lost");
  assert.equal(got(plan({ plugged: 1 }), "theft").budget, "lost");
  assert.equal(got(plan({ drawer: 7 }, ["drawer"]), "ransom").budget, "drawer4");
  assert.equal(got(plan({ away: 30 }), "fire").photos, "away20");
});
test("a plan survives being kept and read back, and what comes back is checked piece by piece", () => {
  const p = { places: { sync: 1, drawer: 7, cloud: 1 }, tested: ["drawer", "cloud"], fixed: ["drawer"], ran: ["delete", "fire"] };
  assert.deepEqual(R.unpack(R.pack(p)), p);
  for (const value of Object.values(R.pack(p))) assert.ok(value.length <= 200);
  assert.deepEqual(R.unpack({ places: "sync7,drawer7,vault1,away1,cloud99,hunter2", tested: "drawer,away,<b>", fixed: "sync,drawer,cloud", ran: "fire,4111111111111111" }), { places: { drawer: 7 }, tested: ["drawer"], fixed: ["drawer"], ran: ["fire"] });
  assert.deepEqual(R.unpack(null), R.blank());
  assert.deepEqual(R.unpack({ places: 12, tested: {} }), R.blank());
  assert.ok(R.words(p).length < 8000);
  assert.match(R.words(p), /never tested|restore tested/);
});
test("the tool has no box to type in", () => {
  for (const name of ["index.html", "restore.js"]) assert.doesNotMatch(readFileSync(new URL(name, folder), "utf8"), /<input|<textarea|"input"|"textarea"|contenteditable|prompt\(/i, name);
});
