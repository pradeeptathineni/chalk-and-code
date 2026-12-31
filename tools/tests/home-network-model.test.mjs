// tools/tests/home-network-model.test.mjs - tests for the home network: what each setting closes, what four outsiders reach, and what is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/home-network/model.js";
const N = globalThis.NetModel;
const folder = new URL("../../content/sims/home-network/", import.meta.url);
const reached = (plan, actor) => N.reach(plan, actor).rows.filter((row) => row.reached).map((row) => row.id);
const withSet = (plan, changes) => ({ ...plan, set: { ...plan.set, ...changes } });

test("the box as it arrives lets three of four outsiders onto everything, and the strongest setup keeps them to the gadgets", () => {
  assert.equal(N.covered(N.strongest()), 100);
  assert.equal(N.gaps(N.strongest()).length, 0);
  assert.deepEqual(N.tally(N.starter()), { reached: 21, of: 24, boxes: 3 });
  assert.deepEqual(N.tally(N.strongest()), { reached: 6, of: 24, boxes: 0 });
  assert.equal(N.covered(N.starter()), 33);
  const gaps = N.gaps(N.starter());
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i - 1].weight >= gaps[i].weight);
});
test("someone in range gets in by an open network, WEP, WPS, or a short passphrase, and by nothing else", () => {
  const strong = N.strongest();
  assert.equal(N.wayIn(strong), "");
  assert.deepEqual(reached(strong, "neighbor"), []);
  for (const change of [{ lock: "o" }, { lock: "w" }, { wps: "y" }, { phrase: "s" }]) {
    assert.notEqual(N.wayIn(withSet(strong, change)), "", JSON.stringify(change));
    assert.deepEqual(reached(withSet(strong, change), "neighbor"), ["laptop", "phone", "printer"]);
  }
  assert.equal(N.wayIn(withSet(strong, { lock: "2" })), "");
  // Once on the main network, the settings fall only to a manual sign-in or old software
  assert.equal(N.reach(withSet(strong, { phrase: "s" }), "neighbor").admin, false);
  assert.equal(N.reach(withSet(strong, { phrase: "s", admin: "d" }), "neighbor").admin, true);
  assert.equal(N.reach(withSet(strong, { phrase: "s", update: "n" }), "neighbor").admin, true);
});
test("a guest network walls visitors and gadgets off from the laptop and phones", () => {
  const strong = N.strongest();
  assert.deepEqual(reached(strong, "visitor"), ["tv", "camera", "plug"]);
  assert.deepEqual(reached(withSet(strong, { guest: "n" }), "visitor"), ["laptop", "phone", "printer", "tv", "camera", "plug"]);
  assert.deepEqual(reached(strong, "gadget"), ["tv", "camera", "plug"]);
  const left = { ...strong, guest: ["tv"] };
  assert.deepEqual(reached(left, "gadget"), ["laptop", "phone", "printer", "camera", "plug"]);
  assert.ok(N.gaps(left).some((gap) => gap.id === "place"));
  assert.equal(N.reach(strong, "visitor").admin, false);
  assert.equal(N.reach(strong, "visitor").personal, false);
});
test("from far away, only remote management and doors opened by gadgets let anyone in", () => {
  const strong = N.strongest();
  assert.deepEqual(reached(strong, "internet"), []);
  assert.deepEqual(reached(withSet(strong, { doors: "y" }), "internet"), ["tv", "camera", "plug"]);
  assert.equal(N.reach(withSet(strong, { remote: "y" }), "internet").admin, false);
  assert.equal(N.reach(withSet(strong, { remote: "y", admin: "d" }), "internet").admin, true);
  assert.equal(N.reach(withSet(strong, { remote: "y", update: "n" }), "internet").admin, true);
  assert.equal(N.reach(withSet(strong, { admin: "d", update: "n" }), "internet").admin, false);
});
test("every answer comes with a reason", () => {
  for (const plan of [N.first(), N.starter(), N.strongest()]) for (const actor of N.ACTORS) {
    const result = N.reach(plan, actor.id);
    assert.ok(result.why.length > 20 && result.adminWhy.length > 20, actor.id);
    for (const row of result.rows) assert.ok(row.say.length > 8);
  }
});
test("a plan survives being kept and read back, and anything else coming back is dropped whole", () => {
  for (const plan of [N.first(), N.starter(), N.strongest(), { ...N.strongest(), guest: ["camera"] }]) assert.deepEqual(N.unpack(N.pack(plan)), plan);
  assert.deepEqual(Object.keys(N.pack(N.starter())), ["set", "guest"]);
  assert.deepEqual(N.unpack({ set: "hunter2!", guest: "tv" }), N.starter());
  assert.deepEqual(N.unpack({ set: "c3lannny", guest: "laptop,tv,MyWifiPassw0rd,plug" }).guest, ["tv", "plug"]);
  assert.deepEqual(N.unpack({ set: 12345678 }), N.starter());
  assert.deepEqual(N.unpack(null), N.starter());
  assert.ok(N.words(N.starter()).length < 8000);
});
test("the tool has no box to type in: its only controls are lists to choose from, tick boxes, and buttons", () => {
  for (const name of ["index.html", "network.js"]) {
    const text = readFileSync(new URL(name, folder), "utf8");
    assert.doesNotMatch(text, /<input|<textarea|"textarea"|contenteditable|prompt\(/i, name);
    for (const found of text.matchAll(/h\("input", \{ type: "(\w+)"/g)) assert.equal(found[1], "checkbox");
    assert.equal((text.match(/"input"/g) ?? []).length, (text.match(/h\("input", \{ type: "checkbox"/g) ?? []).length);
  }
});
