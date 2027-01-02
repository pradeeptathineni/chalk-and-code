// Series and parallel: the same bulbs, wired two ways. Tap a bulb to unscrew it, add bulbs, and lay a bare wire across
// the battery to see what a fuse is for. The sums are in model.js. Open with ?mode=parallel to start that way.

(() => {
  const M = WiringModel;
  const { dot, text } = Draw;
  const opens = new URLSearchParams(location.search).get("mode") === "parallel";
  let parallel = opens, count = 2, out = [false, false, false], short = false, blown = false, moved = 0;

  const list = () => M.currents(parallel, count, out, blown);
  const total = () => M.battery(parallel, list());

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
      { task: "Lay a bare wire across. Where did the current go, and what saved the battery?" },
      { task: "Everything together.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 250] : [560, 250]),
    reset(ui) {
      if (ui.step < 4) { parallel = ui.step === 1 || ui.step === 3; count = 2; }
      out = [false, false, false];
      short = blown = false;
      moved = 0;
      ui.out = SimKit.readouts(ui.readouts, { total: "Battery current", each: "Current in each bulb", volts: "Voltage on each bulb" });
      words(ui);
      ui.say(parallel ? "Parallel: each bulb has its own path." : "Series: one path through every bulb.");
    },
    controls(ui) {
      if (ui.has(2)) {
        ui.button("Series", () => wiring(ui, false), { on: !parallel });
        ui.button("Parallel", () => wiring(ui, true), { on: parallel });
      }
      for (let i = 0; i < count; i++) ui.button(out[i] ? `Screw ${i + 1} back` : `Unscrew ${i + 1}`, () => unscrew(ui, i), { key: `bulb${i}` });
      if (ui.has(3)) {
        if (blown) ui.button("New fuse", () => { short = blown = false; ui.rebuild(); words(ui); ui.say("Bare wire taken away, and a new fuse in."); }, { key: "short" }).classList.add("primary");
        else ui.button("Lay a bare wire", () => {
          short = blown = true;
          ui.rebuild();
          words(ui);
          ui.say("A bare wire is an easy path, so a huge current rushed through it, and the fuse blew.");
          if (ui.step === 3) ui.done();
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
    hit(ui, at) {
      return Array.from({ length: count }, (_, i) => spot(ui, i)).some((s) => Math.hypot(at.x - s.x, at.y - s.y) < 34);
    },
    down(ui, at) {
      const i = Array.from({ length: count }, (_, k) => spot(ui, k)).findIndex((s) => Math.hypot(at.x - s.x, at.y - s.y) < 34);
      if (i >= 0) unscrew(ui, i);
    },
    key(ui, key) {
      const i = Number(key) - 1;
      if (!(i >= 0 && i < count)) return false;
      unscrew(ui, i);
      return true;
    },
    draw(ui, g) {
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
      if (ui.has(3)) {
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
