// Parts with personality: an LED, a motor, a buzzer, and a light sensor on one battery, each with its own needs. The
// learner wires the LED up by dragging the two clips onto its legs. What each part does is in model.js.

(() => {
  const M = PartsModel;
  const { dot, text, arrow } = Draw;
  const NAMES = { led: "LED", motor: "Motor", buzzer: "Buzzer", light: "Light sensor" };
  const mode = new URLSearchParams(location.search).get("mode");
  let part = NAMES[mode] ? mode : "led", volts = 3, light = 50, burnt = false, strain = 0, angle = 0, time = 0;
  // Where each clip is: on the part's "+" leg ("p"), on its other leg ("n"), or loose at a point
  let clips, held = null;

  const legs = (ui) => ({ p: { x: ui.W - 135, y: 200 }, n: { x: ui.W - 75, y: 200 } });
  const rest = () => ({ red: { x: 110, y: 60 }, black: { x: 110, y: 235 } });
  const leads = () => (clips.red === "p" && clips.black === "n" ? "right" : clips.red === "n" && clips.black === "p" ? "swapped" : "loose");
  const doing = () => M.doing(part, { volts, light, leads: leads(), burnt });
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
      { task: "Everything together. Give each part the voltage it likes.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 270] : [640, 270]),
    reset(ui) {
      part = ui.step === 2 ? "motor" : ui.step === 3 ? "light" : "led";
      volts = ui.step === 3 ? 6 : 3;
      light = 50;
      burnt = false;
      strain = 0;
      held = null;
      if (ui.step === 0) clips = rest();
      else join(false);
      ui.out = SimKit.readouts(ui.readouts, { v: "Battery", i: "Current", s: "What it does" });
      show(ui);
      ui.say(ui.step === 0 ? "Nothing is connected yet." : `${NAMES[part]}: ${doing().say}.`);
    },
    controls(ui) {
      const offered = ui.has(4) ? Object.keys(NAMES) : ui.step === 2 ? ["motor", "buzzer"] : [];
      for (const name of offered) ui.button(NAMES[name], () => pick(ui, name), { on: part === name, key: name });
      if (burnt) ui.button("New LED", () => { burnt = false; strain = 0; ui.rebuild(); told(ui); }).classList.add("primary");
      ui.time();
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Battery voltage", min: 0, max: 9, step: 0.5, value: volts, unit: "V", onChange: (v) => { volts = v; strain = 0; told(ui); } });
      if (part === "light") SimKit.slider(ui.controls, { label: "Light on the sensor", min: 0, max: 100, step: 5, value: light, unit: "%", digits: 0, onChange: (v) => { light = v; told(ui); if (ui.step === 3) ui.done(); } });
      else SimKit.checkbox(ui.controls, { label: "Swap the part's two leads", checked: leads() === "swapped", onChange: (on) => { join(on); ui.rebuild(); told(ui); } });
    },
    tick(ui, dt) {
      time += dt;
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
      if (part === "light") return false;
      return ["red", "black"].some((name) => Math.hypot(at.x - where(ui, name).x, at.y - where(ui, name).y) < 30);
    },
    down(ui, at) {
      const near = (name) => Math.hypot(at.x - where(ui, name).x, at.y - where(ui, name).y);
      held = near("red") <= near("black") ? "red" : "black";
      clips[held] = { x: at.x, y: at.y };
      show(ui);
    },
    move(ui, at) {
      if (held) clips[held] = { x: Math.max(10, Math.min(ui.W - 10, at.x)), y: Math.max(10, Math.min(ui.H - 10, at.y)) };
    },
    up(ui) {
      if (!held) return;
      const name = held, to = clips[name];
      held = null;
      const leg = Object.entries(legs(ui)).find(([, l]) => Math.hypot(l.x - to.x, l.y - to.y) < 28);
      if (leg) clipTo(ui, name, leg[0]);
      else { ui.rebuild(); told(ui); }
    },
    key(ui, key) {
      if (part === "light" || (key !== "Enter" && key !== " ")) return false;
      join(leads() === "right");
      ui.rebuild();
      told(ui);
      return true;
    },
    draw(ui, g) {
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
      text(g, part === "led" ? "LED with a 330 Ω resistor" : NAMES[part], W / 2, 18, Chalk.chalk, 14);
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
