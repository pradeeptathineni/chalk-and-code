// transistor-switch/sketch.js - Transistor switches build the NOT, NAND and AND gates.
//
// A transistor is drawn as a switch that an input controls.
//   n-type: closed (ON) when its gate input is 1.   Used to connect the output to ground (0).
//   p-type: closed (ON) when its gate input is 0.   Used to connect the output to the supply (1).
//
// The circuits:
//   ONE:  supply -> lamp -> n-type -> ground.  The lamp lights when A = 1.
//   NOT:  p-type (A) above the output, n-type (A) below it.
//   NAND: two p-types in parallel above the output, two n-types in series below it.
//   AND:  the NAND circuit, then a NOT circuit that flips its output (X).
//
// In NOT, NAND and AND, exactly one of "a path up to the supply" and "a path down to ground"
// is closed for every input row. That is why no current flows steadily, and why Q is never floating.
//
// Nothing here needs dragging: click or tap a transistor, press a button, or press a key.

// Canvas size in drawing units (the canvas is scaled to fit the page)
const W = 960;
const H = 560;
const MODES = ["One transistor", "NOT", "NAND", "AND"];
const NAMES = ["ONE", "NOT", "NAND", "AND"];

// Shared state: chosen circuit, the two inputs, and which truth table rows were tried
let mode = 1;
let A = 0;
let B = 0;
let visited = new Set();
let auto = false;
let autoStart = 0;
let readouts, modeBtns, abtn, bbtn, autoBtn;
let hits = []; // click targets, rebuilt every frame

// NAND and AND have two inputs; ONE and NOT have one
const twoInputs = () => mode >= 2;

// Key for the current input row, matching the keys of the truth table rows
const rowKey = () => (twoInputs() ? `${A}${B}` : `${A}`);

// All input rows of the current circuit, in truth table order
function rowsOf() {
  return twoInputs() ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]];
}

// The output Q for any input row, used for the table and to check the circuit drawing
function outFor(a, b) {
  if (mode === 0) return a;
  if (mode === 1) return 1 - a;
  const nand = a && b ? 0 : 1;
  return mode === 2 ? nand : 1 - nand;
}

// Switches circuit and starts the truth table fresh, since its rows change
function setMode(m) {
  mode = m;
  visited = new Set();
  stopAuto();
  refresh();
}

// Toggles input A or B (B only exists in the two-input circuits)
function flip(which) {
  stopAuto();
  if (which === "A") A = 1 - A;
  else if (which === "B" && twoInputs()) B = 1 - B;
  refresh();
}

// Ends the "Try every row" tour so a manual change is not overwritten
function stopAuto() {
  auto = false;
  if (autoBtn) autoBtn.textContent = "Try every row";
}

// Updates button labels and highlights to match the current state
function refresh() {
  if (!abtn) return;
  modeBtns.forEach((b, i) => {
    b.className = i === mode ? "primary" : "";
    b.setAttribute("aria-pressed", i === mode ? "true" : "false");
  });
  abtn.textContent = `Input A: ${A ? "1" : "0"}`;
  bbtn.textContent = `Input B: ${B ? "1" : "0"}`;
  bbtn.style.display = twoInputs() ? "" : "none";
}

new p5((p) => {
  let stage;
  let onNow = []; // names of the transistors that are ON this frame

  // Builds the canvas, buttons, readouts and the click and key handlers
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    const buttons = document.getElementById("buttons");
    modeBtns = MODES.map((m, i) => SimKit.button(buttons, { label: m, onClick: () => setMode(i) }));
    abtn = SimKit.button(buttons, { label: "", onClick: () => flip("A") });
    bbtn = SimKit.button(buttons, { label: "", onClick: () => flip("B") });
    autoBtn = SimKit.button(buttons, {
      label: "Try every row",
      onClick: () => {
        auto = !auto;
        autoStart = p.millis();
        autoBtn.textContent = auto ? "Stop" : "Try every row";
      },
    });
    readouts = SimKit.readouts(document.getElementById("readouts"), { m: "Circuit", i: "Inputs", t: "Transistors ON", q: "Output Q", r: "Rows found" });
    refresh();

    // One pointer listener covers mouse, touch and pen, so a tap never fires twice
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      // Convert the click from screen pixels to drawing units
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * H) / r.height;
      for (const h of hits) {
        if (Math.abs(x - h.x) < 50 && Math.abs(y - h.y) < 50) return flip(h.input);
      }
    });

    // A and B flip the inputs; 1 to 4 pick the circuit
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") flip("A");
      else if (k === "b") flip("B");
      else if (k >= "1" && k <= "4") setMode(Number(k) - 1);
    });
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  // Draws one frame: steps the auto tour, then the circuit, truth table and readouts
  p.draw = () => {
    // "Try every row" moves to the next input row every 1.5 seconds
    if (auto) {
      const rows = rowsOf();
      const [a, b = 0] = rows[Math.floor((p.millis() - autoStart) / 1500) % rows.length];
      if (a !== A || b !== B) {
        A = a;
        B = b;
        refresh();
      }
    }
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    hits = [];
    onNow = [];

    // Mark this row as tried, then draw the chosen circuit
    const q = outFor(A, B);
    visited.add(rowKey());
    if (mode === 0) drawOne();
    else if (mode === 1) drawNot(q);
    else if (mode === 2) drawNand(q);
    else drawAnd(q);
    rails();
    drawTable(q);

    // Text readouts under the canvas
    readouts.set("m", NAMES[mode]);
    readouts.set("i", twoInputs() ? `A = ${A}, B = ${B}` : `A = ${A}`);
    readouts.set("t", onNow.length ? onNow.join(", ") : "none");
    readouts.set("q", mode === 0 ? (q ? "lamp lit (1)" : "lamp dark (0)") : `${q}`);
    readouts.set("r", `${visited.size} of ${rowsOf().length}`);
  };

  // ---------- Drawing helpers ----------

  // Wire color: 1 = joined to the supply (yellow), 0 = joined to ground (blue), null = joined to neither
  const col = (level) => (level === 1 ? Chalk.yellow : level === 0 ? Chalk.blue : Chalk.dim);

  // Draws a wire colored by what it is connected to
  const wire = (x1, y1, x2, y2, level) => {
    p.stroke(col(level));
    p.strokeWeight(4);
    p.line(x1, y1, x2, y2);
  };

  // Draws a junction dot where wires meet
  const dot = (x, y) => {
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(x, y, 12);
  };

  // Draws the supply rail on top and the ground rail at the bottom
  function rails() {
    p.stroke(Chalk.yellow);
    p.strokeWeight(6);
    p.line(40, 60, 700, 60);
    p.stroke(Chalk.blue);
    p.line(40, 510, 700, 510);
    p.noStroke();
    p.textSize(15);
    p.textAlign(p.LEFT, p.BOTTOM);
    p.fill(Chalk.yellow);
    p.text("supply (1)", 44, 54);
    p.textAlign(p.LEFT, p.TOP);
    p.fill(Chalk.blue);
    p.text("ground (0)", 44, 518);
  }

  // Draws one transistor centered at (cx, cy), 80 px tall, as a switch that is closed when ON.
  // Green means ON, pink means OFF. Returns true if it is ON.
  function tr(cx, cy, kind, name, gv) {
    const on = kind === "n" ? gv === 1 : gv === 0;
    if (on) onNow.push(`${kind}(${name})`);
    // Only the real inputs A and B can be clicked to flip
    if (name === "A" || name === "B") hits.push({ x: cx, y: cy, input: name });

    // The box and the switch: a solid line when closed, a gap when open
    p.noFill();
    p.stroke(on ? Chalk.green : Chalk.pink);
    p.strokeWeight(3);
    p.rect(cx - 36, cy - 40, 72, 80, 10);
    p.strokeWeight(5);
    if (on) p.line(cx, cy - 26, cx, cy + 26);
    else {
      p.line(cx, cy - 26, cx, cy - 6);
      p.line(cx, cy + 6, cx, cy + 26);
    }

    // The two connection points of the switch
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(cx, cy - 26, 10);
    p.circle(cx, cy + 26, 10);

    // The label: type, gate input value and ON or OFF
    p.fill(on ? Chalk.green : Chalk.pink);
    p.textSize(13);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`${kind}-type`, cx + 44, cy - 14);
    p.text(`gate ${name} = ${gv}`, cx + 44, cy + 2);
    p.text(on ? "ON" : "OFF", cx + 44, cy + 18);
    return on;
  }

  // Draws the one-line explanation at the bottom of the canvas
  function note(text) {
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(text, 44, 540);
  }

  // Draws the output Q as a bulb that glows when Q = 1
  function qBulb(x, y, q) {
    p.noStroke();
    if (q) {
      p.fill(242, 212, 107, 60);
      p.circle(x, y, 80);
    }
    p.fill(q ? Chalk.yellow : "#2a3b33");
    p.stroke(q ? Chalk.yellow : Chalk.blue);
    p.strokeWeight(3);
    p.circle(x, y, 44);
    p.noStroke();
    p.fill(q ? "#3a3000" : Chalk.chalk);
    p.textSize(18);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(q, x, y);
    p.fill(Chalk.dim);
    p.textSize(14);
    p.text("Q", x, y + 38);
  }

  // ---------- The four circuits ----------

  // One n-type transistor switching a lamp on and off
  function drawOne() {
    // Supply -> lamp -> n-type -> ground. The lamp is lit while current can flow
    const lit = A === 1;
    const lv = lit ? 1 : null;
    wire(300, 60, 300, 170, lv);

    // The lamp, with a glow when lit
    p.noStroke();
    if (lit) {
      p.fill(242, 212, 107, 50);
      p.circle(300, 200, 110);
    }
    p.fill(lit ? Chalk.yellow : "#2a3b33");
    p.stroke(lit ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(3);
    p.circle(300, 200, 60);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(lit ? "lamp: lit" : "lamp: dark", 340, 200);

    // The switch below the lamp, then the path to ground
    wire(300, 230, 300, 340, lit ? 0 : null);
    const on = tr(300, 380, "n", "A", A);
    wire(300, 420, 300, 510, on ? 0 : null);
    note(on ? "A = 1: the n-type is a closed switch, so current flows through the lamp to ground." : "A = 0: the n-type is an open switch, so no current flows.");
  }

  // NOT gate: a p-type pulls Q up to the supply, an n-type pulls it down to ground
  function drawNot(q) {
    const x = 300;
    const pOn = tr(x, 170, "p", "A", A);
    const nOn = tr(x, 400, "n", "A", A);
    wire(x, 60, x, 130, 1);
    wire(x, 210, x, 285, pOn ? q : null);
    wire(x, 285, x, 360, nOn ? q : null);
    wire(x, 440, x, 510, nOn ? 0 : null);
    wire(x, 285, 540, 285, q);
    dot(x, 285);
    qBulb(580, 285, q);
    note(pOn ? "A = 0: the p-type connects Q up to the supply, so Q = 1." : "A = 1: the n-type connects Q down to ground, so Q = 0.");
  }

  // Draws the NAND circuit with its output node at y = 285 and returns the output level.
  // pxA and pxB are the columns of the two p-types; nx is the column of the n-type stack.
  function nandBlock(pxA, pxB, nx) {
    const p1 = tr(pxA, 170, "p", "A", A);
    const p2 = tr(pxB, 170, "p", "B", B);
    // Either p-type ON pulls Q up. If neither is ON, both inputs are 1 and both n-types are ON
    const q = p1 || p2 ? 1 : 0;
    const n1 = tr(nx, 345, "n", "A", A);
    const n2 = tr(nx, 450, "n", "B", B);

    // The parallel p-types hanging from the supply, joined at the output node
    wire(pxA, 60, pxA, 130, 1);
    wire(pxB, 60, pxB, 130, 1);
    wire(pxA, 210, pxA, 285, p1 ? 1 : null);
    wire(pxB, 210, pxB, 285, p2 ? 1 : null);
    wire(pxA, 285, pxB, 285, q);

    // The series n-types down to ground
    wire(nx, 285, nx, 305, n1 ? q : null);
    // The point between the two n-types is ground if the lower one is ON, else it follows Q through the upper one
    const mid = n2 ? 0 : n1 ? q : null;
    wire(nx, 385, nx, 410, mid);
    wire(nx, 490, nx, 510, n2 ? 0 : null);
    dot(nx, 285);
    return q;
  }

  // NAND gate on its own, with the output bulb on the right
  function drawNand(q) {
    nandBlock(180, 400, 290);
    wire(400, 285, 540, 285, q);
    qBulb(580, 285, q);
    note(q ? "A path up to the supply is closed, so Q = 1. The series n-types are not both ON." : "Both n-types are ON, so Q is joined to ground. Both p-types are OFF.");
  }

  // AND gate: a NAND stage makes X, then a NOT stage flips X into Q
  function drawAnd(q) {
    const x = nandBlock(100, 270, 190);

    // The wire carrying X from stage 1 to stage 2, with its label
    wire(270, 285, 330, 285, x);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`X = ${x}`, 334, 270);
    p.fill(Chalk.dim);
    p.textSize(13);
    p.text("X goes to both gates", 334, 300);
    p.text("of the NOT stage", 334, 316);

    // Stage 2: the NOT circuit, driven by X instead of an input
    const nx = 520;
    const pOn = tr(nx, 170, "p", "X", x);
    const nOn = tr(nx, 400, "n", "X", x);
    wire(nx, 60, nx, 130, 1);
    wire(nx, 210, nx, 285, pOn ? q : null);
    wire(nx, 285, nx, 360, nOn ? q : null);
    wire(nx, 440, nx, 510, nOn ? 0 : null);
    wire(nx, 285, 620, 285, q);
    dot(nx, 285);
    qBulb(650, 285, q);
    note("Stage 1 (left) is NAND and makes X. Stage 2 (right) is NOT and flips X into Q.");
  }

  // ---------- The truth table ----------

  // Draws the truth table on the right. Each output stays a "?" until its row has been tried
  function drawTable(q) {
    const rows = rowsOf();
    const two = twoInputs();
    const x0 = 735;
    const y0 = 90;
    const rh = 44;
    const cols = two ? [770, 835, 905] : [790, 890];
    const heads = two ? ["A", "B", "Q"] : mode === 0 ? ["A", "lamp"] : ["A", "Q"];

    // Column headings, a line under them and a divider before the output column
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(19);
    p.textAlign(p.CENTER, p.CENTER);
    heads.forEach((h, i) => p.text(h, cols[i], y0));
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x0, y0 + 22, 945, y0 + 22);
    const bar = two ? 868 : 840;
    p.line(bar, y0 - 14, bar, y0 + 22 + rows.length * rh);

    // One line per row; the current row is highlighted
    rows.forEach((r, i) => {
      const y = y0 + 22 + rh * (i + 0.5);
      const key = r.join("");
      if (key === rowKey()) {
        p.noStroke();
        p.fill(242, 212, 107, 45);
        p.rect(x0, y - rh / 2, 210, rh, 6);
      }
      const v = outFor(r[0], r[1] || 0);
      const show = visited.has(key);
      p.noStroke();
      p.textSize(23);
      p.fill(Chalk.chalk);
      r.forEach((val, k) => p.text(val, cols[k], y));
      p.fill(show ? (v ? Chalk.yellow : Chalk.blue) : Chalk.pink);
      p.text(show ? v : "?", cols[cols.length - 1], y);
    });

    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.LEFT, p.TOP);
    p.text("Try each row to fill in the ?", x0, y0 + 22 + rows.length * rh + 14);
  }
});
