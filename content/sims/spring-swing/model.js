// spring-swing/model.js - A mass bouncing on a spring, and the same mass pushed in time by a hand at the top of the spring.
// No drawing in here, so every number can be tested in Node (tools/tests/spring-swing-model.test.mjs).
//
// What the model leaves out: the spring has no mass of its own and never goes slack, and in the bouncing view nothing
// rubs, so the bounce never dies away. Heights are measured from where the mass hangs at rest.

function springSwingModel() {
  const G = 9.8; // newtons for each kilogram
  const HAND = 1; // the hand moves the top of the spring this many centimeters each way
  const FRICTION = { light: 0.3, medium: 0.6, heavy: 1.2 }; // how fast a swing dies away, for each second
  const START = {
    spring: { mass: 0.5, stiffness: 20, pull: 10 },
    push: { rate: 0.5, own: 1, friction: "light" },
  };
  const TURN = 2 * Math.PI;

  // Seconds for one whole bounce of a mass (kilograms) on a spring (newtons for each meter of stretch)
  const period = (mass, stiffness) => TURN * Math.sqrt(mass / stiffness);
  // Seconds for one whole swing, over and back, of a pendulum this many meters long
  const pendulumPeriod = (length, g = G) => TURN * Math.sqrt(length / g);
  // Height of the bouncing mass above its rest place, in centimeters, this many seconds after it was let go from below
  const height = (set, seconds) => -set.pull * Math.cos((TURN * seconds) / period(set.mass, set.stiffness));
  // Whole bounces finished since it was let go
  const bounces = (set, seconds) => Math.floor(seconds / period(set.mass, set.stiffness) + 1e-9);

  // The pushed swing. Where the hand is, in centimeters above its middle
  const hand = (set, seconds) => HAND * Math.sin(TURN * set.rate * seconds);
  // The size the swing settles to, in centimeters each way, once the pushing has gone on long enough
  function steady(set) {
    const [own, push, rub] = [TURN * set.own, TURN * set.rate, FRICTION[set.friction]];
    return (HAND * own * own) / Math.hypot(own * own - push * push, rub * push);
  }
  // The pull on the mass for each kilogram: the spring pulls it toward the hand, and rubbing slows it
  const pullOn = (set, x, v, seconds) => -((TURN * set.own) ** 2) * (x - (set.held ?? hand(set, seconds))) - FRICTION[set.friction] * v;
  // Move the swing on by a small time (Runge-Kutta, four looks at the pull for each step)
  function step(set, state, dt) {
    const { x, v, t } = state;
    const a1 = pullOn(set, x, v, t);
    const a2 = pullOn(set, x + (v * dt) / 2, v + (a1 * dt) / 2, t + dt / 2);
    const a3 = pullOn(set, x + (v * dt) / 2 + (a1 * dt * dt) / 4, v + (a2 * dt) / 2, t + dt / 2);
    const a4 = pullOn(set, x + v * dt + (a2 * dt * dt) / 2, v + a3 * dt, t + dt);
    return { x: x + v * dt + ((a1 + a2 + a3) * dt * dt) / 6, v: v + ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6, t: t + dt };
  }
  // Run on for some seconds from a state, and report the widest the swing got in the last whole push
  function run(set, state, seconds, dt = 1 / 240) {
    let s = { ...state };
    let widest = 0;
    const last = 1 / set.rate;
    for (let n = Math.round(seconds / dt); n > 0; n--) {
      s = step(set, s, dt);
      if (n * dt <= last) widest = Math.max(widest, Math.abs(s.x));
    }
    return { state: s, widest };
  }

  return { G, HAND, FRICTION, START, period, pendulumPeriod, height, bounces, hand, steady, step, run };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.SpringSwing = springSwingModel();
