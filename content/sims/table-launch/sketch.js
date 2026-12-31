// Table launch: time the ball, predict the landing, then test it. The physics is in model.js.

const L = LaunchModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask = new URLSearchParams(location.search);
const rng = L.chance(Number(ask.get("seed")) || Date.now());

// The table, in meters along its top from the left end
const RAMP_TOP = 0.05;
const RAMP_FOOT = 0.4;
const GATE_A = 0.55;
const GATE_B = 1.05;
const EDGE = 1.2;
const GAP = GATE_B - GATE_A; // 0.50 m between the marks
const CUP = 0.04; // the cup catches 4 cm either side of its middle

const set = { drop: 0.2, table: 0.8, thing: "solid", timer: "gate", catching: true, cup: 0.3 };
let times = []; // seconds between the marks, with the timer in use
let landings = []; // meters from the table's edge
let run = null; // the run in the air, if any
let strobe = []; // where the ball was, every 0.04 s of its fall
let watch = { from: null, reading: null }; // the stopwatch in your hand
let lastTime = null;
let lastLanding = null;
let readouts;
let buttons = {};
let cupSlider;
let restored = false;

const cm = (m, digits = 1) => `${(m * 100).toFixed(digits)} cm`;
const sec = (s) => `${s.toFixed(3)} s`;
const say = (text) => (document.getElementById("say").textContent = text);

// Average and spread, each named: ± is kept for the doubt of an average, which the learner works out
function plusMinus(list, show) {
  if (!list.length) return "none yet";
  if (list.length === 1) return `${show(list[0])} (1 run)`;
  return `average ${show(L.mean(list))}, spread ${show(L.spread(list))} (${list.length} runs)`;
}

function describe() {
  readouts.set("last", lastTime === null ? "–" : set.timer === "gate" ? sec(lastTime) : `${lastTime.toFixed(2)} s`);
  readouts.set("times", plusMinus(times, (s) => s.toFixed(set.timer === "gate" ? 3 : 2) + " s"));
  readouts.set("land", plusMinus(landings, (m) => (m * 100).toFixed(1) + " cm"));
  readouts.set("cup", landings.length ? `${L.caught(landings, set.cup, CUP)} of ${landings.length}` : "–");
  book();
}

// The last eight readings of each kind, as a table a learner can copy into a notebook or a spreadsheet
function book() {
  const el = document.getElementById("book");
  el.textContent = "";
  if (!times.length && !landings.length) return;
  const table = document.createElement("table");
  const row = (head, list, show) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = head;
    const td = document.createElement("td");
    td.textContent = list.length ? list.slice(-8).map(show).join("   ") : "–";
    tr.append(th, td);
    table.append(tr);
  };
  row(`Time over ${cm(GAP, 0)} (s)`, times, (s) => s.toFixed(set.timer === "gate" ? 3 : 2));
  row("Landed (cm from the edge)", landings, (m) => (m * 100).toFixed(1));
  el.append(table);
}

// A new setup makes the old readings about a different experiment, so they go
function fresh(what) {
  if (what !== "cup") {
    if (what !== "table") times = [];
    if (what !== "timer") landings = [];
    if (what !== "timer") strobe = [];
    lastTime = null;
    lastLanding = null;
  }
  run = null;
  watch = { from: null, reading: null };
  if (buttons.watch) buttons.watch.textContent = "Stopwatch: start";
}

// Everything one run will do, decided at the moment of letting go
function plan() {
  const speed = L.oneRun(set.drop, L.things[set.thing].spin, rng);
  const rampLength = Math.hypot(RAMP_FOOT - RAMP_TOP, set.drop);
  const onRamp = (2 * rampLength) / speed;
  const fall = L.fallTime(set.table);
  return {
    speed,
    rampLength,
    onRamp,
    atA: onRamp + (GATE_A - RAMP_FOOT) / speed,
    atB: onRamp + (GATE_B - RAMP_FOOT) / speed,
    atEdge: onRamp + (EDGE - RAMP_FOOT) / speed,
    fall,
    // The floor is not perfectly flat and the ball is not a point: half a centimeter of scatter in where the mark is read
    lands: Math.max(0, L.reach(speed, set.table) + 0.005 * rng.bell()),
    catching: set.catching,
    t: 0,
    gated: false,
    next: 0,
  };
}

// Where the ball is at time t of a run: meters along the table, and meters above the floor
function where(r, t) {
  if (t < r.onRamp) {
    const part = (t / r.onRamp) ** 2; // steady speeding up: distance grows with time squared
    return { x: RAMP_TOP + part * (RAMP_FOOT - RAMP_TOP), y: set.table + (1 - part) * set.drop };
  }
  if (t < r.atEdge || r.catching) return { x: Math.min(EDGE, RAMP_FOOT + (t - r.onRamp) * r.speed), y: set.table };
  const air = Math.min(t - r.atEdge, r.fall);
  const f = L.flight(r.speed, air);
  return { x: EDGE + f.x, y: set.table - f.y };
}

function gateReading(r) {
  if (set.timer !== "gate" || r.gated) return;
  r.gated = true;
  lastTime = L.timed(L.gateTime(r.speed, GAP), "gate", rng);
  times.push(lastTime);
}

function finish(r, quiet, acted) {
  gateReading(r);
  if (set.timer === "hand" && (still || acted)) {
    // With motion turned off, or ten runs at once, there is nothing to press along with, so a thumb is acted out
    lastTime = L.timed(L.gateTime(r.speed, GAP), "hand", rng);
    times.push(lastTime);
  }
  if (!r.catching) {
    lastLanding = r.lands;
    landings.push(r.lands);
  }
  run = null;
  if (quiet) return;
  if (r.catching) {
    say(set.timer === "hand" && !still ? (watch.reading === null ? "Caught at the edge. Press the stopwatch as the ball passes each mark: it is over fast." : `Caught at the edge. Your thumb says ${watch.reading.toFixed(2)} s between the marks.`) : `Caught at the edge. It took ${set.timer === "gate" ? sec(lastTime) : lastTime.toFixed(2) + " s"} to cross the ${cm(GAP, 0)} between the marks.`);
  } else {
    const off = r.lands - set.cup;
    say(`Landed ${cm(r.lands)} from the edge. ${Math.abs(off) <= CUP ? "In the cup." : `The cup's middle was ${cm(Math.abs(off))} too ${off > 0 ? "near" : "far"}.`}`);
  }
  describe();
}

function letGo() {
  if (run) return;
  watch = { from: null, reading: null, let: performance.now() / 1000 };
  if (buttons.watch) buttons.watch.textContent = "Stopwatch: start";
  strobe = [];
  run = plan();
  if (still) {
    const r = run;
    if (!r.catching) for (let t = 0; t <= r.fall; t += 0.04) strobe.push(where(r, r.atEdge + t));
    finish(r);
  } else {
    say(run.catching ? "Rolling…" : "Rolling, with nothing to catch it…");
  }
}

// Ten runs at once, with no waiting: for when the question is where they land, not what it looks like
function tenRuns() {
  if (run) return;
  strobe = [];
  for (let i = 0; i < 10; i++) finish(plan(), true, true);
  describe();
  say(set.catching
    ? `Ten more timed runs. Each is a little different: ${plusMinus(times, (s) => s.toFixed(set.timer === "gate" ? 3 : 2) + " s")}.`
    : `Ten more landings: ${plusMinus(landings, (m) => (m * 100).toFixed(1) + " cm")} from the edge. ${L.caught(landings, set.cup, CUP)} of ${landings.length} in the cup.`);
}

// The stopwatch in your hand: one press as the ball passes the first mark, one as it passes the second
function press() {
  const now = performance.now() / 1000;
  // A late thumb still counts, as it would with a real stopwatch, for a few seconds after the run
  if (!run && (watch.let === undefined || now - watch.let > 6)) return say("Let the ball go first, then press as it passes each mark.");
  if (watch.from === null) {
    watch.from = now;
    buttons.watch.textContent = "Stopwatch: stop";
  } else if (watch.reading === null) {
    watch.reading = Math.max(0.01, now - watch.from);
    lastTime = watch.reading;
    times.push(lastTime);
    buttons.watch.textContent = "Stopwatch: start";
    say(`Your thumb says ${lastTime.toFixed(2)} s between the marks.`);
    describe();
  }
}

// What goes in the notebook: the setup, the readings, and the claim, in words
function summary() {
  const lines = [
    `Table launch. ${L.things[set.thing].name}, let go ${cm(set.drop, 0)} above a table ${cm(set.table, 0)} high.`,
    `Time over ${cm(GAP, 0)} (${set.timer === "gate" ? "light gates" : "stopwatch by hand"}): ${plusMinus(times, (s) => s.toFixed(set.timer === "gate" ? 3 : 2) + " s")}.`,
    `My prediction: the cup's middle ${cm(set.cup)} from the table's edge.`,
    `Landings: ${plusMinus(landings, (m) => (m * 100).toFixed(1) + " cm")}.`,
  ];
  if (landings.length) lines.push(`In the cup: ${L.caught(landings, set.cup, CUP)} of ${landings.length}.`);
  if (landings.length >= 5) lines.push(L.fair(set.cup, landings) ? "The prediction sits inside the scatter of the landings." : "The prediction sits outside the scatter of the landings.");
  return lines.join("\n");
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 540;
  let S = 350; // pixels to a meter
  let ox = 40;
  let floorY = 484;
  let narrow = false;

  const X = (m) => ox + m * S;
  const Y = (m) => floorY - m * S;
  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function choice(id, options, current, onPick) {
    const parent = document.getElementById(id);
    const made = {};
    for (const [key, label] of Object.entries(options)) {
      made[key] = SimKit.button(parent, { label, onClick: () => {
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        onPick(key);
      } });
      made[key].setAttribute("aria-pressed", String(key === current));
    }
    return made;
  }

  function changed(what) {
    fresh(what);
    if (buttons.watch) buttons.watch.hidden = set.timer !== "hand" || still;
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Side view of a ramp on a table. A ball rolls down the ramp, passes two marks half a meter apart, and falls off the edge to the floor, where a cup waits on a ruler. The readings below say the same as the picture.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { last: "Last time", times: "Times so far", land: "Landings", cup: "In the cup" });
    const go = document.getElementById("go");
    buttons.go = SimKit.button(go, { label: "Let go", primary: true, onClick: letGo });
    buttons.watch = SimKit.button(go, { label: "Stopwatch: start", onClick: press });
    buttons.ten = SimKit.button(go, { label: "Let go 10 times", onClick: tenRuns });
    SimKit.button(go, { label: "Clear the readings", onClick: () => { changed("all"); say("Readings cleared."); } });
    choice("timer", { gate: "Light gates", hand: "Stopwatch in your hand" }, set.timer, (key) => {
      set.timer = key;
      changed("timer");
      say(key === "gate" ? "Two light gates sit at the marks. The ball breaks one beam, then the other, and a clock reads the gap to a thousandth of a second." : still ? "A person times each run by hand." : "Let the ball go, then press the stopwatch as it passes the first mark and again as it passes the second.");
    });
    buttons.things = choice("thing", Object.fromEntries(Object.entries(L.things).map(([k, v]) => [k, v.name])), set.thing, (key) => {
      set.thing = key;
      changed("thing");
      say(`${L.things[key].name} on the ramp. The old readings were for something else, so they are cleared.`);
    });
    const controls = document.getElementById("controls");
    buttons.drop = SimKit.slider(controls, { label: "Let go this high above the table", min: 5, max: 30, step: 1, value: set.drop * 100, unit: "cm", digits: 0, onChange: (v) => { set.drop = v / 100; changed("drop"); } });
    buttons.table = SimKit.slider(controls, { label: "Table height", min: 60, max: 100, step: 5, value: set.table * 100, unit: "cm", digits: 0, onChange: (v) => { set.table = v / 100; changed("table"); } });
    cupSlider = SimKit.slider(controls, { label: "Cup's middle, from the table's edge", min: 0, max: 120, step: 0.5, value: set.cup * 100, unit: "cm", digits: 1, onChange: (v) => { set.cup = v / 100; changed("cup"); } });
    buttons.catching = SimKit.checkbox(controls, { label: "Catch the ball at the edge", checked: set.catching, onChange: (on) => {
      set.catching = on;
      run = null;
      say(on ? "A catch sits at the edge. Runs are timed but never reach the floor." : "The catch is off. The next run goes to the floor: is the cup where you want it?");
      p.redraw();
    } });
    canvas.elt.addEventListener("pointerdown", (e) => {
      // A tap on the floor moves the cup there
      const box = canvas.elt.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W;
      const y = ((e.clientY - box.top) / box.height) * H;
      if (y < floorY - 60 || x < X(EDGE)) return;
      const at = Math.max(0, Math.min(1.2, Math.round(((x - X(EDGE)) / S) * 200) / 200));
      set.cup = at;
      cupSlider.set(at * 100);
      changed("cup");
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    keeping();
    if (still) p.noLoop();
    say("The catch is on, so the ball stops at the edge. Time a few runs first.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 372 : 540;
    S = narrow ? 178 : 350;
    ox = narrow ? 16 : 40;
    floorY = H - (narrow ? 72 : 56);
    SimKit.fit(p, stage, W / H);
    changed("cup");
  };

  function tick() {
    if (!run) return;
    const r = run;
    r.t += Math.min(p.deltaTime, 50) / 1000;
    if (r.t >= r.atB) gateReading(r);
    if (!r.catching && r.t >= r.atEdge) {
      while (r.next <= Math.min(r.t - r.atEdge, r.fall)) {
        strobe.push(where(r, r.atEdge + r.next));
        r.next += 0.04;
      }
    }
    if (r.t >= r.atEdge + (r.catching ? 0.15 : r.fall)) finish(r);
  }

  function scene() {
    const top = Y(set.table);
    const r = narrow ? 6 : 8;
    // Floor and its ruler, measured from straight under the table's edge
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.line(0, floorY, W, floorY);
    p.strokeWeight(1.5);
    for (let c = 0; c <= 120; c += 10) {
      const x = X(EDGE + c / 100);
      p.stroke(Chalk.dim);
      p.line(x, floorY, x, floorY + (c % 20 === 0 ? 9 : 5));
      if (c % 20 === 0) words(String(c), x, floorY + (narrow ? 24 : 20), Chalk.dim, 12);
    }
    words("cm from the edge", X(EDGE + 0.6), floorY + (narrow ? 52 : 42), Chalk.dim, 12);
    // A dashed line straight down from the edge: the zero of the ruler
    p.drawingContext.setLineDash([5, 6]);
    p.stroke(Chalk.dim);
    p.line(X(EDGE), top, X(EDGE), floorY);
    p.drawingContext.setLineDash([]);

    // Table: a top and one leg, so the drop below the edge stays clear
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    p.line(X(0), top, X(EDGE), top);
    p.line(X(0), top + 9, X(EDGE), top + 9);
    p.line(X(EDGE), top, X(EDGE), top + 9);
    p.line(X(0.12), top + 9, X(0.12), floorY);
    p.line(X(0.16), top + 9, X(0.16), floorY);
    // Ramp
    p.strokeWeight(3);
    p.line(X(RAMP_TOP), Y(set.table + set.drop), X(RAMP_FOOT), top);
    p.strokeWeight(1.5);
    p.stroke(Chalk.dim);
    p.line(X(RAMP_TOP), Y(set.table + set.drop), X(RAMP_TOP), top);
    words(`${cm(set.drop, 0)} high`, X(RAMP_TOP) + (narrow ? 14 : 16), Y(set.table + set.drop) - (narrow ? 16 : 12), Chalk.dim, 12, p.LEFT);

    // The two marks, with light gates standing on them when gates are in use
    for (const g of [GATE_A, GATE_B]) {
      p.stroke(set.timer === "gate" ? Chalk.blue : Chalk.dim);
      p.strokeWeight(2);
      if (set.timer === "gate") {
        p.line(X(g), top, X(g), top - 34);
        p.line(X(g) - 6, top - 34, X(g) + 6, top - 34);
      } else {
        p.line(X(g), top - 1, X(g), top + 9);
      }
    }
    const gateY = top + (narrow ? 30 : 24);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(X(GATE_A), gateY - 5, X(GATE_A), gateY + 5);
    p.line(X(GATE_B), gateY - 5, X(GATE_B), gateY + 5);
    const half = p.textWidth(cm(GAP)) / 2 + 8;
    p.line(X(GATE_A), gateY, X((GATE_A + GATE_B) / 2) - half - (narrow ? 14 : 0), gateY);
    p.line(X((GATE_A + GATE_B) / 2) + half + (narrow ? 14 : 0), gateY, X(GATE_B), gateY);
    words(cm(GAP), X((GATE_A + GATE_B) / 2), gateY, Chalk.dim, 12);

    // Table height, read off a ruler stood beside the leg
    const hx = X(0.3);
    p.stroke(Chalk.dim);
    p.line(hx, top + 14, hx, floorY - 4);
    p.line(hx - 5, top + 14, hx + 5, top + 14);
    p.line(hx - 5, floorY - 4, hx + 5, floorY - 4);
    words(cm(set.table, 0), hx + 8, (top + floorY) / 2, Chalk.dim, 12, p.LEFT);

    // The catch at the edge
    if (set.catching) {
      p.stroke(Chalk.pink);
      p.strokeWeight(3);
      p.noFill();
      p.line(X(EDGE) + 2, top - 26, X(EDGE) + 2, top);
      words("catch", X(EDGE) + 10, top - 16, Chalk.pink, 12, p.LEFT);
    }

    // The cup on the floor
    const cx = X(EDGE + set.cup);
    const cw = CUP * S;
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.noFill();
    p.beginShape();
    p.vertex(cx - cw, floorY - 18);
    p.vertex(cx - cw * 0.8, floorY - 1.5);
    p.vertex(cx + cw * 0.8, floorY - 1.5);
    p.vertex(cx + cw, floorY - 18);
    p.endShape();
    if (!narrow) words(`cup: ${cm(set.cup)}`, cx, floorY - 32, Chalk.yellow, 12);

    // Old landings, as marks on the floor
    p.stroke(Chalk.green);
    p.strokeWeight(2);
    for (const m of landings) p.line(X(EDGE + m), floorY - 5, X(EDGE + m), floorY + 5);

    // Where the ball was every 0.04 s of its last fall
    p.noFill();
    p.stroke(SimKit.fade(p, Chalk.chalk, 120));
    p.strokeWeight(1.5);
    for (const s of strobe) p.circle(X(s.x), Y(s.y) - r, r * 2);

    // The ball, or the block
    const at = run ? where(run, run.t) : lastLanding !== null && !set.catching ? { x: EDGE + lastLanding, y: 0 } : { x: RAMP_TOP, y: set.table + set.drop };
    p.noStroke();
    p.fill(Chalk.chalk);
    if (set.thing === "block") p.rect(X(at.x) - r, Y(at.y) - r * 1.6, r * 2, r * 1.6, 2);
    else p.circle(X(at.x), Y(at.y) - r, r * 2);
    if (set.thing === "hollow") {
      p.fill(Chalk.board);
      p.circle(X(at.x), Y(at.y) - r, r);
    }
  }

  p.draw = () => {
    if (!still) tick();
    p.scale(p.width / W);
    p.background(Chalk.board);
    scene();
  };

  // ---------- keeping the experiment ----------
  // Inside a lesson the page around this frame keeps the setup and results in the learner's notebook and hands
  // the setup back next time. Nothing is kept until the page has said what was there before.
  function keeping() {
    if (window.parent === window) return;
    const el = document.getElementById("keep");
    el.hidden = false;
    SimKit.button(el, { label: "Keep this experiment", primary: true, onClick: () => {
      if (!restored) return say("One moment: still opening your notebook.");
      say("Keeping your experiment…");
      window.parent.postMessage({ sim: "keep", name: "My table launch", text: summary(), state: { drop: set.drop, table: set.table, thing: set.thing, timer: set.timer, cup: set.cup } }, location.origin);
    } });
    window.addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
      if (e.data.sim === "restore") {
        restored = true;
        const s = e.data.state;
        if (!e.data.found || !s || typeof s !== "object") return;
        const within = (v, lo, hi) => typeof v === "number" && v >= lo && v <= hi;
        if (within(s.drop, 0.05, 0.3)) { set.drop = s.drop; buttons.drop.set(s.drop * 100); }
        if (within(s.table, 0.6, 1)) { set.table = s.table; buttons.table.set(s.table * 100); }
        if (within(s.cup, 0, 1.2)) { set.cup = s.cup; cupSlider.set(s.cup * 100); }
        if (typeof s.thing === "string" && Object.hasOwn(L.things, s.thing)) {
          set.thing = s.thing;
          for (const [k, b] of Object.entries(buttons.things)) b.setAttribute("aria-pressed", String(k === s.thing));
        }
        changed("all");
        say("Your setup from last time is back. The readings start again.");
      }
      if (e.data.sim === "kept") say(!e.data.ok ? "That didn't keep. Try again in a moment." : e.data.saved ? "Kept in your notebook. The setup opens here again next time, and in the next lesson." : "Sign in to keep your experiment in your notebook.");
    });
  }
});
