// tools/tests/card-robot-model.test.mjs - Checks on the card robot against the traces the coding lessons print.
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/card-robot/model.js";

const R = globalThis.CardRobot;
const cards = (text) => ({ ...R.empty(), before: [...text] });
const board = (x, y, dir, extra = {}) => ({ cols: 4, rows: 4, start: { x, y, dir }, blocked: [], goal: null, ...extra });
const N = 0, E = 1, S = 2, W = 3;
const end = (b, p) => { const r = R.run(b, p).end; return [r.x, r.y, r.dir]; };

test("instructions in order: the lesson's traces", () => {
  assert.deepEqual(end(board(1, 1, N), cards("FRF")), [2, 2, E]);
  assert.deepEqual(end(board(1, 1, N), cards("RFF")), [3, 1, E]);
  assert.deepEqual(end(board(0, 0, E), cards("FLF")), [1, 1, N]);
  assert.deepEqual(end(board(2, 2, S), cards("R")), [2, 2, W]);
});

test("a turn never moves the robot", () => {
  const rows = R.run(board(1, 1, N), cards("RRLL")).rows;
  assert.ok(rows.every((r) => r.x === 1 && r.y === 1));
  assert.deepEqual(rows.map((r) => r.dir), [N, E, S, E, N]);
});

test("debugging: the goal can name a direction", () => {
  const b = board(1, 1, N, { goal: { x: 2, y: 2, dir: E } });
  assert.equal(R.run(b, cards("RFF")).reached, false);
  assert.equal(R.run(b, cards("FRF")).reached, true);
  const onSquareWrongWay = R.run(b, cards("RFLF"));
  assert.equal(onSquareWrongWay.onGoal, true);
  assert.equal(onSquareWrongWay.reached, false);
  const c = board(0, 1, E, { goal: { x: 1, y: 2, dir: N } });
  assert.deepEqual(end(c, cards("FRF")), [1, 0, S]);
  assert.equal(R.run(c, cards("FLF")).reached, true);
});

test("routes: the run stops at the first move into a blocked square or off the board", () => {
  const b = board(0, 1, N, { blocked: [[1, 1]], goal: { x: 2, y: 2 } });
  assert.equal(R.run(b, cards("FRFF")).reached, true);
  const bad = R.run(b, cards("RFFLF"));
  assert.equal(bad.stopped, "blocked");
  assert.equal(bad.rows.length, 3);
  assert.deepEqual(bad.rows.at(-1).tried, [1, 1]);
  assert.equal(bad.reached, false);
  assert.equal(R.run(board(0, 0, W), cards("F")).stopped, "edge");
  assert.equal(R.shortest(b), "FRFF");
  assert.deepEqual(end(board(3, 0, W, { blocked: [[2, 0]] }), cards("RFLF")), [2, 1, W]);
  assert.deepEqual(end(board(0, 0, E, { blocked: [[1, 0]] }), cards("LFRF")), [1, 1, E]);
});

test("every new board has a route of four cards or more", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 300; i++) {
    const b = R.newBoard(random);
    const route = R.shortest(b);
    assert.ok(route && route.length >= 4);
    assert.equal(R.run(b, cards(route)).reached, true);
  }
});

test("repeat: passes, then the cards after the loop", () => {
  const p = { before: [], count: 3, inside: ["F", "R"], after: ["F"] };
  assert.equal(R.letters(p), "FRFRFRF");
  assert.deepEqual(R.expand(p).map((s) => s.pass ?? 0), [1, 1, 2, 2, 3, 3, 0]);
  assert.equal(R.letters({ ...p, count: 0 }), "F");
  assert.equal(R.letters({ before: [], count: 3, inside: ["F", "F", "R"], after: ["F"] }), "FFRFFRFFRF");
  assert.equal(R.size({ before: [], count: 3, inside: ["F", "F", "R"], after: ["F"] }), 5);
  assert.equal(R.size(cards("FFRFFRFFRF")), 10);
});

test("the pattern route fits the board", () => {
  const r = R.run(board(0, 0, N), cards("FFRFFRFFRF"));
  assert.equal(r.stopped, null);
  assert.deepEqual([r.end.x, r.end.y, r.end.dir], [1, 0, W]);
});

test("a huge count stops at the limit", () => {
  assert.equal(R.expand({ before: [], count: 100000, inside: ["R"], after: [] }).length, R.MOST);
});

test("drawing: the lesson's square", () => {
  const square = (n, side = 40) => ({ before: [], count: n, inside: [{ card: "M", n: side }, { card: "T", n: 90 }], after: [] });
  const four = R.draw(square(4), { x: -40, y: 40, heading: 0 });
  assert.deepEqual(four.rows.filter((r) => r.card?.card === "T").map((r) => [r.x, r.y, R.compass(r.heading)]),
    [[0, 40, "south"], [0, 0, "west"], [-40, 0, "north"], [-40, 40, "east"]]);
  assert.equal(four.closed, true);
  assert.equal(four.sameWay, true);
  assert.equal(four.turned, 360);
  assert.equal(four.moved, 160);
  const three = R.draw(square(3, 30));
  assert.deepEqual([three.end.x, three.end.y, R.compass(three.end.heading)], [0, -30, "north"]);
  assert.equal(three.closed, false);
  const five = R.draw(square(5));
  assert.equal(five.closed, false);
  assert.equal(R.compass(five.end.heading), "south");
});

test("drawing: a triangle closes with turns of 120, not 60", () => {
  const tri = (deg) => ({ before: [], count: 3, inside: [{ card: "M", n: 40 }, { card: "T", n: deg }], after: [] });
  assert.equal(R.draw(tri(120)).closed, true);
  assert.equal(R.draw(tri(120)).turned, 360);
  assert.equal(R.draw(tri(60)).closed, false);
});

test("a repeat inside a repeat: the lesson's rosette of squares", () => {
  const nest = (outer, inner, turn) => ({ before: [], count: outer, inside: [{ card: "P", count: inner, cards: [{ card: "M", n: 40 }, { card: "T", n: 90 }] }, { card: "T", n: turn }], after: [] });
  const three = R.draw(nest(3, 4, 120));
  assert.equal(three.rows.filter((r) => r.card?.card === "M").length, 12);
  assert.deepEqual([three.rows.at(-1).pass, three.closed, three.sameWay, three.turned], [3, true, true, 1440]);
  assert.deepEqual(R.expand(nest(2, 2, 90)).map((s) => [s.pass, s.inner ?? 0]), [[1, 1], [1, 1], [1, 2], [1, 2], [1, 0], [2, 1], [2, 1], [2, 2], [2, 2], [2, 0]]);
  assert.equal(R.draw(nest(6, 4, 60)).sameWay, true);
  assert.equal(R.draw(nest(4, 4, 90)).rows.filter((r) => r.card?.card === "M").length, 16);
  assert.equal(R.draw(nest(0, 4, 90)).moved, 0);
  assert.equal(R.expand(nest(12, 12, 90)).length, 300);
});

test("a block of your own: three stairs reach the goal, and one change moves all three", () => {
  const b = board(0, 0, N, { goal: { x: 3, y: 3, dir: N } });
  const program = (block) => ({ ...R.empty(), before: ["B", "B", "B"], block: [...block] });
  assert.equal(R.run(b, program("")).rows.length, 1);
  const stairs = R.run(b, program("FRFL"));
  assert.equal(stairs.reached, true);
  assert.equal(stairs.rows.length - 1, 12);
  assert.equal(R.size(program("FRFL")), 7);
  assert.deepEqual(stairs.rows.slice(5, 7).map((r) => [r.use, r.step, r.at]), [[2, 0, 1], [2, 1, 1]]);
  assert.equal(R.run(b, program("FRF")).reached, false);
  // A block can't run itself
  assert.equal(R.expand(program("FB")).length, 3);
});
