// tools/tests/week-planner-model.test.mjs - tests for the study planner: a week's checks, the two-week plan's checks and scores, lost days, the teaching piece, and what is kept.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/memory-lab/model.js";
import "../../content/sims/week-planner/model.js";
const W = globalThis.WeekModel;
const folder = new URL("../../content/sims/week-planner/", import.meta.url);
const failing = (checks) => checks.filter((c) => !c.ok).map((c) => c.id);

function week(blocks) {
  const w = W.week();
  w.things = ["Math", "Spanish", "", ""]; w.want = [3, 2, 0, 0];
  for (const [i, d, n] of blocks) w.grid[i][d] = n;
  return w;
}
test("an empty week asks for something to study", () => {
  assert.deepEqual(failing(W.weekChecks(W.week())), ["things"]);
});
test("the lesson's week: Math three times and Spanish twice on separate days passes every check", () => {
  const w = week([[0, 0, 1], [0, 2, 1], [0, 4, 1], [1, 1, 1], [1, 3, 1]]);
  assert.deepEqual(failing(W.weekChecks(w)), []);
  assert.equal(W.spare(w), 5 * 20 + 60);
  assert.match(W.weekChecks(w)[4].say, /^8 spare blocks/);
});
test("each check fails for its own reason", () => {
  assert.deepEqual(failing(W.weekChecks(week([[0, 0, 1], [1, 1, 1], [1, 3, 1]]))), ["placed"]);
  const crammed = week([[0, 5, 2], [0, 4, 1], [1, 4, 2]]);
  assert.deepEqual(failing(W.weekChecks(crammed)), ["fits", "spread", "early"]);
  assert.match(W.weekChecks(crammed)[1].say, /^Friday holds more/);
  const tight = week([[0, 0, 1], [0, 2, 1], [0, 4, 1], [1, 1, 1], [1, 3, 1]]);
  tight.free = [1, 1, 1, 1, 1, 1, 0];
  assert.deepEqual(failing(W.weekChecks(tight)), ["spare"]);
});
test("a lost day's blocks need room on later days", () => {
  const w = week([[0, 0, 1], [0, 2, 1], [0, 4, 1], [1, 1, 1], [1, 3, 1]]);
  assert.deepEqual(W.loseDay(w, 2), { lost: [{ name: "Math", blocks: 1 }], need: 1, room: 5, dropped: 0 });
  assert.equal(W.loseDay(w, 6).need, 0);
  w.free = [1, 1, 1, 1, 1, 0, 0];
  assert.equal(W.loseDay(w, 4).dropped, 1);
});

function project(n, days) {
  const p = W.project();
  p.topic = "How fractions divide"; p.goal = "solve any fraction division and show why"; p.pieces = ["What dividing means", "Flip and multiply", "Why it works", "Word problems", "Mixed numbers", "Checking"].slice(0, n);
  p.days = days ? days.split("") : W.draft(p);
  return p;
}
test("the goal needs a name, something to be able to do, and three pieces", () => {
  assert.deepEqual(failing(W.goalChecks(W.project())), ["topic", "goal", "pieces"]);
  assert.deepEqual(failing(W.goalChecks(project(3))), []);
});
test("the first draft passes every check for three to six pieces", () => {
  for (const n of [3, 4, 5, 6]) {
    const p = project(n);
    assert.deepEqual(failing(W.planChecks(p)), [], String(n));
    assert.ok(W.readyAll(p) >= 98 && W.keepsAll(p) >= 75, `${n}: ${W.readyAll(p)} ${W.keepsAll(p)}`);
  }
  assert.equal(project(4).days.join(""), "aqbqcqdq-qmrt");
  assert.equal(W.readyAll(project(4)), 99);
  assert.equal(W.keepsAll(project(4)), 84);
});
test("the plan's checks each fail for their own reason", () => {
  assert.deepEqual(failing(W.planChecks(project(2))), ["pieces"]);
  assert.deepEqual(failing(W.planChecks(project(3, "-------------"))), ["learn", "twice", "soon", "mixed", "rehearse", "spare"]);
  assert.deepEqual(failing(W.planChecks(project(3, "aqbqaq-q-qmrt"))), ["learn"]);
  assert.deepEqual(failing(W.planChecks(project(3, "aqbq-q-q-qcmt"))), ["late", "spare"]);
  assert.deepEqual(failing(W.planChecks(project(3, "a--qbqcq-qmrt"))), ["soon"]);
  assert.deepEqual(failing(W.planChecks(project(3, "aqbqcqmq-q-rt"))), []);
  assert.deepEqual(failing(W.planChecks(project(3, "aqbqcq-q-q-rt"))), ["mixed"]);
});
test("cramming at the end is nearly ready on day 14 and mostly gone a month later", () => {
  const late = project(3, "---------abct"), spread = project(3);
  assert.equal(W.readyAll(late), 91);
  assert.equal(W.keepsAll(late), 37);
  assert.equal(W.keepsAll(spread), 86);
  assert.equal(W.readyAll(project(3, "abc----------")), 23);
});
test("the numbers the lesson quotes are the planner's own", () => {
  const planA = project(4, "--------abcdt"), noor = project(4, "abqcq--dqqmrt"), three = project(3, "a---b---c---t"), draft = project(4);
  assert.deepEqual([W.readyAll(planA), W.keepsAll(planA), W.lose(planA, [13]).ready], [91, 37, 42]);
  assert.deepEqual([W.readyAll(noor), W.keepsAll(noor), W.lose(noor, [6, 7]).ready, W.lose(noor, [6, 7]).keeps], [99, 83, 99, 83]);
  assert.deepEqual(failing(W.planChecks(noor)), []);
  assert.deepEqual([W.readyAll(three), W.keepsAll(three)], [92, 38]);
  assert.deepEqual(W.TROUBLES.map((t) => W.lose(draft, t.lost).keeps), [86, 71, 71, 79]);
  assert.equal(W.lose(project(4, "aqbqcqdq-qmqt"), [6, 7]).ready, 75);
});
test("lost work moves to a spare day, new pieces first, or is dropped", () => {
  const p = project(4), weekend = W.lose(p, [6, 7]);
  assert.equal(weekend.days.join(""), "aqbqc--q-qmdt");
  assert.deepEqual(weekend.moved, [{ code: "d", from: 7, to: 12 }]);
  assert.deepEqual(weekend.dropped, [{ code: "q", from: 6 }]);
  assert.equal(weekend.ready, 97);
  assert.equal(weekend.keeps, 71);
  const none = project(4, "aqbqcqdq-qmqt");
  assert.equal(W.lose(none, [7]).each[3].ready, 0);
  assert.equal(W.lose(p, [4]).dropped.length, 0);
  assert.equal(W.lose(p, [13]).dropped.length, 1);
  for (const t of W.TROUBLES) assert.ok(t.lost.every((d) => d >= 1 && d <= 13));
});
test("the teaching piece wants one short sentence, an example, the wrong idea, and three questions", () => {
  const t = W.teach();
  assert.deepEqual(failing(W.teachChecks(t)), ["sentence", "example", "wrong", "asks"]);
  t.sentence = "Dividing by a fraction asks how many of that fraction fit in.";
  t.example = "Six pizzas cut in halves make twelve half pizzas.";
  t.wrong = "Many think dividing always makes smaller, but halves fit in twice.";
  t.asks = ["What is 6 divided by one half?", "How many quarters fit in 3?", "Why does flipping work"];
  assert.deepEqual(failing(W.teachChecks(t)), ["asks"]);
  t.asks[2] += "?";
  assert.deepEqual(failing(W.teachChecks(t)), []);
  t.sentence = Array(31).fill("word").join(" ");
  assert.match(W.teachChecks(t)[0].say, /31 words/);
});
test("what is kept comes back the same, fits the page's limits, and takes nothing else", () => {
  const s = W.fresh();
  s.week = week([[0, 0, 1], [0, 2, 2], [1, 3, 1]]);
  s.project = project(6); s.project.who = 3; s.project.done[0] = true; s.project.done[13] = true;
  s.teach = { sentence: "x".repeat(200), example: "e".repeat(200), wrong: "w".repeat(200), asks: ["a?".repeat(30), "b?", "c?"], gaps: "g".repeat(200) };
  const packed = W.pack(s);
  assert.ok(Object.keys(packed).length <= 16);
  for (const [key, value] of Object.entries(packed)) { assert.match(key, /^[a-z][a-z0-9_]{0,23}$/); assert.ok(String(value).length <= 200, key); }
  assert.deepEqual(W.unpack(packed), s);
  assert.ok(W.words(s).length <= 8000);
  const odd = W.unpack({ wt: "<b>|" + "n".repeat(99), wn: "9x", wf: "99", wk: "7".repeat(40), pt: { a: 1 }, pp: "a|b||c|d|e|f|g|h", pd: "zzzzabcdefgqmrt", pw: "9", pk: "1x1", tq: "q|r|s|t" });
  assert.deepEqual(odd.week.things, ["<b>", "n".repeat(20), "", ""]);
  assert.deepEqual(odd.week.want, [0, 0, 0, 0]);
  assert.ok(odd.week.grid.flat().every((n) => n === 0));
  assert.equal(odd.project.topic, "");
  assert.deepEqual(odd.project.pieces, ["a", "b", "c", "d", "e", "f"]);
  assert.equal(odd.project.days.join(""), "----abcdefgqm".replace("g", "-"));
  assert.equal(odd.project.who, 0);
  assert.deepEqual(odd.teach.asks, ["q", "r", "s"]);
  assert.ok(W.empty(W.unpack(null)));
});
test("taking a piece out keeps each day pointing at the piece it had", () => {
  const p = project(4);
  W.dropPiece(p, 1);
  assert.deepEqual(p.pieces, ["What dividing means", "Why it works", "Word problems"]);
  assert.equal(p.days.join(""), "aq-qbqcq-qmrt");
});
test("the page loads the memory lab's model before its own", () => {
  const page = readFileSync(new URL("index.html", folder), "utf8");
  assert.ok(page.indexOf("../memory-lab/model.js") < page.indexOf('"model.js"'));
  for (const piece of ["darkreader-lock", "data-stage", "planner.css", "planner.js"]) assert.ok(page.includes(piece), piece);
});
test("the ready-made example is a goal that passes step 1 and whose first draft passes step 2", () => {
  const p = W.example();
  assert.deepEqual(failing(W.goalChecks(p)), []);
  p.days = W.draft(p);
  assert.deepEqual(failing(W.planChecks(p)), []);
  assert.deepEqual([W.readyAll(p), W.keepsAll(p)], [99, 84]);
});
test("playing a day: blocks that don't fit the day's free time slide to the next", () => {
  const w = week([[0, 0, 2], [1, 0, 1]]); // Monday: three blocks, 40 minutes free
  assert.deepEqual(W.playDay(w, 0, 0, 0), { room: 2, due: 3, done: 2, carry: 1 });
  assert.deepEqual(W.playDay(w, 1, 1, 3), { room: 0, due: 1, done: 0, carry: 1 });
  assert.deepEqual(W.playDay(w, 1, 1, 2), { room: 1, due: 1, done: 1, carry: 0 });
});
