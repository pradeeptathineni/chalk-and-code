// Build a circuit from loose parts. Nine posts in a three-by-three square, and twelve gaps between neighboring posts.
// Each gap is empty or holds one part: a wire, a battery, a bulb, or a switch.
// Pure physics, no drawing. Used by sketch.js and checked by tools/tests/kit-model.test.mjs.
//
// Every part is a resistance between its two posts, and a battery is also a push of 1.5 volts. The voltage at every
// post is found from one rule: the current into a post equals the current out of it. So any shape the learner
// builds is solved the same way, with one loop or several.

(function () {
  const CELL = 1.5; // volts
  const OHMS = { wire: 0.02, battery: 0.3, bulb: 10, switch: 0.02 }; // a battery's 0.3 is inside it
  const SHORT = 2; // amps from a battery: more than this and it is a short circuit
  const GLOW = 0.02; // watts: less than this and a bulb looks dark
  const ONE = (CELL / (OHMS.bulb + OHMS.battery + 2 * OHMS.wire)) ** 2 * OHMS.bulb; // one bulb on one battery, watts

  // Posts are numbered 0 to 8, row by row. Gaps 0 to 5 run across, gaps 6 to 11 run down.
  const GAPS = [];
  const ROWS = ["top", "middle", "bottom"];
  const COLS = ["left", "middle", "right"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) GAPS.push({ from: r * 3 + c, to: r * 3 + c + 1, name: `${ROWS[r]} row, ${COLS[c]} gap` });
  const DOWN = ["left side", "middle line", "right side"];
  for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) GAPS.push({ from: r * 3 + c, to: (r + 1) * 3 + c, name: `${DOWN[c]}, ${r === 0 ? "upper" : "lower"} gap` });

  // A board is twelve gaps. A gap is null or { part, flipped, open }.
  //   battery: its + end is at the gap's `from` post, or at `to` when flipped
  //   switch: carries nothing when open
  const empty = () => GAPS.map(() => null);

  // The board a learner first sees: a battery on the left, a bulb on the right, an open switch on top, wires between.
  function starter() {
    const b = empty();
    b[6] = { part: "battery" }; // left side, upper
    b[7] = { part: "wire" };
    b[0] = { part: "switch", open: true };
    b[1] = { part: "wire" };
    b[10] = { part: "bulb" }; // right side, upper
    b[11] = { part: "wire" };
    b[4] = { part: "wire" };
    b[5] = { part: "wire" };
    return b;
  }

  const carries = (g) => g && !(g.part === "switch" && g.open);

  // Solve a small set of equations, a·x = b, by elimination
  function eliminate(a, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let best = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[best][i])) best = r;
      [a[i], a[best]] = [a[best], a[i]];
      [b[i], b[best]] = [b[best], b[i]];
      for (let r = i + 1; r < n; r++) {
        const f = a[r][i] / a[i][i];
        for (let c = i; c < n; c++) a[r][c] -= f * a[i][c];
        b[r] -= f * b[i];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = b[i];
      for (let c = i + 1; c < n; c++) sum -= a[i][c] * x[c];
      x[i] = sum / a[i][i];
    }
    return x;
  }

  // Voltage at each post, and the current in each gap, counted positive from its `from` post to its `to` post
  function solve(board) {
    const a = Array.from({ length: 9 }, () => new Array(9).fill(0));
    const b = new Array(9).fill(0);
    for (let i = 0; i < 9; i++) a[i][i] = 1e-9; // a hair of leak, so a post touching nothing still has an answer
    board.forEach((g, i) => {
      if (!carries(g)) return;
      const { from, to } = GAPS[i];
      const k = 1 / OHMS[g.part];
      a[from][from] += k; a[to][to] += k; a[from][to] -= k; a[to][from] -= k;
      if (g.part === "battery" && !g.dead) {
        const push = (g.flipped ? -1 : 1) * CELL * k; // pushes current out of its + end, into the post there
        b[from] += push; b[to] -= push;
      }
    });
    const volts = eliminate(a, b);
    const amps = board.map((g, i) => {
      if (!carries(g)) return 0;
      const { from, to } = GAPS[i];
      const drop = volts[from] - volts[to];
      const through = (g.part === "battery" && !g.dead ? drop - (g.flipped ? -1 : 1) * CELL : drop) / OHMS[g.part];
      return Math.abs(through) < 1e-6 ? 0 : through;
    });
    return { volts, amps };
  }

  // What a learner would see
  function look(board) {
    const { amps } = solve(board);
    const bulbs = [];
    const batteries = [];
    board.forEach((g, i) => {
      if (!g) return;
      if (g.part === "bulb") {
        const watts = amps[i] ** 2 * OHMS.bulb;
        bulbs.push({ gap: i, amps: Math.abs(amps[i]), watts, lit: watts >= GLOW, glow: Math.min(1.6, Math.sqrt(watts / ONE)) });
      }
      if (g.part === "battery") batteries.push({ gap: i, amps: Math.abs(amps[i]) });
    });
    const most = Math.max(0, ...batteries.map((x) => x.amps));
    const flowing = amps.some((x) => x !== 0);
    // Nothing flows, yet one battery by itself would drive a current: the loop is whole and the pushes cancel
    const cancel = !flowing && batteries.length > 1 && batteries.some((one) => solve(board.map((g, i) => (g && g.part === "battery" && i !== one.gap ? { ...g, dead: true } : g))).amps.some((x) => x !== 0));
    return {
      amps, bulbs, batteries,
      lit: bulbs.filter((x) => x.lit).length,
      flowing, cancel,
      short: most > SHORT,
      most,
      openSwitch: board.some((g) => g && g.part === "switch" && g.open),
    };
  }

  const tidy = (amps) => (amps >= 1 ? `${amps.toFixed(1)} amps` : `${amps.toFixed(2)} amps`);
  const count = (n, word) => `${["No", "One", "Two", "Three", "Four", "Five", "Six"][n] || n} ${word}${n === 1 ? "" : "s"}`;

  function say(board) {
    const s = look(board);
    if (!board.some(Boolean)) return "The board is empty. Choose a gap between two posts, then choose a part to put in it.";
    if (!s.batteries.length) return "There is no battery on the board, so nothing pushes the charges. Nothing flows, whatever else you connect.";
    if (s.cancel) return `The loop is complete, but the batteries push against each other, and their pushes cancel. Nothing flows, so ${s.bulbs.length ? "no bulb lights" : "nothing happens"}. Turn one battery around.`;
    if (!s.flowing) return `There is no complete loop. Charges need an unbroken path from one end of the battery, through the parts, and back to its other end.${s.openSwitch ? " An open switch is a gap in the path." : ""} Nothing flows anywhere, so ${s.bulbs.length ? "no bulb lights" : "nothing happens"}.`;
    if (s.short) return `A short circuit. There is a path from one end of the battery to the other with no bulb in it, so nothing holds the current back: ${tidy(s.most)} rush around it. A real battery would get hot and go flat in minutes.${s.bulbs.length ? (s.lit ? " The current that takes the easy path is missing from the bulbs." : s.bulbs.length === 1 ? " The bulb stays dark, because the current takes the easy path around it." : " The bulbs stay dark, because the current takes the easy path around them.") : ""}`;
    if (!s.bulbs.length) return `Current flows: ${tidy(s.most)} through the battery. There is no bulb on the board to show it.`;
    if (!s.lit) return `Current flows, ${tidy(s.most)} through the battery, but too little reaches any bulb to make it glow. Batteries turned against each other cancel their pushes.`;
    const dark = s.bulbs.length - s.lit;
    const powers = s.bulbs.filter((x) => x.lit).map((x) => x.watts);
    const even = Math.max(...powers) / Math.min(...powers) < 1.1;
    const level = Math.max(...powers) / ONE;
    const how = level > 1.5 ? "brighter than one bulb on one battery" : level < 0.67 ? "dimmer than one bulb on one battery" : "about as bright as one bulb on one battery";
    return `The loop is complete. ${count(s.lit, "bulb")} ${s.lit === 1 ? "is" : "are"} lit${s.lit > 1 ? (even ? ", all the same" : ", not all the same") : ""}: ${s.lit > 1 && !even ? "the brightest is " : ""}${how}. ${tidy(s.most)} flow through the battery.${dark ? ` ${count(dark, "bulb")} ${dark === 1 ? "is" : "are"} dark: ${dark === 1 ? "it is" : "they are"} not on a complete path, or a wire gives the current an easier way around.` : ""}`;
  }

  // The board in words, gap by gap
  function list(board) {
    const names = board.map((g, i) => {
      if (!g) return null;
      const what = g.part === "switch" ? `${g.open ? "an open" : "a closed"} switch` : g.part === "battery" ? "a battery" : g.part === "bulb" ? "a bulb" : "a wire";
      return `${what} in the ${GAPS[i].name}`;
    }).filter(Boolean);
    return names.length ? `On the board: ${names.join("; ")}.` : "";
  }

  globalThis.KitModel = { CELL, OHMS, SHORT, GLOW, ONE, GAPS, empty, starter, solve, look, say, list, tidy };
})();
