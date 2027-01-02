// transistor-switch/sketch.js - Show how transistor switches control a lamp and form NOT, NAND, and AND gates.
//
// In this ideal model, a closed switch conducts. An n-type closes at 1 and a p-type at 0.
// Each logic gate connects its output to exactly one rail for every input combination.
// The lamp circuit needs a complete path from supply to ground to light up.


// Canvas size in drawing units (the canvas is scaled to fit the page)
const W = 960;
const H = 560;

// Keep button labels and short readout names in the same order as keys 1 through 4
const MODES = ["One transistor", "NOT", "NAND", "AND", "Build it"];
const NAMES = ["ONE", "NOT", "NAND", "AND", "YOURS"];
// Build it: what the learner has put in the upper and lower places between the supply and ground
const PLACES = ["", "p", "n"];
let built = ["", ""];

// Shared state: chosen circuit, the two inputs, and which truth table rows were tried
let mode = 1;
let A = 0;
let B = 0;
let visited = new Set();

// Measure tour time from the moment the learner starts it
let auto = false;
let autoStart = 0;

// Keep the controls and switch positions handy for input changes
let readouts, modeBtns, abtn, bbtn, autoBtn;
let hits = []; // click targets, rebuilt every frame
let placeBtns = [];


// NAND and AND have two inputs; ONE and NOT have one
const twoInputs = () => mode === 2 || mode === 3;
// Whether the part in a place of the built circuit conducts
const closed = (kind, a) => (kind === "n" ? a === 1 : kind === "p" ? a === 0 : false);


// Key for the current input row, matching the keys of the truth table rows
const rowKey = () => (twoInputs() ? `${A}${B}` : `${A}`);


// All input rows of the current circuit, in truth table order
function rowsOf() {
  return twoInputs() ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]];
}


// Use the same output for the diagram, readouts, and truth table
function outFor(a, b) {
  if (mode === 0) return a;
  if (mode === 4) {
    const up = closed(built[0], a), down = closed(built[1], a);
    return up && down ? "short" : up ? 1 : down ? 0 : "float";
  }
  if (mode === 1) return 1 - a;

  // Only two high inputs make NAND low, and AND reverses that result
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
  if (which === "B" && !twoInputs()) return;
  stopAuto();
  if (which === "A") A = 1 - A;
  else if (which === "B") B = 1 - B;
  refresh();
}


// Puts the next kind of part in a place of the built circuit
function swap(i) {
  built[i] = PLACES[(PLACES.indexOf(built[i]) + 1) % PLACES.length];
  visited = new Set();
  stopAuto();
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
  placeBtns.forEach((b, i) => {
    b.style.display = mode === 4 ? "" : "none";
    b.textContent = `${i ? "Lower" : "Upper"} place: ${built[i] ? `${built[i]}-type` : "empty"}`;
  });

  // Give keyboard and screen reader users the same selection as the highlighted button
  modeBtns.forEach((b, i) => {
    b.className = i === mode ? "primary" : "";
    b.setAttribute("aria-pressed", i === mode ? "true" : "false");
  });

  // Hide B when only A controls the circuit
  abtn.textContent = `Input A: ${A ? "1" : "0"}`;
  bbtn.textContent = `Input B: ${B ? "1" : "0"}`;
  bbtn.style.display = twoInputs() ? "" : "none";
}


// Keep the drawing tools inside this sketch so they share the same canvas
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  // Rebuild the list of closed switches as each frame is drawn
  let stage;
  let onNow = [];


  // Builds the canvas, buttons, readouts and the click and key handlers
  p.setup = () => {
    // Fit the whole diagram without changing its proportions
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    // Buttons give every circuit and input a keyboard and tap target
    const buttons = document.getElementById("buttons");
    modeBtns = MODES.map((m, i) => SimKit.button(buttons, { label: m, onClick: () => setMode(i) }));
    abtn = SimKit.button(buttons, { label: "", onClick: () => flip("A") });
    bbtn = SimKit.button(buttons, { label: "", onClick: () => flip("B") });
    placeBtns = [0, 1].map((i) => SimKit.button(buttons, { label: "", onClick: () => swap(i) }));

    // Start each tour at the first row or stop on the current one
    autoBtn = SimKit.button(buttons, {
      label: "Try every row",
      onClick: () => {
        auto = !auto;
        autoStart = p.millis();
        autoBtn.textContent = auto ? "Stop" : "Try every row";
      },
    });

    // Summarize the drawing in text below the canvas
    readouts = SimKit.readouts(document.getElementById("readouts"), { m: "Circuit", i: "Inputs", t: "Transistors ON", q: "Output Q", r: "Rows found" });
    refresh();

    // One pointer listener covers mouse, touch and pen, so a tap never fires twice
    stage.addEventListener("pointerdown", (e) => {
      // Measure the canvas itself so margins around it do not shift the targets
      const r = c.elt.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * H) / r.height;

      const near = (h) => Math.abs(x - h.x) < 50 && Math.abs(y - h.y) < 50;
      const empty = hits.find((h) => h.place !== undefined && near(h));
      if (empty) return swap(empty.place);
      // Allow a little space around each switch for fingertips
      for (const h of hits) {
        if (Math.abs(x - h.x) < 50 && Math.abs(y - h.y) < 50) return flip(h.input);
      }
    });

    // A and B flip the inputs; 1 to 5 pick the circuit
    document.addEventListener("keydown", (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") flip("A");
      else if (k === "b") flip("B");
      else if (k >= "1" && k <= "5") setMode(Number(k) - 1);
    });
  };


  // Keep the circuit and table visible when the screen changes size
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

    // Match the drawing coordinates to the same canvas bounds used for taps
    p.scale(p.width / W, p.height / H);
    SimKit.grid(p, 40);
    hits = [];
    onNow = [];

    // Mark this row as tried, then draw the chosen circuit
    const q = outFor(A, B);
    visited.add(rowKey());
    if (mode === 0) drawOne();
    else if (mode === 1) drawNot(q);
    else if (mode === 2) drawNand(q);
    else if (mode === 3) drawAnd(q);
    else drawBuild(q);
    rails();
    drawTable();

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

    // Label both levels so the colors have a visible key
    p.noStroke();
    p.textSize(15);
    p.textAlign(p.LEFT, p.BOTTOM);
    p.fill(Chalk.yellow);
    p.text("supply (1)", 44, 54);
    p.fill(Chalk.blue);
    // Above its line on a phone, where the note below needs the room
    if (SimKit.small(p)) {
      p.textAlign(p.RIGHT, p.BOTTOM);
      p.text("ground (0)", 700, 504);
    } else {
      p.textAlign(p.LEFT, p.TOP);
      p.text("ground (0)", 44, 515);
    }
  }


  // Draw the switch and report whether its gate value closes it
  function tr(cx, cy, kind, name, gv) {
    const on = kind === "n" ? gv === 1 : gv === 0;
    if (on) onNow.push(`${kind}(${name})`);

    // X comes from NAND, so only A and B can be changed directly
    if (name === "A" || name === "B") hits.push({ x: cx, y: cy, input: name });

    // The box and the switch: a solid line when closed, a gap when open
    p.noFill();
    p.stroke(on ? Chalk.green : Chalk.pink);
    p.strokeWeight(3);
    p.rect(cx - 36, cy - 40, 72, 80, 10);

    // Join both contacts to the outside wires so only an open switch has a gap
    p.strokeWeight(5);
    p.line(cx, cy - 40, cx, cy - 26);
    p.line(cx, cy + 26, cx, cy + 40);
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
    const small = SimKit.small(p), line = small ? 34 : 16;
    p.text(`${kind}-type`, cx + 44, cy + 2 - line);
    p.text(small ? `${name} = ${gv}` : `gate ${name} = ${gv}`, cx + 44, cy + 2);
    p.text(on ? "ON" : "OFF", cx + 44, cy + 2 + line);
    return on;
  }


  // Draws the one-line explanation at the bottom of the canvas, in fewer words on a phone
  function note(text, short = text) {
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(SimKit.small(p) ? short : text, 44, 540);
  }


  // Draws the output Q as a bulb that glows when Q = 1
  function qBulb(x, y, q) {
    p.noStroke();
    if (q) {
      p.fill(SimKit.fade(p, Chalk.yellow, 60));
      p.circle(x, y, 80);
    }

    // Print the bit inside the bulb so the result is readable without color
    p.fill(q ? Chalk.yellow : Chalk.grid);
    p.stroke(q ? Chalk.yellow : Chalk.blue);
    p.strokeWeight(3);
    p.circle(x, y, 44);
    p.noStroke();
    p.fill(q ? Chalk.board : Chalk.chalk);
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
    wire(300, 60, 300, 170, 1);

    // The lamp, with a glow when lit
    p.noStroke();
    if (lit) {
      p.fill(SimKit.fade(p, Chalk.yellow, 50));
      p.circle(300, 200, 110);
    }
    p.fill(lit ? Chalk.yellow : Chalk.grid);
    p.stroke(lit ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(3);
    p.circle(300, 200, 60);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(lit ? "lamp: lit" : "lamp: dark", 340, 200);

    // With the switch open, no current flows, so both lamp terminals sit at supply voltage
    wire(300, 230, 300, 340, lit ? 0 : 1);
    const on = tr(300, 380, "n", "A", A);
    wire(300, 420, 300, 510, 0);
    if (on) note("A = 1: the n-type is a closed switch, so current flows through the lamp to ground.", "A = 1: the n-type is closed, so current flows.");
    else note("A = 0: the n-type is an open switch, so no current flows.");
  }


  // NOT gate: a p-type pulls Q up to the supply, an n-type pulls it down to ground
  function drawNot(q) {
    const x = 300;
    const pOn = tr(x, 170, "p", "A", A);
    tr(x, 400, "n", "A", A);

    // Both inner contacts share Q, even on the open switch
    wire(x, 60, x, 130, 1);
    wire(x, 210, x, 285, q);
    wire(x, 285, x, 360, q);
    wire(x, 440, x, 510, 0);
    wire(x, 285, 558, 285, q);
    dot(x, 285);
    qBulb(580, 285, q);
    note(pOn ? "A = 0: the p-type connects Q up to the supply, so Q = 1." : "A = 1: the n-type connects Q down to ground, so Q = 0.");
  }

  // Draws the NAND circuit with its output node at y = 285 and returns the output level.
  // pxA and pxB are the columns of the two p-types; nx is the column of the n-type stack.
  function nandBlock(pxA, pxB, nx) {
    const p1 = tr(pxA, 170, "p", "A", A);
    const p2 = tr(pxB, 170, "p", "B", B);

    // Either p-type can pull the NAND output high. In the AND circuit this output is X
    const q = p1 || p2 ? 1 : 0;

    // Both n-types must close to connect the output to ground
    const n1 = tr(nx, 345, "n", "A", A);
    const n2 = tr(nx, 450, "n", "B", B);

    // The parallel p-types hanging from the supply, joined at the output node
    wire(pxA, 60, pxA, 130, 1);
    wire(pxB, 60, pxB, 130, 1);
    wire(pxA, 210, pxA, 285, q);
    wire(pxB, 210, pxB, 285, q);
    wire(pxA, 285, pxB, 285, q);

    // The middle wire reaches ground through B or the output through A
    // When both switches are open it floats, so neither rail sets its voltage
    wire(nx, 285, nx, 305, q);
    const mid = n2 ? 0 : n1 ? q : null;
    wire(nx, 385, nx, 410, mid);
    wire(nx, 490, nx, 510, 0);
    dot(nx, 285);
    return q;
  }


  // NAND gate on its own, with the output bulb on the right
  function drawNand(q) {
    nandBlock(180, 400, 290);

    // Show the NAND result directly because there is no second stage
    wire(400, 285, 558, 285, q);
    qBulb(580, 285, q);
    if (q) note("A path up to the supply is closed, so Q = 1. The series n-types are not both ON.", "A path up to the supply is closed, so Q = 1.");
    else note("Both n-types are ON, so Q is joined to ground. Both p-types are OFF.", "Both n-types are ON, so Q is joined to ground.");
  }


  // AND gate: a NAND stage makes X, then a NOT stage flips X into Q
  function drawAnd(q) {
    const small = SimKit.small(p), x = small ? nandBlock(76, 264, 170) : nandBlock(100, 270, 190);

    // The wire carrying X from stage 1 to stage 2, with its label
    wire(small ? 264 : 270, 285, 450, 285, x);
    wire(450, 170, 450, 400, x);
    wire(450, 170, 484, 170, x);
    wire(450, 400, 484, 400, x);
    dot(450, 285);

    // Label the shared input separately from the final output
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`X = ${x}`, 334, 270);
    p.fill(Chalk.dim);
    p.textSize(13);
    // The note below says it on a phone
    if (!small) {
      p.text("X goes to both gates", 318, 300);
      p.text("of the NOT stage", 334, 316);
    }

    // Stage 2: the NOT circuit, driven by X instead of an input
    const nx = 520;
    tr(nx, 170, "p", "X", x);
    tr(nx, 400, "n", "X", x);

    // The second stage has its own output Q between the two switches
    wire(nx, 60, nx, 130, 1);
    wire(nx, 210, nx, 285, q);
    wire(nx, 285, nx, 360, q);
    wire(nx, 440, nx, 510, 0);
    wire(nx, 285, 628, 285, q);
    dot(nx, 285);
    qBulb(650, 285, q);
    note("Stage 1 (left) is NAND and makes X. Stage 2 (right) is NOT and flips X into Q.", "Left: NAND makes X. Right: NOT flips X into Q.");
  }

  // Two empty places. A tap puts a p-type, an n-type, or nothing in each, and Q shows what that does
  function drawBuild(q) {
    const x = 300;
    const level = q === 1 || q === 0 ? q : null;
    [170, 400].forEach((cy, i) => {
      if (built[i]) tr(x, cy, built[i], "A", A);
      else {
        p.noFill();
        p.stroke(Chalk.dim);
        p.strokeWeight(2);
        p.rect(x - 36, cy - 40, 72, 80, 10);
        p.noStroke();
        p.fill(Chalk.dim);
        p.textSize(15);
        p.textAlign(p.CENTER, p.CENTER);
        p.text("tap", x, cy);
      }
      hits.push({ x, y: cy, place: i });
    });
    wire(x, 60, x, 130, 1);
    wire(x, 210, x, 360, level);
    wire(x, 440, x, 510, 0);
    wire(x, 285, 558, 285, level);
    dot(x, 285);
    if (level === null) {
      p.noFill();
      p.stroke(q === "short" ? Chalk.pink : Chalk.dim);
      p.strokeWeight(3);
      p.circle(580, 285, 44);
      p.noStroke();
      p.fill(q === "short" ? Chalk.pink : Chalk.dim);
      p.textSize(18);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(q === "short" ? "!" : "?", 580, 285);
    } else qBulb(580, 285, q);
    const inverts = outFor(0, 0) === 1 && outFor(1, 0) === 0;
    if (inverts) note("You built a NOT gate: Q is the opposite of A for both inputs.", "You built a NOT gate.");
    else if (q === "short") note("Both are ON: the supply is joined straight to ground. That is a short circuit.", "Both ON: a short circuit.");
    else if (q === "float") note("Nothing joins Q to either rail. It floats, and could read as anything.", "Q floats: joined to nothing.");
    else note("Make Q the opposite of A. Tap a place to change its part, then try A.", "Make Q the opposite of A.");
  }

  // ---------- The truth table ----------


  // Draws the truth table on the right. Each output stays a "?" until its row has been tried
  function drawTable() {
    // Leave room for B only in the two-input circuits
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
        p.fill(SimKit.fade(p, Chalk.yellow, 45));
        p.rect(x0, y - rh / 2, 210, rh, 6);
      }

      // Show the input bits immediately and reveal the output once the row is tried
      const v = outFor(r[0], r[1] || 0);
      const show = visited.has(key);
      p.noStroke();
      p.textSize(23);
      p.fill(Chalk.chalk);
      r.forEach((val, k) => p.text(val, cols[k], y));
      p.fill(show && typeof v === "number" ? (v ? Chalk.yellow : Chalk.blue) : Chalk.pink);
      p.text(show ? v : "?", cols[cols.length - 1], y);
    });

    // Keep the hint below the last row in either table size
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.LEFT, p.TOP);
    p.text(SimKit.small(p) ? "Fill in each ?" : "Try each row to fill in the ?", x0, y0 + 22 + rows.length * rh + 14);
  }
});
