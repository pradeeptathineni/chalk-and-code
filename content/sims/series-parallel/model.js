// Series and parallel. No drawing in here.
//
// Ideal model: a 3 V battery, and bulbs that each behave like a 6 ohm resistor.
// (A real filament's resistance rises as it heats, so real numbers differ a little.)
//   series   : one path. Resistances add, so current = V / (n × R), the same everywhere.
//              One bulb out breaks the only path.
//   parallel : one path per bulb. Each bulb gets the full V, so each carries V / R.
//              The battery supplies the sum of the branch currents.
// A bare wire across the battery has almost no resistance, and the fuse in the battery's lead blows.

function wiringModel() {
  const VOLTS = 3, OHMS = 6;
  // `out` says which bulbs are unscrewed; only the first `count` are in the circuit
  function currents(parallel, count, out, blown = false) {
    const missing = out.slice(0, count).some(Boolean);
    return Array.from({ length: count }, (_, i) => (blown ? 0 : parallel ? (out[i] ? 0 : VOLTS / OHMS) : missing ? 0 : VOLTS / (count * OHMS)));
  }
  const battery = (parallel, list) => (parallel ? list.reduce((a, b) => a + b, 0) : list[0]);
  // The board: dots in COLS columns and ROWS rows, and a place for one piece between each pair of neighbors
  const COLS = 4, ROWS = 3, INSIDE = 0.05, WIRE = 0.001, FUSE = 5, LIT = 0.05, RESISTOR = 12;
  const slots = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (c + 1 < COLS) slots.push({ a: r * COLS + c, b: r * COLS + c + 1 });
    if (r + 1 < ROWS) slots.push({ a: r * COLS + c, b: (r + 1) * COLS + c });
  }
  // The battery fills the upper place on the left side, its + end on the top dot
  const BATTERY = slots.findIndex((s) => s.a === 0 && s.b === COLS);
  const ohms = (piece) => (!piece ? Infinity : piece.kind === "bulb" ? (piece.out ? Infinity : OHMS) : piece.kind === "switch" && piece.open ? Infinity : piece.kind === "resistor" ? RESISTOR : WIRE);

  // `pieces` holds, for each place, nothing or { kind: "wire" | "bulb" | "resistor" | "switch", out, open }. Returns the current
  // through each place, from its first dot to its second, and what the battery gives. A blown fuse gives nothing
  function solve(pieces) {
    const n = COLS * ROWS, plus = slots[BATTERY].a, minus = slots[BATTERY].b;
    const G = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    const join = (a, b, g) => { G[a][a] += g; G[b][b] += g; G[a][b] -= g; G[b][a] -= g; };
    pieces.forEach((piece, i) => { if (i !== BATTERY && ohms(piece) < Infinity) join(slots[i].a, slots[i].b, 1 / ohms(piece)); });
    // The battery: 3 V behind a small resistance of its own
    join(plus, minus, 1 / INSIDE);
    G[plus][n] += VOLTS / INSIDE;
    G[minus][n] -= VOLTS / INSIDE;
    // A leak far too small to matter holds dots that nothing touches, and the - end is zero volts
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
    const volts = G.map((row, i) => row[n] / row[i]);
    const given = (VOLTS - (volts[plus] - volts[minus])) / INSIDE;
    const blown = given > FUSE;
    const through = slots.map((s, i) => (blown || i === BATTERY || ohms(pieces[i]) === Infinity ? 0 : (volts[s.a] - volts[s.b]) / ohms(pieces[i])));
    return { through, battery: blown ? 0 : given, blown };
  }

  // The puzzles, each checked by trying the board out as it stands
  const bulbs = (pieces) => pieces.flatMap((piece, i) => (piece?.kind === "bulb" ? [i] : []));
  const amps = (pieces) => { const s = solve(pieces); return bulbs(pieces).map((i) => Math.abs(s.through[i])); };
  const changed = (pieces, i, change) => pieces.map((piece, k) => (k === i ? { ...piece, ...change } : piece));
  const full = (a) => a > 0.45, dim = (a) => a > LIT && a < 0.3;
  const puzzles = [
    { ask: "Light one bulb.", done: (p) => amps(p).some(full) },
    { ask: "Light two bulbs, each as bright as one alone.", done: (p) => amps(p).filter(full).length >= 2 },
    { ask: "Light two bulbs that share one path, so each is dim.", done: (p) => amps(p).filter(dim).length >= 2 },
    { ask: "Add a switch that puts one bulb out while another stays lit.", done: (p) => p.some((piece, i) => {
      if (piece?.kind !== "switch") return false;
      const on = amps(changed(p, i, { open: false })), off = amps(changed(p, i, { open: true }));
      return on.some((a, k) => a > LIT && off[k] <= LIT) && on.some((a, k) => a > LIT && off[k] > LIT);
    }) },
    { ask: "Light three bulbs so that unscrewing any one leaves the other two lit.", done: (p) => {
      const lit = bulbs(p).filter((i) => amps(p)[bulbs(p).indexOf(i)] > LIT);
      return lit.length >= 3 && lit.every((out) => amps(changed(p, out, { out: true })).filter((a) => a > LIT).length >= lit.length - 1);
    } },
    { ask: "Light one bulb brightly and two others dimly, all at once.", done: (p) => amps(p).some(full) && amps(p).filter(dim).length >= 2 },
  ];

  return { VOLTS, OHMS, RESISTOR, currents, battery, COLS, ROWS, LIT, slots, BATTERY, solve, puzzles };
}

globalThis.WiringModel = wiringModel();
