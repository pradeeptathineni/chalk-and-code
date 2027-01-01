// Pendulum: a bob on a string, a stopwatch for your thumb, and a light gate. The physics is in model.js.

const P = PendulumModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask = new URLSearchParams(location.search);
const deg = (d) => (d * Math.PI) / 180;

const set = { length: 1, mass: 1, start: 15, world: "earth", drag: false, gate: false, count: false };
let bob = { angle: deg(set.start), speed: 0 };
let clock = 0; // seconds since letting go
let swinging = false;
let swings = 0; // full swings since letting go
let trace = []; // { t, angle } for the chart
let watch = { from: null, at: 0, swingsAtStart: 0 }; // the stopwatch
let laps = []; // { time, swings } each time the stopwatch is stopped
let gateTimes = []; // moments the bob crossed the bottom going right
let gatePeriod = null;
let readouts;
let buttons = {};

const g = () => P.worlds[set.world].g;
const say = (text) => (document.getElementById("say").textContent = text);

function describe() {
  const running = watch.from !== null;
  readouts.set("watch", `${(running ? clock - watch.from : watch.at).toFixed(2)} s`);
  readouts.set("swings", set.count ? String(running ? swings - watch.swingsAtStart : laps.length ? (laps[laps.length - 1].swings ?? 0) : 0) : "count them yourself");
  readouts.set("gate", !set.gate ? "gate is off" : gatePeriod === null ? "waiting for two passes" : `${gatePeriod.toFixed(3)} s`);
}

function book() {
  const el = document.getElementById("book");
  el.textContent = "";
  if (!laps.length) return;
  const table = document.createElement("table");
  const head = document.createElement("tr");
  for (const h of ["Stopwatch (s)", "Swings counted for you", "Length", "Start angle", "Mass", "On"]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = h;
    head.append(th);
  }
  table.append(head);
  for (const lap of laps.slice(-6)) {
    const tr = document.createElement("tr");
    for (const cell of [lap.time.toFixed(2), lap.swings === null ? "–" : String(lap.swings), `${lap.length.toFixed(2)} m`, `${lap.start}°`, `${lap.mass.toFixed(1)} kg`, P.worlds[lap.world].name]) {
      const td = document.createElement("td");
      td.textContent = cell;
      tr.append(td);
    }
    table.append(tr);
  }
  el.append(table);
}

function hold() {
  swinging = false;
  bob = { angle: deg(set.start), speed: 0 };
  clock = 0;
  swings = 0;
  trace = [];
  gateTimes = [];
  gatePeriod = null;
  watch = { from: null, at: 0, swingsAtStart: 0 };
  if (buttons.watch) buttons.watch.textContent = "Start the stopwatch";
  if (buttons.go) buttons.go.textContent = "Let go";
}

function letGo() {
  if (swinging) {
    hold();
    say("Held at the start angle again.");
  } else {
    hold();
    swinging = true;
    buttons.go.textContent = "Catch it";
    say(still ? "With motion turned off the bob is not drawn swinging. The chart shows the whole swing, and the light gate gives the period." : "Swinging. Start the stopwatch as the bob reaches one end, count ten swings, and stop it at the same end.");
    if (still) wholeChart();
  }
  describe();
}

// With reduced motion: run twelve seconds at once, for the chart and the gate
function wholeChart() {
  for (let i = 0; i < 12000; i++) {
    advance(0.001);
    if (i % 20 === 0) trace.push({ t: clock, angle: bob.angle });
  }
  swinging = false;
  buttons.go.textContent = "Let go";
}

function advance(dt) {
  const before = bob;
  bob = P.step(bob, dt, set.length, g(), set.drag ? 0.08 : 0);
  clock += dt;
  // One full swing is over each time the bob turns round on the side it started from
  if (before.speed > 0 && bob.speed <= 0) swings += 1;
  // The light gate sits at the bottom and notes each pass to the right
  if (before.angle < 0 && bob.angle >= 0) {
    const at = clock - dt + (dt * -before.angle) / (bob.angle - before.angle);
    gateTimes.push(at);
    if (gateTimes.length >= 2) gatePeriod = gateTimes[gateTimes.length - 1] - gateTimes[gateTimes.length - 2];
  }
}

function press() {
  if (!swinging) return say("Let the bob go first.");
  if (watch.from === null) {
    watch = { from: clock, at: 0, swingsAtStart: swings };
    buttons.watch.textContent = "Stop the stopwatch";
  } else {
    const time = clock - watch.from;
    const counted = set.count ? swings - watch.swingsAtStart : null;
    laps.push({ time, swings: counted, length: set.length, start: set.start, mass: set.mass, world: set.world });
    watch = { from: null, at: time, swingsAtStart: 0 };
    buttons.watch.textContent = "Start the stopwatch";
    say(counted === null ? `Stopped at ${time.toFixed(2)} s. Divide by the swings you counted to get the time of one.` : `Stopped at ${time.toFixed(2)} s after ${counted} full swing${counted === 1 ? "" : "s"}.`);
    book();
  }
  describe();
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 470;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    hold();
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A bob hanging on a string from a fixed point, beside a chart of its angle against time. The readings below give the stopwatch and the light gate.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { watch: "Stopwatch", swings: "Swings", gate: "One swing, by light gate" });
    const go = document.getElementById("go");
    buttons.go = SimKit.button(go, { label: "Let go", primary: true, onClick: letGo });
    buttons.watch = SimKit.button(go, { label: "Start the stopwatch", onClick: press });
    buttons.watch.hidden = still;
    SimKit.button(go, { label: "Clear the table", onClick: () => { laps = []; book(); say("Table cleared."); } });
    const world = document.getElementById("world");
    const made = {};
    for (const [key, w] of Object.entries(P.worlds)) {
      made[key] = SimKit.button(world, { label: w.name, onClick: () => {
        set.world = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        changed();
        say(`Hanging on ${w.name === "Earth" || w.name === "Mars" || w.name === "Jupiter" ? w.name : "the " + w.name}. Things fall there at ${w.g} m/s² (speeding up by ${w.g} m/s every second).`);
      } });
      made[key].setAttribute("aria-pressed", String(key === set.world));
    }
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "String length", min: 0.2, max: 2, step: 0.05, value: set.length, unit: "m", digits: 2, onChange: (v) => { set.length = v; changed(); } });
    SimKit.slider(controls, { label: "Mass of the bob", min: 0.1, max: 3, step: 0.1, value: set.mass, unit: "kg", digits: 1, onChange: (v) => { set.mass = v; changed(); } });
    SimKit.slider(controls, { label: "Start angle", min: 5, max: 80, step: 5, value: set.start, unit: "°", digits: 0, onChange: (v) => { set.start = v; changed(); } });
    SimKit.checkbox(controls, { label: "Air slows it", checked: set.drag, onChange: (on) => { set.drag = on; changed(); } });
    SimKit.checkbox(controls, { label: "Light gate at the bottom", checked: set.gate, onChange: (on) => { set.gate = on; describe(); p.redraw(); say(on ? "A light gate at the bottom times each swing to a thousandth of a second, from one pass to the next pass the same way." : "Light gate off. It is you and the stopwatch."); } });
    SimKit.checkbox(controls, { label: "Count the swings for me", checked: set.count, onChange: (on) => { set.count = on; describe(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    say("The bob is held at its start angle.");
    p.windowResized();
    if (ask.get("go")) letGo();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 470;
    SimKit.fit(p, stage, W / H);
    describe();
    p.redraw();
  };

  function tick() {
    if (!swinging) return;
    let left = Math.min(p.deltaTime, 50) / 1000;
    while (left > 0) {
      const dt = Math.min(left, 0.002);
      advance(dt);
      left -= dt;
    }
    trace.push({ t: clock, angle: bob.angle });
    if (trace.length > 1500) trace.shift();
    if (p.frameCount % 3 === 0) describe();
  }

  function hanging(x, y, w, h) {
    // Pixels to a meter: the longest string fits, and a wide start angle shrinks the picture so the swing stays in view
    const scale = Math.min((h - 100) / 2, (w / 2 - 30) / (2 * Math.sin(deg(Math.max(set.start, 30)))));
    const px = x + w / 2;
    const py = y + 36;
    const len = set.length * scale;
    const bx = px + len * Math.sin(bob.angle);
    const by = py + len * Math.cos(bob.angle);
    // The beam it hangs from, and the straight-down line
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.line(px - 70, py, px + 70, py);
    p.drawingContext.setLineDash([5, 6]);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(px, py, px, py + len + 26);
    p.drawingContext.setLineDash([]);
    // The start angle, as an arc
    p.noFill();
    p.stroke(Chalk.dim);
    p.arc(px, py, 80, 80, Math.PI / 2 - deg(set.start), Math.PI / 2);
    words(`${set.start}°`, px + 52 * Math.sin(deg(set.start) / 2) + (narrow ? 20 : 14), py + 52 * Math.cos(deg(set.start) / 2) + 8, Chalk.dim, 12);
    // The light gate
    if (set.gate) {
      p.stroke(Chalk.blue);
      p.strokeWeight(2.5);
      p.line(px - 16, py + len + 30, px + 16, py + len + 30);
      p.line(px - 16, py + len + 30, px - 16, py + len + 14);
      p.line(px + 16, py + len + 30, px + 16, py + len + 14);
      words("light gate", px, py + len + (narrow ? 50 : 44), Chalk.blue, 12);
    }
    // String and bob: a heavier bob is drawn bigger, and that is all the mass does
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(px, py, bx, by);
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(bx, by, 14 + 9 * Math.cbrt(set.mass));
    words(`${set.length.toFixed(2)} m`, px - (narrow ? 60 : 44), py + len / 2, Chalk.dim, 12);
  }

  function chart(x, y, w, h) {
    const left = x + (narrow ? 70 : 54);
    const right = x + w - 16;
    const top = y + 34;
    const bottom = y + h - (narrow ? 62 : 44);
    const SPAN = 12;
    const from = Math.max(0, clock - SPAN);
    const tx = (t) => left + ((t - from) / SPAN) * (right - left);
    const most = 80;
    const ay = (a) => (top + bottom) / 2 - ((a * 180) / Math.PI / most) * ((bottom - top) / 2);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(left, top, left, bottom);
    p.line(left, ay(0), right, ay(0));
    for (const a of [-80, -40, 0, 40, 80]) {
      p.stroke(Chalk.dim);
      p.line(left - 5, ay(deg(a)), left, ay(deg(a)));
      words(`${a}°`, left - 9, ay(deg(a)), Chalk.dim, 12, p.RIGHT);
    }
    for (let t = Math.ceil(from / 2) * 2; t <= from + SPAN; t += 2) {
      p.stroke(Chalk.dim);
      p.line(tx(t), bottom, tx(t), bottom + 5);
      if (t % 4 === 0) words(`${t} s`, tx(t), bottom + (narrow ? 24 : 18), Chalk.dim, 12);
    }
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.beginShape();
    for (const point of trace) if (point.t >= from) p.vertex(tx(point.t), ay(point.angle));
    p.endShape();
    words("angle against time", (left + right) / 2, y + 12, Chalk.dim, 13);
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      hanging(0, 0, W, 470);
      chart(0, 480, W, 320);
    } else {
      hanging(0, 0, 470, H);
      chart(470, 20, 490, H - 30);
    }
  };
});
