// Around a wire, inside a coil: the magnetic field a current makes, shown by compasses. Physics in model.js.
// Nothing moves by itself: the picture is redrawn when a setting changes.

const M = WireModel;
const set = { mode: "wire", amps: 5, centimeters: 5, earth: true, turns: 10 };
const spot = { x: 0, y: null }; // the measuring compass, in meters from the wire; y null means due north at the slider's distance
let off = false, guess = ""; // the current switched off, waiting for a guess
const at = () => (spot.y === null ? { x: 0, y: set.centimeters / 100 } : spot);
const flowing = () => (off ? 0 : set.amps);
let readouts;

function describe() {
  if (set.mode === "wire") {
    const { x, y } = at(), far = Math.hypot(x, y), field = M.at(flowing(), x, y, set.earth);
    readouts.set("f", M.tidy(M.wire(flowing(), far)));
    readouts.set("e", set.earth ? M.tidy(M.EARTH) : "left out");
    const turn = Math.abs((Math.atan2(field.x, field.y) * 180) / Math.PI);
    readouts.set("n", set.earth ? `${turn.toFixed(0)}° from north` : flowing() === 0 ? "nowhere: no field" : "along the wire's field");
  } else {
    const here = M.coil(set.turns * 100, set.amps);
    readouts.set("f", M.tidy(here));
    readouts.set("e", M.tidy(M.EARTH));
    readouts.set("n", set.amps === 0 ? "north, as usual" : `along the coil, to the ${set.amps > 0 ? "right" : "left"}`);
  }
  const say = document.getElementById("say");
  const text = M.say(set);
  const words = off ? (guess ? "" : "The current is off and the needle points north. Which way will it swing when you switch on?") : text;
  if (say.textContent !== words && words) say.textContent = words;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 460;
  let narrow = false;
  const buttons = [];
  const only = { wire: [], coil: [] }; // the controls that belong to one view

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function plate(text, x, y, color, size = 13) {
    p.textSize(narrow ? size * 1.5 : size);
    const w = p.textWidth(text) + 10;
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(x - w / 2, y - (narrow ? 14 : 10), w, narrow ? 28 : 20);
    words(text, x, y, color, size);
  }

  function changed() {
    describe();
    buttons.forEach(([name, button]) => { button.className = set.mode === name ? "primary" : ""; button.setAttribute("aria-pressed", set.mode === name); });
    for (const [name, list] of Object.entries(only)) list.forEach((el) => { el.style.display = set.mode === name ? "" : "none"; });
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Either a wire seen from above, with rings showing its field and compasses around it, one of them marked for measuring. Or a long coil cut in half along its length, with arrows showing the even field inside it and a compass in the middle. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "The current's field at the compass", e: "Earth's field along the ground", n: "The needle points" });
    for (const [name, label] of [["wire", "A straight wire"], ["coil", "Inside a coil"]]) buttons.push([name, SimKit.button(document.getElementById("modes"), { label, onClick: () => { set.mode = name; changed(); } })]);
    const predict = document.getElementById("predict");
    const ask = () => {
      off = true;
      guess = "";
      predict.replaceChildren();
      for (const label of ["Toward east", "Toward west", "Stays north", "Swings past to south"]) SimKit.button(predict, { label, onClick: () => tell(label) });
      changed();
    };
    const tell = (label) => {
      const { x, y } = at();
      off = false;
      const field = M.at(set.amps, x, y, set.earth), turn = (Math.atan2(field.x, field.y) * 180) / Math.PI;
      const truth = Math.abs(turn) < 10 ? "Stays north" : Math.abs(turn) > 135 ? "Swings past to south" : turn > 0 ? "Toward east" : "Toward west";
      changed();
      predict.replaceChildren();
      SimKit.button(predict, { label: "Switch off and guess again", onClick: ask });
      document.getElementById("say").textContent = `You said "${label}". It turned ${Math.abs(turn).toFixed(0)}° ${Math.abs(turn) < 1 ? "" : turn > 0 ? "toward east" : "toward west"}: ${truth === label ? "right." : `that counts as "${truth}".`}`;
    };
    SimKit.button(predict, { label: "Switch off and guess", onClick: ask });
    only.wire.push(predict);
    carry(canvas.elt);
    const controls = document.getElementById("controls");
    const grab = (make) => { const before = controls.children.length; make(); return [...controls.children].slice(before); };
    SimKit.slider(controls, { label: "Current", min: -10, max: 10, step: 0.5, value: set.amps, unit: "A", digits: 1, onChange: (v) => { set.amps = v; changed(); } });
    only.wire.push(...grab(() => SimKit.slider(controls, { label: "Compass to the wire", min: 2, max: 10, step: 0.5, value: set.centimeters, unit: "cm", digits: 1, onChange: (v) => { set.centimeters = v; spot.y = null; changed(); } })));
    only.wire.push(...grab(() => SimKit.checkbox(controls, { label: "Earth's field is there too", checked: true, onChange: (on) => { set.earth = on; changed(); } })));
    only.coil.push(...grab(() => SimKit.slider(controls, { label: "Turns in each centimeter", min: 1, max: 20, step: 1, value: set.turns, unit: "", digits: 0, onChange: (v) => { set.turns = v; changed(); } })));
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 560 : 460;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // The wire's place on the drawing and its scale, shared by the picture and the finger
  const centre = () => [W / 2, narrow ? 300 : 245];
  const pixels = () => (narrow ? 215 : 190) / 0.1;

  // Carry the ringed compass anywhere on the table
  function carry(canvas) {
    let held = null;
    const where = (e) => {
      const box = canvas.getBoundingClientRect(), [cx, cy] = centre();
      return { x: (((e.clientX - box.left) * W) / box.width - cx) / pixels(), y: (cy - ((e.clientY - box.top) * H) / box.height) / pixels() };
    };
    const takes = (e) => { const p0 = where(e), c = at(); return set.mode === "wire" && Math.hypot(p0.x - c.x, p0.y - c.y) * pixels() < 44; };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !takes(e)) return; held = e.pointerId; canvas.setPointerCapture(held); });
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerId !== held) return;
      const to = where(e), far = Math.hypot(to.x, to.y), keep = Math.max(0.012, Math.min(0.1, far)) / (far || 1);
      Object.assign(spot, { x: to.x * keep, y: to.y * keep });
      changed();
    });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (held = null));
  }

  // A compass needle at a spot, pointing along a field: pink for its north end
  function compass(x, y, field, size, ring) {
    const length = Math.hypot(field.x, field.y);
    if (ring) {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.fill(Chalk.board);
      p.circle(x, y, size * 2 + 12);
    }
    if (length === 0) { p.noStroke(); p.fill(Chalk.dim); p.circle(x, y, 5); return; }
    const ux = (field.x / length) * size;
    const uy = (-field.y / length) * size; // the page's y runs down
    p.strokeWeight(ring ? 4 : 3);
    p.stroke(Chalk.dim);
    p.line(x, y, x - ux, y - uy);
    p.stroke(Chalk.pink);
    p.line(x, y, x + ux, y + uy);
    p.noStroke();
    p.fill(Chalk.pink);
    p.push();
    p.translate(x + ux, y + uy);
    p.rotate(Math.atan2(uy, ux));
    p.triangle(5, 0, -3, -4, -3, 4);
    p.pop();
  }

  // A wire seen end on: a dot for current toward you, a cross for current away
  function endOn(x, y, toward, r = 9) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.board);
    p.circle(x, y, r * 2);
    if (toward) { p.noStroke(); p.fill(Chalk.chalk); p.circle(x, y, r * 0.6); } else { const k = r * 0.5; p.line(x - k, y - k, x + k, y + k); p.line(x - k, y + k, x + k, y - k); }
  }

  function wireView() {
    const [cx, cy] = centre();
    const scale = pixels(); // 10 cm reaches the outer ring
    // Rings: the wire's own field lines, with a head showing which way they go
    p.noFill();
    for (const cm of [1.5, 2.1, 3, 4.2, 6, 8.5]) { // crowded toward the wire, where the field is stronger
      p.stroke(SimKit.fade(p, Chalk.blue, set.amps === 0 ? 50 : 150));
      p.strokeWeight(1.5);
      p.circle(cx, cy, cm * 0.02 * scale);
      if (set.amps !== 0) {
        const r = cm * 0.01 * scale;
        const a = -Math.PI / 4; // a head on each ring, up and to the right of the wire
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const turn = set.amps > 0 ? a - Math.PI / 2 : a + Math.PI / 2; // counterclockwise on the page for current toward you
        p.push();
        p.translate(x, y);
        p.rotate(turn);
        p.noStroke();
        p.fill(Chalk.blue);
        p.triangle(7, 0, -5, -5, -5, 5);
        p.pop();
        p.noFill();
      }
    }
    // Small compasses all around
    for (const [cm, count] of [[3, 6], [7, 10]]) {
      for (let k = 0; k < count; k++) {
        const a = ((k + 0.5) / count) * 2 * Math.PI + (cm === 7 ? 0.3 : 0);
        const x = Math.cos(a) * cm * 0.01;
        const y = Math.sin(a) * cm * 0.01;
        if (Math.abs(x) < 0.012 && y > 0) continue; // leave the line north of the wire for the measuring compass
        compass(cx + x * scale, cy - y * scale, M.at(flowing(), x, y, set.earth), narrow ? 13 : 12, false);
      }
    }
    endOn(cx, cy, set.amps >= 0, narrow ? 12 : 10);
    words(set.amps === 0 ? "the wire in the middle carries no current" : set.amps > 0 ? "the wire's current comes up toward you (a dot)" : "the wire's current goes down away from you (a cross)", cx, H - (narrow ? 20 : 12), Chalk.chalk, 12);
    // The measuring compass, due north of the wire
    const here = at();
    compass(cx + here.x * scale, cy - here.y * scale, M.at(flowing(), here.x, here.y, set.earth), narrow ? 20 : 18, true);
    // Which way is north
    const nx = narrow ? 40 : 70;
    const ny = narrow ? 70 : 90;
    SimKit.arrow(p, nx, ny + 24, 0, -48, set.earth ? Chalk.chalk : Chalk.dim);
    words("north", nx, ny + (narrow ? 46 : 40), set.earth ? Chalk.chalk : Chalk.dim, 12);
    words("looking down on the table", cx, narrow ? 28 : 22, Chalk.dim, 12);
  }

  function coilView() {
    const x0 = narrow ? 50 : 180;
    const x1 = W - x0;
    const top = narrow ? 170 : 140;
    const bottom = narrow ? 390 : 320;
    const shown = Math.max(4, Math.min(narrow ? 12 : 20, set.turns + 3)); // more turns in each centimeter, more wires drawn
    for (let k = 0; k < shown; k++) {
      const x = x0 + ((k + 0.5) / shown) * (x1 - x0);
      endOn(x, top, set.amps >= 0, narrow ? 10 : 9);
      endOn(x, bottom, set.amps < 0, narrow ? 10 : 9);
    }
    const strength = M.coil(set.turns * 100, set.amps);
    if (set.amps !== 0) {
      const rows = 4;
      const reach = Math.min(1, 0.35 + strength / 0.012) * (narrow ? 60 : 90);
      for (let row = 0; row < rows; row++) {
        const y = top + ((row + 0.5) / rows) * (bottom - top) * 0.76 + (bottom - top) * 0.12;
        for (let k = 0; k < (narrow ? 3 : 5); k++) {
          const x = x0 + ((k + 0.5) / (narrow ? 3 : 5)) * (x1 - x0);
          if (row === 1 || row === 2) { if (Math.abs(x - W / 2) < 60) continue; } // room for the compass
          SimKit.arrow(p, x - (Math.sign(set.amps) * reach) / 2, y, Math.sign(set.amps) * reach, 0, SimKit.fade(p, Chalk.blue, 220));
        }
      }
    }
    compass(W / 2, (top + bottom) / 2, set.amps === 0 ? { x: 0, y: 1 } : { x: Math.sign(set.amps), y: 0 }, narrow ? 20 : 18, true);
    words("a long coil, cut in half along its length", W / 2, narrow ? 60 : 50, Chalk.dim, 12);
    plate("wires at the top: current " + (set.amps >= 0 ? "toward you" : "away from you"), W / 2, top - (narrow ? 40 : 32), Chalk.chalk, 12);
    plate("wires at the bottom: current " + (set.amps >= 0 ? "away from you" : "toward you"), W / 2, bottom + (narrow ? 40 : 32), Chalk.chalk, 12);
    words(`${set.turns} turns in each centimeter`, W / 2, H - (narrow ? 50 : 40), Chalk.dim, 12);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (set.mode === "wire") wireView();
    else coilView();
  };
});
