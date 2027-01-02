// Float or sink: a block dropped into a tank, the two forces on it, and the liquid it pushes aside. The sums are in model.js.

const F = FloatModel;
const $ = (id) => document.getElementById(id);
const set = { material: "pine", size: 500, hollow: 0, liquid: "fresh", pushes: false, hidden: F.mystery(), guess: "aluminum" };
const deep = 30, rack = 25; // the tank is 30 cm deep, with a wire rack 5 cm above its floor for a sunk block to rest on
let sliders = [];
let state = { depth: -4, speed: 0 }, readouts;

// The block as it stands: the mystery block has its own material and size, and is solid
const block = () => (set.material === "mystery" ? { material: set.hidden.material, size: set.hidden.size, hollow: 0 } : { material: set.material, size: set.size, hollow: set.hollow });
const side = () => Math.cbrt(block().size);
const grams = (g) => `${Math.round(g).toLocaleString("en-US")} g`;

function drop() { state = { depth: -4, speed: 0 }; for (const input of sliders) input.disabled = set.material === "mystery"; describe(); }

function describe() {
  const b = block(), secret = set.material === "mystery", liquid = F.liquids[set.liquid], m = F.mass(b.size, b.material, b.hollow);
  const share = F.under(b.material, b.hollow, set.liquid), up = F.aside(b.size * share, set.liquid), floats = F.floats(b.material, b.hollow, set.liquid);
  readouts.set("air", grams(m));
  readouts.set("held", floats ? "nothing: it floats" : grams(F.heldUnder(b.size, b.material, b.hollow, set.liquid)));
  readouts.set("dense", secret ? "work it out" : `${F.density(b.material, b.hollow).toFixed(2)} g in each cm³`);
  readouts.set("liquid", `${liquid.dense.toFixed(2)} g in each cm³`);
  readouts.set("under", `${(100 * share).toFixed(0)}%`);
  $("say").textContent = secret ? `The mystery block is solid, and its size is its own: the two sliders are switched off. ${floats ? "It floats in this liquid, so a scale can't weigh it held under. Choose Fresh water to get that reading." : `It sinks. Read the scale in air and held under ${liquid.name.toLowerCase()}, and work out its size and its density from those.`}`
    : floats
    ? `It floats with ${(100 * share).toFixed(0)}% of it under the surface. It sank in until the liquid it pushed aside weighed as much as the whole block: ${grams(up)}.`
    : `It sinks. Even wholly under, it pushes aside only ${grams(up)} of liquid, and it weighs ${grams(m)}. The liquid still pushes up on it: hung from a scale under the surface it reads ${grams(up)} less than in air.`;
}

new p5((p) => {
  let stage, W = 960, H = 400, narrow = false, hand = false, where = { x: 0, y: 0, w: 0 }; // the block as drawn
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const arrow = (x, y, long, color) => { if (Math.abs(long) < 3) return; p.stroke(color); p.strokeWeight(3); p.line(x, y, x, y + long); const tip = y + long, way = Math.sign(long); p.line(x, tip, x - 6, tip - 8 * way); p.line(x, tip, x + 6, tip - 8 * way); };

  function select(parent, label, options, value, onChange) {
    const wrap = document.createElement("label"), box = document.createElement("select"), name = document.createElement("span");
    wrap.className = "pick"; name.textContent = label;
    for (const [key, text] of options) { const o = document.createElement("option"); o.value = key; o.textContent = text; box.append(o); }
    box.value = value;
    box.addEventListener("change", () => onChange(box.value));
    wrap.append(name, box); parent.append(wrap);
    return box;
  }

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A tank of liquid seen from the side with a block in it, an arrow down for the block's weight and an arrow up for the liquid's push, and a beaker holding the liquid the block pushed aside. The numbers are in the readings below.");
    readouts = SimKit.readouts($("readouts"), { air: "On a scale in air", held: "On a scale, held under", dense: "The block", liquid: "The liquid", under: "Under the surface" });
    const controls = $("controls"), picks = $("picks"), named = Object.entries(F.materials).map(([key, m]) => [key, m.name]);
    select(picks, "Block made of", [...named, ["mystery", "A mystery metal"]], set.material, (v) => { set.material = v; drop(); });
    select(picks, "Liquid", Object.entries(F.liquids).map(([key, l]) => [key, l.name]), set.liquid, (v) => { set.liquid = v; drop(); });
    SimKit.slider(controls, { label: "Size of the block", min: 100, max: 1000, step: 50, value: set.size, unit: "cm³", digits: 0, onChange: (v) => { set.size = v; drop(); } });
    SimKit.slider(controls, { label: "Hollow inside", min: 0, max: 95, step: 5, value: 0, unit: "%", digits: 0, onChange: (v) => { set.hollow = v / 100; drop(); } });
    sliders = [...controls.querySelectorAll("input[type=range]")];
    SimKit.checkbox(controls, { label: "Show the liquid's pushes on the block", onChange: (on) => { set.pushes = on; } });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    SimKit.button(buttons, { label: "Drop it in again", primary: true, onClick: drop });
    select($("judge"), "The mystery metal is", named.filter(([key]) => ["aluminum", "steel", "brass", "gold"].includes(key)), set.guess, (v) => { set.guess = v; });
    const more = document.createElement("div");
    more.className = "buttons";
    $("judge").append(more);
    SimKit.button(more, { label: "Check my answer", onClick: () => { $("verdict").textContent = F.judge(set.hidden, set.guess).why; } });
    SimKit.button(more, { label: "New mystery metal", onClick: () => { set.hidden = F.mystery(); $("verdict").textContent = "A new mystery block is ready. Choose it under Block made of."; if (set.material === "mystery") drop(); } });
    // Take hold of the block and lower it in
    const el = canvas.elt;
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    let grip = 0;
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (x < where.x - 12 || x > where.x + where.w + 12 || y < where.y - 12 || y > where.y + where.w + 12) return null;
      grip = y - (where.y + where.w);
      return "block";
    };
    const move = (e) => {
      hand = true;
      const px = narrow ? 8.5 : 8, sy = narrow ? 112 : 104;
      state = { depth: Math.max(-6, Math.min(rack, (at(e)[1] - grip - sy) / px)), speed: 0 };
    };
    const release = () => (hand = false);
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; held = null; release(); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 512 : 400;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    const b = block(), s = side();
    if (!hand) for (let n = 0; n < 10; n += 1) state = F.step(state, 1 / 600, s, b.material, b.hollow, set.liquid, rack);
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 17 : 14, px = narrow ? 8.5 : 8;
    const tx = narrow ? 30 : 70, tw = narrow ? W - 60 : 470, sy = narrow ? 112 : 104, th = deep * px;
    // The liquid and the tank
    p.noStroke(); p.fill(SimKit.fade(p, set.liquid === "mercury" ? Chalk.chalk : set.liquid === "alcohol" ? Chalk.green : Chalk.blue, set.liquid === "mercury" ? 90 : 60)); p.rect(tx, sy, tw, th);
    p.stroke(Chalk.chalk); p.strokeWeight(3); p.noFill(); p.line(tx, sy - 40, tx, sy + th); p.line(tx, sy + th, tx + tw, sy + th); p.line(tx + tw, sy + th, tx + tw, sy - 40);
    p.stroke(Chalk.blue); p.strokeWeight(1.5); p.line(tx, sy, tx + tw, sy);
    words(F.liquids[set.liquid].name, tx + 10, sy + th - 10, size, Chalk.chalk);
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.drawingContext.setLineDash([6, 6]); p.line(tx, sy + rack * px + 2, tx + tw, sy + rack * px + 2); p.drawingContext.setLineDash([]);
    // The block
    const bw = s * px, bx = tx + tw / 2 - bw / 2 - (narrow ? 60 : 0), bottom = sy + state.depth * px, top = bottom - bw;
    where = { x: bx, y: top, w: bw };
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.fill(SimKit.fade(p, set.material === "mystery" ? Chalk.dim : Chalk.green, 200)); p.rect(bx, top, bw, bw, 3);
    if (b.hollow > 0) { const inner = bw * Math.cbrt(b.hollow); p.stroke(Chalk.dim); p.strokeWeight(1.5); p.fill(Chalk.board); p.rect(bx + (bw - inner) / 2, top + (bw - inner) / 2, inner, inner, 2); }
    // The two forces: the block's weight down, the liquid's push up
    const m = F.mass(b.size, b.material, b.hollow), wet = Math.max(0, Math.min(s, state.depth)) * s * s, up = F.aside(wet, set.liquid);
    const long = F.arrows(m, up, narrow ? 110 : 120, Math.max(20, sy + th - 6 - (top + bw / 2)));
    const ax = bx + bw + 26;
    arrow(ax, top + bw / 2, long.down, Chalk.pink); arrow(ax + 28, top + bw / 2, -long.up, Chalk.blue);
    words(`weight ${grams(m)}`, ax + 44, top + bw / 2 + 22, size, Chalk.pink);
    words(set.material === "mystery" ? "push" : `push ${grams(up)}`, ax + 44, top + bw / 2 - 12, size, Chalk.blue);
    if (hand) {
      const held = Math.round(m - up);
      words(held > 0 ? `your finger holds up ${grams(held)}` : held < 0 ? `your finger pushes down ${grams(-held)}` : "it needs no finger here", tx + 10, sy - 46 - (narrow ? 40 : 30), size, Chalk.yellow);
    }
    if (set.pushes && state.depth > 0) {
      // The liquid squeezes harder the deeper it is: a long push up on the bottom face, a shorter one down on the top
      // Drawn in proportion to each other: the bottom arrow fills the space, and the top one is its share of that
      const upLong = Math.min(34, sy + th - 8 - bottom), downLong = upLong * Math.max(0, state.depth - s) / state.depth;
      for (const share of [0.25, 0.5, 0.75]) { arrow(bx + bw * share, bottom + upLong + 4, -upLong, Chalk.yellow); if (downLong > 3) arrow(bx + bw * share, top - downLong - 4, downLong, Chalk.yellow); }
    }
    // The liquid pushed aside, caught in a beaker
    const cup = narrow ? { x: W - 150, y: sy + th + 28, w: 110, h: H - (sy + th + 28) - 46 } : { x: 640, y: 120, w: 150, h: 200 };
    const full = Math.min(1, wet / 1000);
    p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 90)); if (set.material !== "mystery") p.rect(cup.x, cup.y + cup.h * (1 - full), cup.w, cup.h * full);
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.noFill(); p.line(cup.x, cup.y, cup.x, cup.y + cup.h); p.line(cup.x, cup.y + cup.h, cup.x + cup.w, cup.y + cup.h); p.line(cup.x + cup.w, cup.y + cup.h, cup.x + cup.w, cup.y);
    const secret = set.material === "mystery";
    if (narrow) { words("liquid pushed aside:", 30, cup.y + 20, size, Chalk.chalk); words(secret ? "for you to work out" : `${wet.toFixed(0)} cm³`, 30, cup.y + 44, size, Chalk.chalk); if (!secret) words(`weighing ${grams(up)}`, 30, cup.y + 68, size, Chalk.blue); }
    else { words("liquid pushed aside", cup.x, cup.y - 14, size, Chalk.chalk); words(secret ? "for you to work out" : `${wet.toFixed(0)} cm³, weighing ${grams(up)}`, cup.x, cup.y + cup.h + size + 8, size, Chalk.blue); }
  };
});
