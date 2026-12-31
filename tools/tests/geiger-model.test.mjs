// Checks on the Geiger counter: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/field-kit/model.js";
import "../../content/sims/geiger-counter/model.js";

const G = globalThis.GeigerModel;
const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const S = G.sources;

test("with no source the counter still clicks: about 24 times a minute", () => {
  near(G.rate(S.none, 10, "none") * 60, 24);
  near(G.fromSource(S.none, 2, "none"), 0);
});

test("twice as far, a quarter as much from the source", () => {
  for (const key of ["beta", "gamma"]) {
    near(G.fromSource(S[key], 10, "none") / G.fromSource(S[key], 20, "none"), 4);
    near(G.fromSource(S[key], 10, "none") / G.fromSource(S[key], 30, "none"), 9);
  }
});

test("alpha is stopped by paper and by a few centimeters of air", () => {
  assert.ok(G.fromSource(S.alpha, 2, "none") > 100);
  near(G.fromSource(S.alpha, 2, "paper"), 0);
  near(G.fromSource(S.alpha, 5, "none"), 0);
  assert.ok(G.fromSource(S.alpha, 4, "none") > 0);
});

test("beta passes paper and is stopped by aluminum", () => {
  near(G.fromSource(S.beta, 5, "paper"), 36);
  near(G.fromSource(S.beta, 5, "aluminum"), 0);
});

test("gamma passes paper and aluminum, and each centimeter of lead halves it", () => {
  near(G.fromSource(S.gamma, 5, "paper"), 20);
  near(G.fromSource(S.gamma, 5, "aluminum"), 19);
  near(G.fromSource(S.gamma, 5, "lead1"), 10);
  near(G.fromSource(S.gamma, 5, "lead2"), 5);
  near(G.fromSource(S.gamma, 5, "lead4"), 1.25);
});

test("a banana can't be told from the empty room in one count", () => {
  const extra = G.fromSource(S.banana, 2, "none") * 100, room = G.background * 100;
  assert.ok(extra < G.scatter(room) / 2, `${extra} extra against a scatter of ${G.scatter(room)}`);
});

test("counts scatter by about the square root of the count, and average out to what is expected", () => {
  const r = dice(3), counts = Array.from({ length: 2000 }, () => G.count(S.gamma, 10, "none", 30, r));
  const expected = G.rate(S.gamma, 10, "none") * 30, mean = counts.reduce((a, b) => a + b, 0) / counts.length;
  assert.ok(Math.abs(mean - expected) < 1, `${mean} against ${expected}`);
  const spread = Math.sqrt(counts.reduce((sum, c) => sum + (c - mean) ** 2, 0) / counts.length);
  assert.ok(Math.abs(spread - Math.sqrt(expected)) < 1.5, `${spread}`);
  assert.ok(new Set(counts).size > 20);
});

test("every mystery source gives out something, and only the true pick of kinds passes", () => {
  const r = dice(11), kinds = ["alpha", "beta", "gamma"], seen = new Set();
  for (let n = 0; n < 500; n += 1) {
    const hidden = G.mystery(r), truth = kinds.filter((kind) => hidden[kind] > 0);
    assert.ok(truth.length >= 1);
    seen.add(truth.join("+"));
    for (let pick = 0; pick < 8; pick += 1) {
      const picked = kinds.filter((_, i) => pick & (1 << i));
      assert.equal(G.judge(hidden, picked).right, picked.join("+") === truth.join("+"));
    }
  }
  assert.equal(seen.size, 7);
});

test("the three kinds in a mystery source can be told apart by shields at 2 cm", () => {
  // Paper removes exactly the alpha share, aluminum then removes exactly the beta share
  const r = dice(5);
  for (let n = 0; n < 50; n += 1) {
    const hidden = G.mystery(r), bare = G.fromSource(hidden, 2, "none"), paper = G.fromSource(hidden, 2, "paper"), metal = G.fromSource(hidden, 2, "aluminum");
    assert.equal(bare - paper > 60, hidden.alpha > 0);
    assert.equal(paper - metal > 60, hidden.beta > 0);
    assert.equal(metal > 60, hidden.gamma > 0);
  }
});
