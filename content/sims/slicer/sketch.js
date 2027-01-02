// slicer/sketch.js - A box or a square pyramid with a cut through it, and the cut face seen square on.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 380;
const H = 250;
const M = Slicer;
const WAYS = [["level", "Level"], ["across", "Straight down, across"], ["along", "Straight down, along"]];
const SOLIDS = [["box", "Box"], ["pyramid", "Square pyramid"]];
let solid = "box";
let way = "level";
// Tenths of the way through; the ends are left out, so there is always a face to see
let at = 5;
let readouts;
let solidBtns;
let wayBtns;
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); b.className = on ? "primary" : ""; };
const size = (n) => String(Math.round(n * 10) / 10);

function refresh() {
  if (!readouts) return;
  solidBtns.forEach((b, i) => press(b, SOLIDS[i][0] === solid));
  wayBtns.forEach((b, i) => press(b, WAYS[i][0] === way));
  const flat = M.flat(solid, way, at / 10);
  const name = M.name(solid, way, at / 10);
  readouts.set("shape", name);
  readouts.set("edges", String(flat.length));
  document.getElementById("stage").setAttribute("aria-label", `${solid === "box" ? "A box" : "A square pyramid"}. The cut face is a ${name}, ${size(M.span(flat, 0))} wide and ${size(M.span(flat, 1))} ${way === "level" ? "deep" : "tall"}.`);
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 560);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };
  const words = (said, x, y, color, across = p.CENTER, size = 15) => {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
    p.textAlign(across, p.CENTER);
    p.text(said, x, y);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    const buttons = document.getElementById("buttons");
    const controls = document.getElementById("controls");
    const readoutBox = document.getElementById("readouts");
    document.getElementById("hint").textContent = "The yellow face is the cut. It is drawn again on the right, seen straight on.";
    solidBtns = SOLIDS.map(([key, label]) => SimKit.button(buttons, { label, onClick: () => { solid = key; refresh(); } }));
    wayBtns = WAYS.map(([key, label]) => SimKit.button(buttons, { label, onClick: () => { way = key; refresh(); } }));
    readouts = SimKit.readouts(readoutBox, { shape: "The cut face is a", edges: "Edges" });
    SimKit.slider(controls, { label: "Where the cut is", min: 1, max: 9, step: 1, value: at, digits: 0, unit: "of 10", onChange: (v) => { at = Math.round(v); refresh(); } });
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    // Along goes right, across goes back and up to the right, up goes up
    const to = ([a, b, up]) => [22 + a * 20 + b * 11, 205 - up * 20 - b * 9];
    const edge = (u, v) => { p.line(...to(u), ...to(v)); };
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    if (solid === "box") {
      const { long: l, wide: w, tall: t } = M.BOX;
      const c = (z) => [[0, 0, z], [l, 0, z], [l, w, z], [0, w, z]];
      c(0).forEach((q, i) => { edge(q, c(0)[(i + 1) % 4]); edge(c(t)[i], c(t)[(i + 1) % 4]); edge(q, c(t)[i]); });
    } else {
      const { side: s, tall: t } = M.PYRAMID;
      const base = [[0, 0, 0], [s, 0, 0], [s, s, 0], [0, s, 0]];
      base.forEach((q, i) => { edge(q, base[(i + 1) % 4]); edge(q, [s / 2, s / 2, t]); });
    }
    p.stroke(Chalk.yellow);
    p.fill(SimKit.fade(p, Chalk.yellow, 70));
    p.beginShape();
    for (const q of M.cut(solid, way, at / 10)) p.vertex(...to(q));
    p.endShape(p.CLOSE);
    // The face on its own, to one scale for both solids
    const flat = M.flat(solid, way, at / 10);
    const wide = M.span(flat, 0);
    const high = M.span(flat, 1);
    const k = 17;
    const low = Math.min(...flat.map((q) => q[0]));
    const floor = Math.min(...flat.map((q) => q[1]));
    const x0 = 305 - (wide * k) / 2;
    const y0 = 125 + (high * k) / 2;
    p.beginShape();
    for (const [x, y] of flat) p.vertex(x0 + (x - low) * k, y0 - (y - floor) * k);
    p.endShape(p.CLOSE);
    words("The cut face", 305, 20, Chalk.chalk);
    words(`${size(wide)} wide`, 305, y0 + 20, Chalk.yellow);
    words(`${size(high)} ${way === "level" ? "deep" : "tall"}`, 305, y0 - high * k - 16, Chalk.yellow);
  };
});
