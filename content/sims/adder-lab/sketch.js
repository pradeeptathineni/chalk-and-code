// content/sims/adder-lab/sketch.js - Adder lab: a half adder, a full adder and a four-bit adder, built only from gates.
//
//   Half adder:  Sum = A XOR B,  Carry = A AND B.
//   Full adder:  two half adders and an OR gate.
//                S1 = A XOR B,  C1 = A AND B,  Sum = S1 XOR Cin,  C2 = S1 AND Cin,  Cout = C1 OR C2.
//   Four-bit:    four full adders in a row. Each one's Cout feeds the next one's Cin, right to left.
//
// Every wire is 0 or 1. A yellow wire carries a 1 and a dim wire carries a 0.
// Nothing here needs dragging: click or tap an input, press a button, or press a key.
// Each adder has a number to make, and reaching it offers the next adder. A phone gets its own upright drawing.

// Drawing size in its own units (set to suit the screen), and the three adders you can pick
let W = 960;
let H = 560;
let narrow = false;
let target = 21; // the number to make on the four-bit adder
const MODES = ["Half adder", "Full adder", "Four-bit adder"];

// Current state: which adder is showing, its inputs, and the rows found so far
let mode = 0;
const ins = { A: 0, B: 0, C: 0 }; // inputs for the half and full adders
const numA = [0, 1, 1, 0]; // bits for the four-bit adder, left to right: 8, 4, 2, 1 (this is 6)
const numB = [0, 1, 1, 1]; // this is 7
let found = [new Set(), new Set()]; // rows tried, for the half and full adders
// Auto mode steps through every input row; autoStart is when it began
let auto = false;
let autoStart = 0;
// Page elements, filled in during setup
let readouts, modeBtns, inputBtns, buttonsEl, autoBtn;

// ---------- The logic ----------

// The three gates the adders are built from, each returning 0 or 1
const xor = (a, b) => (a !== b ? 1 : 0);
const and = (a, b) => (a && b ? 1 : 0);
const or = (a, b) => (a || b ? 1 : 0);

// Half adder: XOR gives the sum digit, AND gives the carry
function half(a, b) {
  return { sum: xor(a, b), carry: and(a, b) };
}
// Full adder: two half adders, with an OR gate joining their two carries
function full(a, b, cin) {
  const h1 = half(a, b);
  const h2 = half(h1.sum, cin);
  return { s1: h1.sum, c1: h1.carry, sum: h2.sum, c2: h2.carry, cout: or(h1.carry, h2.carry) };
}
// Four full adders in a row. Bit 0 is the right-hand one (the 1s place) and starts with a carry-in of 0
function four() {
  const sums = [0, 0, 0, 0];
  const carries = [0, 0, 0, 0, 0]; // carries[i] goes INTO bit i from the right; carries[4] is the final carry out
  for (let i = 0; i < 4; i++) {
    const idx = 3 - i; // array index of bit i, counting from the right
    const r = full(numA[idx], numB[idx], carries[i]);
    sums[idx] = r.sum;
    carries[i + 1] = r.cout;
  }
  return { sums, carries };
}
// Turns a list of bits, left to right, into a number
const toNum = (bits) => bits.reduce((n, b) => n * 2 + b, 0);

// ---------- Controls ----------

// How many truth table rows the current adder has
function rowsOfMode() {
  return mode === 0 ? 4 : 8;
}
// Which truth table row the current inputs make, counting from 0
function currentRow() {
  return mode === 0 ? ins.A * 2 + ins.B : ins.A * 4 + ins.B * 2 + ins.C;
}
// Switches adder, stops auto mode and rebuilds the buttons
function setMode(m) {
  mode = m;
  auto = false;
  buildButtons();
  refresh();
}
// Flips one input of the half or full adder (the half adder has no carry in)
function flipInput(name) {
  if (mode === 2) return;
  if (name === "C" && mode === 0) return;
  auto = false;
  ins[name] = 1 - ins[name];
  refresh();
}
// Flips one bit of number A or B on the four-bit adder
function flipBit(which, i) {
  (which === "A" ? numA : numB)[i] ^= 1;
  refresh();
}
// Adds 1 to number A or B, wrapping from 15 back to 0 because there are only four bits
function addOne(which) {
  const arr = which === "A" ? numA : numB;
  const n = (toNum(arr) + 1) % 16;
  for (let i = 0; i < 4; i++) arr[i] = (n >> (3 - i)) & 1;
  refresh();
}

// Makes the input buttons that fit the current adder
function buildButtons() {
  buttonsEl.innerHTML = "";
  inputBtns = [];
  if (mode < 2) {
    ["A", "B", "C"].slice(0, mode === 0 ? 2 : 3).forEach((n) => {
      inputBtns.push({ name: n, el: SimKit.button(buttonsEl, { label: "", onClick: () => flipInput(n) }) });
    });
    autoBtn = SimKit.button(buttonsEl, {
      label: "Try every row",
      onClick: () => {
        auto = !auto;
        autoStart = performance.now();
        refresh();
      },
    });
  } else {
    [8, 4, 2, 1].forEach((w, i) => inputBtns.push({ which: "A", i, w, el: SimKit.button(buttonsEl, { label: "", onClick: () => flipBit("A", i) }) }));
    [8, 4, 2, 1].forEach((w, i) => inputBtns.push({ which: "B", i, w, el: SimKit.button(buttonsEl, { label: "", onClick: () => flipBit("B", i) }) }));
    SimKit.button(buttonsEl, { label: "Add 1 to A", onClick: () => addOne("A") });
    SimKit.button(buttonsEl, { label: "Add 1 to B", onClick: () => addOne("B") });
  }
}

// Updates button highlights and labels, and records the row being shown
function refresh() {
  if (!modeBtns) return;
  modeBtns.forEach((b, i) => {
    b.className = i === mode ? "primary" : "";
    b.setAttribute("aria-pressed", i === mode ? "true" : "false");
  });
  const nameOf = { A: "A", B: "B", C: "Carry in" };
  inputBtns.forEach((b) => {
    if (b.name) b.el.textContent = `${nameOf[b.name]}: ${ins[b.name] ? "1" : "0"}`;
    else b.el.textContent = `${b.which} ${b.w}s bit: ${(b.which === "A" ? numA : numB)[b.i]}`;
  });
  judge();
  if (mode < 2) {
    found[mode].add(currentRow());
    if (autoBtn) autoBtn.textContent = auto ? "Stop" : "Try every row";
  }
}

// The number the adder on screen is showing
function shown() {
  if (mode === 0) { const r = half(ins.A, ins.B); return r.carry * 2 + r.sum; }
  if (mode === 1) { const r = full(ins.A, ins.B, ins.C); return r.cout * 2 + r.sum; }
  const r = four();
  return r.carries[4] * 16 + toNum(r.sums);
}
// Says what to make, and offers the next thing once it is made
function judge() {
  const line = document.getElementById("goal"), next = document.getElementById("next");
  if (!next) return;
  const want = [2, 3, target][mode];
  const met = !auto && shown() === want;
  const words = `${["Make the half adder show 2.", "Make the full adder show 3.", `Make A + B come to ${target}.`][mode]}${met ? " Done." : ""}`;
  if (line.textContent !== words) line.textContent = words;
  next.textContent = ["On to the full adder", "On to the four-bit adder", "Another number"][mode];
  next.hidden = !met;
}
function nextGoal() {
  if (mode < 2) return setMode(mode + 1);
  const was = target;
  while (target === was || target === shown()) target = 2 + Math.floor(Math.random() * 29);
  refresh();
}

// Fills the readouts under the picture for the current adder
function updateReadouts() {
  const set = (o) => {
    readouts.set("main", o.main);
    readouts.set("a", o.a);
    readouts.set("b", o.b);
    readouts.set("c", o.c);
  };
  if (mode === 0) {
    const r = half(ins.A, ins.B);
    set({ main: "Half adder", a: `A = ${ins.A}, B = ${ins.B}`, b: `Sum = ${r.sum}, Carry = ${r.carry}`, c: `${found[0].size} of 4` });
  } else if (mode === 1) {
    const r = full(ins.A, ins.B, ins.C);
    set({
      main: "Full adder",
      a: `A = ${ins.A}, B = ${ins.B}, Carry in = ${ins.C}`,
      b: `Sum = ${r.sum}, Carry out = ${r.cout}`,
      c: `${found[1].size} of 8`,
    });
  } else {
    const r = four();
    const a = toNum(numA);
    const b = toNum(numB);
    const total = r.carries[4] * 16 + toNum(r.sums);
    set({ main: "Four-bit adder", a: `A = ${numA.join("")} (${a}), B = ${numB.join("")} (${b})`, b: `Sum = ${r.carries[4]}${r.sums.join("")} (${total})`, c: total === a + b ? "yes" : "no" });
  }
}

// The p5 sketch: drawing, clicks and taps, and keys
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let hits = []; // click and tap targets for this frame: { x, y, fn }

  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    p.textFont("Helvetica");

    buttonsEl = document.getElementById("buttons");
    modeBtns = MODES.map((m, i) => SimKit.button(document.getElementById("modes"), { label: m, onClick: () => setMode(i) }));
    readouts = SimKit.readouts(document.getElementById("readouts"), { main: "Adder", a: "Inputs", b: "Outputs", c: "Rows found / checks out" });
    const next = SimKit.button(document.getElementById("goals"), { label: "On to the full adder", primary: true, onClick: nextGoal });
    next.id = "next";
    buildButtons();
    p.windowResized();
    refresh();

    // One pointer listener covers mouse, touch and pen, so a tap never fires twice
    // The canvas scales evenly, so one scale factor converts both x and y to drawing units
    // A click, not a press, so that a finger starting to scroll flips nothing
    stage.addEventListener("click", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      for (const h of hits) if (Math.hypot(x - h.x, y - h.y) < 36) return h.fn();
    });
    // Keys: M changes adder, A/B/C flip inputs, 1 to 8 flip the four-bit adder's bits
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "m") setMode((mode + 1) % 3);
      else if (mode < 2 && (k === "a" || k === "b" || k === "c")) flipInput(k.toUpperCase());
      else if (mode === 2 && k >= "1" && k <= "8") {
        const n = Number(k) - 1;
        flipBit(n < 4 ? "A" : "B", n % 4);
      }
    });
  };

  // Keeps the canvas fitted to its box when the window changes size
  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 400 : 960;
    H = narrow ? [520, 680, 720][mode] : 560;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // Each frame: step auto mode if on, then draw the current adder
  p.draw = () => {
    // In auto mode, move to the next row every 1.3 seconds
    if (auto && mode < 2) {
      const n = rowsOfMode();
      const row = Math.floor((performance.now() - autoStart) / 1300) % n;
      if (row !== currentRow()) {
        if (mode === 0) [ins.A, ins.B] = [row >> 1, row & 1];
        else [ins.A, ins.B, ins.C] = [row >> 2, (row >> 1) & 1, row & 1];
        refresh();
      }
    }
    // Each adder is a different height on a phone
    if (narrow && H !== [520, 680, 720][mode]) p.windowResized();
    // Scale so everything is drawn in W by H units whatever the canvas size
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    // Click targets are rebuilt every frame as the inputs are drawn
    hits = [];
    [narrow ? tallHalf : drawHalf, narrow ? tallFull : drawFull, narrow ? tallFour : drawFour][mode]();
    updateReadouts();
  };

  // ---------- Drawing helpers ----------

  // Yellow for a 1, dim for a 0
  const col = (v) => (v ? Chalk.yellow : Chalk.dim);

  // A wire through a list of points, drawn in the color of its value
  function wire(pts, v) {
    p.stroke(col(v));
    p.strokeWeight(4);
    p.noFill();
    p.beginShape();
    pts.forEach(([x, y]) => p.vertex(x, y));
    p.endShape();
  }
  // A small dot where two wires join
  function dot(x, y, v) {
    p.noStroke();
    p.fill(col(v));
    p.circle(x, y, 12);
  }
  // Draws centered text by default, with simple defaults for size and color
  function text(s, x, y, size, color, align) {
    p.noStroke();
    p.fill(color || Chalk.dim);
    p.textSize(size || 15);
    p.textAlign(align || p.CENTER, p.CENTER);
    p.text(s, x, y);
  }
  // A gate or block drawn as a box, tinted yellow when its output is 1
  function box(x, y, w, h, label, lit) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.fill(lit ? Chalk.yellow : Chalk.board);
    p.rect(x, y, w, h, 10);
    const ink = SimKit.on(lit ? Chalk.yellow : Chalk.board), [first, ...rest] = label.split(" ");
    // A name of three words is wider than its box on a phone, so it takes two lines there
    if (!narrow && SimKit.small(p) && rest.length > 1) {
      text(first, x + w / 2, y + h / 2 - 18, 22, ink);
      text(rest.join(" "), x + w / 2, y + h / 2 + 18, 22, ink);
    } else text(label, x + w / 2, y + h / 2, 22, ink);
  }
  // An input you can click or tap, and a target for it. Green is 1 and pink is 0, like the logic gates sim
  function input(x, y, name, v, fn) {
    p.stroke(v ? Chalk.green : Chalk.pink);
    p.strokeWeight(4);
    p.fill(v ? Chalk.green : Chalk.pink);
    p.circle(x, y, 56);
    text(v, x, y, 26, SimKit.on(v ? Chalk.green : Chalk.pink));
    if (name) text(name, x, y - 42, 17, Chalk.chalk);
    hits.push({ x, y, fn });
  }
  // A lamp showing an output, yellow when it is 1
  function output(x, y, name, v) {
    p.stroke(col(v));
    p.strokeWeight(4);
    p.fill(v ? Chalk.yellow : Chalk.board);
    p.circle(x, y, 56);
    text(v, x, y, 26, v ? SimKit.on(Chalk.yellow) : Chalk.chalk);
    text(name, x, y + 42, 17, Chalk.chalk);
  }

  // ---------- Half adder ----------

  // XOR and AND side by side, sharing the inputs A and B
  function drawHalf() {
    const { A, B } = ins;
    const r = half(A, B);
    // A and B each go to both gates. A joined wire has a dot, a crossing wire has none
    wire([[110, 150], [330, 150]], A);
    wire([[200, 150], [200, 370], [330, 370]], A);
    wire([[110, 410], [330, 410]], B);
    wire([[260, 410], [260, 190], [330, 190]], B);
    dot(200, 150, A);
    dot(260, 410, B);
    wire([[470, 170], [640, 170]], r.sum);
    wire([[470, 390], [640, 390]], r.carry);
    box(330, 120, 140, 100, "XOR", r.sum);
    box(330, 340, 140, 100, "AND", r.carry);
    input(80, 150, "A", A, () => flipInput("A"));
    input(80, 410, "B", B, () => flipInput("B"));
    output(670, 170, "Sum", r.sum);
    output(670, 390, "Carry", r.carry);
    text("XOR gives the digit that stays in this place", 790, 250, 15, Chalk.dim);
    text("AND gives the 1 that moves to the next place", 790, 470, 15, Chalk.dim);
    text(`${A} + ${B} = ${r.carry}${r.sum} in binary`, 480, 520, 20, Chalk.chalk);
  }

  // ---------- Full adder ----------

  // Two half adders and an OR gate
  function drawFull() {
    const { A, B, C } = ins;
    const r = full(A, B, C);
    // Half adder 1 takes A and B. Half adder 2 takes S1 and the carry in. An OR gate joins the two carries
    wire([[100, 110], [170, 110], [170, 140], [240, 140]], A);
    wire([[100, 230], [170, 230], [170, 200], [240, 200]], B);
    wire([[100, 400], [500, 400]], C);
    wire([[380, 140], [440, 140], [440, 340], [500, 340]], r.s1);
    wire([[380, 200], [740, 200]], r.c1);
    wire([[640, 340], [877, 340]], r.sum);
    wire([[640, 400], [700, 400], [700, 240], [740, 240]], r.c2);
    wire([[840, 220], [877, 220]], r.cout);
    box(240, 110, 140, 120, "Half adder 1", r.s1 || r.c1);
    box(500, 310, 140, 120, "Half adder 2", r.sum || r.c2);
    box(740, 170, 100, 100, "OR", r.cout);
    input(70, 110, "A", A, () => flipInput("A"));
    input(70, 230, "B", B, () => flipInput("B"));
    input(70, 400, "Carry in", C, () => flipInput("C"));
    output(905, 220, "Carry out", r.cout);
    output(905, 340, "Sum", r.sum);
    text("S1", 410, 126, 15);
    text("C1", 560, 186, 15);
    text("C2", 672, 414, 15);
    text(`${A} + ${B} + ${C} = ${r.cout}${r.sum} in binary`, 480, 520, 20, Chalk.chalk);
  }

  // ---------- Four-bit adder ----------

  // Four full adders in a row, with each carry passing left to the next place
  function drawFour() {
    const r = four();
    // Columns for the bits, left to right
    const cx = [200, 400, 600, 800]; // columns for bits 3, 2, 1, 0 (the 8s, 4s, 2s, 1s)
    // Place value of each column
    const weights = [8, 4, 2, 1];
    // One full adder per column, with its two input bits and its sum
    for (let k = 0; k < 4; k++) {
      const x = cx[k];
      const i = 3 - k; // bit number counting from the right
      const cin = r.carries[i];
      const cout = r.carries[i + 1];
      const a = numA[k];
      const b = numB[k];
      wire([[x - 35, 90], [x - 35, 150]], a);
      wire([[x + 35, 90], [x + 35, 150]], b);
      wire([[x, 270], [x, 345]], r.sums[k]);
      // The carry goes out of this box on the left and into the next box on its right
      wire([[x - 70, 210], [x - 130, 210]], cout);
      box(x - 70, 150, 140, 120, "Full adder", r.sums[k] || cout);
      input(x - 35, 62, null, a, () => flipBit("A", k));
      input(x + 35, 62, null, b, () => flipBit("B", k));
      text("A", x - 35, 20, 16, Chalk.chalk);
      text("B", x + 35, 20, 16, Chalk.chalk);
      output(x, 375, "", r.sums[k]);
      text(`${weights[k]}s`, x, 465, 16, Chalk.dim);
    }
    // The right-hand box has nothing to carry in, so its carry in is a fixed 0
    wire([[870, 210], [905, 210]], 0);
    p.noStroke();
    p.fill(Chalk.dim);
    p.circle(905, 210, 12);
    text("0", 930, 210, 15);
    // The last carry out becomes a fifth digit, worth 16
    wire([[130, 210], [98, 210]], r.carries[4]);
    output(70, 210, "", r.carries[4]);
    text("16s", 70, 465, 16, Chalk.dim);
    text("carry in", 905, SimKit.small(p) ? 128 : 190, 14);
    // The sum as a decimal sum, for checking
    const total = r.carries[4] * 16 + toNum(r.sums);
    text(`${toNum(numA)} + ${toNum(numB)} = ${total}`, 480, 520, 22, Chalk.chalk);
  }

  // ---------- The same three adders, upright for a phone ----------

  function tallHalf() {
    const { A, B } = ins;
    const r = half(A, B);
    // A reaches both gates along the upper line, B along the lower one
    wire([[75, 88], [75, 210]], A);
    wire([[75, 130], [260, 130], [260, 210]], A);
    wire([[325, 88], [325, 210]], B);
    wire([[325, 170], [135, 170], [135, 210]], B);
    dot(75, 130, A);
    dot(325, 170, B);
    wire([[105, 300], [105, 372]], r.sum);
    wire([[295, 300], [295, 372]], r.carry);
    box(40, 210, 130, 90, "XOR", r.sum);
    box(230, 210, 130, 90, "AND", r.carry);
    input(75, 60, null, A, () => flipInput("A"));
    input(325, 60, null, B, () => flipInput("B"));
    text("A", 30, 60, 20, Chalk.chalk);
    text("B", 370, 60, 20, Chalk.chalk);
    output(105, 400, "Sum", r.sum);
    output(295, 400, "Carry", r.carry);
    text(`${A} + ${B} = ${r.carry}${r.sum} in binary`, 200, 495, 22, Chalk.chalk);
  }

  function tallFull() {
    const { A, B, C } = ins;
    const r = full(A, B, C);
    wire([[80, 98], [80, 170]], A);
    wire([[200, 98], [200, 170]], B);
    wire([[320, 98], [320, 330]], C);
    wire([[200, 250], [200, 330]], r.s1);
    wire([[85, 250], [85, 470]], r.c1);
    wire([[200, 410], [200, 440], [145, 440], [145, 470]], r.c2);
    wire([[300, 410], [300, 575]], r.sum);
    wire([[115, 540], [115, 575]], r.cout);
    box(50, 170, 200, 80, "Half adder 1", r.s1 || r.c1);
    box(150, 330, 200, 80, "Half adder 2", r.sum || r.c2);
    box(55, 470, 120, 70, "OR", r.cout);
    input(80, 70, "A", A, () => flipInput("A"));
    input(200, 70, "B", B, () => flipInput("B"));
    input(320, 70, "Carry in", C, () => flipInput("C"));
    output(115, 598, "Carry out", r.cout);
    output(300, 598, "Sum", r.sum);
    text("S1", 224, 292, 18);
    text("C1", 62, 362, 18);
    text("C2", 172, 428, 18);
    text(`${A} + ${B} + ${C} = ${r.cout}${r.sum} in binary`, 200, 665, 20, Chalk.chalk);
  }

  // The 1s place is at the top, and each carry drops to the place below it
  function tallFour() {
    const r = four();
    text("A", 50, 24, 20, Chalk.chalk);
    text("B", 122, 24, 20, Chalk.chalk);
    text("sum", 356, 24, 20, Chalk.chalk);
    text("carry in 0", 290, 45, 16);
    wire([[230, 35], [230, 65]], 0);
    for (let i = 0; i < 4; i++) {
      const k = 3 - i;
      const y = 110 + i * 130;
      const a = numA[k];
      const b = numB[k];
      const cout = r.carries[i + 1];
      wire([[50, y + 26], [50, y + 38], [170, y + 38]], a);
      wire([[148, y], [170, y]], b);
      wire([[290, y], [330, y]], r.sums[k]);
      wire([[230, y + 50], [230, y + 85]], cout);
      box(170, y - 45, 120, 95, "Full adder", r.sums[k] || cout);
      input(50, y, null, a, () => flipBit("A", k));
      input(122, y, null, b, () => flipBit("B", k));
      output(356, y, "", r.sums[k]);
      text(`${[8, 4, 2, 1][k]}s`, 356, y + 48, 17);
    }
    output(230, 610, "", r.carries[4]);
    text("16s", 285, 610, 17);
    const total = r.carries[4] * 16 + toNum(r.sums);
    text(`${toNum(numA)} + ${toNum(numB)} = ${total}`, 200, 685, 24, Chalk.chalk);
    text("The 1s are on top. On paper they are the right-hand column.", 200, 710, 14);
  }
});
