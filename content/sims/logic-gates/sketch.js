// logic-gates/sketch.js - Logic gates built from switches and a bulb, with a live gate symbol and truth table.
//
// 1 means a closed switch (or a lit bulb). 0 means an open switch (or a dark bulb).
//   AND: two switches in series. The current needs both, so the bulb is lit only for A = 1 and B = 1.
//   OR: two switches in parallel. Either path works, so the bulb is lit unless both are 0.
//   NOT: one switch across the bulb, with a resistor in series with the battery.
//        Closed, the switch is a shortcut and the bulb gets almost no current, so lit = not A.
//
// Nothing here needs dragging: click or tap a switch, press a button, or press a key.

// Drawing size in pixels (the canvas scales to fit the page)
// A phone gets an upright drawing, with the symbol and the table under the circuit
let W = 960;
let H = 560;
let narrow = false;
const GATES = ["AND", "OR", "NOT"];

// The gate's rule: returns 1 (bulb lit) or 0 (dark); NOT ignores b
const OUT = (g, a, b) => (g === "AND" ? a && b : g === "OR" ? a || b : !a) ? 1 : 0;

// Where each switch sits in the picture, per gate (the click and tap targets)
const SPOTS = {
  AND: { A: [210, 130], B: [380, 130] },
  OR: { A: [300, 130], B: [300, 240] },
  NOT: { A: [540, 330] },
};

// Current state: chosen gate, switch values, truth-table rows already seen, and the auto-run clock
let gate = "AND";
let A = 0;
let B = 0;
let visited = new Set();
let auto = false;
let autoStart = 0;
// Page controls, filled in by setup
let readouts, revealAll, gateBtns, abtn, bbtn, autoBtn, ask, sayLit, sayDark;
let told = "";

// Every input row for a gate, in truth-table order
function inputsOf(g) {
  return g === "NOT" ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
}
// Text key for the current switches, matching the table rows ("01" means A = 0, B = 1)
const rowKey = () => (gate === "NOT" ? `${A}` : `${A}${B}`);

// Switches gate and starts the "rows found" count again
function setGate(g) {
  gate = g;
  visited = new Set();
  told = "";
  stopAuto();
  refresh();
}
// Toggles switch A or B (B does nothing for NOT) and stops any auto-run
function flip(which) {
  stopAuto();
  told = "";
  if (which === "A") A = 1 - A;
  else if (gate !== "NOT") B = 1 - B;
  refresh();
}
// Ends the "Try every row" run and resets its button label
function stopAuto() {
  auto = false;
  if (autoBtn) autoBtn.textContent = "Try every row";
}
// Syncs the button highlights and labels with the current gate and switches
function refresh() {
  if (!abtn) return;
  gateBtns.forEach((b, i) => {
    b.className = GATES[i] === gate ? "primary" : "";
    b.setAttribute("aria-pressed", GATES[i] === gate ? "true" : "false");
  });
  abtn.textContent = `Switch A: ${A ? "on (1)" : "off (0)"}`;
  bbtn.textContent = `Switch B: ${B ? "on (1)" : "off (0)"}`;
  bbtn.style.display = gate === "NOT" ? "none" : "";
}

// The p5 sketch, in instance mode
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  // Builds the canvas, buttons, readouts and input handlers
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    p.windowResized();
    p.textFont("Helvetica");

    const buttons = document.getElementById("buttons");
    gateBtns = GATES.map((g) => SimKit.button(buttons, { label: g, onClick: () => setGate(g) }));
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
    const answer = (said) => {
      const lit = OUT(gate, A, B);
      told = `You said ${said ? "lit" : "dark"}. ${said === lit ? "Right." : `It is ${lit ? "lit" : "dark"}.`}`;
      visited.add(rowKey());
    };
    sayLit = SimKit.button(buttons, { label: "I say lit", onClick: () => answer(1) });
    sayDark = SimKit.button(buttons, { label: "I say dark", onClick: () => answer(0) });
    ask = SimKit.checkbox(document.getElementById("controls"), { label: "Let me guess the bulb first" });
    revealAll = SimKit.checkbox(document.getElementById("controls"), { label: "Show the whole truth table now" });
    readouts = SimKit.readouts(document.getElementById("readouts"), { g: "Gate", s: "Switches", l: "Bulb", r: "Rows found" });
    refresh();

    // Click or tap near a switch flips it; one pointer listener covers mouse, touch and pen so a tap never fires twice
    // A click, not a press, so that a finger starting to scroll flips nothing
    stage.addEventListener("click", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      for (const [name, [sx, sy]] of Object.entries(SPOTS[gate])) {
        if (Math.hypot(x - sx, y - sy) < 55) return flip(name);
      }
    });
    // Keyboard: A and B flip the switches, 1 2 3 pick the gate
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") flip("A");
      else if (k === "b") flip("B");
      else if (k === "1") setGate("AND");
      else if (k === "2") setGate("OR");
      else if (k === "3") setGate("NOT");
    });
  };

  // Refits the canvas when the window changes size
  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 650 : 960;
    H = narrow ? 860 : 560;
    SimKit.fit(p, stage, W / H);
  };

  // Runs every frame: step the auto-run, then draw the circuit, symbol, table and readouts
  p.draw = () => {
    // Auto-run moves to the next truth-table row every 1.3 seconds
    if (auto) {
      const rows = inputsOf(gate);
      const [a, b = 0] = rows[Math.floor((p.millis() - autoStart) / 1300) % rows.length];
      if (a !== A || b !== B) {
        A = a;
        B = b;
        refresh();
      }
    }
    // Draw in 960 x 560 units whatever the canvas size
    p.scale(p.width / W);
    SimKit.grid(p, 40);

    // Work out the bulb, note this row as seen, then draw it all
    // With guessing on, a row not yet tried keeps its bulb covered until the learner calls it
    const covered = ask.value() && !visited.has(rowKey()) && !auto;
    const lit = covered ? 0 : OUT(gate, A, B);
    if (!covered) visited.add(rowKey());
    sayLit.style.display = sayDark.style.display = covered ? "" : "none";
    drawCircuit(lit);
    p.push();
    if (narrow) p.translate(-570, 540);
    drawSymbol(lit);
    p.pop();
    p.push();
    if (narrow) p.translate(-340, 370);
    drawTable();
    p.pop();
    if (covered || told) {
      p.noStroke();
      p.fill(Chalk.yellow);
      p.textSize(24);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(covered ? "Lit or dark?" : told, 300, 430);
    }

    // Text readouts under the picture
    readouts.set("g", gate);
    readouts.set("s", gate === "NOT" ? `A = ${A}` : `A = ${A}, B = ${B}`);
    readouts.set("l", covered ? "?" : lit ? "lit (1)" : "dark (0)");
    readouts.set("r", `${visited.size} of ${inputsOf(gate).length}`);
  };

  // ---------- The circuit ----------

  // A wire segment; yellow when current flows through it
  const wire = (x1, y1, x2, y2, live) => {
    p.stroke(live ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(4);
    p.line(x1, y1, x2, y2);
  };

  // Battery on the left edge with its two short wire stubs
  function battery(live) {
    wire(70, 300, 70, 312, live);
    wire(70, 328, 70, 340, live);
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.line(48, 312, 92, 312); // long plate: +
    p.strokeWeight(7);
    p.line(58, 328, 82, 328); // short plate: −
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("battery", 100, 320);
  }

  // Bulb with a glow and a filament when lit
  function bulb(cx, cy, lit) {
    // Glow rings only when lit
    p.noStroke();
    if (lit) {
      p.fill(SimKit.fade(p, Chalk.yellow, 45));
      p.circle(cx, cy, 130);
      p.fill(SimKit.fade(p, Chalk.yellow, 90));
      p.circle(cx, cy, 90);
    }
    // Glass, then the zigzag filament
    p.fill(lit ? Chalk.yellow : Chalk.grid);
    p.stroke(lit ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(3);
    p.circle(cx, cy, 64);
    p.stroke(lit ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(2);
    p.line(cx - 14, cy + 14, cx - 6, cy - 4);
    p.line(cx - 6, cy - 4, cx + 6, cy + 8);
    p.line(cx + 6, cy + 8, cx + 14, cy - 14);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(ask.value() && !visited.has(rowKey()) && !auto ? "?" : lit ? "lit" : "dark", cx + 42, cy);
  }

  // A switch between two pivots 70 px apart, green and flat when closed, pink and tilted when open; vertical turns it a quarter turn
  function sw(cx, cy, on, name, vertical) {
    p.push();
    // Draw around the switch center so rotating is simple
    p.translate(cx, cy);
    if (vertical) p.rotate(p.HALF_PI);
    p.strokeWeight(5);
    p.stroke(on ? Chalk.green : Chalk.pink);
    if (on) p.line(-35, 0, 35, 0);
    else p.line(-35, 0, 25, -30);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(-35, 0, 12);
    p.circle(35, 0, 12);
    p.pop();
    // Label showing the switch's 0 or 1
    p.noStroke();
    p.fill(on ? Chalk.green : Chalk.pink);
    p.textSize(18);
    p.textAlign(vertical ? p.LEFT : p.CENTER, p.CENTER);
    p.text(`${name} = ${on ? 1 : 0}`, vertical ? cx + 36 : cx, vertical ? cy : cy + 40);
  }

  // Zigzag resistor between two x positions on one row
  function resistor(x1, x2, y) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.noFill();
    const n = 6;
    const dx = (x2 - x1) / n;
    p.beginShape();
    p.vertex(x1, y);
    for (let i = 0; i < n; i++) p.vertex(x1 + dx * (i + 0.5), y + (i % 2 ? 12 : -12));
    p.vertex(x2, y);
    p.endShape();
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text("resistor", (x1 + x2) / 2, y - 18);
  }

  // Draws the wiring for the chosen gate; a wire is yellow only where current really flows
  function drawCircuit(lit) {
    p.noFill();
    if (gate === "AND") {
      // Both switches sit in the one loop, one after the other.
      wire(70, 300, 70, 130, lit);
      wire(70, 130, 175, 130, lit);
      wire(245, 130, 345, 130, lit);
      wire(415, 130, 560, 130, lit);
      wire(560, 130, 560, 298, lit);
      wire(560, 362, 560, 500, lit);
      wire(560, 500, 70, 500, lit);
      wire(70, 500, 70, 340, lit);
      sw(210, 130, A, "A", false);
      sw(380, 130, B, "B", false);
      bulb(560, 330, lit);
      note("in series: the current has to get through both");
    } else if (gate === "OR") {
      // Two paths side by side. Either one can carry the current.
      wire(70, 300, 70, 130, lit);
      wire(70, 130, 170, 130, lit);
      wire(170, 130, 265, 130, lit && A);
      wire(335, 130, 430, 130, lit && A);
      wire(170, 130, 170, 240, lit && B);
      wire(170, 240, 265, 240, lit && B);
      wire(335, 240, 430, 240, lit && B);
      wire(430, 240, 430, 130, lit && B);
      wire(430, 130, 560, 130, lit);
      wire(560, 130, 560, 298, lit);
      wire(560, 362, 560, 500, lit);
      wire(560, 500, 70, 500, lit);
      wire(70, 500, 70, 340, lit);
      sw(300, 130, A, "A", false);
      sw(300, 240, B, "B", false);
      bulb(560, 330, lit);
      note("in parallel: either path will do");
    } else {
      // The bulb and the switch are two paths; a closed switch is the easy one, so the bulb goes dark
      wire(70, 300, 70, 130, lit || A);
      wire(70, 130, 170, 130, lit || A);
      wire(250, 130, 400, 130, lit || A);
      wire(400, 130, 400, 298, lit);
      wire(400, 362, 400, 500, lit);
      wire(400, 130, 540, 130, A);
      wire(540, 130, 540, 295, A);
      wire(540, 365, 540, 500, A);
      wire(540, 500, 70, 500, lit || A);
      wire(70, 500, 70, 340, lit || A);
      resistor(170, 250, 130);
      // Junction dots where the two paths split and rejoin
      p.noStroke();
      p.fill(Chalk.chalk);
      p.circle(400, 130, 12);
      p.circle(400, 500, 12);
      sw(540, 330, A, "A", true);
      bulb(400, 330, lit);
      note(A ? "switch closed: current takes the shortcut" : "switch open: current has to go through the bulb");
    }
    // In NOT the battery drives current through the shortcut even when the bulb is dark
    battery(lit || (gate === "NOT" && A));
  }

  // One-line explanation under the circuit
  function note(text) {
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(15);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(text, 100, 535);
  }

  // ---------- The gate symbol ----------

  // Draws the standard AND, OR or NOT symbol with its input and output lines
  function drawSymbol(lit) {
    const x0 = 740;
    const y0 = 50;
    const w = 90;
    const h = 80;
    const mid = y0 + h / 2;
    const two = gate !== "NOT";
    const ins = two ? [y0 + h * 0.25, y0 + h * 0.75] : [mid];
    const vals = two ? [A, B] : [A];
    const inset = gate === "OR" ? 14 : 0;

    // Input lines turn yellow for 1, with their A / B labels
    p.strokeWeight(4);
    ins.forEach((y, i) => {
      p.stroke(vals[i] ? Chalk.yellow : Chalk.chalk);
      p.line(x0 - 50, y, x0 + inset, y);
      p.noStroke();
      p.fill(Chalk.dim);
      p.textSize(15);
      p.textAlign(p.RIGHT, p.CENTER);
      p.text(two ? "AB"[i] : "A", x0 - 56, y);
    });

    // Gate body, tinted yellow when the output is 1
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.fill(lit ? Chalk.yellow : Chalk.chalk);
    p.beginShape();
    if (gate === "AND") {
      p.vertex(x0, y0);
      p.vertex(x0 + w / 2, y0);
      for (let t = -90; t <= 90; t += 10) p.vertex(x0 + w / 2 + (w / 2) * Math.cos((t * Math.PI) / 180), mid + (h / 2) * Math.sin((t * Math.PI) / 180));
      p.vertex(x0 + w / 2, y0 + h);
      p.vertex(x0, y0 + h);
    } else if (gate === "OR") {
      p.vertex(x0, y0);
      p.bezierVertex(x0 + w * 0.5, y0, x0 + w * 0.85, y0 + h * 0.2, x0 + w, mid);
      p.bezierVertex(x0 + w * 0.85, y0 + h * 0.8, x0 + w * 0.5, y0 + h, x0, y0 + h);
      p.bezierVertex(x0 + w * 0.3, y0 + h * 0.7, x0 + w * 0.3, y0 + h * 0.3, x0, y0);
    } else {
      p.vertex(x0, y0);
      p.vertex(x0 + w - 10, mid);
      p.vertex(x0, y0 + h);
    }
    p.endShape(p.CLOSE);

    // NOT adds a small bubble at the tip, then every gate gets an output line and labels
    let outX = x0 + w;
    if (gate === "NOT") {
      p.fill(lit ? Chalk.yellow : Chalk.board);
      p.circle(x0 + w - 4, mid, 12);
      outX = x0 + w + 2;
    }
    p.stroke(lit ? Chalk.yellow : Chalk.chalk);
    p.line(outX, mid, outX + 50, mid);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(15);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("Q", outX + 56, mid);
    p.textAlign(p.CENTER, p.TOP);
    p.text(`${gate} gate`, x0 + w / 2, y0 + h + 12);
  }

  // ---------- The truth table ----------

  // Draws the truth table; unseen outputs show "?" until found or revealed
  function drawTable() {
    const rows = inputsOf(gate);
    const two = gate !== "NOT";
    const x0 = 700;
    const y0 = 215;
    const rh = 46;
    const cols = two ? [730, 800, 880] : [760, 860];
    const heads = two ? ["A", "B", "Q"] : ["A", "Q"];

    // Column headings and divider lines
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(20);
    p.textAlign(p.CENTER, p.CENTER);
    heads.forEach((h, i) => p.text(h, cols[i], y0));
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x0, y0 + 22, 930, y0 + 22);
    if (two) p.line(842, y0 - 14, 842, y0 + 22 + rows.length * rh);
    else p.line(810, y0 - 14, 810, y0 + 22 + rows.length * rh);

    // One row per input combination, highlighting the current one
    rows.forEach((r, i) => {
      const y = y0 + 22 + rh * (i + 0.5);
      const key = r.join("");
      const here = key === rowKey();
      if (here) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 45));
        p.rect(x0, y - rh / 2, 230, rh, 6);
      }
      const q = OUT(gate, r[0], r[1] || 0);
      const show = revealAll.value() || visited.has(key);
      p.noStroke();
      p.textSize(24);
      p.fill(Chalk.chalk);
      r.forEach((v, k) => p.text(v, cols[k], y));
      p.fill(show ? (q ? Chalk.yellow : Chalk.dim) : Chalk.pink);
      p.text(show ? q : "?", cols[cols.length - 1], y);
    });

    // Caption under the table
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.LEFT, p.TOP);
    p.text(SimKit.small(p) ? "Fill in each ?" : "Q is the bulb. Try each row to fill in the ?", x0, y0 + 22 + rows.length * rh + 14);
  }
});
