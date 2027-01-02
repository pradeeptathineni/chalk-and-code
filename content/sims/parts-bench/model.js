// What each small part does with a battery. No drawing in here. The numbers are typical of small hobby parts; a real
// part's data sheet or label is the thing to trust.
//
//   LED           one way only, about 2 V, with a 330 ohm resistor: I = (V − 2) / 330
//   Motor         made for about 3 V: turns faster with more volts, backwards if swapped. Its coil is 5 ohms, and
//                 spinning makes a back voltage:   I = (V − back) / 5. Spinning freely it needs only 0.15 A
//   Buzzer        one way only, made for 3 to 5 V
//   Light sensor  its resistance falls in bright light. In a divider with a fixed
//                 10 kilohm resistor:   out = V × 10000 / (10000 + sensor)

function partsModel() {
  // Sensor resistance in ohms: 100 kilohm in the dark down to 1 kilohm in bright light
  const sensorOhms = (light) => 100000 * Math.pow(0.01, light / 100);
  const dividerOut = (volts, light) => (volts * 10000) / (10000 + sensorOhms(light));
  const ledMilliamps = (volts) => (Math.max(volts - 2, 0) / 330) * 1000;

  // What a part is doing. `leads` is "right" or "swapped" for a connected part, anything else for one that isn't.
  // `out` is how strongly it does its thing: 0 to 1, or for the motor its speed and direction
  const COIL = 5, FREE = 0.15;
  const motorAmps = (volts, held) => (held || volts < 1 ? volts / COIL : FREE);

  function doing(part, { volts, light = 50, leads = "right", burnt = false, held = false }) {
    if (part === "light") {
      const out = dividerOut(volts, light);
      return { out, say: `output ${out.toFixed(1)} V of ${volts.toFixed(1)} V`, current: `${((volts / (10000 + sensorOhms(light))) * 1000).toFixed(2)} mA` };
    }
    if (leads !== "right" && leads !== "swapped") return { out: 0, say: "not connected", current: "none" };
    const back = leads === "swapped";
    if (part === "led") {
      if (burnt) return { out: 0, say: "burnt out: too much current for too long", current: "0.0 mA" };
      const mA = back ? 0 : ledMilliamps(volts);
      const say = back ? "dark: an LED passes current one way only" : mA === 0 ? "dark: under about 2 V" : mA > 20 ? "over 20 mA: too much for it" : "lit";
      return { out: Math.min(mA / 15, 1), say, current: `${mA.toFixed(1)} mA`, strained: mA > 20 };
    }
    if (part === "motor") {
      const turning = volts >= 1 && !held, amps = motorAmps(volts, held);
      const spun = `back voltage ${(volts - amps * COIL).toFixed(2)} V`;
      const say = held ? "held still: no back voltage, and all the energy turns to heat" : !turning ? "not enough push to get it turning" : volts > 4.5 ? "far above 3 V: it will overheat and wear out" : `${back ? "turning the other way" : "turning"}, ${spun}`;
      return { out: turning ? (back ? -volts : volts) / 3 : 0, say, current: `${Math.round(amps * 1000)} mA` };
    }
    const say = back ? "silent: connected backwards" : volts < 3 ? "too little voltage to sound properly" : volts > 5 ? "above its 5 V rating" : "beeping";
    return { out: !back && volts >= 3 ? 1 : 0, say, current: volts >= 3 && !back ? "a few tens of mA" : "none" };
  }

  // The board: dots in COLS columns and ROWS rows, and a place for one piece between each pair of neighbors
  const COLS = 4, ROWS = 3, INSIDE = 0.5, WIRE = 0.001, FUSE = 2;
  const slots = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (c + 1 < COLS) slots.push({ a: r * COLS + c, b: r * COLS + c + 1 });
    if (r + 1 < ROWS) slots.push({ a: r * COLS + c, b: (r + 1) * COLS + c });
  }
  // The battery fills the upper place on the left side
  const BATTERY = slots.findIndex((s) => s.a === 0 && s.b === COLS);
  // A one-way part passes current only from its "+" leg, once the voltage across it passes `drop`
  const oneWay = { led: { drop: 2, ohms: 10 }, buzzer: { drop: 0, ohms: 150 } };
  const ohmsOf = (piece, light) =>
    piece.kind === "resistor" ? (piece.big ? 10000 : 330) : piece.kind === "motor" ? 20 : piece.kind === "sensor" ? sensorOhms(light) : piece.kind === "switch" && piece.open ? Infinity : WIRE;

  // `pieces` holds, for each place, nothing or { kind, turned, burnt, big, open }. Returns the current through each place,
  // from its first dot to its second, the voltage across it, and what the battery gives. A blown fuse gives nothing
  function solve(pieces, { volts, light = 50, flipped = false }) {
    const n = COLS * ROWS, plus = flipped ? slots[BATTERY].b : slots[BATTERY].a, minus = flipped ? slots[BATTERY].a : slots[BATTERY].b;
    const on = new Set();
    let at, blown = false;
    // Guess which one-way parts conduct, solve, and correct the guess until it agrees with itself
    for (let round = 0; round < 40; round++) {
      const G = Array.from({ length: n }, () => new Array(n + 1).fill(0));
      const join = (a, b, g) => { G[a][a] += g; G[b][b] += g; G[a][b] -= g; G[b][a] -= g; };
      const feed = (from, to, amps) => { G[to][n] += amps; G[from][n] -= amps; };
      pieces.forEach((piece, i) => {
        if (!piece || i === BATTERY) return;
        const { a, b } = slots[i], part = oneWay[piece.kind];
        if (!part) {
          const r = ohmsOf(piece, light);
          if (r < Infinity) join(a, b, 1 / r);
        } else if (on.has(i) && !piece.burnt) {
          const [from, to] = piece.turned ? [b, a] : [a, b];
          join(from, to, 1 / part.ohms);
          // The drop works against the current
          feed(to, from, part.drop / part.ohms);
        }
      });
      join(plus, minus, 1 / INSIDE);
      feed(minus, plus, volts / INSIDE);
      for (let i = 0; i < n; i++) G[i][i] += 1e-9;
      G[minus].fill(0);
      G[minus][minus] = 1;
      for (let col = 0; col < n; col++) {
        let best = col;
        for (let r = col + 1; r < n; r++) if (Math.abs(G[r][col]) > Math.abs(G[best][col])) best = r;
        [G[col], G[best]] = [G[best], G[col]];
        for (let r = 0; r < n; r++) if (r !== col && G[r][col]) {
          const f = G[r][col] / G[col][col];
          for (let k = col; k <= n; k++) G[r][k] -= f * G[col][k];
        }
      }
      at = G.map((row, i) => row[n] / row[i]);
      // One part at a time changes its mind, which keeps two side by side from swapping forever
      const wrong = pieces.findIndex((piece, i) => {
        const part = piece && oneWay[piece.kind];
        if (!part || piece.burnt) return false;
        const forward = (at[slots[i].a] - at[slots[i].b]) * (piece.turned ? -1 : 1);
        return on.has(i) ? forward < part.drop - 1e-6 : forward > part.drop + 1e-6;
      });
      if (wrong < 0) break;
      if (on.has(wrong)) on.delete(wrong); else on.add(wrong);
    }
    const given = (volts - (at[plus] - at[minus])) / INSIDE;
    blown = given > FUSE;
    const across = slots.map((s) => (blown ? 0 : at[s.a] - at[s.b]));
    const through = slots.map((s, i) => {
      const piece = pieces[i];
      if (blown || !piece || i === BATTERY) return 0;
      const part = oneWay[piece.kind];
      if (!part) return across[i] / ohmsOf(piece, light);
      if (!on.has(i) || piece.burnt) return 0;
      const way = piece.turned ? -1 : 1;
      return (way * (way * across[i] - part.drop)) / part.ohms;
    });
    return { through, across, battery: blown ? 0 : given, blown };
  }

  // What a part on the board is doing
  const lit = (amps) => Math.abs(amps) > 0.0002;
  const strained = (amps) => Math.abs(amps) > 0.02;
  const sounding = (volts) => Math.abs(volts) >= 3;
  const turning = (volts) => Math.abs(volts) >= 1;

  const working = (pieces, setting) => {
    const s = solve(pieces, setting);
    const of = (kind) => pieces.flatMap((piece, i) => (piece?.kind === kind ? [i] : []));
    return {
      leds: of("led").filter((i) => lit(s.through[i])),
      safe: of("led").every((i) => !strained(s.through[i])),
      motors: of("motor").filter((i) => turning(s.across[i])),
      buzzers: of("buzzer").filter((i) => sounding(s.across[i]) && Math.abs(s.through[i]) > 0.001),
    };
  };

  // The goals, each checked by trying the board out, with the light and the battery moved where the goal says
  const goals = [
    { ask: "Light an LED without hurting it, at 9 volts.", done: (p) => { const w = working(p, { volts: 9 }); return w.leds.length > 0 && w.safe; } },
    { ask: "Run the motor and sound the buzzer at the same time.", done: (p, now) => { const w = working(p, now); return w.motors.length > 0 && w.buzzers.length > 0; } },
    { ask: "Make one LED light with the battery either way round.", done: (p, now) => {
      const a = working(p, { ...now, flipped: false }), b = working(p, { ...now, flipped: true });
      return a.leds.length > 0 && b.leds.length > 0 && a.safe && b.safe;
    } },
    { ask: "Make a night light: an LED that is out in bright light and on in the dark.", done: (p, now) => {
      const day = working(p, { ...now, light: 100 }), night = working(p, { ...now, light: 0 });
      return night.leds.some((i) => !day.leds.includes(i)) && night.safe && day.safe;
    } },
  ];

  return { sensorOhms, dividerOut, ledMilliamps, doing, COLS, ROWS, slots, BATTERY, solve, lit, strained, sounding, turning, goals };
}

globalThis.PartsModel = partsModel();
