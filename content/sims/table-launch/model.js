// Table launch: a ball comes down a ramp, crosses a table, and falls to the floor. No drawing in here.
// Meters, seconds, and meters per second throughout.

function launchModel() {
  const G = 9.81;

  // What can come down the ramp. `spin` is the share of extra energy the thing needs to turn as it rolls:
  // a solid ball carries two fifths as much again in its spin as in its travel, a hollow one two thirds,
  // and a block sliding on ice carries none
  const things = {
    solid: { name: "Solid steel ball", spin: 2 / 5 },
    hollow: { name: "Hollow ball", spin: 2 / 3 },
    block: { name: "Ice block, sliding", spin: 0 },
  };

  // Speed at the foot of a ramp `drop` meters high. The height's energy is shared between going and spinning,
  // and `kept` is the part not lost to the track on the way down
  const rampSpeed = (drop, spin = 0, kept = 1, g = G) => Math.sqrt((2 * g * drop * kept) / (1 + spin));

  // How long a fall from the table's height takes. Sideways speed doesn't come into it
  const fallTime = (height, g = G) => Math.sqrt((2 * height) / g);

  // How far from the table's edge it lands: the sideways speed carries on unchanged for the whole fall
  const reach = (speed, height, g = G) => speed * fallTime(height, g);

  // Time between two light gates a set distance apart, and the speed that time gives back
  const gateTime = (speed, gap) => gap / speed;
  const speedFrom = (gap, time) => gap / time;

  // Where the ball is `t` seconds after leaving the edge: across, and down from the table top
  const flight = (speed, t, g = G) => ({ x: speed * t, y: 0.5 * g * t * t });

  // A repeatable source of chance, so a test can ask for the same "random" runs twice
  function chance(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // A bell-shaped number around 0 with a spread of 1
    const bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    return { next, bell };
  }

  // No two runs are the same: the release is a hair different each time. One run's true speed
  const RELEASE_SPREAD = 0.012; // 1.2% of the speed
  const TRACK_KEEPS = 0.97; // the track takes 3% of the energy
  const oneRun = (drop, spin, rng, g = G) => rampSpeed(drop, spin, TRACK_KEEPS, g) * (1 + RELEASE_SPREAD * rng.bell());

  // What each timer adds to the true time. A light gate is good to a thousandth of a second.
  // A person's thumb is off by about seven hundredths each time, sometimes early and sometimes late
  const timers = { gate: 0.001, hand: 0.07 };
  const timed = (trueTime, timer, rng) => Math.max(0.01, trueTime + timers[timer] * rng.bell());

  // Average, and spread (the standard deviation of a sample: the typical distance of one reading from the average)
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : NaN);
  const spread = (list) => {
    if (list.length < 2) return NaN;
    const m = mean(list);
    return Math.sqrt(list.reduce((a, b) => a + (b - m) ** 2, 0) / (list.length - 1));
  };
  // How well the average itself is known: the spread shrinks with the square root of how many readings went in
  const doubtOfMean = (list) => spread(list) / Math.sqrt(list.length);

  // How many landings fell inside a cup of a given half-width
  const caught = (landings, cup, halfWidth) => landings.filter((x) => Math.abs(x - cup) <= halfWidth).length;

  // Was the prediction a fair one? It is when it sits within two spreads of where the ball really lands on average
  const fair = (predicted, landings) => landings.length >= 5 && Math.abs(predicted - mean(landings)) <= 2 * spread(landings);

  return { G, things, rampSpeed, fallTime, reach, gateTime, speedFrom, flight, chance, oneRun, timed, mean, spread, doubtOfMean, caught, fair, RELEASE_SPREAD, TRACK_KEEPS, timers };
}

globalThis.LaunchModel = launchModel();
