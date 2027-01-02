// Pendulum: a bob on a string to drag aside and let go, a stopwatch for your thumb, and a light gate, handed over one at
// a time. The physics is in model.js.

(() => {
  const P = PendulumModel;
  const { dot, text } = Draw;
  const deg = (d) => (d * Math.PI) / 180;
  const set = { length: 1, mass: 1, start: 15, world: "earth", drag: false, gate: false, count: false, rod: false, beat: null };
  let bob = { angle: deg(set.start), speed: 0 };
  let clock = 0, swinging = false, dragging = false, swings = 0, changedBy = 0;
  let over = 0;
  let trace = [], watch = { from: null, at: 0, swings: 0 }, laps = [], passes = [], gatePeriod = null, book;

  const g = () => P.worlds[set.world].g;

  function hold() {
    swinging = false;
    bob = { angle: deg(set.start), speed: 0 };
    clock = swings = over = 0;
    trace = [];
    passes = [];
    gatePeriod = null;
    watch = { from: null, at: 0, swings: 0 };
  }

  function advance(dt) {
    const before = bob;
    bob = P.step(bob, dt, set.length, g(), set.drag ? 0.08 : 0);
    clock += dt;
    // On a stiff rod a hard enough push carries the ball right over, and the angle comes round the other side
    if (Math.abs(bob.angle) > Math.PI) {
      bob = { angle: bob.angle - Math.sign(bob.angle) * 2 * Math.PI, speed: bob.speed };
      over += 1;
    }
    // One full swing is over each time the bob turns round on the side it started from
    if (before.speed > 0 && bob.speed <= 0) swings += 1;
    // The light gate sits at the bottom and notes each pass to the right
    if (before.angle < 0 && bob.angle >= 0) {
      passes.push(clock - dt + (dt * -before.angle) / (bob.angle - before.angle));
      if (passes.length >= 2) gatePeriod = passes[passes.length - 1] - passes[passes.length - 2];
    }
  }

  // A push adds speed the way the ball is already going. A string would go slack near the top, so only a rod takes it
  function push(ui) {
    if (!swinging) letGo(ui);
    bob = { angle: bob.angle, speed: bob.speed + (bob.speed < 0 ? -2.5 : 2.5) };
    changed();
    ui.say("Pushed. Each push adds speed. Can it reach the top?");
    ui.rebuild();
  }

  // Something about it changed while it swings: the gate starts its timing again
  function changed() {
    passes = [];
    gatePeriod = null;
  }

  function letGo(ui) {
    const from = bob.angle;
    hold();
    bob.angle = from;
    swinging = true;
    ui.paused = false;
    // With reduced motion the bob is not drawn swinging: twelve seconds are worked out at once, for the chart and the gate
    if (ui.calm) {
      for (let i = 0; i < 12000; i++) {
        advance(0.001);
        if (i % 20 === 0) trace.push({ t: clock, angle: bob.angle });
      }
      swinging = false;
      ui.say("With motion turned off the bob is not drawn swinging. The chart shows the whole swing, and the light gate gives the time.");
      if (ui.step === 0) ui.done();
    } else ui.say("Swinging.");
  }

  function press(ui) {
    if (!swinging) return ui.say("Let the ball go first.");
    if (watch.from === null) {
      watch = { from: clock, at: 0, swings };
    } else {
      const time = clock - watch.from;
      const counted = set.count ? swings - watch.swings : null;
      laps.push({ time, swings: counted, length: set.length, start: set.start, mass: set.mass, world: set.world });
      watch = { from: null, at: time, swings: 0 };
      ui.say(counted === null ? `Stopped at ${time.toFixed(2)} s. Divide by the swings you counted to get the time of one.` : `Stopped at ${time.toFixed(2)} s after ${counted} full swing${counted === 1 ? "" : "s"}.`);
      if (ui.step === 2) ui.done();
      table(ui);
    }
    ui.rebuild();
  }

  function table(ui) {
    book.textContent = "";
    if (!laps.length || !ui.has(2)) return;
    const made = document.createElement("table");
    const row = (cells, kind) => {
      const tr = made.appendChild(document.createElement("tr"));
      for (const cell of cells) tr.appendChild(Object.assign(document.createElement(kind), { textContent: cell }));
    };
    row(["Seconds", "Swings", "Length", "Angle", "Mass", "On"], "th");
    for (const lap of laps.slice(-6)) row([lap.time.toFixed(2), lap.swings === null ? "–" : String(lap.swings), `${lap.length.toFixed(2)} m`, `${lap.start}°`, `${lap.mass.toFixed(1)} kg`, P.worlds[lap.world].name], "td");
    book.append(made);
  }

  // Where the pendulum hangs in the drawing: the longest string fits, and a wide swing shrinks the picture to stay in view
  function frame(ui) {
    const narrow = ui.W < 600;
    const w = narrow ? ui.W : ui.W / 2, h = narrow ? ui.H - 108 : ui.H;
    // True to scale up to 1.2 m; a longer string shrinks the picture to fit
    const scale = Math.min((h - 70) / Math.max(set.length, 1.2), (w / 2 - 24) / (2 * Math.sin(deg(Math.max(set.start, 30)))));
    const px = w / 2, py = 28, len = set.length * scale;
    return { narrow, w, h, scale, px, py, len, bx: px + len * Math.sin(bob.angle), by: py + len * Math.cos(bob.angle) };
  }

  function chart(g2, x, y, w, h) {
    const left = x + 40, right = x + w - 10, top = y + 20, bottom = y + h - 18;
    const from = Math.max(0, clock - 12);
    const across = (t) => left + ((t - from) / 12) * (right - left);
    const most = set.rod ? 180 : 80;
    const up = (a) => (top + bottom) / 2 - ((a * 180) / Math.PI / most) * ((bottom - top) / 2);
    const line = (x1, y1, x2, y2) => { g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x2, y2); g2.stroke(); };
    g2.strokeStyle = Chalk.dim;
    g2.lineWidth = 1.5;
    line(left, top, left, bottom);
    line(left, up(0), right, up(0));
    for (const a of [-most, 0, most]) text(g2, `${a}°`, left - 5, up(deg(a)) + 4, Chalk.dim, 11, "right");
    for (let t = Math.ceil(from / 4) * 4; t <= from + 12; t += 4) text(g2, `${t} s`, Math.min(right - 8, across(t)), y + h - 4, Chalk.dim, 11);
    g2.strokeStyle = Chalk.yellow;
    g2.lineWidth = 2.5;
    g2.beginPath();
    trace.filter((q) => q.t >= from).forEach((q, i) => g2[i ? "lineTo" : "moveTo"](across(q.t), up(q.angle)));
    g2.stroke();
    text(g2, "angle against time", (left + right) / 2, y + 12, Chalk.dim, 12);
  }

  const setAngle = (a) => {
    const most = deg(80), least = deg(5);
    const angle = Math.max(-most, Math.min(most, a));
    bob = { angle: Math.abs(angle) < least ? (angle < 0 ? -least : least) : angle, speed: 0 };
    set.start = Math.round((Math.abs(bob.angle) * 180) / Math.PI);
  };

  const ui = SimSteps({
    about: "A ball hanging on a string, with a chart of its angle against time under it. Drag the ball to one side and let go. With the keyboard, the left and right arrows move the held ball and Enter lets it go.",
    steps: [
      { task: "Drag the ball to one side and let go. Does it get back as high as it started?" },
      { task: "Change the string's length while it swings. Which swings faster, long or short?" },
      { task: "Time it yourself: start the stopwatch at one end, count ten swings, and stop it." },
      { task: "Does a heavier ball, or a wider swing, take longer? Guess, then check with the light gate." },
      { task: "Everything together. Hang it on the Moon, or let the air slow it.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 340] : [760, 340]),
    reset(ui) {
      if (!book) book = document.querySelector("main").appendChild(Object.assign(document.createElement("div"), { id: "book" }));
      book.setAttribute("aria-live", "off");
      if (ui.step < 4) Object.assign(set, { world: "earth", drag: false, rod: false, beat: null });
      if (ui.step < 3) Object.assign(set, { mass: 1, gate: false });
      changedBy = 0;
      hold();
      table(ui);
      ui.say("The ball is held to one side.");
    },
    controls(ui) {
      ui.button(swinging ? "Catch it" : "Let go", () => {
        if (swinging) { hold(); ui.say("Held at the start angle again."); } else letGo(ui);
        ui.rebuild();
      }, { key: "go" }).classList.add("primary");
      if (ui.has(2) && !ui.calm) ui.button(watch.from === null ? "Start the stopwatch" : "Stop the stopwatch", () => press(ui), { key: "watch" });
      if (ui.has(2)) ui.button("Clear the table", () => { laps = []; table(ui); ui.say("Table cleared."); });
      if (ui.has(4)) for (const [key, world] of Object.entries(P.worlds)) {
        ui.button(world.name, () => {
          set.world = key;
          changed();
          ui.rebuild();
          ui.say(`Hanging on ${key === "moon" ? "the " : ""}${world.name}. Things fall there at ${world.g} m/s² (speeding up by ${world.g} m/s every second).`);
        }, { on: set.world === key });
      }
      if (ui.has(4)) {
        ui.button(set.beat ? "New beat" : "Set me a beat", () => {
          const beats = [1.5, 2, 2.5].filter((b) => b !== set.beat);
          set.beat = beats[Math.floor(Math.random() * beats.length)];
          set.gate = true;
          changed();
          ui.rebuild();
          ui.say(`Make one full swing take ${set.beat} seconds. The light gate will tell you.`);
        }, { key: "beat" });
        if (set.rod) ui.button("Give it a push", () => push(ui), { key: "push" });
      }
      ui.time();
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "String length", min: 0.2, max: 2, step: 0.05, value: set.length, unit: "m", digits: 2, onChange: (v) => {
        changedBy += Math.abs(v - set.length);
        set.length = v;
        changed();
        if (ui.step === 1 && swinging && changedBy >= 0.4) ui.done();
      } });
      if (ui.has(3)) {
        SimKit.slider(ui.controls, { label: "Mass of the bob", min: 0.1, max: 3, step: 0.1, value: set.mass, unit: "kg", digits: 1, onChange: (v) => { set.mass = v; changed(); ui.say(v > 1.5 ? "A heavier ball. Watch the time of a swing." : "Watch the time of a swing."); } });
        SimKit.slider(ui.controls, { label: "Start angle", min: 5, max: 80, step: 5, value: set.start, unit: "°", digits: 0, onChange: (v) => { set.start = v; hold(); ui.rebuild(); ui.say("Held at the new angle. Let it go."); } });
        SimKit.checkbox(ui.controls, { label: "Light gate at the bottom", checked: set.gate, onChange: (on) => { set.gate = on; ui.say(on ? "A light gate at the bottom times each swing to a thousandth of a second." : "Light gate off. It is you and the stopwatch."); } });
      }
      if (ui.has(2)) SimKit.checkbox(ui.controls, { label: "Count the swings for me", checked: set.count, onChange: (on) => { set.count = on; } });
      if (ui.has(4)) SimKit.checkbox(ui.controls, { label: "Air slows it", checked: set.drag, onChange: (on) => { set.drag = on; changed(); } });
      if (ui.has(4)) SimKit.checkbox(ui.controls, { label: "Stiff rod, not string", checked: set.rod, onChange: (on) => {
        set.rod = on;
        hold();
        ui.rebuild();
        ui.say(on ? "A stiff rod can carry the ball over the top. Push it while it swings." : "A string again.");
      } });
    },
    tick(ui, dt) {
      if (!swinging || dragging) return;
      const before = over, was = gatePeriod;
      for (let left = dt; left > 0; left -= 0.002) advance(Math.min(left, 0.002));
      trace.push({ t: clock, angle: bob.angle });
      if (over > before) ui.say("Over the top. It had speed left at the highest point, so it kept going round.");
      if (set.beat && !over && gatePeriod !== null && gatePeriod !== was) {
        const off = gatePeriod - set.beat;
        ui.say(Math.abs(off) <= 0.05 ? `${gatePeriod.toFixed(2)} s. That is your beat of ${set.beat} s.` : `${gatePeriod.toFixed(2)} s, ${off > 0 ? "slower" : "quicker"} than ${set.beat} s. What would you change?`);
      }
      if (trace.length > 1500) trace.shift();
      if (ui.step === 0 && swings >= 1) {
        ui.say("Back where it started, and not a bit higher.");
        ui.done();
      }
      if (ui.step === 3 && set.gate && gatePeriod !== null) ui.done();
    },
    hit(ui, at) {
      const { bx, by } = frame(ui);
      return Math.hypot(at.x - bx, at.y - by) < 44;
    },
    down(ui) {
      dragging = true;
      swinging = false;
      setAngle(bob.angle);
    },
    move(ui, at) {
      if (!dragging) return;
      const { px, py } = frame(ui);
      setAngle(Math.atan2(at.x - px, at.y - py));
      ui.say(`Held at ${set.start}°.`);
    },
    up(ui) {
      if (!dragging) return;
      dragging = false;
      letGo(ui);
      ui.rebuild();
    },
    key(ui, key) {
      if (key === "ArrowLeft" || key === "ArrowRight") {
        swinging = false;
        setAngle(bob.angle + deg(key === "ArrowLeft" ? -5 : 5));
        ui.say(`Held at ${set.start}°. Enter lets go.`);
      } else if (key === "Enter" || key === " ") {
        if (swinging) hold(); else letGo(ui);
      } else return false;
      ui.rebuild();
      return true;
    },
    draw(ui, g2) {
      const { narrow, w, h, px, py, len, bx, by } = frame(ui);
      g2.fillStyle = Chalk.board;
      g2.fillRect(0, 0, ui.W, ui.H);
      const line = (x1, y1, x2, y2, color, width) => { g2.strokeStyle = color; g2.lineWidth = width; g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x2, y2); g2.stroke(); };
      line(px - 60, py, px + 60, py, Chalk.chalk, 4);
      g2.setLineDash([5, 6]);
      line(px, py, px, py + len + 24, Chalk.dim, 1.5);
      g2.setLineDash([]);
      if (set.gate) {
        line(px - 16, py + len + 28, px + 16, py + len + 28, Chalk.blue, 2.5);
        line(px - 16, py + len + 28, px - 16, py + len + 14, Chalk.blue, 2.5);
        line(px + 16, py + len + 28, px + 16, py + len + 14, Chalk.blue, 2.5);
      }
      // String and ball: a heavier ball is drawn bigger, and that is all the mass does
      line(px, py, bx, by, Chalk.chalk, set.rod ? 5 : 2);
      dot(g2, bx, by, (14 + 9 * Math.cbrt(set.mass)) / 2 + 1, Chalk.yellow);
      text(g2, `${set.length.toFixed(2)} m, ${set.start}°`, px, 18, Chalk.dim, 12);
      if (ui.has(2)) {
        const running = watch.from !== null;
        text(g2, `${(running ? clock - watch.from : watch.at).toFixed(2)} s`, 8, 20, Chalk.chalk, 18, "left");
        if (set.count) text(g2, `swings: ${running ? swings - watch.swings : laps.at(-1)?.swings ?? 0}`, 8, 38, Chalk.dim, 12, "left");
      }
      if (set.gate) {
        text(g2, "light gate", w - 8, 20, Chalk.blue, 12, "right");
        text(g2, gatePeriod === null ? "waiting" : `${gatePeriod.toFixed(3)} s`, w - 8, 40, Chalk.blue, 18, "right");
      }
      if (narrow) chart(g2, 0, h, ui.W, ui.H - h);
      else chart(g2, w, 10, w, ui.H - 20);
    },
  });
})();
