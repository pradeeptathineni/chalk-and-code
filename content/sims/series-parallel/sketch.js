// Series and parallel: the same bulbs, wired two ways, and a board to build any circuit on. Tap a bulb to unscrew it,
// add bulbs, lay wires, bulbs, and switches, solve the puzzles, and lay a bare wire across the battery to see what a
// fuse is for. The sums are in model.js. Open with ?mode=parallel to start that way.

(() => {
  const M = WiringModel;
  const { dot, text } = Draw;
  const opens = new URLSearchParams(location.search).get("mode") === "parallel";
  let parallel = opens, count = 2, out = [false, false, false], short = false, blown = false, moved = 0;

  const list = () => M.currents(parallel, count, out, blown);
  const total = () => M.battery(parallel, list());

  const BUILD = 3;
  let board = M.slots.map(() => null), tool = "wire", puzzle = 0, cursor = 0, laying = false, last = -1, solved = M.solve(board);
  const TOOLS = { wire: "Wire", bulb: "Bulb", resistor: "Resistor", switch: "Switch", erase: "Erase" };
  const dotAt = (n) => ({ x: 40 + (n % M.COLS) * 87, y: 34 + Math.floor(n / M.COLS) * 96 });
  const middle = (i) => { const a = dotAt(M.slots[i].a), b = dotAt(M.slots[i].b); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const nearest = (at) => {
    let best = -1, least = 32;
    M.slots.forEach((_, i) => { const m = middle(i), d = Math.hypot(at.x - m.x, at.y - m.y); if (i !== M.BATTERY && d < least) { best = i; least = d; } });
    return best;
  };

  function settle(ui, note) {
    solved = M.solve(board);
    ui.out.set("total", `${solved.battery.toFixed(2)} A`);
    const lamps = board.flatMap((piece, i) => (piece?.kind === "bulb" ? [Math.abs(solved.through[i])] : []));
    ui.out.set("each", lamps.length ? lamps.map((a) => `${a.toFixed(2)} A`).join(", ") : "no bulbs yet");
    if (solved.blown) ui.say("A path with no bulb in it joins the battery's two ends: a huge current, and the fuse blew. Take that path apart.");
    else if (M.puzzles[puzzle].done(board)) {
      ui.say(`Solved: ${M.puzzles[puzzle].ask} Press Next puzzle.`);
      ui.done();
    } else ui.say(note ?? `Puzzle ${puzzle + 1} of ${M.puzzles.length}: ${M.puzzles[puzzle].ask}`);
  }

  // The tool in hand, used on one place. A finger drawn across places only lays or erases
  function use(ui, i, drawn) {
    if (i < 0 || i === last) return;
    last = i;
    const piece = board[i];
    if (tool === "erase") board[i] = null;
    else if (!piece || (piece.kind !== tool && !drawn)) board[i] = { kind: tool };
    else if (!drawn && piece.kind === "bulb") board[i] = { ...piece, out: !piece.out };
    else if (!drawn && piece.kind === "switch") board[i] = { ...piece, open: !piece.open };
    else if (!drawn) board[i] = null;
    settle(ui);
  }

  function buildControls(ui) {
    for (const [key, label] of Object.entries(TOOLS)) ui.button(label, () => { tool = key; ui.rebuild(); }, { on: tool === key, key });
    ui.button("Next puzzle", () => { puzzle = (puzzle + 1) % M.puzzles.length; settle(ui); });
    ui.button("Clear", () => { board = M.slots.map(() => null); settle(ui); });
  }

  function drawBoard(ui, g) {
    const { W, H } = ui;
    g.fillStyle = Chalk.board;
    g.fillRect(0, 0, W, H);
    const line = (a, b, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
    M.slots.forEach((slot, i) => {
      const a = dotAt(slot.a), b = dotAt(slot.b), m = middle(i), piece = board[i], amps = solved.through[i];
      if (i === M.BATTERY) {
        line(a, b, Chalk.chalk, 3);
        g.fillStyle = Chalk.green;
        g.beginPath(); g.roundRect(m.x - 22, m.y - 32, 44, 64, 6); g.fill();
        const ink = SimKit.on(Chalk.green);
        text(g, "+", m.x, m.y - 14, ink, 18);
        text(g, "3 V", m.x, m.y + 5, ink, 13);
        text(g, "−", m.x, m.y + 24, ink, 18);
        return;
      }
      if (!piece) { g.setLineDash([3, 7]); line(a, b, Chalk.grid, 2); g.setLineDash([]); return; }
      if (piece.kind === "switch" && piece.open) {
        const part = (f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
        line(a, part(0.3), Chalk.chalk, 3);
        line(part(0.7), b, Chalk.chalk, 3);
        line(part(0.3), { x: part(0.65).x + (a.y === b.y ? 0 : 16), y: part(0.65).y - (a.y === b.y ? 16 : 0) }, Chalk.pink, 3);
      } else line(a, b, Chalk.chalk, 3);
      if (Math.abs(amps) > M.LIT) {
        const long = Math.hypot(b.x - a.x, b.y - a.y);
        for (let d = (((moved * amps * 70) % 22) + 22) % 22; d < long; d += 22) dot(g, a.x + ((b.x - a.x) * d) / long, a.y + ((b.y - a.y) * d) / long, 3.5, Chalk.yellow);
      }
      if (piece.kind === "resistor") {
        g.fillStyle = Chalk.board;
        g.strokeStyle = Chalk.blue;
        g.lineWidth = 2.5;
        g.beginPath(); g.roundRect(m.x - 22, m.y - 11, 44, 22, 4); g.fill(); g.stroke();
        text(g, `${M.RESISTOR} Ω`, m.x, m.y + 4, Chalk.blue, 12);
      }
      if (piece.kind === "switch") { const end = (f) => dot(g, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 5, Chalk.chalk); end(0.3); end(0.7); }
      if (piece.kind === "bulb") {
        const glow = piece.out ? 0 : Math.min(1, Math.abs(amps) / (M.VOLTS / M.OHMS));
        if (glow > 0.1) { g.globalAlpha = 0.3 * glow; dot(g, m.x, m.y, 20 + 12 * glow, Chalk.yellow); g.globalAlpha = 1; }
        dot(g, m.x, m.y, 17, Chalk.board);
        if (glow > 0.1) { g.globalAlpha = glow; dot(g, m.x, m.y, 17, Chalk.yellow); g.globalAlpha = 1; }
        g.strokeStyle = piece.out ? Chalk.pink : Chalk.chalk;
        g.lineWidth = 2.5;
        g.beginPath(); g.arc(m.x, m.y, 17, 0, 7); g.stroke();
        if (piece.out) text(g, "out", m.x, m.y + 4, Chalk.pink, 12);
        else { g.beginPath(); g.moveTo(m.x - 10, m.y - 10); g.lineTo(m.x + 10, m.y + 10); g.moveTo(m.x - 10, m.y + 10); g.lineTo(m.x + 10, m.y - 10); g.stroke(); }
      }
    });
    for (let n = 0; n < M.COLS * M.ROWS; n++) { const p = dotAt(n); dot(g, p.x, p.y, 5, Chalk.dim); }
    if (document.activeElement === document.querySelector("canvas")) {
      const m = middle(cursor);
      g.strokeStyle = Chalk.blue;
      g.lineWidth = 2;
      g.strokeRect(m.x - 22, m.y - 22, 44, 44);
    }
  }

  function words(ui) {
    const each = list();
    ui.out.set("total", `${total().toFixed(2)} A`);
    ui.out.set("each", each.map((a) => `${a.toFixed(2)} A`).join(", "));
    ui.out.set("volts", each.map((a, i) => (out[i] ? "–" : `${(blown ? 0 : parallel ? M.VOLTS : a * M.OHMS).toFixed(1)} V`)).join(", "));
  }

  // Where each bulb sits
  const spot = (ui, i) => (parallel ? { x: 125 + i * 78, y: 140 } : { x: 46 + ((ui.W - 74) * (i + 1)) / (count + 1), y: 56 });

  function unscrew(ui, i) {
    out[i] = !out[i];
    ui.rebuild();
    words(ui);
    const others = count > 1 ? (parallel ? "The others stay lit: each has its own path." : "Every bulb goes out: the one path is broken.") : "The only bulb is out.";
    ui.say(out[i] ? `Bulb ${i + 1} is out. ${others}` : `Bulb ${i + 1} is back.`);
    if (ui.step < 2 && out[i] && count > 1) ui.done();
  }

  function wiring(ui, way) {
    parallel = way;
    out = [false, false, false];
    short = blown = false;
    ui.rebuild();
    words(ui);
    ui.say(way ? "Parallel: each bulb has its own path." : "Series: one path through every bulb.");
  }

  SimSteps({
    about: "A 3 volt battery and up to three bulbs, in one loop or each on its own path, with dots showing the current. Tap a bulb to unscrew it. With the keyboard, keys 1 to 3 unscrew bulbs.",
    start: opens ? 4 : 0,
    steps: [
      { task: "Two bulbs in one loop. Tap one to unscrew it. What happens to the other?" },
      { task: "Now each bulb has its own path. Unscrew one again. What changed?" },
      { task: "Add bulbs, one way and the other. What happens to the battery's current?" },
      { task: "Build your own. Pick a piece, then tap or draw between the dots. Tap a bulb or switch again to work it.", name: "Build" },
      { task: "The ready-made circuits, with everything: both wirings, up to three bulbs, and a bare wire to try.", name: "Everything", all: true },
    ],
    view: (ui, css) => (ui.step === BUILD ? [340, 262] : css < 600 ? [340, 250] : [560, 250]),
    reset(ui) {
      // With reduced motion the dots start still, and Play sets them moving
      ui.paused = ui.calm;
      if (ui.step === BUILD) {
        // What the learner built stays until they clear it
        ui.out = SimKit.readouts(ui.readouts, { total: "Battery current", each: "Current in each bulb" });
        settle(ui);
        return;
      }
      if (ui.step < 4) { parallel = ui.step === 1; count = 2; }
      out = [false, false, false];
      short = blown = false;
      moved = 0;
      ui.out = SimKit.readouts(ui.readouts, { total: "Battery current", each: "Current in each bulb", volts: "Voltage on each bulb" });
      words(ui);
      ui.say(parallel ? "Parallel: each bulb has its own path." : "Series: one path through every bulb.");
    },
    controls(ui) {
      if (ui.step === BUILD) return buildControls(ui);
      if (ui.has(2)) {
        ui.button("Series", () => wiring(ui, false), { on: !parallel });
        ui.button("Parallel", () => wiring(ui, true), { on: parallel });
      }
      for (let i = 0; i < count; i++) ui.button(out[i] ? `Screw ${i + 1} back` : `Unscrew ${i + 1}`, () => unscrew(ui, i), { key: `bulb${i}` });
      if (ui.has(4)) {
        if (blown) ui.button("New fuse", () => { short = blown = false; ui.rebuild(); words(ui); ui.say("Bare wire taken away, and a new fuse in."); }, { key: "short" }).classList.add("primary");
        else ui.button("Lay a bare wire", () => {
          short = blown = true;
          ui.rebuild();
          words(ui);
          ui.say("A bare wire is an easy path, so a huge current rushed through it, and the fuse blew.");
        }, { key: "short" });
      }
      ui.time();
      if (ui.has(2)) SimKit.slider(ui.controls, { label: "Number of bulbs", min: 1, max: 3, step: 1, value: count, digits: 0, onChange: (v) => {
        count = v;
        ui.rebuild();
        words(ui);
        ui.say(`Battery current: ${total().toFixed(2)} A with ${v} in ${parallel ? "parallel" : "series"}.`);
        ui.controls.querySelector("input")?.focus();
        if (ui.step === 2) ui.done();
      } });
    },
    tick(ui, dt) {
      moved += dt;
    },
    move(ui, at) {
      if (laying) use(ui, nearest(at), true);
    },
    up() {
      laying = false;
    },
    hit(ui, at) {
      // With a wire or the eraser in hand a finger draws; otherwise the board only takes a finger on a place
      if (ui.step === BUILD) return nearest(at) >= 0;
      return Array.from({ length: count }, (_, i) => spot(ui, i)).some((s) => Math.hypot(at.x - s.x, at.y - s.y) < 34);
    },
    down(ui, at) {
      if (ui.step === BUILD) {
        last = -1;
        cursor = nearest(at);
        use(ui, cursor, false);
        laying = tool === "wire" || tool === "erase";
        return;
      }
      const i = Array.from({ length: count }, (_, k) => spot(ui, k)).findIndex((s) => Math.hypot(at.x - s.x, at.y - s.y) < 34);
      if (i >= 0) unscrew(ui, i);
    },
    key(ui, key) {
      if (ui.step === BUILD) {
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
        if (way) {
          // On to the nearest place in that direction
          const here = middle(cursor);
          let best = cursor, least = Infinity;
          M.slots.forEach((_, k) => {
            const m = middle(k), along = (m.x - here.x) * way[0] + (m.y - here.y) * way[1], aside = Math.abs((m.x - here.x) * way[1]) + Math.abs((m.y - here.y) * way[0]);
            if (k !== M.BATTERY && along > 1 && along + 2 * aside < least) { best = k; least = along + 2 * aside; }
          });
          cursor = best;
        } else if (key === "Enter" || key === " ") {
          last = -1;
          use(ui, cursor, false);
        } else return false;
        return true;
      }
      const i = Number(key) - 1;
      if (!(i >= 0 && i < count)) return false;
      unscrew(ui, i);
      return true;
    },
    draw(ui, g) {
      if (ui.step === BUILD) return drawBoard(ui, g);
      const { W, H } = ui, TOP = parallel ? 44 : 56, BOT = 210, LEFT = 46, RIGHT = W - 28;
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, W, H);
      const each = list();
      // A stretch of wire carrying `amps`, with dots that move from the first end to the second
      const wire = (x1, y1, x2, y2, amps) => {
        g.strokeStyle = Chalk.chalk;
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        const long = Math.hypot(x2 - x1, y2 - y1);
        if (amps) for (let d = (moved * amps * 70) % 24; d < long; d += 24) dot(g, x1 + ((x2 - x1) * d) / long, y1 + ((y2 - y1) * d) / long, 4, Chalk.yellow);
      };
      const bulb = (i) => {
        const { x, y } = spot(ui, i);
        // Brightness follows power compared with one bulb alone; the square root keeps a faint glow visible
        const glow = Math.sqrt((each[i] * each[i] * M.OHMS) / ((M.VOLTS * M.VOLTS) / M.OHMS));
        dot(g, x, y, 27, Chalk.board);
        if (glow) { g.globalAlpha = 0.27 * glow; dot(g, x, y, 30 + 12 * glow, Chalk.yellow); g.globalAlpha = 1; }
        g.lineWidth = 3;
        g.strokeStyle = out[i] ? Chalk.pink : Chalk.chalk;
        g.fillStyle = Chalk.board;
        g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill();
        if (glow) { g.globalAlpha = glow; dot(g, x, y, 24, Chalk.yellow); g.globalAlpha = 1; }
        g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke();
        if (out[i]) text(g, "out", x, y + 5, Chalk.pink, 14);
        else {
          g.beginPath(); g.moveTo(x - 15, y - 15); g.lineTo(x + 15, y + 15); g.moveTo(x - 15, y + 15); g.lineTo(x + 15, y - 15); g.stroke();
        }
        text(g, `${i + 1}`, x + (parallel ? 34 : 0), parallel ? y + 5 : y + 44, Chalk.dim, 13);
      };
      if (!parallel) {
        const amps = each[0];
        wire(LEFT, BOT, LEFT, TOP, amps);
        wire(LEFT, TOP, RIGHT, TOP, amps);
        wire(RIGHT, TOP, RIGHT, BOT, amps);
        wire(RIGHT, BOT, LEFT, BOT, amps);
      } else {
        // A ladder: each stretch of rail carries the current of all the branches beyond it
        wire(LEFT, BOT, LEFT, TOP, total());
        let from = LEFT;
        for (let i = 0; i < count; i++) {
          const beyond = each.slice(i).reduce((a, b) => a + b, 0), { x } = spot(ui, i);
          wire(from, TOP, x, TOP, beyond);
          wire(x, BOT, from, BOT, beyond);
          from = x;
        }
        for (let i = 0; i < count; i++) wire(spot(ui, i).x, TOP, spot(ui, i).x, BOT, each[i]);
      }
      for (let i = 0; i < count; i++) bulb(i);
      if (short) {
        g.strokeStyle = Chalk.pink;
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(78, TOP); g.lineTo(78, BOT); g.stroke();
        text(g, "bare wire", 78, BOT + 18, Chalk.pink, 12);
      }
      // The battery, and the fuse in its lead
      g.fillStyle = Chalk.green;
      g.beginPath(); g.roundRect(LEFT - 30, 98, 60, 72, 8); g.fill();
      const ink = SimKit.on(Chalk.green);
      text(g, "+", LEFT, 118, ink, 18);
      text(g, "3 V", LEFT, 139, ink, 14);
      text(g, "−", LEFT, 162, ink, 18);
      if (ui.has(4)) {
        g.fillStyle = Chalk.board;
        g.fillRect(LEFT - 9, 66, 18, 24);
        g.strokeStyle = blown ? Chalk.pink : Chalk.chalk;
        g.lineWidth = 2;
        g.strokeRect(LEFT - 9, 66, 18, 24);
        g.beginPath(); g.moveTo(LEFT, 66); g.lineTo(LEFT, blown ? 73 : 90); g.moveTo(LEFT, 83); g.lineTo(LEFT, 90); g.stroke();
        text(g, blown ? "blown" : "fuse", LEFT - 14, 82, blown ? Chalk.pink : Chalk.dim, 11, "right");
      }
    },
  });
})();
