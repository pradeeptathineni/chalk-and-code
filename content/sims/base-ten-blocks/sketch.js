// Base-ten blocks: place value, and multiplication as area.
//
// Blocks view:
//     value = 100 × hundreds + 10 × tens + ones
// Breaking one hundred into ten tens (or one ten into ten ones) changes the
// counts but never the value. Bundling does the same thing backwards.
//
// Dragging ten ones into the tens, or ten tens into the hundreds, bundles them. The targets ask for a number made from a
// set count of blocks, which can only be done by trading.
//
// Area view:
//     a × b = (a tens + a ones) × (b tens + b ones)
// so the rectangle splits into four smaller rectangles, the partial products.
// Open with ?mode=area to start there.

let mode = new URLSearchParams(location.search).get("mode") === "area" ? "area" : "blocks";
let h = 2, t = 4, o = 3;
// [number, how many blocks]: none can be shown in its usual hundreds, tens, and ones
const TARGETS = [[32, 14], [45, 18], [120, 12], [203, 14], [60, 15], [111, 21]];
let target = -1;
let readouts, rows, cols, message = "Tap a flat or a rod to break it.";

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let hitBoxes = []; // {x, y, w, h, kind} rebuilt every frame
  const groups = {};

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    fit();
    p.textFont("Helvetica");

    const modes = document.getElementById("modes");
    groups.blocksBtn = SimKit.button(modes, { label: "Blocks", onClick: () => setMode("blocks") });
    groups.areaBtn = SimKit.button(modes, { label: "Area (multiply)", onClick: () => setMode("area") });

    const controls = document.getElementById("controls");
    rows = SimKit.slider(controls, { label: "Rows", min: 1, max: 29, step: 1, value: 13, digits: 0 });
    cols = SimKit.slider(controls, { label: "Squares in each row", min: 1, max: 29, step: 1, value: 14, digits: 0 });
    groups.controls = controls;

    const buttons = document.getElementById("buttons");
    groups.buttons = buttons;
    SimKit.button(buttons, { label: "+1 hundred", onClick: () => add("h", 1) });
    SimKit.button(buttons, { label: "+1 ten", onClick: () => add("t", 1) });
    SimKit.button(buttons, { label: "+1 one", onClick: () => add("o", 1) });
    SimKit.button(buttons, { label: "−1 hundred", onClick: () => add("h", -1) });
    SimKit.button(buttons, { label: "−1 ten", onClick: () => add("t", -1) });
    SimKit.button(buttons, { label: "−1 one", onClick: () => add("o", -1) });
    SimKit.button(buttons, { label: "Break a hundred", onClick: () => breakOne("h") });
    SimKit.button(buttons, { label: "Break a ten", onClick: () => breakOne("t") });
    SimKit.button(buttons, { label: "Bundle 10 ones", onClick: () => bundle("o") });
    SimKit.button(buttons, { label: "Bundle 10 tens", onClick: () => bundle("t") });
    SimKit.button(buttons, { label: "Clear", onClick: () => { h = t = o = 0; message = "Empty board. Build a number."; } });
    SimKit.button(buttons, { label: "Give me a target", onClick: () => {
      target = (target + 1) % TARGETS.length;
      h = t = o = 0;
      message = "Empty board. Build the target.";
    } });

    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Blocks", b: "Value" });
    setMode(mode);
  };

  function fit() {
    const narrow = (stage.clientWidth || 800) < 560;
    SimKit.fit(p, stage, narrow ? (mode === "area" ? 0.9 : 0.7) : 1.7);
  }
  p.windowResized = fit;

  function setMode(m) {
    mode = m;
    groups.controls.style.display = m === "area" ? "" : "none";
    groups.buttons.style.display = m === "blocks" ? "" : "none";
    groups.blocksBtn.className = m === "blocks" ? "primary" : "";
    groups.areaBtn.className = m === "area" ? "primary" : "";
    fit(); // the two views want different canvas shapes on a phone
  }

  // Hundreds stop at 9, tens and ones at 19: enough to hold broken blocks.
  function add(kind, d) {
    if (kind === "h") h = Math.min(9, Math.max(0, h + d));
    if (kind === "t") t = Math.min(19, Math.max(0, t + d));
    if (kind === "o") o = Math.min(19, Math.max(0, o + d));
    message = "";
  }

  function breakOne(kind) {
    if (kind === "h") {
      if (h < 1 || t > 9) { message = h < 1 ? "No hundred to break." : "Too many tens already. Bundle first."; return; }
      h -= 1; t += 10;
      message = "1 hundred became 10 tens. Same value.";
    } else {
      if (t < 1 || o > 9) { message = t < 1 ? "No ten to break." : "Too many ones already. Bundle first."; return; }
      t -= 1; o += 10;
      message = "1 ten became 10 ones. Same value.";
    }
  }

  function bundle(kind) {
    if (kind === "o") {
      if (o < 10 || t > 18) { message = o < 10 ? "You need 10 ones to make a ten." : "No room for another ten."; return; }
      o -= 10; t += 1;
      message = "10 ones became 1 ten. Same value.";
    } else {
      if (t < 10 || h > 8) { message = t < 10 ? "You need 10 tens to make a hundred." : "No room for another hundred."; return; }
      t -= 10; h += 1;
      message = "10 tens became 1 hundred. Same value.";
    }
  }

  // A tap on a flat or a rod breaks it. A drag from the ones to the tens, or from the tens to the hundreds, bundles ten
  let held = null;
  const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  let columns = [];
  const column = (x, y) => columns.find((c) => inside(c, x, y))?.kind;
  p.mousePressed = () => {
    if (mode !== "blocks") return;
    const from = column(p.mouseX, p.mouseY);
    if (!from) return;
    const block = hitBoxes.find((b) => inside(b, p.mouseX, p.mouseY))?.kind;
    held = { from, block, x: p.mouseX, y: p.mouseY };
    if (block || from !== "h") return false;
  };
  p.mouseDragged = () => {
    if (held) return false;
  };
  p.mouseReleased = () => {
    if (!held) return;
    const { from, block, x, y } = held;
    held = null;
    if (Math.hypot(p.mouseX - x, p.mouseY - y) < 12) {
      if (block && block !== "o") breakOne(block);
      return;
    }
    const to = column(p.mouseX, p.mouseY);
    if (from === "o" && to === "t") bundle("o");
    else if (from === "t" && to === "h") bundle("t");
  };

  function drawBlocks() {
    hitBoxes = [];
    const W = p.width, H = p.height;
    // Wide screens: hundreds, tens and ones side by side. Phones: hundreds on
    // top, tens and ones underneath, so the small squares stay big enough to see.
    const narrow = W < 560;
    const perRow = narrow ? 4 : 3; // flats in a row
    // Width of each place-value column, and where tens and ones begin
    const hw = narrow ? W : W * 0.54, tw = narrow ? W * 0.72 : W * 0.29, ow = W - tw - (narrow ? 0 : hw);
    const tx = narrow ? 0 : hw, ox = tx + tw;
    const top = 40;
    // One small square has side u. A flat is 10u x 10u.
    const u = narrow
      ? Math.min((W - 16) / 44, (H - 110) / 55)
      : Math.min((hw - 20) / 33, (H - top - 50) / 33, (tw - 8) / 23);
    const ty = narrow ? top + 33 * u + 30 : top; // top of the tens and ones

    columns = [
      { kind: "h", x: 0, y: 0, w: hw, h: narrow ? ty - 34 : H },
      { kind: "t", x: tx, y: narrow ? ty - 34 : 0, w: tw, h: H },
      { kind: "o", x: ox, y: narrow ? ty - 34 : 0, w: ow, h: H },
    ];

    p.textSize(14);
    p.textAlign(p.CENTER, p.TOP);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.text(`Hundreds: ${h}`, hw / 2, 12);
    p.text(`Tens: ${t}`, tx + tw / 2, ty - 28);
    p.text(`Ones: ${o}`, ox + ow / 2, ty - 28);

    p.stroke(Chalk.board);
    p.strokeWeight(1);
    for (let i = 0; i < h; i++) { // flats
      const x = 8 + (i % perRow) * 11 * u, y = top + Math.floor(i / perRow) * 11 * u;
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 10; c++) { p.fill(Chalk.blue); p.rect(x + c * u, y + r * u, u, u); }
      hitBoxes.push({ x, y, w: 10 * u, h: 10 * u, kind: "h" });
    }
    const gap = Math.min((tw - 8) / 10, 3.2 * u);
    for (let i = 0; i < t; i++) { // rods, ten to a row
      const x = tx + 6 + (i % 10) * gap, y = ty + Math.floor(i / 10) * 11 * u;
      for (let r = 0; r < 10; r++) { p.fill(Chalk.green); p.rect(x, y + r * u, Math.min(u * 1.5, gap * 0.7), u); }
      hitBoxes.push({ x: x - gap * 0.15, y, w: gap, h: 10 * u, kind: "t" });
    }
    const s = Math.max(u * 1.4, 8);
    // What is being dragged follows the finger
    if (held && Math.hypot(p.mouseX - held.x, p.mouseY - held.y) >= 12 && held.from !== "h") {
      p.fill(held.from === "o" ? Chalk.yellow : Chalk.green);
      p.rect(p.mouseX - s / 2, p.mouseY - s / 2, s * (held.from === "o" ? 1.6 : 1), s * (held.from === "o" ? 1.6 : 5));
    }
    for (let i = 0; i < o; i++) { // ones, in columns of ten
      p.fill(Chalk.yellow);
      p.rect(ox + 8 + Math.floor(i / 10) * s * 1.6, ty + (i % 10) * s * 1.2, s, s);
    }

    p.noStroke();
    p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text(message, W / 2, H - 8);
    const now = words(), line = document.getElementById("say");
    if (line.textContent !== now) line.textContent = now;

    const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
    readouts.set("a", `${count(h, "hundred")}, ${count(t, "ten")}, ${count(o, "one")}`);
    readouts.set("b", `${100 * h} + ${10 * t} + ${o} = ${100 * h + 10 * t + o}`);
  }

  function words() {
    if (mode !== "blocks") return "";
    if (target < 0) return "Drag the ones onto the tens to bundle ten of them, or ask for a target.";
    const [number, blocks] = TARGETS[target];
    const value = 100 * h + 10 * t + o, count = h + t + o;
    if (value === number && count === blocks) return `Done: ${number} with ${blocks} blocks. You traded, and the number stayed the same.`;
    return `Target: make ${number} using exactly ${blocks} blocks. Now: ${value} with ${count}.`;
  }

  function drawArea() {
    const line = document.getElementById("say");
    if (line.textContent) line.textContent = "";
    const a = rows.value(), b = cols.value();
    const aT = a - (a % 10), aO = a % 10, bT = b - (b % 10), bO = b % 10;
    const u = Math.min((p.width - 70) / b, (p.height - 70) / a);
    const x0 = (p.width - b * u) / 2 + 12, y0 = 40;
    // The four partial rectangles: [row start, row count, column start, column count, color]
    const parts = [
      [0, aT, 0, bT, Chalk.blue],
      [0, aT, bT, bO, Chalk.green],
      [aT, aO, 0, bT, Chalk.pink],
      [aT, aO, bT, bO, Chalk.yellow],
    ];
    const terms = [];
    for (const [r0, rn, c0, cn, color] of parts) {
      if (rn === 0 || cn === 0) continue;
      terms.push(`${rn} × ${cn} = ${rn * cn}`);
      p.stroke(Chalk.board);
      p.strokeWeight(1);
      p.fill(color);
      for (let r = 0; r < rn; r++)
        for (let c = 0; c < cn; c++) p.rect(x0 + (c0 + c) * u, y0 + (r0 + r) * u, u, u);
      p.noStroke();
      p.fill(Chalk.board);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(Math.max(11, Math.min(18, u * 1.5)));
      if (rn * u > 14 && cn * u > 28) p.text(rn * cn, x0 + (c0 + cn / 2) * u, y0 + (r0 + rn / 2) * u);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(15);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text(`${b} across`, x0 + (b * u) / 2, y0 - 8);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text(`${a}`, x0 - 8, y0 + (a * u) / 2);

    readouts.set("a", terms.join(",  "));
    readouts.set("b", `${a} × ${b} = ${a * b}`);
  }

  p.draw = () => {
    SimKit.grid(p, 40);
    if (mode === "area") drawArea();
    else drawBlocks();
  };
});
