// Checks on the cloud chamber: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/cloud-chamber/model.js";

const C = globalThis.CloudChamberModel;
const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const many = (kind, options, n = 400, seed = 1) => { const r = dice(seed); return Array.from({ length: n }, () => C.track(kind, r, options).points); };
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

test("alpha tracks from a source are straight, start at the source, and are 3 to 5 cm long", () => {
  for (const points of many("alpha", { from: "source" })) {
    assert.deepEqual(points[0], [C.holder.x, C.holder.y]);
    assert.ok(C.straightness(points) > 0.999);
    const length = C.length(points);
    // one that reaches the wall is cut short there
    const last = points[points.length - 1], edge = (v, wall) => Math.abs(v - wall) < 1e-9, atWall = edge(last[0], 0) || edge(last[1], 0) || edge(last[0], C.box.wide) || edge(last[1], C.box.tall);
    assert.ok(atWall ? length <= 5.01 : length >= 2.99 && length <= 5.01, `${length}`);
  }
});

test("beta tracks are longer than alpha tracks and wander", () => {
  const beta = many("beta", { from: "source" }), alpha = many("alpha", { from: "source" });
  assert.ok(mean(beta.map(C.length)) > 1.5 * mean(alpha.map(C.length)));
  assert.ok(mean(beta.map(C.straightness)) < 0.9);
});

test("tracks from the sky run straight across from an edge to an edge", () => {
  for (const points of many("muon", {})) {
    assert.ok(points[0][0] === 0 || points[0][1] === 0);
    const last = points[points.length - 1], edge = (v, wall) => Math.abs(v - wall) < 1e-9;
    assert.ok(edge(last[0], 0) || edge(last[1], 0) || edge(last[0], C.box.wide) || edge(last[1], C.box.tall));
    assert.ok(C.straightness(points) > 0.999);
  }
});

test("a magnet curls beta tracks one way, bends alpha tracks the other way and hardly at all", () => {
  const beta = mean(many("beta", { from: "source", magnet: true }).map(C.turning)), alpha = mean(many("alpha", { from: "source", magnet: true }).map(C.turning));
  assert.ok(beta > 1, `${beta}`);
  assert.ok(alpha < 0 && Math.abs(alpha) < 0.1, `${alpha}`);
  const off = mean(many("beta", { from: "source" }, 2000).map(C.turning));
  assert.ok(Math.abs(off) < 0.3, `${off}`);
});

test("an empty chamber still shows tracks, mostly from the sky; each source adds its own kind only", () => {
  const none = C.rates("none");
  assert.ok(none.muon > none.beta && none.beta > none.alpha && none.alpha > 0);
  assert.ok(C.rates("alpha").alpha > 20 * none.alpha);
  assert.equal(C.rates("alpha").beta, none.beta);
  assert.ok(C.rates("beta").beta > 10 * none.beta);
  assert.equal(C.rates("beta").alpha, none.alpha);
  assert.equal(C.rates("gamma").alpha, none.alpha);
  assert.ok(C.rates("gamma").beta > none.beta && C.rates("gamma").beta < C.rates("beta").beta);
  for (const key of Object.keys(C.sources)) assert.equal(C.rates(key).muon, none.muon);
});

test("over a minute the tracks that arrive match the rates", () => {
  const r = dice(21), seen = { alpha: 0, beta: 0, muon: 0 };
  for (let n = 0; n < 60 * 60 * 10; n += 1) for (const t of C.arrivals("alpha", 1 / 60, r)) seen[t.kind] += 1;
  const want = C.rates("alpha");
  for (const kind of ["alpha", "beta", "muon"]) assert.ok(Math.abs(seen[kind] / 600 - want[kind]) < 0.15 * want[kind] + 0.02, `${kind} ${seen[kind] / 600} against ${want[kind]}`);
});

test("electrons knocked loose by gamma rays start anywhere, not at the source, and are short", () => {
  const knocked = many("beta", { from: "knocked" });
  assert.ok(knocked.filter((points) => points[0][0] === C.holder.x && points[0][1] === C.holder.y).length === 0);
  assert.ok(mean(knocked.map(C.length)) < 5.5);
});
