// shape-mirror/sketch.js - Draws a shape with a fold line across it, or a polygon split into triangles from one corner.
//
// Two views:
//   ?mode=fold    tilt a fold line across a shape and see whether its mirror image lands on it (default)
//   ?mode=angles  split a polygon into triangles and add up its angles
// For pictures: ?mode=fold&shape=parallelogram&tilt=30 and ?mode=angles&sides=7&uneven=1&hide=1
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 360;
const M = ShapeMirror;
const CX = W / 2;
const CY = 176;
const SIZE = 118;

let view = "fold";
let key = "square";
let tilt = 20;
let sides = 5;
let uneven = false;
let showAll = false;
let hidden = false;
let readouts, viewBtns, shapeBtns, shapeBox;
const sliders = {};

const list = (deg) => (deg.length ? `${deg.length}, at ${deg.map((d) => `${d}°`).join(", ")}` : "none");

function refresh() {
  if (!readouts) return;
  const fold = view === "fold";
  viewBtns.forEach((b, i) => {
    const on = (i === 0) === fold;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  shapeBtns.forEach((b, i) => {
    const on = M.SHAPES[i].key === key;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  shapeBox.style.display = fold ? "" : "none";
  sliders.tilt.input.closest(".control").style.display = fold ? "" : "none";
  sliders.all.input.closest(".check").style.display = fold ? "" : "none";
  sliders.sides.input.closest(".control").style.display = fold ? "none" : "";
  for (const k of ["uneven", "hide"]) sliders[k].input.closest(".check").style.display = fold ? "none" : "";
  for (const k of ["shape", "fits", "lines", "turns"]) readouts.row(k).style.display = fold ? "" : "none";
  for (const k of ["polygon", "triangles", "sum", "each"]) readouts.row(k).style.display = fold ? "none" : "";
  document.getElementById("hint").textContent = fold
    ? "Drag the dashed line round, and fold the shape along it. If every corner lands on a corner, the line is a line of symmetry."
    : "Lines from one corner cut a polygon into triangles. Each triangle's angles add to 180°.";
  if (fold) {
    readouts.set("shape", M.shape(key).name);
    readouts.set("fits", M.fits(key, tilt) ? "yes, the fold lands on the shape" : "no, the fold does not land on it");
    readouts.set("lines", showAll ? list(M.lines(key)) : "hidden");
    readouts.set("turns", showAll ? String(M.turns(key)) : "hidden");
  } else {
    readouts.set("polygon", `${M.NAMES[sides]}, ${sides} sides`);
    readouts.set("triangles", hidden ? "hidden" : String(M.triangles(sides)));
    readouts.set("sum", hidden ? "hidden" : `${M.angleSum(sides).toLocaleString("en-US")}°`);
    readouts.set("each", uneven ? "they differ in this shape" : hidden ? "hidden" : `${M.angleSum(sides) % sides ? "about " : ""}${M.eachAngle(sides)}°`);
  }
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    // Grab the dashed line anywhere away from its middle and swing it round
    const el = stage.querySelector("canvas");
    let held = false;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width - CX, CY - ((e.clientY - box.top) * W) / box.width]; };
    const angle = (e) => { const [x, y] = at(e); return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 180) % 180; };
    const onLine = (e) => {
      if (view !== "fold") return false;
      const [x, y] = at(e), apart = Math.abs(((angle(e) - tilt + 270) % 180) - 90);
      return Math.hypot(x, y) > 40 && apart < 14;
    };
    const move = (e) => {
      let deg = angle(e);
      // Settle onto a line of symmetry when the finger comes close to one
      for (const line of M.lines(key)) if (Math.abs(((line - deg + 270) % 180) - 90) <= 3) deg = line;
      tilt = deg;
      sliders.tilt.set(deg);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { if (!onLine(e)) return; held = true; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = false));
    el.addEventListener("touchstart", (e) => onLine(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    const views = document.getElementById("views");
    viewBtns = [["fold", "Fold lines"], ["angles", "Angle sums"]].map(([name, label]) =>
      SimKit.button(views, {
        label,
        onClick: () => {
          view = name;
          refresh();
        },
      }),
    );
    const box = document.getElementById("readouts");
    const labels = { shape: "Shape", fits: "Line of symmetry here", lines: "Lines of symmetry", turns: "Matches in one full turn", polygon: "Polygon", triangles: "Triangles", sum: "Angles add to", each: "Each angle, if all are equal" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (k) => rows[Object.keys(labels).indexOf(k)];
    const controls = document.getElementById("controls");
    const check = (label, set) =>
      SimKit.checkbox(controls, {
        label,
        checked: false,
        onChange: (v) => {
          set(v);
          refresh();
        },
      });
    sliders.tilt = SimKit.slider(controls, { label: "Tilt of the fold line, in degrees", min: 0, max: 179, step: 1, value: tilt, digits: 0, onChange: (v) => { tilt = Math.round(v); refresh(); } });
    sliders.sides = SimKit.slider(controls, { label: "Number of sides", min: 3, max: 12, step: 1, value: sides, digits: 0, onChange: (v) => { sides = Math.round(v); refresh(); } });
    sliders.all = check("Show every line of symmetry", (v) => (showAll = v));
    sliders.uneven = check("Make the sides uneven", (v) => (uneven = v));
    sliders.hide = check("Hide the answer", (v) => (hidden = v));
    shapeBox = document.getElementById("buttons");
    shapeBtns = M.SHAPES.map((s) =>
      SimKit.button(shapeBox, {
        label: s.name,
        onClick: () => {
          key = s.key;
          refresh();
        },
      }),
    );

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) {
      view = asked.get("mode") === "angles" ? "angles" : "fold";
      views.style.display = "none";
    }
    if (M.SHAPES.some((s) => s.key === asked.get("shape"))) key = asked.get("shape");
    for (const [name, min, max, apply] of [["tilt", 0, 179, (v) => (tilt = v)], ["sides", 3, 12, (v) => (sides = v)]]) {
      if (!asked.has(name)) continue;
      const v = Math.max(min, Math.min(max, Math.round(Number(asked.get(name))) || min));
      apply(v);
      sliders[name].set(v);
    }
    if (asked.get("uneven")) {
      uneven = true;
      sliders.uneven.input.checked = true;
    }
    if (asked.get("hide")) {
      hidden = true;
      sliders.hide.input.checked = true;
    }
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(text, x, y);
  };
  const spot = ([x, y], size = SIZE) => [CX + x * size, CY - y * size];

  function outline(corners, tint, weight, size) {
    p.noFill();
    p.stroke(tint);
    p.strokeWeight(weight);
    p.beginShape();
    for (const c of corners) p.vertex(...spot(c, size));
    p.endShape(p.CLOSE);
  }

  function foldLine(deg, tint, weight) {
    const [dx, dy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    p.stroke(tint);
    p.strokeWeight(weight);
    p.drawingContext.setLineDash([9, 7]);
    p.line(...spot([-1.25 * dx, -1.25 * dy]), ...spot([1.25 * dx, 1.25 * dy]));
    p.drawingContext.setLineDash([]);
  }

  function drawFold() {
    const { corners } = M.shape(key);
    const good = M.fits(key, tilt);
    outline(corners, Chalk.chalk, 3);
    outline(corners.map((c) => M.mirror(c, tilt)), good ? Chalk.green : Chalk.pink, good ? 5 : 2);
    if (showAll) for (const d of M.lines(key)) foldLine(d, Chalk.dim, 2);
    foldLine(tilt, Chalk.yellow, 3);
    words(good ? "The mirror image lands on the shape" : "Pink: where the fold puts the shape", CX, 340, 19, good ? Chalk.green : Chalk.pink);
  }

  function drawAngles() {
    const corners = uneven ? M.uneven(sides) : M.regular(sides);
    outline(corners, Chalk.chalk, 3, 125);
    if (hidden) {
      words("How many triangles? Decide first", CX, 340, 19, Chalk.chalk);
      return;
    }
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    for (let i = 2; i < sides - 1; i++) p.line(...spot(corners[0], 125), ...spot(corners[i], 125));
    words(`${M.triangles(sides)} × 180° = ${M.angleSum(sides).toLocaleString("en-US")}°`, CX, 340, 22, Chalk.yellow);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "fold") drawFold();
    else drawAngles();
    p.pop();
  };
});
