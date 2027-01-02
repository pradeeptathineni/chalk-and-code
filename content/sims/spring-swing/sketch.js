// spring-swing/sketch.js - Draws a mass bouncing on a spring, and the same mass pushed in time by a hand.
//
// Two views, picked with the buttons or the page address:
//   ?mode=spring  let a mass go and time its bounce; change the mass, the stiffness, and the pull (default)
//   ?mode=push    a hand moves the top of the spring 1 cm each way; every rate tried leaves a mark on a chart
// For pictures: ?mass=2&stiffness=20&pull=10&go=3.2 and ?mode=push&rate=1&friction=light&skip=30.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const M = SpringSwing;
const VIEWS = ["spring", "push"];
const TITLES = { spring: "A mass on a spring", push: "Pushing in time" };
const HINTS = {
  spring: "A mass hangs on a spring, pulled down and held. Drag it to where you like and let go, then time the bounce. What changes how long one bounce takes?",
  push: "A hand moves the top of the spring 1 cm up and 1 cm down, over and over. Try different rates, or take the top of the spring and pump it yourself. Each rate leaves a mark on the chart.",
};
const HEIGHTS = { spring: 340, push: 404 };
const KEYS = { spring: ["mass", "stiffness", "pull"], push: ["rate", "own"] };
const FRICTIONS = ["light", "medium", "heavy"];
const SV = { x: 86, top: 30, rest: 186, scale: 4, left: 200, right: 526, seconds: 6 }; // bouncing view: pixels for each centimeter, and the chart's edges
const PV = { x: 86, hand: 56, rest: 214, scale: 4, left: 236, right: 520, top: 62, floor: 300, most: 26 }; // pushed view

let view = "spring";
let set = { ...M.START.spring };
let going = false; // the mass has been let go
let clock = 0; // seconds since it was let go
let shown = false; // the period is shown
let swing = { x: 0, v: 0, t: 0 }; // the pushed swing
let size = 0; // the widest the pushed swing got in the last whole push
let widest = 0;
let since = 0;
const marks = new Map(); // every rate tried, with the swing size it reached
let readouts, viewBtns, goBtn, showBtn, skipBtn, clearBtn, frictionBtns;
const sliders = {};
const one = (n) => n.toFixed(1);
const two = (n) => n.toFixed(2);

function still() {
  clock = 0;
  swing = { x: 0, v: 0, t: 0 };
  [size, widest, since] = [0, 0, 0];
}
function setView(v) {
  view = VIEWS.includes(v) ? v : "spring";
  set = { ...M.START[view] };
  going = false;
  shown = false;
  marks.clear();
  still();
  for (const k of KEYS[view]) sliders[k].set(set[k]);
  refresh();
}
// The pushed swing moves on by some seconds, and the chart keeps the size it reached at this rate
function advance(seconds) {
  const dt = 1 / 240;
  for (let n = Math.round(seconds / dt); n > 0; n--) {
    swing = M.step(set, swing, dt);
    widest = Math.max(widest, Math.abs(swing.x));
    if (swing.t - since >= 1 / set.rate) {
      size = widest;
      [widest, since] = [0, swing.t];
    }
  }
  marks.set(`${set.friction}:${two(set.rate)}`, { rate: set.rate, friction: set.friction, size: Math.max(size, widest) });
}

function refresh() {
  if (!goBtn) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, k) => {
    const on = VIEWS[k] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const bounce = view === "spring";
  for (const v of VIEWS) for (const k of KEYS[v]) sliders[k].input.closest(".control").style.display = v === view ? "" : "none";
  for (const btn of [goBtn, showBtn]) btn.style.display = bounce ? "" : "none";
  for (const btn of [skipBtn, clearBtn, ...frictionBtns]) btn.style.display = bounce ? "none" : "";
  goBtn.textContent = going ? "Hold it again" : "Let go";
  showBtn.textContent = shown ? "Hide the period" : "Show the period";
  frictionBtns.forEach((btn, k) => {
    const on = FRICTIONS[k] === set.friction;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  for (const k of ["time", "count", "tenth", "period"]) readouts.row(k).style.display = bounce ? "" : "none";
  for (const k of ["hand", "size", "pushing"]) readouts.row(k).style.display = bounce ? "none" : "";
  if (bounce) {
    readouts.set("time", `${two(clock)} s`);
    readouts.set("count", `${M.bounces(set, clock)}`);
    const ten = 10 * M.period(set.mass, set.stiffness);
    readouts.set("tenth", going && clock >= ten ? `${two(ten)} s` : "not yet");
    readouts.set("period", shown ? `${two(M.period(set.mass, set.stiffness))} s` : "press Show the period");
  } else {
    readouts.set("hand", `${M.HAND} cm each way, ${two(set.rate)} times a second`);
    readouts.set("size", `${one(Math.max(size, widest))} cm each way`);
    readouts.set("pushing", `${one(swing.t)} s`);
  }
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * HEIGHTS[view]) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, HEIGHTS.spring).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(30);

    const views = document.getElementById("views");
    viewBtns = VIEWS.map((v) => SimKit.button(views, { label: v === "spring" ? "Bounce" : "Push in time", onClick: () => setView(v) }));
    const box = document.getElementById("readouts");
    const names = { time: "Time since you let go", count: "Whole bounces finished", tenth: "The 10th bounce ended at", period: "One bounce takes", hand: "The hand moves", size: "The mass swings", pushing: "Time pushing at this rate" };
    readouts = SimKit.readouts(box, names);
    // Each readout's own row, so a view can hide the other view's rows
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(names).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      if (k === "own") marks.clear();
      still();
      refresh();
    };
    const add = (k, label, min, max, step, unit, digits) => (sliders[k] = SimKit.slider(controls, { label, min, max, step, value: M.START.spring[k] ?? M.START.push[k], digits, unit, onChange: change(k) }));
    add("mass", "Mass", 0.1, 2, 0.1, "kg", 1);
    add("stiffness", "Stiffness of the spring", 5, 80, 5, "N/m", 0);
    add("pull", "Pulled down by", 2, 20, 1, "cm", 0);
    add("rate", "Pushes each second", 0.2, 2, 0.05, "", 2);
    add("own", "The swing's own rate", 0.6, 1.2, 0.1, "each second", 1);
    const buttons = document.getElementById("buttons");
    goBtn = SimKit.button(buttons, {
      label: "Let go",
      primary: true,
      onClick: () => {
        going = !going;
        clock = 0;
        refresh();
      },
    });
    showBtn = SimKit.button(buttons, {
      label: "Show the period",
      onClick: () => {
        shown = !shown;
        refresh();
      },
    });
    frictionBtns = FRICTIONS.map((f) =>
      SimKit.button(buttons, {
        label: `Friction: ${f}`,
        onClick: () => {
          set.friction = f;
          still();
          refresh();
        },
      }),
    );
    skipBtn = SimKit.button(buttons, {
      label: "Skip ahead 30 s",
      onClick: () => {
        advance(30);
        refresh();
      },
    });
    clearBtn = SimKit.button(buttons, {
      label: "Clear the chart",
      onClick: () => {
        marks.clear();
        still();
        refresh();
      },
    });

    // Pull the mass down and let go; in the pushing view, take the top of the spring in your own hand
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (view === "spring") return !going && Math.abs(x - SV.x) < 45 && Math.abs(y - (SV.rest - M.height(set, 0) * SV.scale)) < 45 ? "mass" : null;
      return Math.abs(x - PV.x) < 60 && Math.abs(y - PV.hand) < 40 ? "hand" : null;
    };
    const move = (e) => {
      const y = at(e)[1];
      if (held === "mass") {
        const pull = Math.round(clamp((y - SV.rest) / SV.scale, 2, 20));
        if (pull === set.pull) return;
        set.pull = pull;
        sliders.pull.set(pull);
        refresh();
      } else set.held = clamp((PV.hand - y) / PV.scale, -4, 4);
    };
    const release = (was) => {
      if (was === "mass") {
        going = true;
        clock = 0;
        refresh();
      } else delete set.held;
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; const was = held; held = null; release(was); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const asked = new URLSearchParams(window.location.search);
    setView(asked.get("mode") || "spring");
    for (const k of KEYS[view]) if (asked.has(k)) set[k] = Number(asked.get(k));
    if (view === "push" && FRICTIONS.includes(asked.get("friction"))) set.friction = asked.get("friction");
    for (const k of KEYS[view]) sliders[k].set(set[k]);
    if (asked.has("go")) [going, clock] = [true, Number(asked.get("go")) || 0];
    if (asked.has("skip")) advance(Number(asked.get("skip")) || 0);
    if (asked.get("show")) shown = true;
    if (asked.has("mode")) views.style.display = "none";
    p.still = asked.has("still"); // for pictures: time stands where the address put it
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };
  const dashes = (x1, y1, x2, y2) => {
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.drawingContext.setLineDash([6, 6]);
    p.line(x1, y1, x2, y2);
    p.drawingContext.setLineDash([]);
  };
  // A spring from one height down to another, as a zigzag
  function coil(x, from, to) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    p.beginShape();
    p.vertex(x, from);
    const turns = 12;
    const [a, b] = [from + 8, to - 8];
    for (let k = 0; k <= turns; k++) p.vertex(x + (k === 0 || k === turns ? 0 : k % 2 ? 13 : -13), a + ((b - a) * k) / turns);
    p.vertex(x, to);
    p.endShape();
  }
  function block(x, y, side, tint) {
    p.stroke(tint);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, tint, 70));
    p.rect(x - side / 2, y - side / 2, side, side, 4);
  }

  function drawSpring() {
    const y = SV.rest - M.height(set, going ? clock : 0) * SV.scale;
    const side = 22 + set.mass * 11;
    // The ceiling, the spring, and the mass
    p.stroke(Chalk.dim);
    p.strokeWeight(4);
    p.line(SV.x - 50, SV.top, SV.x + 50, SV.top);
    coil(SV.x, SV.top, y - side / 2);
    block(SV.x, y, side, Chalk.blue);
    // The chart: height against time, for the last few seconds
    dashes(SV.x + 40, SV.rest, SV.right, SV.rest);
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(SV.left, SV.rest - 96, SV.left, SV.rest + 96);
    const from = Math.max(0, clock - SV.seconds);
    const tx = (s) => SV.left + ((s - from) / SV.seconds) * (SV.right - SV.left);
    if (going) {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2.5);
      p.noFill();
      p.beginShape();
      for (let s = from; s <= clock; s += 0.01) p.vertex(tx(s), SV.rest - M.height(set, s) * SV.scale);
      p.endShape();
      p.noStroke();
      p.fill(Chalk.yellow);
      p.circle(tx(clock), y, 9);
      // A tick at each whole second
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      for (let s = Math.ceil(from); s <= from + SV.seconds; s++) p.line(tx(s), SV.rest + 96, tx(s), SV.rest + 104);
    }
    words("height against time", SV.left, 22, 19, Chalk.yellow);
    words("rest", SV.left - 8, SV.rest - 14, 19, Chalk.dim, p.RIGHT);
    words(`${one(set.mass)} kg`, 14, HEIGHTS.spring - 20, 19, Chalk.blue);
    words("one tick is 1 second", SV.right, HEIGHTS.spring - 20, 19, Chalk.dim, p.RIGHT);
  }

  // The shape that stands for each friction on the chart
  function mark(x, y, friction, tint) {
    p.stroke(tint);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, tint, 90));
    if (friction === "light") p.circle(x, y, 16);
    else if (friction === "medium") p.rect(x - 7, y - 7, 14, 14);
    else p.triangle(x, y - 10, x - 9, y + 7, x + 9, y + 7);
  }
  function drawPush() {
    const top = PV.hand - (set.held ?? M.hand(set, swing.t)) * PV.scale;
    const y = PV.rest - swing.x * PV.scale;
    // The hand, as a bar with an arrowhead each way, then the spring and the mass
    p.stroke(Chalk.pink);
    p.strokeWeight(5);
    p.line(PV.x - 34, top, PV.x + 34, top);
    p.noStroke();
    p.fill(Chalk.pink);
    p.triangle(PV.x + 48, PV.hand - 16, PV.x + 41, PV.hand - 6, PV.x + 55, PV.hand - 6);
    p.triangle(PV.x + 48, PV.hand + 16, PV.x + 41, PV.hand + 6, PV.x + 55, PV.hand + 6);
    coil(PV.x, top, y - 15);
    block(PV.x, y, 30, Chalk.blue);
    dashes(PV.x - 60, PV.rest, PV.x + 60, PV.rest);
    // The chart: swing size against pushes each second
    const cx = (rate) => PV.left + ((rate - 0.2) / 1.8) * (PV.right - PV.left);
    const cy = (cm) => PV.floor - (Math.min(cm, PV.most) / PV.most) * (PV.floor - PV.top);
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(PV.left - 8, PV.floor, PV.right, PV.floor);
    p.line(PV.left - 8, PV.floor, PV.left - 8, PV.top);
    for (const cm of [10, 20]) {
      p.stroke(Chalk.dim);
      p.line(PV.left - 14, cy(cm), PV.left - 8, cy(cm));
      words(`${cm}`, PV.left - 18, cy(cm), 19, Chalk.dim, p.RIGHT);
    }
    for (const rate of [0.5, 1, 1.5, 2]) {
      p.stroke(Chalk.dim);
      p.line(cx(rate), PV.floor, cx(rate), PV.floor + 6);
      words(one(rate), cx(rate), PV.floor + 20, 19, Chalk.dim, p.CENTER);
    }
    // Where the swing's own rate is, and every rate tried so far
    dashes(cx(set.own), PV.floor, cx(set.own), PV.top);
    const now = `${set.friction}:${two(set.rate)}`;
    for (const [key, m] of marks) if (key !== now) mark(cx(m.rate), cy(m.size), m.friction, Chalk.chalk);
    if (marks.has(now)) mark(cx(set.rate), cy(marks.get(now).size), set.friction, Chalk.yellow);
    words("swing size, cm", PV.left - 8, 22, 19, Chalk.yellow);
    words("hand", 14, 22, 19, Chalk.pink);
    words("pushes each second", PV.right, PV.floor + 46, 19, Chalk.dim, p.RIGHT);
    words("dashes: the swing's own rate", 14, HEIGHTS.push - 44, 19, Chalk.dim);
    words("circle: light   square: medium   triangle: heavy", 14, HEIGHTS.push - 18, 19, Chalk.chalk);
  }

  p.draw = () => {
    fit();
    const dt = p.still ? 0 : Math.min(p.deltaTime / 1000, 0.1);
    if (view === "spring" && going) clock += dt;
    if (view === "push" && dt) advance(dt);
    if (dt) refresh();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "spring") drawSpring();
    else drawPush();
    p.pop();
  };
});
