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

  return { SOUND, WAVES, PATH, LISTENER, START, ahead, behind, waveAhead, waveBehind, crossing, sourceAt, gap, rings, heard };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.Doppler = dopplerModel();
