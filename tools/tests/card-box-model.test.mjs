// tools/tests/card-box-model.test.mjs - tests for the card box: which piles come up on which day, where a card goes, and what is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import "../../content/sims/card-box/model.js";
const B = globalThis.BoxModel;
const folder = new URL("../../content/sims/card-box/", import.meta.url);

test("the piles come up as the lesson says: 1 every day, 2 on even days, 3 on every fourth day", () => {
  assert.deepEqual(B.duePiles(1), [1]);
  assert.deepEqual(B.duePiles(2), [1, 2]);
  assert.deepEqual(B.duePiles(6), [1, 2]);
  assert.deepEqual(B.duePiles(8), [1, 2, 3]);
  assert.deepEqual(B.duePiles(12), [1, 2, 3]);
  assert.equal(B.nextSeen(1, 12), 13);
  assert.equal(B.nextSeen(2, 3), 4);
  assert.equal(B.nextSeen(2, 4), 6);
  assert.equal(B.nextSeen(3, 4), 8);
  assert.equal(B.nextSeen(3, 5), 8);
});
test("a right answer moves a card up and stops at pile 3, a wrong one sends it to pile 1", () => {
  assert.equal(B.after(1, true), 2);
  assert.equal(B.after(2, true), 3);
  assert.equal(B.after(3, true), 3);
  for (const pile of [1, 2, 3]) assert.equal(B.after(pile, false), 1);
});
test("a learner who knows every card has them all in pile 3 after day 2, and sees them next on day 4", () => {
  const box = B.fresh();
  assert.equal(box.cards.length, 12);
  for (const day of [1, 2]) { box.day = day; for (const card of B.due(box)) card.pile = B.after(card.pile, true); }
  assert.deepEqual(B.counts(box), [0, 0, 12]);
  box.day = 3;
  assert.equal(B.due(box).length, 0);
  box.day = 4;
  assert.equal(B.due(box).length, 12);
});
test("a card needs both sides, is cleaned, and the box has a limit", () => {
  const box = B.fresh("blank");
  assert.notEqual(B.add(box, "  ", "x"), "");
  assert.equal(B.add(box, "7 | x 8\n?", "56\t"), "");
  assert.deepEqual(box.cards[0], { front: "7 x 8 ?", back: "56", pile: 1 });
  assert.notEqual(B.add(box, "7 x 8 ?", "again"), "");
  for (let i = 0; box.cards.length < B.MOST; i++) assert.equal(B.add(box, `q${i}`, "a"), "");
  assert.notEqual(B.add(box, "one more", "a"), "");
  assert.equal(B.clean("x".repeat(500)).length, B.LONG);
});
test("what is kept comes back the same, and anything else handed back is dropped", () => {
  const box = B.fresh();
  box.day = 5; box.done = true; box.cards[0].pile = 3; box.cards[1].pile = 2;
  const back = B.unpack(B.pack(box), B.words(box));
  assert.deepEqual(back, box);
  assert.ok(B.words(B.unpack({}, Array.from({ length: 60 }, (_, i) => `Pile 1 | q${i} | a`).join("\n"))).length <= 8000);
  const odd = B.unpack({ day: "9e9", done: "yes" }, "Pile 7 | a | b\n<script> | x\nPile 2 | ok | fine\nPile 2 | ok | twice");
  assert.deepEqual(odd, { day: 1, done: false, late: 0, cards: [{ front: "ok", back: "fine", pile: 2 }] });
  const full = B.fresh("blank");
  for (let i = 0; i < B.MOST; i++) B.add(full, "q".repeat(80) + i, "a".repeat(90));
  assert.ok(B.words(full).length <= 8000);
});
test("the page loads the shared look and its own files", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8");
  for (const file of ["../safety-plan/kit.js", "model.js", "box.js", "darkreader-lock", "data-stage"]) assert.ok(page.includes(file), file);
});

test("no study tool can print a missing part as the word null, and the box asks before it throws away a learner's cards", () => {
  for (const [tool, file] of [["card-box", "box.js"], ["memory-lab", "lab.js"], ["name-the-method", "method.js"], ["sure-or-not", "sure.js"], ["focus-block", "focus.js"], ["week-planner", "planner.js"]]) {
    const code = readFileSync(new URL(`../../content/sims/${tool}/${file}`, import.meta.url), "utf8");
    assert.doesNotThrow(() => new Script(code), `${tool} has a syntax error`);
    const calls = code.split("\n").filter((line) => line.includes("replaceChildren(") && !/replaceChildren\(\.\.\.[A-Z]+\.map\(/.test(line)); // a list of tabs has no missing part
    assert.ok(calls.length > 0 && calls.every((line) => line.includes(".filter(Boolean)")), `${tool}: ${calls.find((line) => !line.includes(".filter(Boolean)"))}`);
  }
  const box = readFileSync(new URL("../../content/sims/card-box/box.js", import.meta.url), "utf8");
  assert.ok(box.includes("pending !== deck") && box.includes("Press the button again"));
});

test("a card written after today's review is finished still comes up today, and only that card", () => {
  const box = B.fresh();
  for (const card of B.today(box)) card.pile = B.after(card.pile, true);
  box.done = true;
  assert.deepEqual(B.today(box), []);
  assert.equal(B.add(box, "Why do clouds form high up?", "It is colder there"), "");
  assert.equal(B.add(box, "How does rain start?", "Drops join and get heavy"), "");
  assert.deepEqual(B.today(box).map((card) => card.front), ["Why do clouds form high up?", "How does rain start?"]);
  const back = B.unpack(B.pack(box), B.words(box));
  assert.deepEqual(B.today(back).map((card) => card.front), ["Why do clouds form high up?", "How does rain start?"]);
  assert.equal(B.unpack({ day: 1, done: true, late: 99 }, "Pile 1 | a | b").late, 1);
  assert.equal(B.unpack({ day: 1, done: false, late: 3 }, "Pile 1 | a | b").late, 0);
  const early = B.fresh();
  B.add(early, "A new one?", "Yes");
  assert.equal(B.today(early).length, 13);
});
