// Parts with personality: an LED, a motor, a buzzer, and a light sensor on one battery, each with its own needs. The
// learner wires the LED up by dragging the two clips onto its legs, then builds with all of them on a board and meets
// four goals. What each part does is in model.js.

(() => {
  const M = PartsModel;
  const { dot, text, arrow } = Draw;
  const NAMES = { led: "LED", motor: "Motor", buzzer: "Buzzer", light: "Light sensor" };
  const mode = new URLSearchParams(location.search).get("mode");
  let part = NAMES[mode] ? mode : "led", volts = 3, light = 50, burnt = false, gripped = false, strain = 0, angle = 0, time = 0;
  // Where each clip is: on the part's "+" leg ("p"), on its other leg ("n"), or loose at a point
  let clips, held = null;

  const BUILD = 4;
  let board = M.slots.map(() => null), tool = "wire", goal = 0, cursor = 0, laying = false, last = -1, flipped = false, heat = [], moved = 0, spin = 0;
  let solved = M.solve(board, { volts });
  const TOOLS = { wire: "Wire", led: "LED", resistor: "Resistor", motor: "Motor", buzzer: "Buzzer", sensor: "Sensor", switch: "Switch", erase: "Erase" };
  const dotAt = (n) => ({ x: 40 + (n % M.COLS) * 87, y: 34 + Math.floor(n / M.COLS) * 96 });
  const middle = (i) => { const a = dotAt(M.slots[i].a), b = dotAt(M.slots[i].b); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const nearest = (at) => {
    let best = -1, least = 32;
    M.slots.forEach((_, i) => { const m = middle(i), d = Math.hypot(at.x - m.x, at.y - m.y); if (i !== M.BATTERY && d < least) { best = i; least = d; } });
    return best;
  };
  const now = () => ({ volts, light, flipped });

  // What one piece is doing, in words
  function report(i) {
    const piece = board[i], mA = Math.abs(solved.through[i]) * 1000, across = Math.abs(solved.across[i]);
    if (!piece) return "Nothing there.";
    if (piece.kind === "led") return piece.burnt ? "That LED is burnt out. Erase it and put a new one." : M.lit(solved.through[i]) ? `LED lit, ${mA.toFixed(1)} mA.` : "LED dark. It passes current one way only, and needs about 2 V.";
    if (piece.kind === "motor") return M.turning(solved.across[i]) ? `Motor turning, ${across.toFixed(1)} V across it.` : `Motor still: ${across.toFixed(1)} V is too little.`;
    if (piece.kind === "buzzer") return M.sounding(solved.across[i]) && mA > 1 ? "Buzzer beeping." : "Buzzer silent: it needs 3 V, the right way round.";
    if (piece.kind === "sensor") return `Sensor: ${(M.sensorOhms(light) / 1000).toFixed(0)} kΩ in this light.`;
    if (piece.kind === "resistor") return `Resistor, ${piece.big ? "10 kΩ" : "330 Ω"}, ${mA.toFixed(1)} mA.`;
    if (piece.kind === "switch") return piece.open ? "Switch open." : "Switch closed.";
    return `Wire, ${mA.toFixed(1)} mA.`;
  }

  function settle(ui, note) {
    solved = M.solve(board, now());
    ui.out.set("v", `${volts.toFixed(1)} V`);
    ui.out.set("i", `${(solved.battery * 1000).toFixed(1)} mA`);
    if (solved.blown) ui.say("A path with nothing in it to hold the current back joins the battery's ends, and the fuse blew. Take that path apart.");
    else if (M.goals[goal].done(board, now())) {
      ui.say(`Done: ${M.goals[goal].ask} Press Next goal.`);
      ui.done();
    } else ui.say(note ?? `Goal ${goal + 1} of ${M.goals.length}: ${M.goals[goal].ask}`);
  }

  // The tool in hand, used on one place. Tapping a piece again turns or changes it. A finger drawn across only lays or erases
  function use(ui, i, drawn) {
    if (i < 0 || i === last) return;
    last = i;
    const piece = board[i];
    heat[i] = 0;
    if (tool === "erase") board[i] = null;
    else if (!piece || (piece.kind !== tool && !drawn)) board[i] = { kind: tool };
    else if (drawn) return;
    else if (piece.kind === "led" || piece.kind === "buzzer") board[i] = { ...piece, turned: !piece.turned };
    else if (piece.kind === "resistor") board[i] = { ...piece, big: !piece.big };
    else if (piece.kind === "switch") board[i] = { ...piece, open: !piece.open };
    else board[i] = null;
    solved = M.solve(board, now());
    settle(ui, board[i] && !drawn ? `${report(i)} Goal: ${M.goals[goal].ask}` : undefined);
  }

  function buildControls(ui) {
    for (const [key, label] of Object.entries(TOOLS)) ui.button(label, () => { tool = key; ui.rebuild(); }, { on: tool === key, key });
    ui.button("Flip battery", () => { flipped = !flipped; ui.rebuild(); settle(ui); }, { on: flipped });
    ui.button("Next goal", () => { goal = (goal + 1) % M.goals.length; settle(ui); });
    ui.button("Clear", () => { board = M.slots.map(() => null); settle(ui); });
    SimKit.slider(ui.controls, { label: "Battery voltage", min: 0, max: 9, step: 0.5, value: volts, unit: "V", onChange: (v) => { volts = v; settle(ui); } });
    SimKit.slider(ui.controls, { label: "Light in the room", min: 0, max: 100, step: 5, value: light, unit: "%", digits: 0, onChange: (v) => { light = v; settle(ui); } });
  }

  function drawBoard(ui, g) {
    g.fillStyle = Chalk.board;
    g.fillRect(0, 0, ui.W, ui.H);
    const line = (a, b, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
    M.slots.forEach((slot, i) => {
      const a = dotAt(slot.a), b = dotAt(slot.b), m = middle(i), piece = board[i], amps = solved.through[i];
      if (i === M.BATTERY) {
        line(a, b, Chalk.chalk, 3);
        g.fillStyle = Chalk.green;
        g.beginPath(); g.roundRect(m.x - 22, m.y - 32, 44, 64, 6); g.fill();
        const ink = SimKit.on(Chalk.green);
        text(g, flipped ? "−" : "+", m.x, m.y - 14, ink, 18);
        text(g, `${volts} V`, m.x, m.y + 5, ink, 13);
        text(g, flipped ? "+" : "−", m.x, m.y + 24, ink, 18);
        return;
      }
      if (!piece) { g.setLineDash([3, 7]); line(a, b, Chalk.grid, 2); g.setLineDash([]); return; }
      const part = (f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
      if (piece.kind === "switch" && piece.open) {
        line(a, part(0.3), Chalk.chalk, 3);
        line(part(0.7), b, Chalk.chalk, 3);
        line(part(0.3), { x: part(0.65).x + (a.y === b.y ? 0 : 16), y: part(0.65).y - (a.y === b.y ? 16 : 0) }, Chalk.pink, 3);
      } else line(a, b, Chalk.chalk, 3);
      if (Math.abs(amps) > 0.0002) {
        const long = Math.hypot(b.x - a.x, b.y - a.y), fast = Math.sign(amps) * (8 + Math.min(60, Math.abs(amps) * 900));
        for (let d = (((moved * fast) % 22) + 22) % 22; d < long; d += 22) dot(g, a.x + ((b.x - a.x) * d) / long, a.y + ((b.y - a.y) * d) / long, 3, Chalk.yellow);
      }
      if (piece.kind === "switch") { dot(g, part(0.3).x, part(0.3).y, 5, Chalk.chalk); dot(g, part(0.7).x, part(0.7).y, 5, Chalk.chalk); return; }
      if (piece.kind === "wire") return;
      const round = (fill, ring = Chalk.chalk) => { dot(g, m.x, m.y, 19, fill); g.strokeStyle = ring; g.lineWidth = 2.5; g.beginPath(); g.arc(m.x, m.y, 19, 0, 7); g.stroke(); };
      // A one-way part shows which way it lets current through
      const heads = () => {
        const way = piece.turned ? -1 : 1, dx = Math.sign(b.x - a.x) * way, dy = Math.sign(b.y - a.y) * way;
        g.fillStyle = Chalk.chalk;
        g.beginPath(); g.moveTo(m.x + dx * 11, m.y + dy * 11); g.lineTo(m.x - dx * 7 - dy * 9, m.y - dy * 7 + dx * 9); g.lineTo(m.x - dx * 7 + dy * 9, m.y - dy * 7 - dx * 9); g.fill();
        line({ x: m.x + dx * 12 - dy * 9, y: m.y + dy * 12 + dx * 9 }, { x: m.x + dx * 12 + dy * 9, y: m.y + dy * 12 - dx * 9 }, Chalk.chalk, 2.5);
      };
      if (piece.kind === "led") {
        const bright = M.lit(amps) ? Math.min(1, 0.35 + Math.abs(amps) / 0.015) : 0;
        if (bright) { g.globalAlpha = 0.35 * bright; dot(g, m.x, m.y, 32 + (M.strained(amps) && !ui.calm ? 4 * Math.sin(moved * 18) : 0), Chalk.pink); g.globalAlpha = 1; }
        round(Chalk.board, bright ? Chalk.pink : Chalk.chalk);
        heads();
        if (piece.burnt) { line({ x: m.x - 13, y: m.y - 13 }, { x: m.x + 13, y: m.y + 13 }, Chalk.pink, 4); line({ x: m.x - 13, y: m.y + 13 }, { x: m.x + 13, y: m.y - 13 }, Chalk.pink, 4); }
      } else if (piece.kind === "buzzer") {
        const on = M.sounding(solved.across[i]) && Math.abs(amps) > 0.001;
        round(Chalk.board, on ? Chalk.yellow : Chalk.chalk);
        heads();
        if (on) { g.strokeStyle = Chalk.yellow; g.lineWidth = 2; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(m.x, m.y, 23 + ((moved * 20 + k * 7) % 14), -0.7, 0.7); g.stroke(); } }
      } else if (piece.kind === "motor") {
        round(Chalk.board);
        const turn = M.turning(solved.across[i]) ? spin * (solved.across[i] / 3) * (piece.turned ? -1 : 1) : 0;
        for (let k = 0; k < 3; k++) line(m, { x: m.x + 16 * Math.cos(turn + (k * 2 * Math.PI) / 3), y: m.y + 16 * Math.sin(turn + (k * 2 * Math.PI) / 3) }, Chalk.yellow, 5);
        text(g, "M", m.x, m.y + 4, Chalk.chalk, 12);
      } else {
        g.fillStyle = Chalk.chalk;
        g.beginPath(); g.roundRect(m.x - 24, m.y - 12, 48, 24, 6); g.fill();
        text(g, piece.kind === "sensor" ? "sensor" : piece.big ? "10 kΩ" : "330 Ω", m.x, m.y + 4, SimKit.on(Chalk.chalk), 12);
      }
    });
    for (let n = 0; n < M.COLS * M.ROWS; n++) { const q = dotAt(n); dot(g, q.x, q.y, 5, Chalk.dim); }
    if (document.activeElement === document.querySelector("canvas")) {
      const m = middle(cursor);
      g.strokeStyle = Chalk.blue;
      g.lineWidth = 2;
      g.strokeRect(m.x - 24, m.y - 24, 48, 48);
    }
  }

  const legs = (ui) => ({ p: { x: ui.W - 135, y: 200 }, n: { x: ui.W - 75, y: 200 } });
  const rest = () => ({ red: { x: 110, y: 60 }, black: { x: 110, y: 235 } });
  const leads = () => (clips.red === "p" && clips.black === "n" ? "right" : clips.red === "n" && clips.black === "p" ? "swapped" : "loose");
  const doing = () => M.doing(part, { volts, light, leads: leads(), burnt, held: gripped });
  const join = (swapped) => { clips = swapped ? { red: "n", black: "p" } : { red: "p", black: "n" }; };
  const where = (ui, name) => (typeof clips[name] === "string" ? legs(ui)[clips[name]] : clips[name]);

  function show(ui) {
    const s = doing();
    ui.out.set("v", `${volts.toFixed(1)} V`);
    ui.out.set("i", s.current);
    ui.out.set("s", s.say);
  }

  // The words for a change, and whether the step's question has been answered
  function told(ui) {
    const s = doing();
    ui.say(leads() === "loose" && part !== "light" ? "Both clips need a leg each before anything happens." : `${NAMES[part]}: ${s.say}.`);
    if (ui.step === 0 && s.out > 0) ui.done();
    if (ui.step === 2 && part === "motor" && s.out < 0) ui.done();
    show(ui);
  }

  function pick(ui, name) {
    part = name;
    burnt = false;
    gripped = false;
    strain = 0;
    if (leads() === "loose") join(false);
    ui.rebuild();
    told(ui);
  }

  function clipTo(ui, name, leg) {
    const other = name === "red" ? "black" : "red";
    // A leg holds one clip: the one already there drops off
    if (clips[other] === leg) clips[other] = rest()[other];
    clips[name] = leg;
    ui.rebuild();
    told(ui);
  }

  SimSteps({
    about: "A battery, its red and black clips, and one small part with two legs. Drag a clip onto a leg. With the keyboard, Enter connects the clips and then swaps them.",
    steps: [
      { task: "Drag each clip onto a leg of the LED. Which way round makes it light?" },
      { task: "Turn the battery up and down. Where does the LED come on, and what happens if you push it too hard?" },
      { task: "Try the motor and the buzzer. What does swapping the leads do to each?" },
      { task: "The light sensor shares the battery with a resistor. What does light do to the output?" },
      { task: "Build with all of them. Pick a piece, tap between the dots, and tap it again to turn or change it.", name: "Build" },
      { task: "Each part by itself, with everything: give each the voltage it likes.", name: "Everything", all: true },
    ],
    view: (ui, css) => (ui.step === BUILD ? [340, 262] : css < 600 ? [340, 270] : [640, 270]),
    reset(ui) {
      part = ui.step === 2 ? "motor" : ui.step === 3 ? "light" : "led";
      volts = ui.step === 3 ? 6 : 3;
      light = 50;
      burnt = false;
      gripped = false;
      strain = 0;
      held = null;
      if (ui.step === BUILD) {
        // What the learner built stays until they clear it
        volts = 6;
        flipped = false;
        ui.out = SimKit.readouts(ui.readouts, { v: "Battery", i: "Battery current" });
        settle(ui);
        return;
      }
      if (ui.step === 0) clips = rest();
      else join(false);
      ui.out = SimKit.readouts(ui.readouts, { v: "Battery", i: "Current", s: "What it does" });
      show(ui);
      ui.say(ui.step === 0 ? "Nothing is connected yet." : `${NAMES[part]}: ${doing().say}.`);
    },
    controls(ui) {
      if (ui.step === BUILD) return buildControls(ui);
      const offered = ui.has(5) ? Object.keys(NAMES) : ui.step === 2 ? ["motor", "buzzer"] : [];
      for (const name of offered) ui.button(NAMES[name], () => pick(ui, name), { on: part === name, key: name });
      if (burnt) ui.button("New LED", () => { burnt = false; strain = 0; ui.rebuild(); told(ui); }).classList.add("primary");
      ui.time();
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Battery voltage", min: 0, max: 9, step: 0.5, value: volts, unit: "V", onChange: (v) => { volts = v; strain = 0; told(ui); } });
      if (part === "light") SimKit.slider(ui.controls, { label: "Light on the sensor", min: 0, max: 100, step: 5, value: light, unit: "%", digits: 0, onChange: (v) => { light = v; told(ui); if (ui.step === 3) ui.done(); } });
      else SimKit.checkbox(ui.controls, { label: "Swap the part's two leads", checked: leads() === "swapped", onChange: (on) => { join(on); ui.rebuild(); told(ui); } });
      if (part === "motor") SimKit.checkbox(ui.controls, { label: "Hold the shaft", checked: gripped, onChange: (on) => { gripped = on; told(ui); } });
    },
    tick(ui, dt) {
      time += dt;
      if (ui.step === BUILD) {
        moved += dt;
        spin += dt * 6;
        board.forEach((piece, i) => {
          if (piece?.kind !== "led" || piece.burnt) return;
          heat[i] = M.strained(solved.through[i]) ? (heat[i] ?? 0) + dt : 0;
          if (heat[i] > 3) {
            board[i] = { ...piece, burnt: true };
            settle(ui, "It burnt out: too much current for too long. Put a resistor in its path.");
          }
        });
        return;
      }
      const s = doing();
      if (part === "motor") angle += s.out * 6 * dt;
      // An LED pushed past its limit lasts a few seconds
      strain = s.strained ? strain + dt : 0;
      if (strain > 3) {
        burnt = true;
        strain = 0;
        ui.rebuild();
        told(ui);
        ui.say("It burnt out. Too much current for too long. Turn the battery down and press New LED.");
        if (ui.step === 1) ui.done();
      }
    },
    hit(ui, at) {
      if (ui.step === BUILD) return nearest(at) >= 0;
      if (part === "light") return false;
      return ["red", "black"].some((name) => Math.hypot(at.x - where(ui, name).x, at.y - where(ui, name).y) < 30);
    },
    down(ui, at) {
      if (ui.step === BUILD) {
        last = -1;
        cursor = nearest(at);
        use(ui, cursor, false);
        laying = tool === "wire" || tool === "erase";
        return;
      }
      const near = (name) => Math.hypot(at.x - where(ui, name).x, at.y - where(ui, name).y);
      held = near("red") <= near("black") ? "red" : "black";
      clips[held] = { x: at.x, y: at.y };
      show(ui);
    },
    move(ui, at) {
      if (laying) return use(ui, nearest(at), true);
      if (held) clips[held] = { x: Math.max(10, Math.min(ui.W - 10, at.x)), y: Math.max(10, Math.min(ui.H - 10, at.y)) };
    },
    up(ui) {
      laying = false;
      if (!held) return;
      const name = held, to = clips[name];
      held = null;
      const leg = Object.entries(legs(ui)).find(([, l]) => Math.hypot(l.x - to.x, l.y - to.y) < 28);
      if (leg) clipTo(ui, name, leg[0]);
      else { ui.rebuild(); told(ui); }
    },
    key(ui, key) {
      if (ui.step === BUILD) {
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
        if (way) {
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
      if (part === "light" || (key !== "Enter" && key !== " ")) return false;
      join(leads() === "right");
      ui.rebuild();
      told(ui);
      return true;
    },
    draw(ui, g) {
      if (ui.step === BUILD) return drawBoard(ui, g);
      const { W, H } = ui, s = doing();
      const line = (points, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); points.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, W, H);
      // The battery
      g.fillStyle = Chalk.green;
      g.beginPath(); g.roundRect(14, 80, 64, 135, 10); g.fill();
      const ink = SimKit.on(Chalk.green);
      text(g, "+", 46, 108, ink, 22);
      text(g, `${volts.toFixed(1)} V`, 46, 153, ink, 15);
      text(g, "−", 46, 200, ink, 22);
      const cx = W - 105;
      if (part === "light") {
        text(g, "Light sensor and resistor", W / 2, 18, Chalk.chalk, 14);
        const mx = W - 150;
        line([[46, 80], [46, 44], [mx, 44], [mx, 245], [46, 245], [46, 215]], Chalk.chalk, 4);
        for (const [y, name] of [[75, "sensor"], [165, "10 kΩ"]]) {
          g.fillStyle = Chalk.chalk;
          g.beginPath(); g.roundRect(mx - 30, y, 60, 52, 8); g.fill();
          text(g, name, mx, y + 31, SimKit.on(Chalk.chalk), 13);
        }
        // Light falling on the sensor
        dot(g, mx - 85, 88, 8 + light * 0.18, Chalk.yellow);
        arrow(g, mx - 62, 94, mx - 36, 100, Chalk.yellow);
        // The output, between them, on a meter that reads to 9 V
        const bar = W - 66;
        line([[mx, 146], [bar, 146]], Chalk.chalk, 3);
        g.fillStyle = Chalk.blue;
        g.fillRect(bar, 235 - (190 * s.out) / 9, 40, (190 * s.out) / 9);
        g.strokeStyle = Chalk.chalk;
        g.lineWidth = 2;
        g.strokeRect(bar, 45, 40, 190);
        text(g, `out ${s.out.toFixed(1)} V`, bar + 20, 258, Chalk.chalk, 13);
        return;
      }
      text(g, part === "led" ? "LED with a 330 Ω resistor" : gripped ? "Motor, shaft held" : NAMES[part], W / 2, 18, Chalk.chalk, 14);
      const at = legs(ui);
      // The part and its two legs
      line([[at.p.x, at.p.y], [at.p.x, 150]], Chalk.dim, 4);
      line([[at.n.x, at.n.y], [at.n.x, 150]], Chalk.dim, 4);
      if (part === "led") {
        // An LED pushed too hard flickers
        if (s.out > 0) dot(g, cx, 105, 78 + (s.strained && !ui.calm ? 5 * Math.sin(time * 18) : 0), `rgba(255,107,94,${0.35 * s.out})`);
        g.fillStyle = burnt ? "#3a3030" : s.out > 0 ? Chalk.pink : Chalk.board;
        g.strokeStyle = Chalk.chalk;
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx - 42, 150); g.lineTo(cx - 42, 105); g.arc(cx, 105, 42, Math.PI, 0); g.lineTo(cx + 42, 150); g.closePath(); g.fill(); g.stroke();
        if (burnt) line([[cx - 16, 92], [cx + 16, 124], [cx + 16, 92], [cx - 16, 124]], Chalk.dim, 3);
      } else if (part === "motor") {
        dot(g, cx, 103, 48, Chalk.dim);
        for (let k = 0; k < 3; k++) {
          const a = angle + (k * 2 * Math.PI) / 3;
          line([[cx, 103], [cx + 62 * Math.cos(a), 103 + 62 * Math.sin(a)]], Chalk.yellow, 9);
        }
        dot(g, cx, 103, 8, Chalk.chalk);
      } else {
        dot(g, cx, 105, 45, Chalk.chalk);
        dot(g, cx, 105, 9, Chalk.board);
        if (s.out) {
          g.strokeStyle = Chalk.yellow;
          g.lineWidth = 3;
          for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx, 105, 52 + ((time * 30 + k * 12) % 36), -0.6, 0.6); g.stroke(); }
        }
      }
      text(g, "+ leg", at.p.x - 8, at.p.y + 34, Chalk.chalk, 12);
      text(g, "− leg", at.n.x + 8, at.n.y + 34, Chalk.chalk, 12);
      // The two leads, from the battery's ends to wherever the clips are
      for (const [name, from, color] of [["red", [46, 80], Chalk.pink], ["black", [46, 215], Chalk.chalk]]) {
        const to = where(ui, name);
        g.strokeStyle = color;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(...from);
        g.bezierCurveTo(from[0], name === "red" ? 35 : 275, to.x, name === "red" ? 35 : 275, to.x, to.y);
        g.stroke();
        dot(g, to.x, to.y, 11, color);
        g.strokeStyle = Chalk.dim;
        g.lineWidth = 2;
        g.beginPath(); g.arc(to.x, to.y, 11, 0, 7); g.stroke();
      }
    },
  });
})();
