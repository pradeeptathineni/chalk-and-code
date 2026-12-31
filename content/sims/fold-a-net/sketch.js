// fold-a-net/sketch.js - Draws the net of a box or a square pyramid on squares and folds it up into the solid.
//
// Two views:
//   ?mode=box      six rectangles in three matching pairs (default)
//   ?mode=pyramid  a square and four triangles
// For pictures: ?mode=box&length=5&width=2&height=1&fold=50 and ?mode=pyramid&side=3&slant=5&fold=100
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = FoldANet;

let view = "box";
const box = { ...M.START };
const pyr = { ...M.START_PYRAMID };
const state = { fold: 0 };
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const boxy = view === "box";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === boxy));
    b.className = (i === 0) === boxy ? "primary" : "";
  });
  for (const key of ["length", "width", "height"]) sliders[key].input.closest(".control").style.display = boxy ? "" : "none";
  for (const key of ["side", "slant"]) sliders[key].input.closest(".control").style.display = boxy ? "none" : "";
  for (const key of ["flat", "front", "end", "boxArea", "cubes"]) readouts.row(key).style.display = boxy ? "" : "none";
  for (const key of ["base", "face", "pyramidArea"]) readouts.row(key).style.display = boxy ? "none" : "";
  document.getElementById("hint").textContent = boxy
    ? "A net is a solid's outside, cut along some edges and laid flat. Count the squares on each face, then fold the net up. The surface area is all six faces together."
    : "A square pyramid's net is a square with a triangle on each side. Each triangle's height on the flat net is the slant height. Fold it up and the four tips meet.";
  if (boxy) {
    const b = M.box(box);
    readouts.set("flat", b.rows.flat);
    readouts.set("front", b.rows.front);
    readouts.set("end", b.rows.end);
    readouts.set("boxArea", b.sum);
    readouts.set("cubes", `${b.volume} ${b.volume === 1 ? "cube" : "cubes"}`);
  } else {
    const y = M.pyramid(pyr);
    readouts.set("base", y.rows.base);
    readouts.set("face", y.rows.face);
    readouts.set("pyramidArea", y.sum);
  }
}

function setView(next) {
  view = next === "pyramid" ? "pyramid" : "box";
  refresh();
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
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "A box", onClick: () => setView("box") }), SimKit.button(views, { label: "A square pyramid", onClick: () => setView("pyramid") })];
    const holder = document.getElementById("readouts");
    const labels = { flat: "Bottom and top", front: "Front and back", end: "The two ends", boxArea: "Surface area", cubes: "It holds", base: "Square base", face: "Four triangles", pyramidArea: "Surface area" };
    readouts = SimKit.readouts(holder, labels);
    const rows = [...holder.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = v;
      refresh();
    };
    sliders.fold = SimKit.slider(controls, { label: "Fold", min: 0, max: 100, step: 10, value: 0, unit: "%", digits: 0, onChange: change(state, "fold") });
    sliders.length = SimKit.slider(controls, { label: "Length of the box", min: 1, max: 5, step: 1, value: box.length, digits: 0, onChange: change(box, "length") });
    sliders.width = SimKit.slider(controls, { label: "Width of the box", min: 1, max: 4, step: 1, value: box.width, digits: 0, onChange: change(box, "width") });
    sliders.height = SimKit.slider(controls, { label: "Height of the box", min: 1, max: 3, step: 1, value: box.height, digits: 0, onChange: change(box, "height") });
    sliders.side = SimKit.slider(controls, { label: "Side of the square", min: 2, max: 4, step: 1, value: pyr.side, digits: 0, onChange: change(pyr, "side") });
    sliders.slant = SimKit.slider(controls, { label: "Slant height", min: 3, max: 5, step: 1, value: pyr.slant, digits: 0, onChange: change(pyr, "slant") });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const whole = (name, least, most, step = 1) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round((Number(asked.get(name)) || least) / step) * step)) : null);
    for (const [name, target, least, most, step] of [["length", box, 1, 5, 1], ["width", box, 1, 4, 1], ["height", box, 1, 3, 1], ["side", pyr, 2, 4, 1], ["slant", pyr, 3, 5, 1], ["fold", state, 0, 100, 10]]) {
      const v = whole(name, least, most, step);
      if (v === null) continue;
      target[name] = v;
      sliders[name].set(v);
    }
    setView(asked.get("mode"));
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };

  // Flat, the net is seen from straight above, so its squares are square. As it folds the view drops down to the
  // front: depth then goes up and to the right, and height goes straight up
  const camera = (fold) => {
    const drop = Math.min(1, fold * 2.5);
    const [skew, depth] = [0.5 * drop, 1 - 0.6 * drop];
    const see = ([x, y, z]) => [x + skew * y, -(z + depth * y)];
    // How near a point is to the eye, so far faces can be drawn first and near ones over them
    see.near = ([x, y, z]) => skew * x - y + depth * z;
    return see;
  };
  const middleOf = (face) => face[0].map((_, i) => face.reduce((sum, corner) => sum + corner[i], 0) / face.length);

  function drawFaces(faces, flatFaces, fold, tints, grids, names) {
    const above = camera(0);
    const flatten = camera(fold);
    const spread = Object.values(flatFaces).flat().map(above);
    const xs = spread.map((q) => q[0]);
    const ys = spread.map((q) => q[1]);
    // As big as the board allows, so the squares can be counted on a phone
    const unit = Math.min(44, 470 / (Math.max(...xs) - Math.min(...xs)), 280 / (Math.max(...ys) - Math.min(...ys)));
    // The middle of the bottom face stays where the flat net put it
    const middle = middleOf(Object.values(flatFaces)[0]);
    const pin = [W / 2 - (unit * (Math.min(...xs) + Math.max(...xs))) / 2 + unit * above(middle)[0], 328 - unit * Math.max(...ys) + unit * above(middle)[1]];
    const at = (corner) => {
      const [x, y] = flatten(corner);
      const [mx, my] = flatten(middle);
      return [pin[0] + unit * (x - mx), pin[1] + unit * (y - my)];
    };
    const between = (a, b, share) => a.map((v, i) => v + (b[i] - v) * share);
    const order = Object.keys(faces).sort((a, b) => flatten.near(middleOf(faces[a])) - flatten.near(middleOf(faces[b])));
    for (const name of order) {
      const face = faces[name];
      p.stroke(Chalk.chalk);
      p.strokeWeight(name === "top" && fold > 0 ? 4 : 2);
      p.fill(Chalk.board);
      p.beginShape();
      for (const corner of face) p.vertex(...at(corner));
      p.endShape(p.CLOSE);
      p.fill(SimKit.fade(p, tints[name], 90));
      p.beginShape();
      for (const corner of face) p.vertex(...at(corner));
      p.endShape(p.CLOSE);
      const lines = grids[name];
      if (!lines) continue;
      // One thin line for every unit, both ways, so the squares on a face can be counted
      p.stroke(SimKit.fade(p, Chalk.chalk, 110));
      p.strokeWeight(1);
      for (let i = 1; i < lines[0]; i++) p.line(...at(between(face[0], face[1], i / lines[0])), ...at(between(face[3], face[2], i / lines[0])));
      for (let i = 1; i < lines[1]; i++) p.line(...at(between(face[0], face[3], i / lines[1])), ...at(between(face[1], face[2], i / lines[1])));
    }
    // Names go on last so no face covers them: every face when flat, and the top all the way up
    for (const [name, text] of Object.entries(names)) {
      if (fold > 0 && name !== "top") continue;
      // A name that is wider than its face is left off, so it can't land on the next face's name
      const wide = (grids[name] ? grids[name][0] : 0) * unit;
      if (fold === 0 && wide < text.length * 12.5) continue;
      words(text, ...at(middleOf(faces[name])), 20, Chalk.chalk);
    }
    return { at, unit };
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const fold = state.fold / 100;
    if (view === "box") {
      const [l, w, h] = [box.length, box.width, box.height];
      drawFaces(M.boxFaces(box, fold), M.boxFaces(box, 0), fold,
        { bottom: Chalk.blue, top: Chalk.blue, front: Chalk.yellow, back: Chalk.yellow, left: Chalk.green, right: Chalk.green },
        { bottom: [l, w], top: [l, w], front: [l, h], back: [l, h], left: [w, h], right: [w, h] },
        { bottom: "bottom", top: "top", front: "front", back: "back", left: "end", right: "end" });
    } else {
      const flat = M.pyramidFaces(pyr, 0);
      const { at } = drawFaces(M.pyramidFaces(pyr, fold), flat, fold,
        { base: Chalk.blue, front: Chalk.yellow, back: Chalk.yellow, left: Chalk.yellow, right: Chalk.yellow },
        { base: [pyr.side, pyr.side] }, {});
      if (fold === 0) {
        // The slant height is the height of a triangle on the flat net
        const [foot, tip] = [at([pyr.side / 2, 0, 0]), at(flat.front[2])];
        p.stroke(Chalk.pink);
        p.strokeWeight(3);
        p.drawingContext.setLineDash([6, 6]);
        p.line(...foot, ...tip);
        p.drawingContext.setLineDash([]);
        words("slant height", foot[0] + 14, (foot[1] + tip[1]) / 2 + 8, 20, Chalk.pink, p.LEFT);
      }
    }
    words(state.fold === 0 ? "flat net" : state.fold === 100 ? "folded shut" : "folding", 16, 22, 20, state.fold === 100 ? Chalk.green : Chalk.chalk, p.LEFT);
    p.pop();
  };
});
