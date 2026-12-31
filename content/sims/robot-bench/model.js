// The robot bench's numbers, with no drawing in it: a motor, a pair of gears and a wheel, and a battery, a
// switch, a motor and the wires between them with a meter on its probes.
// Centimeters, seconds, newtons, volts, ohms and amps throughout.

function benchModel() {
  // ---- gears. The motor's shaft turns 3 times a second with nothing to push, and the wheel is 20 cm around.
  const MOTOR_TURNS = 3;
  const WHEEL_AROUND = 20;
  const MOTOR_PUSH = 0.2; // newtons at the wheel's rim when the wheel is geared 1 to 1 and held still
  const DRIVING = [8, 12, 16, 20, 24];
  const DRIVEN = [12, 24, 36, 48, 60];
  // The three gearings of the rescue run, as teeth on the motor's gear and teeth on the wheel's gear
  const GEARINGS = { fast: [12, 24], balanced: [12, 36], strong: [12, 60] };

  // How many turns of the motor make one turn of the wheel
  const ratio = (driving, driven) => driven / driving;
  // The wheel turns slower than the motor by the ratio
  const wheelTurns = (r) => MOTOR_TURNS / r;
  // Top speed, with nothing to push against
  const freeSpeed = (r) => wheelTurns(r) * WHEEL_AROUND;
  // The most push at the wheel's rim, when it is held still: the motor's own push times the ratio
  const stallPush = (r) => MOTOR_PUSH * r;
  // A motor slows in step with how hard it has to push: full speed with no load, stopped at its most push
  const kept = (r, push) => Math.max(0, 1 - Math.max(0, push) / stallPush(r));
  const speedUnder = (r, push) => freeSpeed(r) * kept(r, push);
  // How much of its most push the motor is giving: 0 running free, 1 held still
  const load = (r, push) => Math.min(1, Math.max(0, push) / stallPush(r));

  // ---- the battery and the motor's current
  const BATTERIES = { fresh: { volts: 9, inside: 0.6 }, tired: { volts: 7.8, inside: 2.4 } };
  const WINDING = 5; // ohms of the motor's coil
  const FREE_AMPS = 0.15; // what the motor draws spinning with nothing to push
  // A motor held still is only its coil: battery volts over every ohm in the loop
  const stallAmps = (battery) => battery.volts / (WINDING + battery.inside);
  // Current rises in step with the load, from the free-running trickle to the stall current
  const amps = (battery, share) => FREE_AMPS + Math.min(1, Math.max(0, share)) * (stallAmps(battery) - FREE_AMPS);
  // What the battery's terminals show: its own volts less what its inside takes at this current
  const terminal = (battery, current) => battery.volts - current * battery.inside;

  // ---- the loop on the bench. Points in order around it, and what joins each to the next
  const POINTS = ["B+", "1", "2", "3", "M+", "M−", "4", "5", "B−"];
  const LINKS = [
    { from: "B+", to: "1", wire: "B+ to 1" },
    { from: "1", to: "2", part: "switch" },
    { from: "2", to: "3", wire: "2 to 3" },
    { from: "3", to: "M+", wire: "3 to M+" },
    { from: "M+", to: "M−", part: "motor" },
    { from: "M−", to: "4", wire: "M− to 4" },
    { from: "4", to: "5", wire: "4 to 5" },
    { from: "5", to: "B−", wire: "5 to B−" },
  ];
  const WIRES = LINKS.filter((l) => l.wire).map((l) => l.wire);

  // Every point that can be reached from a start point. state: { on, broken (a wire's name, or null) }
  function reach(start, state, throughSwitch) {
    const seen = new Set([start]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const link of LINKS) {
        if (link.wire && link.wire === state.broken) continue;
        if (link.part === "switch" && !throughSwitch) continue;
        for (const [a, b] of [[link.from, link.to], [link.to, link.from]]) {
          if (seen.has(a) && !seen.has(b)) {
            seen.add(b);
            grew = true;
          }
        }
      }
    }
    return seen;
  }

  // Current flows only around a whole loop: switch on and no wire broken
  const whole = (state) => state.on && !state.broken;
  const current = (state) => (whole(state) ? amps(BATTERIES[state.battery], state.load) : 0);

  // Volts from the red probe to the black one. With current flowing, everything on the battery's + side of the
  // motor sits at the terminal voltage. With none, each point sits at whichever battery end it still reaches,
  // so the whole battery voltage shows across a gap
  function volts(red, black, state) {
    const battery = BATTERIES[state.battery];
    let high;
    let level;
    if (whole(state)) {
      level = terminal(battery, current(state));
      high = new Set(POINTS.slice(0, POINTS.indexOf("M+") + 1));
      const at = (point) => (high.has(point) ? level : 0);
      return at(red) - at(black);
    }
    const plus = reach("B+", state, state.on);
    const minus = reach("B−", state, state.on);
    const at = (point) => (plus.has(point) ? battery.volts : minus.has(point) ? 0 : null);
    const [r, b] = [at(red), at(black)];
    return r === null || b === null ? 0 : r - b;
  }

  // The continuity setting sends its own small current between the probes. It is only for a circuit with the
  // power off, so the switch counts as open: true means a path of wire (or the motor's coil) joins the two points
  const continuity = (red, black, state) => reach(red, { ...state, on: false }, false).has(black);

  return { MOTOR_TURNS, WHEEL_AROUND, MOTOR_PUSH, DRIVING, DRIVEN, GEARINGS, ratio, wheelTurns, freeSpeed, stallPush, kept, speedUnder, load,
    BATTERIES, WINDING, FREE_AMPS, stallAmps, amps, terminal, POINTS, LINKS, WIRES, reach, whole, current, volts, continuity };
}

globalThis.BenchModel = benchModel();
