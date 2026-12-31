// The radio bench's physics, with no drawing in it, so every number on screen can be tested.
//
// A crystal radio is four jobs in a row:
//   1. The antenna wire: each station's wave pushes the wire's charges back and forth, a tiny voltage.
//   2. The coil and capacitor: they ring at one frequency, so one station's push builds up and the rest don't.
//   3. The diode: lets current through one way, so the fast swings no longer cancel out.
//   4. The earpiece: too slow to follow the fast swings, it follows their size, which is the sound.
//
// What is worked out exactly, and what is simplified, is listed in content/sims/radio-bench/index.html.
// radioModel is one self-contained function so the sound thread can be handed its source text.

function radioModel() {
  const TAU = 2 * Math.PI;
  const EPS0 = 8.854e-12; // farads per meter
  const MU0 = 4e-7 * Math.PI; // henries per meter
  const LIGHT = 299792458; // meters per second
  const COPPER = 1.68e-8; // ohm meters
  const THERMAL = 0.02585; // volts: kT/q at 300 K

  // Three made-up stations in the AM broadcast band. Field strength is what a strong local station gives a few
  // kilometers away, or a big one across town (a few millivolts per meter)
  const STATIONS = [
    { id: "low", name: "640", hz: 640e3, field: 0.006, depth: 0.8 },
    { id: "mid", name: "980", hz: 980e3, field: 0.0015, depth: 0.8 },
    { id: "high", name: "1360", hz: 1360e3, field: 0.003, depth: 0.8 },
  ];

  // Diodes: saturation current and ideality factor, typical published values.
  // Germanium conducts at far smaller voltages, which is why crystal sets use it
  const DIODES = {
    germanium: { is: 1e-6, n: 1.4 },
    silicon: { is: 2.52e-9, n: 1.752 },
  };

  const WIRE_RADIUS = 0.0005; // antenna wire, meters
  const GROUND_OHMS = 30; // a rod or cold-water pipe
  const NO_GROUND_FARADS = 20e-12; // with no ground wire the return path is only the set's stray capacitance to earth
  const LEAD_METERS = 0.3; // with no antenna, the hookup wire still picks up a little
  const STRAY_FARADS = 10e-12; // wiring across the coil
  const FORMER_RADIUS = 0.0325; // coil former, meters (a 65 mm tube)
  const COIL_WIRE_RADIUS = 0.000225; // 0.45 mm enamelled wire
  const COIL_PITCH = 0.0005; // turns wound side by side
  const PROXIMITY = 3; // neighboring turns crowd the current: extra loss over a straight wire
  const EAR_FARADS = 4.7e-9; // crystal earpiece
  const EAR_OHMS = 47e3; // the resistor across it that lets it discharge

  const DEFAULTS = {
    antenna: true, meters: 8, ground: true, coil: true, turns: 44,
    capacitor: true, picofarads: 150, diode: "germanium", earpiece: true,
  };

  // ln of the modified Bessel function I0 (Abramowitz and Stegun 9.8.1 and 9.8.2)
  function lnI0(x) {
    x = Math.abs(x);
    if (x <= 3.75) {
      const t = (x / 3.75) ** 2;
      return Math.log(1 + t * (3.5156229 + t * (3.0899424 + t * (1.2067492 + t * (0.2659732 + t * (0.0360768 + t * 0.0045813))))));
    }
    const t = 3.75 / x;
    const poly = 0.39894228 + t * (0.01328592 + t * (0.00225319 + t * (-0.00157565 + t * (0.00916281
      + t * (-0.02057706 + t * (0.02635537 + t * (-0.01647633 + t * 0.00392377)))))));
    return x - 0.5 * Math.log(x) + Math.log(poly);
  }

  // I1(x) / I0(x), from 9.8.3 and 9.8.4 of the same tables: how much of a diode's current is at the carrier's own frequency
  function besselRatio(x) {
    if (x <= 3.75) {
      const t = (x / 3.75) ** 2;
      const i1 = x * (0.5 + t * (0.87890594 + t * (0.51498869 + t * (0.15084934 + t * (0.02658733 + t * (0.00301532 + t * 0.00032411))))));
      return i1 / Math.exp(lnI0(x));
    }
    const t = 3.75 / x;
    const top = 0.39894228 + t * (-0.03988024 + t * (-0.00362018 + t * (0.00163801 + t * (-0.01031555
      + t * (0.02282967 + t * (-0.02895312 + t * (0.01787654 - t * 0.00420059)))))));
    const bottom = 0.39894228 + t * (0.01328592 + t * (0.00225319 + t * (-0.00157565 + t * (0.00916281
      + t * (-0.02057706 + t * (0.02635537 + t * (-0.01647633 + t * 0.00392377)))))));
    return top / bottom;
  }

  // A single-layer coil: Wheeler's formula, good to about 1% for this shape
  function coil(turns, hz = 1e6) {
    const inch = 0.0254;
    const r = FORMER_RADIUS / inch;
    const length = (turns * COIL_PITCH) / inch;
    const henries = ((r * r * turns * turns) / (9 * r + 10 * length)) * 1e-6;
    // Resistance: at radio frequency the current crowds into a thin skin of the wire
    const wire = turns * TAU * FORMER_RADIUS;
    const steady = (COPPER * wire) / (Math.PI * COIL_WIRE_RADIUS ** 2);
    const skin = Math.sqrt(COPPER / (Math.PI * hz * MU0));
    const ohms = steady * Math.max(1, COIL_WIRE_RADIUS / (2 * skin) + 0.25) * PROXIMITY;
    return { henries, ohms, wireMeters: wire };
  }

  // A straight wire much shorter than the wave: it acts as a small capacitor to the ground
  function antenna(setup, hz) {
    const meters = setup.antenna ? setup.meters : LEAD_METERS;
    const own = (TAU * EPS0 * meters) / (Math.log(meters / WIRE_RADIUS) - 1);
    const farads = setup.ground ? own : (own * NO_GROUND_FARADS) / (own + NO_GROUND_FARADS);
    const wave = LIGHT / hz;
    const radiation = 40 * Math.PI ** 2 * (meters / wave) ** 2;
    return { meters, farads, ohms: radiation + (setup.ground ? GROUND_OHMS : 0), height: meters / 2 };
  }

  const diodeOf = (setup) => (setup.diode ? DIODES[setup.diode] : null);

  // Capacitance the coil rings with: the tuning capacitor, the wiring, and the antenna itself
  function ringingFarads(setup, hz = 1e6) {
    let farads = STRAY_FARADS + antenna(setup, hz).farads + (setup.capacitor ? setup.picofarads * 1e-12 : 0);
    if (!setup.diode && setup.earpiece) farads += EAR_FARADS; // earpiece wired straight across the coil
    return farads;
  }

  // The frequency the coil and capacitor ring at, or 0 with no coil
  function tunedTo(setup) {
    if (!setup.coil) return 0;
    return 1 / (TAU * Math.sqrt(coil(setup.turns).henries * ringingFarads(setup)));
  }

  // Voltage across the coil for each volt the wave puts on the antenna, at one frequency.
  // The antenna (a resistor and a capacitor in a row) feeds the coil, capacitor, and detector side by side
  function gain(setup, hz, load) {
    const w = TAU * hz;
    const a = antenna(setup, hz);
    // Antenna admittance 1/(R + 1/jwC), as real and imaginary parts
    const ax = -1 / (w * a.farads);
    const am = a.ohms * a.ohms + ax * ax;
    const ya = [a.ohms / am, -ax / am];
    let yr = 0;
    let yi = w * (ringingFarads(setup, hz) - a.farads);
    if (setup.coil) {
      const c = coil(setup.turns, hz);
      const x = w * c.henries;
      const m = c.ohms * c.ohms + x * x;
      yr += c.ohms / m;
      yi -= x / m;
    }
    const d = diodeOf(setup);
    // The detector takes energy from the ringing, like a resistor across the coil
    if (d) yr += 1 / (load || loading(setup));
    else if (setup.earpiece) yr += 1 / EAR_OHMS;
    const tr = ya[0] + yr;
    const ti = ya[1] + yi;
    const tm = tr * tr + ti * ti;
    return Math.hypot(ya[0] * tr + ya[1] * ti, ya[1] * tr - ya[0] * ti) / tm;
  }

  // Each station's carrier across the coil, in volts at its peak, before the sound changes its size
  function carriers(setup, load) {
    load = load || loading(setup);
    return STATIONS.map((s) => s.field * antenna(setup, s.hz).height * gain(setup, s.hz, load));
  }

  // The resistor the detector looks like to the coil. For a faint signal it is n kT/q over the diode's saturation current.
  // For a strong one the diode conducts only at the peaks, and it falls toward half the earpiece's resistor.
  // The size of the signal depends on this load, and the load on the signal, so close in on the pair that agree
  function loading(setup) {
    const d = diodeOf(setup);
    if (!d) return Infinity;
    const scale = d.n * THERMAL;
    const leak = (EAR_OHMS * d.is) / scale;
    let lo = Math.log(EAR_OHMS / 2);
    let hi = Math.log(scale / d.is);
    if (lo > hi) return scale / d.is;
    const settle = detector(setup, 1).settle;
    // More load means a smaller signal, which means less load: one crossing, found by halving
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const z = Math.max(...carriers(setup, Math.exp(mid))) / scale;
      const x = settle([z * scale]) / scale;
      const needs = z < 1e-6 ? scale / d.is : (z * scale) / (2 * d.is * (1 + x / leak) * besselRatio(z));
      if (Math.log(needs) > mid) lo = mid;
      else hi = mid;
    }
    return Math.exp((lo + hi) / 2);
  }

  // The detector. A diode's current is is*(exp(v/nVt) - 1). Averaged over the fast swings of carriers of sizes a1, a2...
  // on top of a steady output V, that is is*(exp(-V/nVt) * I0(a1/nVt) * I0(a2/nVt)... - 1): exact for an ideal diode
  // and carriers at unrelated frequencies. That average current fills the earpiece's capacitance; its resistor empties it.
  function detector(setup, rate, volts = 0) {
    // The steady part of the diode's current has to get back round through the coil. With no coil it has no way back:
    // the antenna is a capacitor to it, so it charges up once and stops
    const d = setup.coil ? diodeOf(setup) : null;
    const scale = d ? d.n * THERMAL : 1;
    const farads = setup.earpiece ? EAR_FARADS : 20e-12;
    const k = d ? d.is / (rate * farads * scale) : 0;
    const leak = d ? (EAR_OHMS * d.is) / scale : 1;
    let x = d ? volts / scale : 0; // output voltage in units of n kT/q
    return {
      // amplitudes in volts; returns the output voltage one sample later
      step(amplitudes) {
        if (!d) return 0;
        let drive = 0;
        for (const a of amplitudes) drive += lnI0(a / scale);
        // Backward Euler, solved by Newton's method. Starting near where the filling current stops being huge
        // saves the many small steps a cold start would take
        let y = Math.max(x, drive + Math.log(k));
        for (let i = 0; i < 40; i++) {
          const e = Math.exp(drive - y);
          const f = y - x - k * (e - 1 - y / leak);
          const step = f / (1 + k * (e + 1 / leak));
          y -= step;
          if (Math.abs(step) < 1e-9) break;
        }
        x = y;
        return x * scale;
      },
      // The level it settles at for steady carriers
      settle(amplitudes) {
        if (!d) return 0;
        let drive = 0;
        for (const a of amplitudes) drive += lnI0(a / scale);
        // The answer can't be below this, and Newton's method closes in steadily from below
        let y = Math.max(0, drive - Math.log(1 + drive / leak));
        for (let i = 0; i < 60; i++) {
          const e = Math.exp(drive - y);
          const step = (e - 1 - y / leak) / (-e - 1 / leak);
          y -= step;
          if (Math.abs(step) < 1e-10) break;
        }
        return y * scale;
      },
      reset() { x = 0; },
      volts: () => x * scale,
    };
  }

  // The one-way current through the diode at one instant, for the picture of "after the diode"
  function diodeCurrent(setup, volts) {
    const d = diodeOf(setup);
    return d ? d.is * (Math.exp(Math.min(volts / (d.n * THERMAL), 40)) - 1) : 0;
  }

  // What each station is playing, from -1 to 1. Tunes are old enough to belong to everyone
  const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);
  const TUNES = [
    // Ode to Joy (Beethoven, 1824), slow
    { beat: 0.42, notes: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62, 0] },
    // Twinkle, twinkle (French melody, 1761), quick and high
    { beat: 0.26, notes: [72, 72, 79, 79, 81, 81, 79, 0, 77, 77, 76, 76, 74, 74, 72, 0] },
    // Time pips: five short and one long
    { beat: 0.5, notes: [84, 0, 84, 0, 84, 0, 84, 0, 84, 0, 84, 84, 0, 0, 0, 0], pip: true },
  ];
  function program(index, t) {
    const tune = TUNES[index];
    const at = t / tune.beat;
    const slot = Math.floor(at) % tune.notes.length;
    const note = tune.notes[slot];
    if (!note) return 0;
    const into = at - Math.floor(at);
    const held = tune.pip && tune.notes[(slot + 1) % tune.notes.length] === note;
    const length = tune.pip && !held ? 0.2 : 0.9;
    const continues = tune.pip && slot > 0 && tune.notes[slot - 1] === note;
    if (into > length && !held) return 0;
    // Fade in and out over a few milliseconds so notes don't click
    const edge = 0.04;
    const fade = Math.min(continues ? 1 : into / edge, held ? 1 : (length - into) / edge, 1);
    const hz = NOTE(note);
    return fade * (0.8 * Math.sin(TAU * hz * t) + (tune.pip ? 0 : 0.2 * Math.sin(2 * TAU * hz * t)));
  }

  // Each station's size across the coil at time t, with its sound on it
  function amplitudes(base, t, out = []) {
    for (let i = 0; i < STATIONS.length; i++) out[i] = base[i] * (1 + STATIONS[i].depth * program(i, t));
    return out;
  }

  return {
    STATIONS, DIODES, DEFAULTS, EAR_OHMS, EAR_FARADS, THERMAL,
    lnI0, besselRatio, loading, coil, antenna, ringingFarads, tunedTo, gain, carriers, detector, diodeCurrent, program, amplitudes,
  };
}

globalThis.radioModel = radioModel;
globalThis.RadioModel = radioModel();
