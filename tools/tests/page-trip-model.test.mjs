// tools/tests/page-trip-model.test.mjs - tests for the page trip: who can see what under each pair of switches, the three jobs, and the routes the lesson quotes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../../content/sims/page-trip/model.js";
const T = globalThis.TripModel;
const folder = new URL("../../content/sims/page-trip/", import.meta.url);
const all = [false, true].flatMap((lock) => [false, true].map((vpn) => ({ lock, vpn })));

test("https decides who can read; a VPN only decides who knows the site's name", () => {
  for (const s of all) {
    // With https nobody on the way reads anything, VPN or not; without it someone always can
    assert.equal(T.readers(s).length === 0, s.lock, JSON.stringify(s));
    // The site itself always gets everything, and nobody reads without also knowing where
    assert.deepEqual([T.sees("site", s).where, T.sees("site", s).what], [true, true]);
    for (const w of T.table(s)) assert.ok(!w.what || w.where, w.id);
    // Somebody other than the site always knows which site it is
    assert.ok(T.knowers(s).length > 0);
    assert.equal(T.sees("vpn", s).on, s.vpn);
  }
  assert.deepEqual(T.readers({ lock: false, vpn: false }), ["nearby", "cafe", "provider", "between"]);
  assert.deepEqual(T.knowers({ lock: true, vpn: false }), ["nearby", "cafe", "provider", "between"]);
  assert.deepEqual(T.readers({ lock: false, vpn: true }), ["vpn", "between"]);
  assert.deepEqual(T.knowers({ lock: true, vpn: true }), ["vpn", "between"]);
});
test("each job is met by the settings the lesson gives, and not by the opposite", () => {
  const met = T.GOALS.map((g) => all.filter((s) => g.done(s)).map((s) => `${s.lock ? "https" : "http"}${s.vpn ? "+vpn" : ""}`));
  assert.deepEqual(met, [["https", "https+vpn"], ["https+vpn"], ["http+vpn"]]);
  for (const g of T.GOALS) { assert.ok(g.yes.length > 20 && g.no.length > 20); }
});
test("the trip has six steps and uses only made-up names and example numbers", () => {
  assert.equal(T.STEPS.length, 6);
  assert.match(T.SITE, /\.example$/);
  assert.match(T.NUMBER, /^203\.0\.113\./);
  assert.match(T.HOME, /^198\.51\.100\./);
  for (const s of T.STEPS) assert.ok(s.say.length > 40 && s.lock.length > 20, s.id);
});
test("the route is the shortest there is, for every set of routers switched off", () => {
  // Try every route by brute force and compare with the model's, for all 64 ways to switch things off
  const shortest = (down) => {
    let best = null;
    const walk = (path) => {
      const here = path[path.length - 1];
      if (here === "school") { if (!best || path.length < best) best = path.length; return; }
      for (const [a, b] of T.LINKS) { const other = a === here ? b : b === here ? a : null; if (other && !down.includes(other) && !path.includes(other)) walk([...path, other]); }
    };
    walk(["phone"]);
    return best;
  };
  let none = 0;
  for (let bits = 0; bits < 64; bits++) {
    const down = T.SWITCHABLE.filter((_, i) => bits & (1 << i)), path = T.route(down), want = shortest(down);
    assert.equal(path ? path.length : null, want, down.join(""));
    if (path) { assert.ok(path.every((id) => !down.includes(id))); for (let i = 1; i < path.length; i++) assert.ok(T.LINKS.some(([a, b]) => (a === path[i - 1] && b === path[i]) || (b === path[i - 1] && a === path[i]))); }
    else none++;
  }
  assert.equal(none, 48);
});
test("the routes and hop counts the lesson quotes", () => {
  assert.deepEqual(T.route([]), ["phone", "box", "prov", "A", "C", "school"]);
  assert.deepEqual(T.route(["A"]), ["phone", "box", "prov", "B", "D", "school"]);
  assert.deepEqual(T.route(["A", "D"]), ["phone", "box", "prov", "B", "E", "C", "school"]);
  assert.match(T.report(["A", "D"]).say, /6 hops\.$/);
  assert.match(T.report([]).say, /5 hops\.$/);
  assert.equal(T.route(["A", "B"]), null);
  assert.equal(T.route(["C", "D"]), null);
  assert.equal(T.route(["box"]), null);
  // No single router between the internet company and the school stops the page
  for (const id of T.ROUTERS) assert.ok(T.route([id]), id);
});
test("the page has no box to type in, and the model has no place for a secret", () => {
  for (const name of ["index.html", "trip.js", "model.js"]) {
    const text = readFileSync(new URL(name, folder), "utf8");
    assert.doesNotMatch(text, /<input|<textarea|contenteditable|"input"|"textarea"|localStorage|sessionStorage|fetch\(/, name);
  }
});
test("past the VPN company, the networks in between see the VPN's customer and not Dana by name", () => {
  assert.match(T.sees("between", { lock: true, vpn: true }).say, /^Sees that someone using the VPN/);
  assert.match(T.sees("between", { lock: true, vpn: false }).say, /^Sees that Dana/);
  assert.match(T.sees("vpn", { lock: true, vpn: true }).say, /^Sees that Dana/);
});
