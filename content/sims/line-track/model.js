// line-track/model.js - A robot that follows a dark line with a row of light sensors under its nose, steered by a
// proportional, integral, and derivative rule. No drawing in here, so every number the lessons quote can be tested
// in Node (tools/tests/line-track-model.test.mjs).
//
// What the model leaves out: sensor noise, wheel slip, and a battery that sags. The sensor row reports exactly how far
// the line is from the middle of the row, and a real row of eight sensors reports it in coarser steps.

function lineTrackModel() {
  const DEG = Math.PI / 180;
  const STEP = 0.5; // cm between the track's stored points
  const NOSE = 10; // cm from the wheels to the sensor row
  const REACH = 7; // cm the sensor row sees to each side
  const LIMIT = 200; // degrees a second: the sharpest turn the motors can make
  const LAG = { light: 0.08, heavy: 0.3 }; // seconds the robot takes to answer a new turn command
  const GAP = 1.5; // cm from the middle to each of the two sensors in the on-off rule
  const SWING = 90; // degrees a second the on-off rule turns, always
  const PULL = 25; // degrees a second a weak left motor drags the robot to its left

  // The track: straight pieces in cm, and bends as degrees (left is positive) around a radius in cm
  const PIECES = [
    { straight: 100 },
    { bend: 90, radius: 30 },
    { straight: 40 },
    { bend: -180, radius: 16 },
    { straight: 40 },
    { bend: 90, radius: 30 },
    { straight: 60 },
  ];

  function build(pieces = PIECES) {
    const points = [];
    const marks = []; // where each piece starts, in cm along the track
    let x = 0;
    let y = 0;
    let dir = 0;
    let along = 0;
    for (const piece of pieces) {
      marks.push({ at: along, piece });
      const length = piece.straight ?? Math.abs(piece.bend) * DEG * piece.radius;
      const n = Math.round(length / STEP);
      const swing = piece.bend ? (piece.bend * DEG) / n : 0;
      for (let i = 0; i < n; i++) {
        points.push({ x, y, dir, along });
        // Half the swing before the step and half after keeps a bend on its circle
        dir += swing / 2;
        x += Math.cos(dir) * (length / n);
        y += Math.sin(dir) * (length / n);
        dir += swing / 2;
        along += length / n;
      }
    }
    points.push({ x, y, dir, along });
    return { points, marks, length: along };
  }
  const track = build();

  // How far the line is to the left of a spot (negative: to its right), looking near where it was last found
  function lineFrom(px, py, heading, near) {
    const pts = track.points;
    let best = near;
    let least = Infinity;
    for (let i = Math.max(0, near - 30); i <= Math.min(pts.length - 1, near + 60); i++) {
      const d = (pts[i].x - px) ** 2 + (pts[i].y - py) ** 2;
      if (d < least) [least, best] = [d, i];
    }
    const side = -Math.sin(heading) * (pts[best].x - px) + Math.cos(heading) * (pts[best].y - py);
    return { index: best, error: side };
  }

  // One run. Gains: p in degrees a second for each cm of error, i for each cm held one second, d for each cm a second.
  // onOff swaps the rule for the two-sensor one: full turn toward whichever side the line is on.
  function run({ p = 10, i = 0, d = 0, speed = 20, weak = false, heavy = false, onOff = false, start = 0, seconds = 60, dt = 0.01, changes = [] } = {}) {
    let x = 0;
    let y = start; // cm to the left of the line at the start
    let heading = 0;
    let rate = 0; // degrees a second the robot is really turning
    let sum = 0;
    let last = null;
    let near = 0;
    let t = 0;
    let lost = null;
    let swings = 0;
    let offSum = 0;
    let offCount = 0;
    const firstBend = track.marks[1].at;
    let side = 0;
    let flip = start > 0 ? -1 : 1;
    let total = 0;
    let worst = 0;
    const samples = [];
    let next = 0; // the next change made while driving, in time order
    while (t < seconds) {
      while (next < changes.length && changes[next].t <= t + 1e-9) {
        const c = changes[next++];
        ({ p = p, i = i, d = d, speed = speed, weak = weak, heavy = heavy, onOff = onOff } = c);
        // A nudge shoves the robot sideways, in cm to its left
        if (c.nudge) {
          x -= c.nudge * Math.sin(heading);
          y += c.nudge * Math.cos(heading);
        }
      }
      const found = lineFrom(x + NOSE * Math.cos(heading), y + NOSE * Math.sin(heading), heading, near);
      near = found.index;
      const error = found.error;
      if (Math.abs(error) > REACH) {
        lost = t;
        break;
      }
      if (near >= track.points.length - 1) break;
      // A swing is counted when the line has been clearly on one side (over 0.3 cm) and then clearly on the other
      if (Math.abs(error) > 0.3) {
        if (side && Math.sign(error) !== side) swings++;
        side = Math.sign(error);
      }
      // Off-center: the mean error over the last second of the first straight
      const along = track.points[near].along;
      if (along > firstBend - speed && along <= firstBend) {
        offSum += error;
        offCount++;
      }
      total += Math.abs(error) * dt;
      worst = Math.max(worst, Math.abs(error));
      sum += error * dt;
      const slope = last === null ? 0 : (error - last) / dt;
      last = error;
      // The two-sensor rule knows only which side the line is on, once it passes a sensor, and keeps turning until the other one sees it
      if (onOff && Math.abs(error) > GAP) flip = Math.sign(error);
      let turn = onOff ? flip * SWING : p * error + i * sum + d * slope;
      turn = Math.max(-LIMIT, Math.min(LIMIT, turn));
      rate += ((turn - rate) * dt) / (heavy ? LAG.heavy : LAG.light);
      if (samples.length === 0 || t - samples[samples.length - 1].t >= 0.05 - 1e-9) samples.push({ t, x, y, heading, error, turn, along: track.points[near].along });
      heading += (rate + (weak ? PULL : 0)) * DEG * dt;
      x += speed * Math.cos(heading) * dt;
      y += speed * Math.sin(heading) * dt;
      t += dt;
    }
    const done = lost === null && near >= track.points.length - 1;
    return { samples, lost, done, offCenter: offCount && (lost === null || track.points[near].along > firstBend) ? offSum / offCount : null, time: t, swings, miss: t > 0 ? total / t : 0, worst, x, y, heading, lostIn: lost === null ? null : pieceAt(track.points[near].along) };
  }

  // Which piece of the track a distance along it falls in, counted from 1
  function pieceAt(along) {
    let n = 0;
    track.marks.forEach((m, k) => {
      if (along >= m.at - 1e-9) n = k + 1;
    });
    return n;
  }

  const NAMES = ["the first straight", "the first bend", "the second straight", "the hairpin", "the third straight", "the last bend", "the last straight"];
  // The turn a bend asks for, in degrees a second, at a speed in cm a second
  const bendNeeds = (radius, speed) => (speed / radius) / DEG;
  const round = (n, places = 1) => Number(n.toFixed(places));
  return { NAMES, bendNeeds, NOSE, REACH, GAP, SWING, LIMIT, PULL, PIECES, track, build, lineFrom, run, pieceAt, round };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.LineTrack = lineTrackModel();
