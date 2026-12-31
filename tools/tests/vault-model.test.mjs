// tools/tests/vault-model.test.mjs - tests for the practice vault: what it makes, where it will fill, how codes roll, and that nothing typed or made is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/vault/model.js";
const V = globalThis.VaultModel;
const folder = new URL("../../content/sims/vault/", import.meta.url);

test("a made password is long, drawn from the whole pool, and different for every seed", () => {
  const seen = new Set(), used = new Set();
  for (let seed = 1; seed <= 500; seed++) {
    const pw = V.password(seed);
    assert.equal(pw.text.length, 20);
    assert.deepEqual(V.password(seed), pw);
    for (const ch of pw.text) { assert.ok(V.POOL.includes(ch)); used.add(ch); }
    seen.add(pw.text);
  }
  assert.equal(seen.size, 500);
  assert.equal(used.size, V.POOL.length);
  assert.equal(V.guesses(20), 35);
});
test("the vault fills only where the page's name and ending match the saved site", () => {
  const vault = V.starter();
  V.save(vault, "games", V.password(1));
  for (const page of ["https://brickgames.example/sign-in", "https://accounts.brickgames.example/sign-in?next=home", "brickgames.example"]) assert.equal(V.fill(vault, page).ok, true, page);
  for (const page of ["https://brickgames-rewards.example/sign-in", "https://brickgames.example.sign-in-desk.example/", "https://brickgames.example@prize-desk.example/", "https://prize-desk.example/brickgames.example/sign-in",
    "https://brickgarnes.example/sign-in", "https://brickgames.test/sign-in", "https://br1ckgames.example"]) {
    const result = V.fill(vault, page);
    assert.equal(result.ok, false, page);
    assert.equal(result.entry, null);
    assert.match(result.say, /Nothing is saved for/);
  }
  assert.match(V.fill(vault, "https://brickgames-rewards.example/sign-in").say, /brickgames\.example, which is a different site/);
});
test("site and vault agree on a code for half a minute, and an old code is refused", () => {
  const secret = 123456789, now = 1800000000000;
  const current = V.code(secret, V.stepAt(now));
  assert.match(current, /^\d{6}$/);
  assert.ok(V.accepts(secret, current, now));
  assert.ok(V.accepts(secret, current, now + V.STEP - 1 - (now % V.STEP)));
  assert.ok(V.accepts(secret, current, now + V.STEP));
  assert.ok(!V.accepts(secret, current, now + 2 * V.STEP));
  assert.ok(!V.accepts(secret, V.code(secret, V.stepAt(now) - 2), now));
  assert.ok(!V.accepts(secret + 1, current, now));
  const run = new Set(Array.from({ length: 200 }, (_, i) => V.code(secret, i)));
  assert.ok(run.size > 195);
  assert.equal(V.left(now - (now % V.STEP)), 30);
  assert.equal(V.left(now - (now % V.STEP) + 29500), 1);
});
test("spare codes are letters in two groups, eight at a time", () => {
  const codes = V.recovery(42);
  assert.equal(codes.length, 8);
  assert.equal(new Set(codes).size, 8);
  for (const one of codes) assert.match(one, /^[a-z]{4}-[a-z]{4}$/);
});
test("the health check puts the email first and reaches 100% when every login has its own made password", () => {
  const vault = V.starter();
  let check = V.health(vault);
  assert.equal(check.percent, 20);
  assert.deepEqual(check.flagged.map((row) => row.id), ["mail", "shop", "video", "school"]);
  assert.deepEqual(check.rows.find((row) => row.id === "video").flags.map((flag) => flag.id), ["leaked", "reused", "short"]);
  assert.deepEqual(check.rows.find((row) => row.id === "mail").flags.map((flag) => flag.id), ["exposed", "reused", "short"]);
  assert.deepEqual(check.rows.find((row) => row.id === "bank").flags, []);
  // Changing the login the leak came from doesn't make the same password safe anywhere else
  const other = V.starter();
  V.save(other, "video", V.password(9));
  assert.deepEqual(V.health(other).rows.find((row) => row.id === "mail").flags.map((flag) => flag.id), ["exposed", "reused", "short"]);
  assert.deepEqual(V.health(other).rows.find((row) => row.id === "shop").flags.map((flag) => flag.id), ["exposed", "reused", "short"]);
  let seed = 1;
  while (check.first) { V.save(vault, check.first, V.password(seed++)); check = V.health(vault); }
  assert.equal(check.percent, 100);
  assert.equal(seed, 5);
});
test("every question has exactly one right choice, and it is the first", () => {
  for (const [key, list] of Object.entries(V.CHOICES)) {
    assert.equal(list.length, 3, key);
    assert.deepEqual(list.map(([, right]) => right), [true, false, false], key);
    for (const [say, , why] of list) { assert.ok(say.length > 8); assert.ok(why.length > 30); }
  }
});
test("what is kept is the letters of finished missions and nothing else", () => {
  const kept = { done: ["m", "l", "k"] };
  assert.deepEqual(V.pack(kept), { done: "mlk" });
  assert.deepEqual(V.unpack(V.pack(kept)), kept);
  assert.deepEqual(V.unpack({ done: "mfx", pw: "hunter2", code: "123456" }), { done: ["m", "f"] });
  assert.deepEqual(V.unpack({ done: "Tr0ub4dor&3" }), V.blank());
  assert.deepEqual(V.unpack({ done: 4111111111111111 }), V.blank());
  assert.deepEqual(V.unpack(null), V.blank());
  assert.doesNotMatch(V.words({ done: ["m"] }), /[0-9]{4}|\u2022/);
});
test("the tool has no box to type in, and the page never sends a made password or code to be kept", () => {
  for (const name of ["index.html", "vault.js"]) assert.doesNotMatch(readFileSync(new URL(name, folder), "utf8"), /<input|<textarea|"input"|"textarea"|contenteditable|prompt\(/i, name);
  const page = readFileSync(new URL("vault.js", folder), "utf8");
  const sends = page.match(/keep\.keep\([^;]*;/g);
  assert.deepEqual(sends, ["keep.keep(V.pack(kept), V.words(kept)), 1500);"]);
  assert.doesNotMatch(page, /localStorage|sessionStorage|document\.cookie|fetch\(|clipboard/);
});
test("nothing made up could be mistaken for a real company, site, or number", () => {
  const text = JSON.stringify(V.SITES) + JSON.stringify(V.MISSIONS) + JSON.stringify(V.CHOICES) + readFileSync(new URL("vault.js", folder), "utf8") + readFileSync(new URL("index.html", folder), "utf8");
  for (const found of text.matchAll(/https:\/\/[a-z0-9.@-]+/g)) assert.match(found[0], /\.example$/, found[0]);
  assert.doesNotMatch(text, /www\.|\.com\b|\.org\b|\.net\b|\d{3}-\d{4}/);
});
