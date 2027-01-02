// Stretchy shapes: four small geometry experiments in one page.
//
//   area       rectangle and parallelogram = base × height, triangle = half of that
//   volume     box = length × width × height (count the unit cubes)
//   angles     the three angles of a triangle add to 180 degrees
//   pythagoras in a right triangle, a² + b² = c²
//              for any corner angle C:  c² = a² + b² − 2ab cos C

let W = 960;
let H = 480;

const rad = (deg) => (deg * Math.PI) / 180;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round2 = (v) => Math.round(v * 100) / 100;

// ---- the math, kept apart from the drawing ----

// Area and perimeter. "slant" is how far the top corner (or apex) sits to the right.
function measure(shape, base, height, slant) {
  if (shape === "rectangle") return { area: base * height, perimeter: 2 * (base + height) };
  if (shape === "parallelogram") return { area: base * height, perimeter: 2 * (base + Math.hypot(slant, height)) };
  return { area: (base * height) / 2, perimeter: base + Math.hypot(slant, height) + Math.hypot(base - slant, height) };
}

const box = (l, w, h) => ({ volume: l * w * h, surface: 2 * (l * w + l * h + w * h) });

// The longest side opposite a corner of the given size (law of cosines).
const thirdSide = (a, b, corner) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(corner)));

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, readouts, canvas;
  let mode = "area";
  let shape = "rectangle";
  const sliders = {};
  const modeButtons = {};
  const shapeButtons = {};
  let shapeRow;
  let handle = null; // the yellow dot: {x, y, move(x, y)} in drawing units
  let drag = null; // the move function while a dot is being dragged

  const narrow = () => W < 560;

  function fit() {
    const small = stage.clientWidth < 560;
    W = small ? 420 : 960;
    H = small ? 420 : 480;
    SimKit.fit(p, stage, W / H);
  }

  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  }
  const onHandle = (e) => {
    if (!handle) return false;
    const [x, y] = pointer(e);
    return Math.hypot(x - handle.x, y - handle.y) < 34;
  };

  // Which sliders each experiment uses
  const uses = { area: ["base", "height", "slant"], volume: ["length", "width", "tall"], angles: ["angleA", "angleB"], pythagoras: ["a", "b", "corner"] };
  const labels = {
    area: { area: "Area", second: "Perimeter", third: "Rule" },
    volume: { area: "Volume", second: "Surface area", third: "Rule" },
    angles: { area: "Angles", second: "Sum", third: "Triangle" },
    pythagoras: { area: "a² + b²", second: "c²", third: "Side c" },
  };
  const names = {};

  function setMode(next) {
    mode = next;
    for (const [key, s] of Object.entries(sliders)) s.input.parentElement.style.display = uses[mode].includes(key) ? "" : "none";
    if (mode === "area") sliders.slant.input.parentElement.style.display = shape === "rectangle" ? "none" : "";
    for (const [key, b] of Object.entries(modeButtons)) b.className = key === mode ? "primary" : "";
    for (const [key, b] of Object.entries(shapeButtons)) b.className = key === shape ? "primary" : "";
    shapeRow.style.display = mode === "area" ? "" : "none";
    for (const [key, el] of Object.entries(names)) el.textContent = `${labels[mode][key]}: `;
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    canvas = p.createCanvas(960, 480).parent(stage).elt;
    p.textFont("Helvetica");

    // Dragging the yellow dot. Elsewhere on the picture, a finger still scrolls the page.
    canvas.addEventListener("pointerdown", (e) => {
      if (!onHandle(e)) return;
      drag = handle.move;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => drag && drag(...pointer(e)));
    for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => (drag = null));
    canvas.addEventListener("touchstart", (e) => onHandle(e.touches[0]) && e.preventDefault(), { passive: false });
    canvas.addEventListener("touchmove", (e) => drag && e.preventDefault(), { passive: false });

    const controls = document.getElementById("controls");
    const add = (key, label, min, max, value, unit = "", onChange) =>
      (sliders[key] = SimKit.slider(controls, { label, min, max, step: 1, value, unit, digits: 0, onChange }));
    add("base", "Base", 1, 12, 6, "units");
    add("height", "Height", 1, 8, 4, "units");
    add("slant", "Slide the top", 0, 6, 2, "units");
    add("length", "Length", 1, 6, 4, "units");
    add("width", "Width", 1, 5, 3, "units");
    add("tall", "Height", 1, 6, 2, "units");
    // The two base angles must leave at least 20 degrees for the third one.
    add("angleA", "Angle A", 20, 140, 60, "degrees", (v) => sliders.angleB.value() > 160 - v && sliders.angleB.set(160 - v));
    add("angleB", "Angle B", 20, 140, 50, "degrees", (v) => sliders.angleA.value() > 160 - v && sliders.angleA.set(160 - v));
    add("a", "Side a", 1, 8, 3, "units");
    add("b", "Side b", 1, 8, 4, "units");
    add("corner", "Corner between a and b", 60, 120, 90, "degrees");

    const buttons = document.getElementById("buttons");
    const modes = { area: "Area", volume: "Volume", angles: "Angles", pythagoras: "Right triangles" };
    for (const [key, label] of Object.entries(modes)) modeButtons[key] = SimKit.button(buttons, { label, onClick: () => setMode(key) });
    shapeRow = document.createElement("div");
    shapeRow.className = "buttons";
    buttons.after(shapeRow);
    for (const key of ["rectangle", "parallelogram", "triangle"]) {
      shapeButtons[key] = SimKit.button(shapeRow, { label: key[0].toUpperCase() + key.slice(1), onClick: () => { shape = key; setMode("area"); } });
    }

    const readoutBox = document.getElementById("readouts");
    readouts = SimKit.readouts(readoutBox, { area: "Area", second: "Perimeter", third: "Rule" });
    ["area", "second", "third"].forEach((key, i) => (names[key] = readoutBox.children[i].firstChild));

    const wanted = new URLSearchParams(location.search).get("mode");
    setMode(uses[wanted] ? wanted : "area");
    fit();
  };

  p.windowResized = fit;

  function label(text, x, y, color = Chalk.chalk, size = 16) {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(text, x, y);
  }

  function dot(x, y) {
    p.stroke(Chalk.board);
    p.strokeWeight(3);
    p.fill(Chalk.yellow);
    p.circle(x, y, 24);
  }

  function polygon(points, fill, stroke = Chalk.chalk, weight = 3) {
    p.fill(fill);
    p.stroke(stroke);
    p.strokeWeight(weight);
    p.beginShape();
    for (const [x, y] of points) p.vertex(x, y);
    p.endShape(p.CLOSE);
  }

  // The shortest edge found so far that holds 24 square units, one for each shape
  const bestEdge = {};

  function goal(text) {
    const el = document.getElementById("goal");
    if (el.textContent !== text) el.textContent = text;
    el.style.display = text ? "" : "none";
  }

  function drawArea() {
    const base = sliders.base.value();
    const height = sliders.height.value();
    const slant = shape === "rectangle" ? 0 : sliders.slant.value();
    const u = Math.min((W - 90) / 16, (H - 110) / 8); // pixels for 1 unit
    const x0 = narrow() ? 36 : (W - 14 * u) / 2;
    const y0 = H - 48;
    const at = (x, y) => [x0 + x * u, y0 - y * u];

    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let x = 0; x <= 16; x++) p.line(...at(x, 0), ...at(x, 8));
    for (let y = 0; y <= 8; y++) p.line(...at(0, y), ...at(16, y));

    const fill = Chalk.blue;
    if (shape === "triangle") polygon([at(0, 0), at(base, 0), at(slant, height)], fill);
    else polygon([at(0, 0), at(base, 0), at(base + slant, height), at(slant, height)], fill);

    const corner = shape === "triangle" ? at(slant, height) : at(base + slant, height);
    const footX = slant; // the height drops straight down from the top
    p.stroke(Chalk.pink);
    p.strokeWeight(3);
    p.drawingContext.setLineDash([6, 6]);
    p.line(...at(footX, height), ...at(footX, 0));
    p.drawingContext.setLineDash([]);
    // On a tag of its own, since a narrow shape is thinner than the words
    const [hx, hy] = [at(footX, 0)[0] + 46, at(0, height / 2)[1]];
    p.noStroke();
    p.fill(Chalk.board);
    p.rectMode(p.CENTER);
    p.rect(hx, hy, 68, 22, 6);
    label(`height ${height}`, hx, hy);
    label(`base ${base}`, at(base / 2, 0)[0], y0 + 20);
    dot(...corner);

    handle = {
      x: corner[0],
      y: corner[1],
      move: (px, py) => {
        const x = Math.round((px - x0) / u);
        sliders.height.set(clamp(Math.round((y0 - py) / u), 1, 8));
        if (shape === "triangle") sliders.slant.set(clamp(x, 0, 6));
        else if (shape === "parallelogram") sliders.slant.set(clamp(x - base, 0, 6));
        else sliders.base.set(clamp(x, 1, 12));
      },
    };

    const m = measure(shape, base, height, slant);
    const edge = round2(m.perimeter);
    const met = m.area === 24;
    if (met && !(bestEdge[shape] <= edge)) bestEdge[shape] = edge;
    goal(`Goal: make an area of 24 with the shortest edge you can.${met ? ` This one has area 24 and an edge of ${edge}.` : ""}${bestEdge[shape] ? ` Shortest ${shape} so far: ${bestEdge[shape]}.` : ""}`);
    readouts.set("area", `${round2(m.area)} square units`);
    readouts.set("second", `${round2(m.perimeter)} units`);
    readouts.set("third", shape === "triangle" ? `½ × ${base} × ${height} = ${round2(m.area)}` : `${base} × ${height} = ${m.area}`);
  }

  function drawVolume() {
    goal("");
    const l = sliders.length.value();
    const w = sliders.width.value();
    const h = sliders.tall.value();
    const u = Math.min((W - 80) / 8.5, (H - 90) / 8.2);
    const dx = 0.5 * u; // how far each step back moves on the page
    const dy = 0.4 * u;
    const x0 = (W - l * u - w * dx) / 2;
    const y0 = H - 40;
    handle = null;

    // Back rows first and bottom layers first, so nearer cubes cover farther ones.
    for (let k = w - 1; k >= 0; k--) {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < l; i++) {
          const x = x0 + i * u + k * dx;
          const y = y0 - j * u - k * dy;
          const front = j % 2 ? Chalk.blue : Chalk.blue;
          polygon([[x, y], [x + u, y], [x + u, y - u], [x, y - u]], front, Chalk.board, 1.5);
          polygon([[x, y - u], [x + u, y - u], [x + u + dx, y - u - dy], [x + dx, y - u - dy]], Chalk.blue, Chalk.board, 1.5);
          polygon([[x + u, y], [x + u + dx, y - dy], [x + u + dx, y - u - dy], [x + u, y - u]], Chalk.blue, Chalk.board, 1.5);
        }
      }
    }
    label(`${l} long, ${w} deep, ${h} high`, W / 2, H - 18);

    const m = box(l, w, h);
    readouts.set("area", `${m.volume} cubes`);
    readouts.set("second", `${m.surface} squares`);
    readouts.set("third", `${l} × ${w} × ${h} = ${m.volume}`);
  }

  // A filled slice of angle, from "from" to "to" degrees, measured anticlockwise.
  function wedge(x, y, r, from, to, color) {
    p.fill(color);
    p.stroke(Chalk.board);
    p.strokeWeight(1);
    p.arc(x, y, 2 * r, 2 * r, rad(-to), rad(-from), p.PIE);
  }

  let frozen = null; // keeps the scale still while the apex is dragged

  function drawAngles() {
    goal("");
    const A = sliders.angleA.value();
    const B = sliders.angleB.value();
    const C = 180 - A - B;

    // Put side AB on the x-axis with length 1, then find the third corner.
    const side = Math.sin(rad(B)) / Math.sin(rad(A + B));
    const apex = [side * Math.cos(rad(A)), side * Math.sin(rad(A))];
    const left = Math.min(0, apex[0]);
    const span = Math.max(1, apex[0]) - left;
    const room = H - 190;
    let view = drag && frozen;
    if (!view) {
      const u = Math.min((W - 80) / span, room / apex[1]);
      view = frozen = { u, x0: (W - span * u) / 2 - left * u, y0: room + 30 };
    }
    const at = ([x, y]) => [view.x0 + x * view.u, view.y0 - y * view.u];
    const [pa, pb, pc] = [at([0, 0]), at([1, 0]), at(apex)];

    polygon([pa, pb, pc], Chalk.grid);
    const r = Math.min(34, view.u * 0.2);
    wedge(pa[0], pa[1], r, 0, A, Chalk.pink);
    wedge(pb[0], pb[1], r, 180 - B, 180, Chalk.blue);
    wedge(pc[0], pc[1], r, 180 + A, 360 - B, Chalk.green);
    label("A", pa[0] - 14, pa[1] + 14);
    label("B", pb[0] + 14, pb[1] + 14);
    label("C", pc[0], Math.max(10, pc[1] - 24));
    dot(...pc);

    // The same three angles side by side on a straight line
    const cx = W / 2;
    const cy = H - 34;
    const big = narrow() ? 74 : 90;
    wedge(cx, cy, big, 0, B, Chalk.blue);
    wedge(cx, cy, big, B, B + C, Chalk.green);
    wedge(cx, cy, big, B + C, 180, Chalk.pink);
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(cx - big - 30, cy, cx + big + 30, cy);
    label("all three fit on a straight line", cx, cy + 18, Chalk.dim, 15);

    handle = {
      x: pc[0],
      y: pc[1],
      move: (px, py) => {
        const x = (px - view.x0) / view.u;
        const y = Math.max(0.05, (view.y0 - py) / view.u);
        const newA = clamp(Math.round((Math.atan2(y, x) * 180) / Math.PI), 20, 140);
        const newB = clamp(Math.round((Math.atan2(y, 1 - x) * 180) / Math.PI), 20, 160 - newA);
        sliders.angleA.set(newA);
        sliders.angleB.set(newB);
      },
    };

    readouts.set("area", `A ${A}°, B ${B}°, C ${C}°`);
    readouts.set("second", `${A} + ${B} + ${C} = ${A + B + C}°`);
    const biggest = Math.max(A, B, C);
    readouts.set("third", biggest > 90 ? "obtuse" : biggest === 90 ? "right-angled" : "acute");
  }

  function drawPythagoras() {
    goal("");
    const a = sliders.a.value();
    const b = sliders.b.value();
    const corner = sliders.corner.value();
    const c = thirdSide(a, b, corner);
    handle = null;

    // Corners going anticlockwise: the corner, the end of b, the end of a.
    const tri = [[0, 0], [b, 0], [a * Math.cos(rad(corner)), a * Math.sin(rad(corner))]];
    const squares = tri.map((from, i) => {
      const to = tri[(i + 1) % 3];
      const out = [to[1] - from[1], from[0] - to[0]]; // same length as the side, pointing outwards
      return [from, to, [to[0] + out[0], to[1] + out[1]], [from[0] + out[0], from[1] + out[1]]];
    });
    const xs = squares.flat().map((q) => q[0]);
    const ys = squares.flat().map((q) => q[1]);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const u = Math.min((W - 30) / (maxX - minX), (H - 30) / (maxY - minY));
    const at = ([x, y]) => [(W - (maxX - minX) * u) / 2 + (x - minX) * u, H - 15 - (y - minY) * u];

    const colors = [Chalk.blue, Chalk.yellow, Chalk.pink];
    const sizes = [b, c, a];
    squares.forEach((q, i) => {
      polygon(q.map(at), colors[i], Chalk.chalk, 2);
      // Unit lines inside a square whose side is a whole number
      if (Math.abs(sizes[i] - Math.round(sizes[i])) < 1e-9) {
        p.stroke(Chalk.dim);
        p.strokeWeight(1);
        const mix = (from, to, t) => at([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
        for (let n = 1; n < sizes[i] - 0.5; n++) {
          const t = n / sizes[i];
          p.line(...mix(q[0], q[1], t), ...mix(q[3], q[2], t));
          p.line(...mix(q[0], q[3], t), ...mix(q[1], q[2], t));
        }
      }
      const middle = at([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]);
      p.noStroke();
      p.fill(Chalk.board);
      p.rectMode(p.CENTER);
      p.rect(middle[0], middle[1], 74, 24, 6);
      label(["b² = ", "c² = ", "a² = "][i] + round2(sizes[i] * sizes[i]), middle[0], middle[1], Chalk.chalk, 15);
    });
    polygon(tri.map(at), Chalk.board, Chalk.chalk, 3);

    const sum = a * a + b * b;
    readouts.set("area", `${a * a} + ${b * b} = ${sum}`);
    const c2 = round2(c * c);
    readouts.set("second", corner === 90 ? `${c2}, the same` : `${c2}, ${c2 > sum ? "bigger" : "smaller"}`);
    readouts.set("third", `${round2(c)} units`);
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 1000); // plain board
    ({ area: drawArea, volume: drawVolume, angles: drawAngles, pythagoras: drawPythagoras })[mode]();
  };
});
