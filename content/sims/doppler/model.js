// doppler/model.js - A source of sound moving in a straight line past a listener, and the pitch that reaches each place.
// No drawing in here, so every number can be tested in Node (tools/tests/doppler-model.test.mjs).
//
// What the model leaves out: the air is still, sound travels at 340 m/s everywhere, and the sound never fades with
// distance. The source starts sending as it starts moving and stops at the end of its path.

function dopplerModel() {
  const SOUND = 340; // meters each second
  const WAVES = 80; // each ring drawn stands for this many waves
  const PATH = { from: 40, to: 1040, parked: 300 }; // meters along the path; a source at speed 0 stays parked
  const LISTENER = { x: 540, off: 110 }; // meters along the path, and meters to the side of it
  const START = { speed: 100, pitch: 400 };

  // The pitch reaching someone the source is heading straight toward, and someone it is heading straight away from.
  // At the speed of sound and past it, no sound gets ahead of the source, so there is no pitch to give.
  const ahead = (set) => (set.speed >= SOUND ? null : (set.pitch * SOUND) / (SOUND - set.speed));
  const behind = (set) => (set.pitch * SOUND) / (SOUND + set.speed);
  // The length of one wave in front of the source and behind it, in meters
  const waveAhead = (set) => (set.speed >= SOUND ? 0 : (SOUND - set.speed) / set.pitch);
  const waveBehind = (set) => (SOUND + set.speed) / set.pitch;

  // Seconds the source takes to cross, and where it is after some seconds
  const crossing = (set) => (set.speed ? (PATH.to - PATH.from) / set.speed : Infinity);
  const sourceAt = (set, seconds) => (set.speed ? PATH.from + set.speed * Math.min(seconds, crossing(set)) : PATH.parked);
  // Seconds between one drawn ring and the next
  const gap = (set) => WAVES / set.pitch;
  // Every ring in the air: where it was sent from, and how far it has spread
  function rings(set, seconds) {
    const out = [];
    const last = Math.min(seconds, crossing(set));
    for (let k = 0; k * gap(set) <= last + 1e-9; k++) {
      const sent = k * gap(set);
      out.push({ x: sourceAt(set, sent), reach: SOUND * (seconds - sent) });
    }
    return out;
  }

  // What reaches the listener now. Sound sent `ago` seconds back from where the source then was arrives now when
  // it has had exactly the time to cover the distance. A source slower than sound gives one answer; a faster one
  // gives none until its cone of piled-up rings has passed, and then two at once.
  function heard(set, seconds) {
    const v = set.speed;
    // How far along the path the listener is ahead of where the source is now, or would be had it kept going
    const X = LISTENER.x - (v ? PATH.from + v * seconds : PATH.parked);
    const d = LISTENER.off;
    const agos = [];
    const lead = SOUND * SOUND - v * v;
    if (Math.abs(lead) < 1e-9) {
      if (X < 0) agos.push(-(X * X + d * d) / (2 * X * v));
    } else {
      const under = X * X * v * v + lead * (X * X + d * d);
      if (under >= 0) {
        const root = Math.sqrt(under);
        for (const ago of [(X * v + root) / lead, (X * v - root) / lead]) if (ago > 0) agos.push(ago);
      }
    }
    const pitches = [];
    for (const ago of agos) {
      const sent = seconds - ago; // the moment that sound left the source: it sends only while it is on its path
      if (sent < -1e-9 || sent > crossing(set)) continue;
      const toward = (X + v * ago) / (SOUND * ago); // 1 when the source was coming straight at the listener, -1 straight away
      pitches.push(set.pitch / Math.abs(1 - (v / SOUND) * toward));
    }
    return pitches.sort((a, b) => b - a);
  }

  // A run that was steered in flight is a list of legs: from time t the source was at x, moving at v (v may be backward)
  function legAt(legs, s) {
    let leg = legs[0];
    for (const l of legs) if (l.t <= s) leg = l;
    return { x: Math.max(PATH.from, Math.min(PATH.to, leg.x + leg.v * (s - leg.t))), v: leg.v };
  }
  // The moment the steered source reaches the end of its path and stops sending
  function legEnd(legs) {
    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i], next = i + 1 < legs.length ? legs[i + 1].t : Infinity;
      if (leg.v > 0 && leg.t + (PATH.to - leg.x) / leg.v <= next) return leg.t + Math.max(0, PATH.to - leg.x) / leg.v;
    }
    return Infinity;
  }
  function legRings(set, legs, seconds) {
    const out = [], last = Math.min(seconds, legEnd(legs));
    for (let k = 0; k * gap(set) <= last + 1e-9; k++) out.push({ x: legAt(legs, k * gap(set)).x, reach: SOUND * (seconds - k * gap(set)) });
    return out;
  }
  // No formula here: look for every moment the sound that left then is just arriving now
  function legHeard(set, legs, seconds) {
    const last = Math.min(seconds, legEnd(legs)), pitches = [];
    const early = (s) => Math.hypot(LISTENER.x - legAt(legs, s).x, LISTENER.off) - SOUND * (seconds - s);
    for (let a = 0; a < last; a += 0.01) {
      let lo = a, hi = Math.min(last, a + 0.01);
      const sign = early(lo) < 0;
      if (sign === early(hi) < 0) continue;
      for (let n = 0; n < 30; n++) { const mid = (lo + hi) / 2; if (early(mid) < 0 === sign) lo = mid; else hi = mid; }
      const source = legAt(legs, lo), toward = (LISTENER.x - source.x) / Math.hypot(LISTENER.x - source.x, LISTENER.off);
      pitches.push(set.pitch / Math.abs(1 - (source.v / SOUND) * toward));
    }
    return pitches.sort((a, b) => b - a);
  }

  return { legAt, legEnd, legRings, legHeard, SOUND, WAVES, PATH, LISTENER, START, ahead, behind, waveAhead, waveBehind, crossing, sourceAt, gap, rings, heard };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Doppler = dopplerModel();
