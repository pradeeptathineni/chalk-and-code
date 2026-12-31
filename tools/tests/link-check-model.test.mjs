// tools/tests/link-check-model.test.mjs - tests for the link check: how an address splits, which trick each message plays, and what is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/link-check/model.js";
const L = globalThis.LinkModel;
const folder = new URL("../../content/sims/link-check/", import.meta.url);

test("an address splits into pieces that join back into the address, with exactly one site", () => {
  const all = [...L.MESSAGES.map((m) => m.goes), ...Array.from({ length: 300 }, (_, i) => L.make(i + 1).address)];
  for (const address of all) {
    const list = L.parts(address);
    assert.equal(list.map((p) => p.text).join(""), address);
    assert.equal(list.filter((p) => p.kind === "site").length, 1);
  }
  assert.deepEqual(L.parts("https://lakebank.example@login-desk.example/reset?x=1").map((p) => p.kind), ["scheme", "user", "site", "path"]);
  assert.deepEqual(L.parts("https://news.mapleschool.example/january").map((p) => p.text), ["https://", "news.", "mapleschool.example", "/january"]);
  assert.deepEqual(L.senderParts("alerts@lakebank.example.mail-desk.example").map((p) => p.text), ["alerts@", "lakebank.example.", "mail-desk.example"]);
});
test("each trick is told apart from the others", () => {
  const real = "lakebank.example";
  const cases = { "https://lakebank.example/a": "same", "https://my.lakebank.example/a": "own-sub", "https://lakebank.example.pay-desk.example/a": "sub", "https://pay-desk.example/lakebank/a": "path",
    "https://lakebank.example@pay-desk.example/a": "user", "https://1akebank.example/a": "lookalike", "https://lakebnak.example": "lookalike", "https://lakebannk.example": "lookalike",
    "https://lakebank-help.example": "extra", "https://help-lakebank.example": "extra", "https://lakebank.test/a": "ending", "https://pay-desk.example/a": "other", "https://short.example/q7Lk": "short" };
  for (const [address, trick] of Object.entries(cases)) assert.equal(L.classify(address, real).trick, trick, address);
  assert.equal(L.classify("priya.lakebank@pinemail.example", real, true).trick, "box");
  assert.equal(L.classify("it-help@rnapleschool.example", "mapleschool.example", true).trick, "lookalike");
  assert.equal(L.classify("statements@mail.lakebank.example", real, true).ok, true);
});
test("the inbox has real, fake, and can't-tell messages, and every reason names the right site", () => {
  const verdicts = Object.fromEntries(L.MESSAGES.map((m) => [m.id, L.judge(m).verdict]));
  assert.deepEqual(verdicts, { a: "fake", b: "real", c: "fake", d: "fake", e: "real", f: "unsure", g: "fake", h: "real", i: "fake", j: "real", k: "fake", l: "fake" });
  const tricks = new Set(L.MESSAGES.flatMap((m) => L.judge(m).lines.map((line) => line.trick)));
  for (const trick of ["sub", "path", "user", "box", "lookalike", "extra", "ending", "short", "own-sub", "same", "words"]) assert.ok(tricks.has(trick), trick);
  for (const m of L.MESSAGES) {
    assert.equal(m.kind === "email", Boolean(m.sender), m.id);
    for (const line of L.judge(m).lines) { assert.ok(line.say.length > 20); assert.doesNotMatch(line.say, /[{}]/); }
  }
  // A link whose words name one site and go to another is always called out
  assert.ok(L.judge(L.messageById.g).lines.some((line) => line.about === "words"));
  assert.ok(!L.judge(L.messageById.h).lines.some((line) => line.about === "words"));
});
test("quick practice makes every kind of address, and the model reads each one back as the kind it made", () => {
  const seen = new Set();
  for (let seed = 1; seed <= 800; seed++) {
    const made = L.make(seed);
    assert.deepEqual(L.make(seed), made);
    const read = L.classify(made.address, made.real.site);
    assert.equal(read.trick, made.trick, made.address);
    assert.equal(L.verdictOf(read.ok), made.trick === "short" ? "unsure" : ["same", "own-sub"].includes(made.trick) ? "real" : "fake");
    seen.add(made.trick);
  }
  assert.deepEqual([...seen].sort(), Object.keys(L.TRICKS).filter((t) => t !== "box").sort());
});
test("what is kept is marks and a count, checked piece by piece when it comes back", () => {
  const kept = L.blank();
  kept.marks.a = "r"; kept.marks.c = "w"; kept.best = 7;
  assert.deepEqual(L.unpack(L.pack(kept)), kept);
  assert.deepEqual(Object.keys(L.pack(kept)), ["marks", "best"]);
  assert.deepEqual(L.unpack({ marks: "rx<script>w", best: "12; drop" }), L.blank());
  assert.deepEqual(L.unpack({ marks: "r-w-hunter2!-", best: 3 }).marks, L.blank().marks);
  assert.equal(L.unpack({ marks: 7, best: 4111111111111111 }).best, 0);
  assert.deepEqual(L.unpack(null), L.blank());
  assert.deepEqual(L.score(kept), { right: 1, done: 2, of: 12 });
  assert.ok(L.words(kept).length < 8000);
  assert.match(L.words(kept), /An extra word joined on/);
});
test("the tool has no box to type in, so no password, code, or account number can go into it or be kept", () => {
  for (const name of ["index.html", "check.js"]) {
    const text = readFileSync(new URL(name, folder), "utf8");
    assert.doesNotMatch(text, /<input|<textarea|"input"|"textarea"|contenteditable|prompt\(/i, name);
  }
});
test("nothing made up could be mistaken for a real company, site, or number", () => {
  const made = Array.from({ length: 400 }, (_, i) => L.make(i + 1).address).join(" ");
  const data = JSON.stringify(L.MESSAGES) + JSON.stringify(L.SITES) + made;
  const text = data + readFileSync(new URL("check.js", folder), "utf8") + readFileSync(new URL("index.html", folder), "utf8");
  // Every dotted name is a site ending in .example or .test, apart from a mailbox name in front of an @
  for (const found of data.matchAll(/[a-z0-9-]+(?:\.[a-z0-9-]+)+/g)) if (data[found.index + found[0].length] !== "@") assert.match(found[0], /\.(example|test)$/, found[0]);
  for (const number of text.match(/\d{3}-\d{4}/g) ?? []) assert.match(number, /^555-01\d\d$/);
  assert.doesNotMatch(text, /www\.|\.com\b|\.org\b|\.net\b/);
});
