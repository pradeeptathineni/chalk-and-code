// tools/tests/safety-plan-model.test.mjs - tests for the safety plan: what it stores, what falls when one thing is taken, and how the drills end.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/safety-plan/model.js";
const P = globalThis.PlanModel;

// A plan with every thing on it, answered the weakest way or the strongest way
function full(strong) {
  const plan = P.blank();
  plan.people = ["Ada", "Ben"];
  for (const thing of P.THINGS) {
    P.add(plan, thing.id);
    const row = plan.things[thing.id];
    for (const field of P.fieldsOf(thing.id)) row.answers[field.id] = field.options[strong ? field.options.length - 1 : 0].id;
    row.who = strong ? "0" : "";
  }
  if (strong) { plan.rules = P.RULES.map((rule) => rule.id); plan.numbers = "f"; plan.first = "1"; plan.review = "2"; }
  return plan;
}

test("a plan survives being stored and read back", () => {
  for (const plan of [P.starter(), full(false), full(true)]) {
    plan.drills = { lake: 3, voice: 1 };
    assert.deepEqual(P.unpack(P.pack(plan)), plan);
    for (const value of Object.values(P.pack(plan))) assert.ok(String(value).length <= 200);
    assert.ok(Object.keys(P.pack(plan)).length <= 16);
    assert.ok(P.words(plan).length <= 8000);
  }
});
test("what comes back is checked piece by piece", () => {
  const plan = P.unpack({ home: "castle", people: "Ada|hunter2!|<b>Bo</b>|4111 1111 1111 1111", things: "email:3:kc0;bank:9:zz;nonsense:1:r;phone:2:yyy3", rules: "callback,drop table", bad: "f97", drills: "lake3,moon2,voice9" });
  assert.equal(plan.home, "family");
  assert.deepEqual(plan.people, ["Ada", "hunter", "bBob"]);
  assert.deepEqual(Object.keys(plan.things), ["email", "phone"]);
  assert.deepEqual(plan.things.email.answers, { signin: "k", recover: "c" });
  assert.deepEqual(plan.rules, ["callback"]);
  assert.equal(plan.first, "");
  assert.deepEqual(plan.drills, { lake: 3 });
  assert.deepEqual(P.unpack(null), P.blank());
  assert.deepEqual(P.unpack({ things: 7, people: {} }), P.blank());
});
test("a name can hold letters only, so no number or code fits in one", () => {
  assert.equal(P.cleanName("  Ana-María  O'Neil 12345 "), "Ana-María O'Neil");
  assert.equal(P.cleanName("pass=Tr0ub4dor&3"), "passTrubdor");
  assert.equal(P.cleanName("555-0142"), "");
  assert.equal(P.cleanName("Ada 4111-1111"), "Ada");
});
test("the weakest plan has the most gaps and the strongest has none", () => {
  assert.equal(P.gaps(full(true)).length, 0);
  assert.equal(P.covered(full(true)), 100);
  assert.equal(P.covered(full(false)), 0);
  const gaps = P.gaps(full(false));
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i - 1].size >= gaps[i].size);
  assert.equal(gaps[0].size, 9);
});
test("one reused password takes every account that shares it", () => {
  const plan = full(false);
  const chain = P.falls(plan, "shop");
  assert.deepEqual(chain.fallen.map((x) => x.id).sort(), ["bank", "email", "manager", "phonenum", "photos", "school", "shop", "social"]);
  assert.deepEqual(chain.held.sort(), ["computer", "phone", "router"]);
});
test("a taken email opens what has no second step, and stops at what has one", () => {
  const plan = full(true);
  plan.things.email.answers.signin = "u";
  plan.things.shop.answers.signin = "u";
  plan.things.social.answers.signin = "t";
  const chain = P.falls(plan, "email");
  assert.deepEqual(chain.fallen.map((x) => x.id), ["email", "shop"]);
  assert.ok(chain.held.includes("social") && chain.held.includes("bank") && chain.held.includes("manager"));
});
test("a moved phone number weakens text codes, and an unlocked phone opens what is signed in", () => {
  const plan = full(true);
  plan.things.social.answers.signin = "t";
  assert.deepEqual(P.falls(plan, "phonenum").weak.map((x) => x.id), ["social"]);
  assert.deepEqual(P.falls(plan, "phone").fallen.map((x) => x.id), ["phone"]);
  plan.things.phone.answers.lock = "n";
  const open = P.falls(plan, "phone").fallen.map((x) => x.id);
  assert.ok(open.includes("email") && open.includes("photos") && !open.includes("bank") && !open.includes("manager"));
});
test("an unlocked phone carries the codes with it, so only a passkey still holds", () => {
  const plan = full(true);
  plan.things.phone.answers.lock = "n";
  plan.things.email.answers.signin = "a";
  plan.things.bank.answers.signin = "t";
  const chain = P.falls(plan, "phone");
  assert.match(chain.fallen.find((x) => x.id === "bank").why, /its code comes to this phone/);
  assert.ok(chain.held.includes("manager") && chain.held.includes("phonenum"));
  plan.things.phone.answers.lock = "y";
  assert.deepEqual(P.falls(plan, "phone").fallen.map((x) => x.id), ["phone"]);
  assert.ok(P.falls(plan, "email").held.includes("bank"));
});
test("every drill has three choices with the right one first, and an ending for any plan", () => {
  assert.equal(P.SCENES.length, 6);
  for (const scene of P.SCENES) {
    assert.equal(scene.moves.length, 3);
    for (const move of scene.moves) { assert.equal(move.options.length, 3); assert.match(move.options[0][1], /^Right\./); }
    for (const plan of [P.blank(), P.starter(), full(false), full(true)]) {
      const end = scene.end(plan);
      assert.ok(end.length >= 1);
      for (const line of end) { assert.equal(typeof line.held, "boolean"); assert.ok(line.say.length > 10); assert.ok(line.id === "" || P.byId[line.id]); }
    }
    assert.ok(scene.end(full(true)).every((line) => line.held), scene.id);
    assert.ok(scene.end(full(false)).some((line) => !line.held), scene.id);
  }
});
test("nothing made up in a drill could be mistaken for a real company, site, or number", () => {
  const text = JSON.stringify(P.SCENES) + P.SCENES.map((scene) => scene.end.toString()).join("");
  assert.doesNotMatch(text, /https?:|www\.|\.com\b|\d{3}-\d{4}/);
});
