// balance-point/sketch.js - Draws a loaded plank on a pivot, and a cabinet on a tilting board.
//
// Two views, picked with the buttons or the page address:
//   ?mode=plank  slide two blocks and the pivot; the plank balances only with the pivot under its balance point (default)
//   ?mode=tip    tilt the board; the cabinet tips when its center of mass passes the edge of its base
// For pictures: ?a=4@20&b=2@160&pivot=75&show=1 and ?mode=tip&width=60&load=20&shelf=140&tilt=18.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const M = BalancePoint;
const VIEWS = ["plank", "tip"];
const TITLES = { plank: "The balance point", tip: "Will it tip?" };
const HINTS = {
  plank: "A 2 kg plank, 200 cm long, with two blocks on it. Drag the blocks and the pivot. Tap below the ground where you think the balance point is.",
  tip: "A 20 kg cabinet stands on a board, with a load on one shelf. Tilt the board. The dot is the center of mass, and the line under it points straight down.",
};
const HEIGHTS = { plank: 330, tip: 458 };
const PV = { left: 40, scale: 2.3, top: 196, ground: 286 }; // plank view: where the 0 mark is, pixels for each centimeter
const TV = { hinge: [60, 380], along: 220 }; // tip view: the board's hinge, and where the cabinet's middle stands along it

let view = "plank";
let guess = null; // the mark where the learner thinks it balances
let set = { ...M.START.plank };
let shown = false; // the balance point is marked
let readouts, viewBtns, showBtn;
const sliders = {};
const KEYS = { plank: ["massA", "atA", "massB", "atB", "pivot"], tip: ["width", "load", "shelf", "tilt"] };

function setView(v) {
  view = VIEWS.includes(v) ? v : "plank";
  set = { ...M.START[view] };
  shown = false;
  guess = null;
  for (const k of KEYS[view]) sliders[k].set(set[k]);
  refresh();
}
const one = (n) => n.toFixed(1);

function refresh() {
  if (!showBtn) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, k) => {
    const on = VIEWS[k] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  for (const v of VIEWS) for (const k of KEYS[v]) sliders[k].input.closest(".control").style.display = v === view ? "" : "none";
  showBtn.style.display = view === "plank" ? "" : "none";
  showBtn.textContent = shown ? "Hide the balance point" : "Show the balance point";
  const plank = view === "plank";
  for (const k of ["left", "right", "point", "result"]) readouts.row(k).style.display = plank ? "" : "none";
  for (const k of ["height", "edge", "line", "stands"]) readouts.row(k).style.display = plank ? "none" : "";
  if (plank) {
    const t = M.turning(set);
    const v = M.verdict(set);
    readouts.set("left", `${one(t.left)} N m`);
    readouts.set("right", `${one(t.right)} N m`);
    readouts.set("point", shown ? `at the ${one(M.center(set))} cm mark` : "press Show the balance point");
    readouts.set("result", v === "balanced" ? "balanced" : `the ${v} end drops`);
  } else {
    readouts.set("height", `${one(M.centerHeight(set))} cm above the base`);
    readouts.set("edge", `${one(M.tipAngle(set))}°`);
    const d = M.inside(set);
    readouts.set("line", d >= 0 ? `${one(d)} cm inside the base` : `${one(-d)} cm past the edge`);
    readouts.set("stands", M.tips(set) ? "tips over" : "stands");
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
    p.createCanvas(W, HEIGHTS.plank).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(30);
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const snap = (v, step, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v / step) * step));
    const cm = (x) => (x - PV.left) / PV.scale;
    const grabbed = (e) => {
      if (view !== "plank") return null;
      const [x, y] = at(e);
      if (y > PV.top + 20 && y < PV.ground + 10 && Math.abs(x - (PV.left + set.pivot * PV.scale)) < 30) return "pivot";
      if (y < PV.top - 60 || y > PV.top + 20) return null;
      return ["A", "B"].find((n) => set["mass" + n] && Math.abs(x - (PV.left + set["at" + n] * PV.scale)) < 30) ?? null;
    };
    const move = (e) => {
      const key = held === "pivot" ? "pivot" : "at" + held;
      const value = held === "pivot" ? snap(cm(at(e)[0]), 1, 20, 180) : snap(cm(at(e)[0]), 5, 0, 200);
      if (set[key] === value) return;
      set[key] = value;
      if (held !== "pivot") guess = null;
      sliders[key].set(value);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    // A tap under the ground line says where you think the balance point is
    el.addEventListener("click", (e) => {
      const [x, y] = at(e);
      if (view !== "plank" || y < PV.ground + 6) return;
      guess = Math.max(0, Math.min(200, Math.round((x - PV.left) / PV.scale)));
      shown = true;
      refresh();
    });

    const views = document.getElementById("views");
    viewBtns = VIEWS.map((v) => SimKit.button(views, { label: v === "plank" ? "Plank" : "Cabinet", onClick: () => setView(v) }));
    const box = document.getElementById("readouts");
    readouts = SimKit.readouts(box, {
      left: "Turning the left end down",
      right: "Turning the right end down",
      point: "Balance point",
      result: "Result",
      height: "Center of mass",
      edge: "Tips when the tilt passes",
      line: "The line down lands",
      stands: "Result",
    });
    // Each readout's own row, so a view can hide the other view's rows
    const rows = [...box.children];
    readouts.row = (key) => rows[["left", "right", "point", "result", "height", "edge", "line", "stands"].indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      refresh();
    };
    const add = (k, label, min, max, step, unit) => (sliders[k] = SimKit.slider(controls, { label, min, max, step, value: (M.START.plank[k] ?? M.START.tip[k]), digits: 0, unit, onChange: change(k) }));
    add("massA", "Block A mass", 0, 6, 1, "kg");
    add("atA", "Block A sits at", 0, 200, 5, "cm");
    add("massB", "Block B mass", 0, 6, 1, "kg");
    add("atB", "Block B sits at", 0, 200, 5, "cm");
    add("pivot", "Pivot stands at", 20, 180, 1, "cm");
    add("width", "Base width", 30, 120, 10, "cm");
    add("load", "Load mass", 0, 40, 5, "kg");
    add("shelf", "Load sits at height", 10, 150, 10, "cm");
    add("tilt", "Tilt of the board", 0, 50, 1, "°");
    showBtn = SimKit.button(document.getElementById("buttons"), {
      label: "Show the balance point",
      primary: true,
      onClick: () => {
        shown = !shown;
        refresh();
      },
    });

    const asked = new URLSearchParams(window.location.search);
    setView(asked.get("mode") || "plank");
    for (const [name, mass, at] of [["a", "massA", "atA"], ["b", "massB", "atB"]]) {
      if (asked.has(name)) [set[mass], set[at]] = asked.get(name).split("@").map(Number);
    }
    for (const k of ["pivot", "width", "load", "shelf", "tilt"]) if (asked.has(k) && KEYS[view].includes(k)) set[k] = Number(asked.get(k));
    for (const k of KEYS[view]) sliders[k].set(set[k]);
    if (asked.get("show")) shown = true;
    if (asked.has("mode")) views.style.display = "none";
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

  function drawPlank() {
    const v = M.verdict(set);
    const x = (cm) => PV.left + cm * PV.scale;
    const px = x(set.pivot);
    words(v === "balanced" ? "Balanced." : `The ${v} end drops.`, W / 2, 24, 20, v === "balanced" ? Chalk.green : Chalk.pink, p.CENTER);
    // The ground and the pivot
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(10, PV.ground, W - 10, PV.ground);
    p.fill(Chalk.dim);
    p.noStroke();
    p.triangle(px, PV.top + 8, px - 22, PV.ground, px + 22, PV.ground);
    // The plank turns about the pivot until its low end is near the ground
    const reach = v === "left" ? set.pivot : M.PLANK.length - set.pivot;
    const lean = v === "balanced" ? 0 : Math.min(0.22, Math.asin(Math.min(1, (PV.ground - PV.top - 14) / (reach * PV.scale)))) * (v === "left" ? -1 : 1);
    p.push();
    p.translate(px, PV.top);
    p.rotate(lean);
    p.translate(-px, -PV.top);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.board);
    p.rect(x(0), PV.top - 6, M.PLANK.length * PV.scale, 14, 3);
    for (let cm = 0; cm <= 200; cm += 20) {
      p.stroke(Chalk.dim);
      p.line(x(cm), PV.top + 8, x(cm), PV.top + (cm % 40 === 0 ? 18 : 13));
    }
    for (const [name, mass, at, tint] of [["A", set.massA, set.atA, Chalk.blue], ["B", set.massB, set.atB, Chalk.pink]]) {
      if (!mass) continue;
      const side = 26 + mass * 6;
      p.stroke(tint);
      p.strokeWeight(2);
      p.fill(SimKit.fade(p, tint, 60));
      p.rect(x(at) - side / 2, PV.top - 6 - side, side, side, 4);
      words(name, x(at), PV.top - 6 - side / 2, 20, tint, p.CENTER);
    }
    if (shown) {
      const cx = x(M.center(set));
      p.stroke(Chalk.yellow);
      p.strokeWeight(3);
      p.line(cx, PV.top - 4, cx, PV.top + 30);
      p.fill(Chalk.yellow);
      p.noStroke();
      p.triangle(cx, PV.top + 40, cx - 8, PV.top + 26, cx + 8, PV.top + 26);
    }
    p.pop();
    // What stands where, in words that stay level
    const notes = [];
    if (set.massA) notes.push([`A: ${set.massA} kg at ${set.atA} cm`, Chalk.blue]);
    if (set.massB) notes.push([`B: ${set.massB} kg at ${set.atB} cm`, Chalk.pink]);
    notes.forEach(([text, tint], k) => words(text, k ? W - 14 : 14, 56, 19, tint, k ? p.RIGHT : p.LEFT));
    if (guess === null) words(`pivot at ${set.pivot} cm`, 14, PV.ground + 24, 19, Chalk.dim);
    else {
      const off = Math.abs(guess - M.center(set));
      words(`your guess: ${guess} cm${off <= 3 ? ", very close" : ""}`, 14, PV.ground + 24, 19, off <= 3 ? Chalk.green : Chalk.pink);
      p.stroke(Chalk.pink);
      p.strokeWeight(3);
      p.line(x(guess), PV.ground - 2, x(guess), PV.ground + 10);
    }
    if (shown) words(`balance point: ${one(M.center(set))} cm`, W - 14, PV.ground + 24, 19, Chalk.yellow, p.RIGHT);
  }

  function drawTip() {
    const tilt = (set.tilt * Math.PI) / 180;
    const fallen = M.tips(set);
    const [hx, hy] = TV.hinge;
    // A point given along the board and above it, in centimeters, to its place on the canvas (1 pixel a centimeter)
    const at = (along, up) => [hx + along * Math.cos(tilt) - up * Math.sin(tilt), hy - along * Math.sin(tilt) - up * Math.cos(tilt)];
    words(fallen ? "It tips: the line lands outside the base." : "It stands: the line lands inside the base.", W / 2, 24, 20, fallen ? Chalk.pink : Chalk.green, p.CENTER);
    // The floor, the board, and the prop under its high end
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(10, hy, W - 10, hy);
    const end = at(440, 0);
    p.line(end[0], end[1], end[0], hy);
    p.stroke(Chalk.chalk);
    p.strokeWeight(5);
    p.line(hx, hy, end[0], end[1]);
    // The cabinet, drawn in the board's own directions. Once it tips it is drawn leaning over its downhill edge
    const edge = TV.along - set.width / 2;
    const extra = fallen ? 0.35 : 0;
    p.push();
    p.translate(...at(edge, 0));
    p.rotate(-tilt - extra);
    p.stroke(fallen ? Chalk.pink : Chalk.chalk);
    p.strokeWeight(3);
    p.fill(Chalk.board);
    p.rect(0, -M.CABINET.height, set.width, M.CABINET.height, 3);
    if (set.load) {
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.blue, 150));
      p.rect(5, -set.shelf - 10, set.width - 10, 20, 3);
    }
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(set.width / 2, -M.centerHeight(set), 14);
    p.pop();
    if (!fallen) {
      // Straight down from the center of mass to the board
      const from = at(TV.along, M.centerHeight(set));
      const land = at(edge + M.inside(set), 0);
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.drawingContext.setLineDash([6, 5]);
      p.line(from[0], from[1], land[0], land[1]);
      p.drawingContext.setLineDash([]);
      p.noStroke();
      p.fill(Chalk.yellow);
      p.circle(land[0], land[1], 9);
    }
    const corner = at(edge, 0);
    p.noStroke();
    p.fill(Chalk.pink);
    p.triangle(corner[0], corner[1] + 6, corner[0] - 8, corner[1] + 20, corner[0] + 8, corner[1] + 20);
    words("arrowhead: edge of the base", 14, hy + 28, 19, Chalk.pink);
    words(`tilt ${set.tilt}°`, W - 14, hy + 28, 19, Chalk.dim, p.RIGHT);
    // The key sits under the floor, where a steep board never reaches
    words("dot: center of mass", 14, hy + 58, 19, Chalk.yellow);
    if (set.load) words("bar: the load", W - 14, hy + 58, 19, Chalk.blue, p.RIGHT);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "plank") drawPlank();
    else drawTip();
    p.pop();
  };
});
