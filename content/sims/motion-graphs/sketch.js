// Motion graphs: one cart, three graphs, drawn by moving it. Five steps drive the cart by hand, by flick, and by push
// buttons; "Set the numbers" starts it from a position, a velocity, and a constant acceleration, where
// x(t) = x0 + v0 t + ½ a t² and v(t) = v0 + a t. The graphs are drawn from the numbers that move the cart.

(() => {
  const { dot, text, arrow } = Draw;
  const NUMBERS = 5;
  const T_MAX = 10, X_RANGE = 10;
  const set = { x0: -6, v0: 2, a: 0 };
  let x = -6, v = 0, a = 0, t = 0, push = 0, log = [], running = false, dragging = false, friction = false, score = null, path = [];

  const clamp = (n, most) => Math.max(-most, Math.min(most, n));
  const target = (s) => (s < 2 ? -6 : s < 5 ? -6 + 3 * (s - 2) : s < 7 ? 3 : 3 - 2 * (s - 7));
  const metres = (ui, px) => clamp(((px - 20) / (ui.W - 40)) * 20 - 10, 10);

  function start() {
    x = ui0() ? set.x0 : -6;
    v = ui0() ? set.v0 : 0;
    a = ui0() ? set.a : 0;
    t = push = 0;
    log = [{ t: 0, x, v, a }];
    running = dragging = false;
    score = null;
    path = [];
  }
  let step = 0;
  const ui0 = () => step === NUMBERS;

  // The speed a finger had as it left, in meters a second: nothing if it stopped first
  function flick(ui, lifted) {
    const end = path[path.length - 1];
    const from = path.findLast((q) => end.t - q.t >= 0.05) ?? path[0];
    const gap = end.t - from.t;
    return lifted.t - end.t < 0.15 && gap > 0 ? clamp(((end.x - from.x) / gap / (ui.W - 40)) * 20, 8) : 0;
  }

  // One line in words for what each graph did over the last half second
  function graphs(ui) {
    const end = log[log.length - 1], from = log.findLast((q) => end.t - q.t >= 0.5) ?? log[0];
    if (!end || !from || end.t === from.t) return "The graphs start as soon as the cart does.";
    const way = (d, small) => (d > small ? "climbed" : d < -small ? "fell" : "stayed flat");
    const moving = ui.step === NUMBERS;
    const parts = [`position ${way(end.x - from.x, 0.1)}`];
    if (ui.has(1) || moving) parts.push(`velocity ${way(end.v - from.v, 0.15)}${Math.abs(end.v) < 0.1 ? " at zero" : end.v > 0 ? " above zero" : " below zero"}`);
    if (ui.has(2) || moving) parts.push(`acceleration ${Math.abs(end.a) < 0.1 ? "sat at zero" : end.a > 0 ? "sat above zero" : "sat below zero"}`);
    return `Just now: ${parts.join(", ")}.`;
  }

  function show(ui) {
    if (ui.graphs) { const words = graphs(ui); if (ui.graphs.textContent !== words) ui.graphs.textContent = words; }
    ui.out?.set("t", `${t.toFixed(1)} s`);
    ui.out?.set("x", `${x.toFixed(1)} m`);
    ui.out?.set("v", `${v.toFixed(1)} m/s`);
    ui.out?.set("a", `${a.toFixed(1)} m/s²`);
  }

  function go(ui) {
    if (t >= T_MAX || Math.abs(x) >= X_RANGE) start();
    running = !running;
    ui.rebuild();
  }

  function numberControls(ui) {
    const again = () => { const held = document.activeElement; start(); show(ui); held?.focus?.(); };
    const slider = (label, key, min, max, by, unit) =>
      SimKit.slider(ui.controls, { label, min, max, step: by, value: set[key], unit, onChange: (n) => { set[key] = n; again(); } });
    slider("Start position x₀", "x0", -8, 8, 0.5, "m");
    slider("Start velocity v₀", "v0", -6, 6, 0.5, "m/s");
    slider("Acceleration a", "a", -3, 3, 0.1, "m/s²");
    ui.button(running ? "Pause" : "Go", () => go(ui), { key: "go" }).classList.add("primary");
    ui.button("Reset", () => { start(); ui.rebuild(); show(ui); });
    ui.button("Try: turn around", () => { Object.assign(set, { x0: -2, v0: 5, a: -2 }); start(); ui.rebuild(); show(ui); });
  }

  SimSteps({
    about: "A cart on a track from -10 to 10 meters, and graphs of its position, velocity, and acceleration against time. Drag or flick the cart. With the keyboard, the arrow keys push it.",
    steps: [
      { task: "Drag the cart. Your hand draws the first graph." },
      { task: "Flick the cart and let it roll. What does the velocity graph do?" },
      { task: "Hold a push button. Can you turn the cart around?" },
      { task: "Match the dotted line: drive so your position follows it." },
      { task: "Everything together. Add friction, or crash into a wall.", name: "Everything", all: true },
      { task: "Set the start, the velocity, and the acceleration, then press Go.", name: "Numbers", extra: true },
    ],
    view: (ui, css) => [css, css < 600 ? (ui.step === NUMBERS ? 330 : 320) : Math.round(css * 0.55)],
    reset(ui) {
      step = ui.step;
      friction = false;
      start();
      ui.out = step === NUMBERS ? SimKit.readouts(ui.readouts, { t: "Time", x: "Position", v: "Velocity", a: "Acceleration" }) : null;
      ui.graphs = ui.readouts.appendChild(Object.assign(document.createElement("p"), { className: "hint" }));
      show(ui);
      ui.say(step === NUMBERS ? "One push, the same the whole way." : "The cart is waiting. Nothing is drawn until something happens.");
    },
    controls(ui) {
      if (ui.step === NUMBERS) return numberControls(ui);
      if (ui.has(2)) {
        for (const [label, way] of [["◀ Push", -1], ["Push ▶", 1]]) {
          const b = ui.button(label, () => {});
          b.style.whiteSpace = "nowrap";
          b.style.touchAction = "none";
          const on = () => { push = way * 3; running = true; b.classList.add("primary"); };
          const off = () => { push = 0; b.classList.remove("primary"); };
          b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); on(); });
          b.addEventListener("pointerup", off);
          b.addEventListener("pointercancel", off);
          b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); on(); } });
          b.addEventListener("keyup", off);
          b.addEventListener("blur", off);
        }
      }
      if (ui.step === 3) ui.button("Start", () => {
        start();
        running = true;
        score = [0, 0];
        ui.paused = false;
        ui.say("Go. Push to follow the dotted line.");
      });
      if (ui.has(4)) ui.button("Friction", () => {
        friction = !friction;
        ui.rebuild();
        ui.say(friction ? "Friction slows it even when you do nothing." : "No friction: once moving, it keeps its speed.");
      }, { on: friction });
      ui.time();
    },
    tick(ui, dt) {
      if (!running) return;
      const was = v;
      if (ui.step === NUMBERS) {
        t = Math.min(t + dt, T_MAX);
        x = set.x0 + set.v0 * t + 0.5 * set.a * t * t;
        v = set.v0 + set.a * t;
        if (t >= T_MAX || Math.abs(x) >= X_RANGE) {
          running = false;
          x = clamp(x, X_RANGE);
          ui.rebuild();
        }
      } else {
        if (dragging) {
          const from = log.find((q) => t - q.t < 0.18) || log[log.length - 1];
          v = from && t > from.t ? clamp((x - from.x) / (t - from.t), 8) : 0;
          a = 0;
        } else {
          a = push;
          if (friction && v) a -= Math.sign(v) * Math.min(1.2, Math.abs(v) / dt);
          v += a * dt;
          x += v * dt;
          if (Math.abs(x) > X_RANGE) {
            x = Math.sign(x) * X_RANGE;
            if (Math.abs(v) > 0.5) ui.say(`Bang. It hit the wall at ${Math.abs(v).toFixed(1)} m/s and bounced, so the velocity line jumps across zero.`);
            v = -v * 0.6;
          }
          if (ui.step === 2 && was * v < 0 && push) {
            ui.say("Turned around. The velocity crossed zero while the push never changed.");
            ui.done();
          }
        }
        t += dt;
      }
      log.push({ t, x, v, a });
      while (ui.step !== NUMBERS && log[0].t < t - T_MAX) log.shift();
      show(ui);
      if (score) {
        score[0] += Math.abs(x - target(t)) < 1.5 ? dt : 0;
        score[1] += dt;
        if (t >= T_MAX) {
          const on = Math.round((score[0] / score[1]) * 100);
          ui.say(`You were on the line ${on}% of the time. ${on > 60 ? "That is reading a graph with your hands." : "Try again: the slope tells you how fast to go."}`);
          if (on > 60) ui.done();
          running = false;
          score = null;
        }
      }
    },
    // Only the track takes the finger; the graphs under it scroll the page
    hit: (ui, at) => ui.step !== NUMBERS && at.y < 96,
    down(ui, at) {
      dragging = running = true;
      path = [at];
      x = metres(ui, at.x);
    },
    move(ui, at) {
      if (!dragging) return;
      path.push(at);
      if (path.length > 20) path.shift();
      x = metres(ui, at.x);
    },
    up(ui, at) {
      if (!dragging) return;
      dragging = false;
      v = ui.has(1) ? flick(ui, at) : 0;
      if (ui.step === 0) {
        ui.say("Where the line is flat the cart stood still. Steeper means faster.");
        ui.done();
      }
      if (ui.step === 1 && Math.abs(v) > 1) {
        ui.say("Nothing is pushing, so the velocity line stays flat.");
        ui.done();
      }
    },
    key(ui, key) {
      if (ui.step === NUMBERS || (key !== "ArrowLeft" && key !== "ArrowRight")) return false;
      const way = key === "ArrowLeft" ? -1 : 1;
      running = true;
      // Before the push is handed over a key moves the cart; before the buttons it gives it a roll
      if (!ui.has(1)) x = clamp(x + way * 0.5, X_RANGE);
      else v = clamp(v + way, 8);
      return true;
    },
    draw(ui, g) {
      const { W, H } = ui, y = 58;
      g.fillStyle = "#101a24";
      g.fillRect(0, 0, W, H);
      const px = (m) => 20 + ((m + X_RANGE) / (2 * X_RANGE)) * (W - 40);
      g.strokeStyle = "#8fa2b5";
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(20, y + 14); g.lineTo(W - 20, y + 14); g.stroke();
      for (let m = -10; m <= 10; m += 5) text(g, `${m} m`, Math.max(20, Math.min(W - 20, px(m))), y + 32, "#8fa2b5", 11);
      const at = px(clamp(x, X_RANGE));
      g.fillStyle = "#f2d46b";
      g.beginPath(); g.roundRect(at - 22, y - 12, 44, 20, 5); g.fill();
      dot(g, at - 12, y + 10, 5, "#f2d46b");
      dot(g, at + 12, y + 10, 5, "#f2d46b");
      const moving = ui.step === NUMBERS;
      if (ui.has(1) || moving) arrow(g, at, y - 20, at + v * 9, y - 20, "#8fc9f2");
      if (ui.has(2) || moving) arrow(g, at, y - 36, at + a * 14, y - 36, "#f29fb5");
      const rows = [["position x (m)", "x", 10, "#f2d46b"]];
      if (ui.has(1) || moving) rows.push(["velocity v (m/s)", "v", 10, "#8fc9f2"]);
      if (ui.has(2) || moving) rows.push(["acceleration a (m/s²)", "a", 4, "#f29fb5"]);
      const top = 98, high = (H - top - 6) / rows.length, since = moving ? 0 : Math.max(0, t - T_MAX);
      const across = (s) => 10 + ((s - since) / T_MAX) * (W - 20);
      rows.forEach(([name, key, most, color], i) => {
        const gy = top + i * high, zero = gy + high / 2 + 6;
        const up = (n) => zero - clamp(n / most, 1) * (high / 2 - 14);
        g.strokeStyle = "#2b3c4d";
        g.lineWidth = 1;
        g.strokeRect(10, gy + 2, W - 20, high - 6);
        g.beginPath(); g.moveTo(10, zero); g.lineTo(W - 10, zero); g.stroke();
        if (ui.step === 3 && key === "x") {
          g.setLineDash([4, 5]);
          g.strokeStyle = "#fff";
          g.lineWidth = 2;
          g.beginPath();
          for (let s = 0; s <= T_MAX; s += 0.1) g[s ? "lineTo" : "moveTo"](across(s), up(target(s)));
          g.stroke();
          g.setLineDash([]);
        }
        g.strokeStyle = color;
        g.lineWidth = 2.5;
        g.beginPath();
        log.forEach((s, j) => g[j ? "lineTo" : "moveTo"](across(s.t), up(s[key])));
        g.stroke();
        g.font = "600 12px Helvetica";
        g.fillStyle = "#101a24";
        g.fillRect(12, gy + 4, g.measureText(name).width + 10, 17);
        text(g, name, 16, gy + 16, color, 12, "left");
        text(g, `±${most}`, W - 16, gy + 16, "#8fa2b5", 11, "right");
      });
    },
  });
})();
