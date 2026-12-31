// Checks on the field kit: node --test tools/tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import "../../content/sims/field-kit/model.js";

const K = globalThis.FieldKitModel;
const take = (place, station, target, n, r) => Array.from({ length: n }, () => ({ target, ...K.read(place, station, target, r) }));

test("the same seed is always the same room, and seeds differ", () => {
  assert.deepEqual(K.room(7), K.room(7));
  const kinds = new Set(Array.from({ length: 40 }, (_, i) => JSON.stringify(K.room(i + 1))));
  assert.ok(kinds.size > 35);
});

test("in 2,000 rooms, a careful logbook always names what is really there, and gets a strong finding", () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const place = K.room(seed);
    const r = K.dice(seed * 31);
    for (const station of K.order) {
      const real = K.truth(place, station);
      const log = [...take(place, station, -1, 2, r)];
      if (station === "scope") log.push(...take(place, station, 99, 1, r), ...[0, 1, 2, 3, 4].flatMap((t) => take(place, station, t, 1, r)));
      else log.push(...[0, 1, 2].flatMap((t) => take(place, station, t, 2, r)));
      for (let claim = 0; claim < K.stations[station].suspects.length; claim++) {
        const got = K.judge(station, log, claim).grade;
        assert.equal(got, claim === real ? "strong" : "none", `seed ${seed} ${station} claim ${claim}`);
      }
    }
  }
});

test("no control, no finding, even when the guess is right", () => {
  const place = K.room(12);
  for (const station of K.order.filter((s) => s !== "scope")) {
    const real = K.truth(place, station);
    const log = take(place, station, real, 3, K.dice(5));
    const verdict = K.judge(station, log, real);
    assert.equal(verdict.grade, "none");
    assert.match(verdict.why, /control/i);
  }
});

test("one control and one reading of the right suspect holds but is not strong", () => {
  const place = K.room(44);
  for (const station of K.order.filter((s) => s !== "scope")) {
    const real = K.truth(place, station);
    const r = K.dice(9);
    const log = [...take(place, station, -1, 1, r), ...take(place, station, real, 1, r)];
    assert.equal(K.judge(station, log, real).grade, "holds", station);
  }
});

test("the spectroscope needs the tube and the labelled lamp side by side", () => {
  const place = K.room(3);
  const real = K.truth(place, "scope");
  assert.equal(K.judge("scope", take(place, "scope", real, 1), real).grade, "none");
  assert.equal(K.judge("scope", take(place, "scope", 99, 1), real).grade, "none");
  assert.equal(K.judge("scope", [...take(place, "scope", 99, 1), ...take(place, "scope", real, 1)], real).grade, "holds");
});

test("no two gases share a strongest line, so a kept logbook can rebuild its lines", () => {
  const first = Object.values(K.gases).map((g) => g.lines[0]);
  assert.equal(new Set(first).size, first.length);
});

test("a logbook survives being packed for keeping", () => {
  const place = K.room(21);
  const r = K.dice(2);
  for (const station of K.order) {
    const log = [...take(place, station, -1, 2, r), ...take(place, station, 1, 2, r), ...(station === "scope" ? take(place, station, 99, 1, r) : [])];
    const back = K.unpack(station, K.pack(log, 1));
    assert.equal(back.claim, 1);
    assert.equal(back.log.length, log.length);
    assert.equal(K.judge(station, back.log, 1).grade, K.judge(station, log, 1).grade, station);
  }
});

test("unpacking refuses anything that is not a reading", () => {
  const back = K.unpack("geiger", "9|<script>:1,0:12,7:3,-1:11,0:abc,0:99999");
  assert.equal(back.claim, null);
  assert.deepEqual(back.log.map((x) => [x.target, x.value]), [[0, 12], [-1, 11]]);
});

test("random counts average out to their mean", () => {
  const r = K.dice(77);
  for (const m of [0.4, 12, 100]) {
    const got = Array.from({ length: 4000 }, () => K.poisson(m, r)).reduce((a, b) => a + b) / 4000;
    assert.ok(Math.abs(got - m) < 0.06 * m + 0.05, `${got} for ${m}`);
  }
});

test("the microphone's pitch is kept with its level", () => {
  const back = K.unpack("mic", K.pack([{ target: -1, value: 13, pitch: 44 }, { target: 2, value: 62, pitch: 31 }], 2));
  assert.deepEqual(back.log, [{ target: -1, value: 13, pitch: 44 }, { target: 2, value: 62, pitch: 31 }]);
});
