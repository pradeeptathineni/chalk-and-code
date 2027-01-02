// truth-table-explorer/sketch.js - Five logic gates with two or three inputs and one output, shown as a switch diagram and a truth table.
//
// Every input and the output is 1 or 0. For n inputs the table has 2^n rows.
//   AND:  1 only when every input is 1.
//   OR:   1 when at least one input is 1.
//   NAND: the opposite of AND (a circle after an AND shape means "flip it").
//   NOR:  the opposite of OR.
//   XOR:  1 when an odd number of inputs are 1 (for two inputs: exactly one).
//
// "Mystery gate" hides which gate is on the board. The gate buttons then guess it, and the page counts the flips used.
//
// Nothing here needs dragging: click or tap a switch or a table row, press a button, or press a key.

// Canvas size and the gate names, in the order of keys 1 to 5
const W = 960;
const H = 560;
const GATES = ["AND", "OR", "NAND", "NOR", "XOR"];
// One plain-words rule per gate, shown under the drawing
const WORDS = {
  AND: "1 only when every input is 1",
  OR: "1 when at least one input is 1",
  NAND: "the opposite of AND: 0 only when every input is 1",
  NOR: "the opposite of OR: 1 only when every input is 0",
  XOR: "1 when an odd number of inputs are 1",
};

// Output of gate g for an array of 0s and 1s, with each rule written out by hand
function out(g, bits) {
  const ones = bits.reduce((s, v) => s + v, 0);
  const n = bits.length;
  if (g === "AND") return ones === n ? 1 : 0;
  if (g === "OR") return ones >= 1 ? 1 : 0;
  if (g === "NAND") return ones === n ? 0 : 1;
  if (g === "NOR") return ones >= 1 ? 0 : 1;
  return ones % 2; // XOR
}

// Current state: chosen gate, input count, input values, rows already seen and the auto-play timer
let gate = "AND";
let n = 2; // number of inputs, 2 or 3
let bits = [0, 0, 0];
let visited = new Set();
let mystery = false, flips = 0, mysteryBtn;
let auto = false;
let autoStart = 0;
// Page controls, filled in by setup
let readouts, revealAll, gateBtns, inBtns, nBtn, autoBtn;

// Helpers for table rows: row i in counting order (A is the leftmost bit), the row count, and the row the switches show now
const rowBits = (i) => Array.from({ length: n }, (_, k) => (i >> (n - 1 - k)) & 1);
const rowCount = () => 1 << n;
const currentRow = () => bits.slice(0, n).reduce((s, v) => s * 2 + v, 0);

// Choosing a gate or input count starts the table over, so every row has to be found again
const say = (text) => {
  const line = document.getElementById("say");
  if (line) line.textContent = text;
};
function startMystery() {
  mystery = true;
  flips = 0;
  gate = GATES[Math.floor(Math.random() * GATES.length)];
  visited = new Set();
  bits = [0, 0, 0];
  stopAuto();
  say("Which gate is it? Flip as few switches as you can, then press its name.");
  refresh();
}
function setGate(g) {
  if (mystery) {
    if (g !== gate) return say(`Not ${g}. Check it against the rows you have found.`);
    mystery = false;
    // A right name can still be a lucky one: say which other gates would have fitted the rows seen
    const fits = GATES.filter((other) => other !== g && [...visited].every((i) => out(other, rowBits(i)) === out(g, rowBits(i))));
    say(`Yes, ${g}: named after ${flips} flip${flips === 1 ? "" : "s"}.${fits.length ? ` Lucky, though: ${fits.join(" and ")} fitted the rows you had seen too.` : " Your rows ruled out every other gate."}`);
    return refresh();
  }
  say("");
  gate = g;
  visited = new Set();
  stopAuto();
  refresh();
}
function setN(k) {
  n = k;
  visited = new Set();
  stopAuto();
  refresh();
}
// Flips one switch; a switch beyond the current input count does nothing
function flip(k) {
  if (k >= n) return;
  stopAuto();
  if (mystery) flips++;
  bits[k] = 1 - bits[k];
  refresh();
}
// Sets all switches to match table row i
function setRow(i) {
  stopAuto();
  // In the mystery a row costs as many flips as the switches it changes
  if (mystery) flips += rowBits(i).filter((v, k) => v !== bits[k]).length;
  rowBits(i).forEach((v, k) => (bits[k] = v));
  refresh();
}
// Stops the "Try every row" tour and resets its button label
function stopAuto() {
  auto = false;
  if (autoBtn) autoBtn.textContent = "Try every row";
}
// Updates button labels, highlight and visibility to match the current state
function refresh() {
  if (!nBtn) return;
  gateBtns.forEach((b, i) => {
    const on = !mystery && GATES[i] === gate;
    b.className = on ? "primary" : "";
    b.setAttribute("aria-pressed", String(on));
  });
  inBtns.forEach((b, k) => {
    b.textContent = `Input ${"ABC"[k]}: ${bits[k] ? "on (1)" : "off (0)"}`;
    b.style.display = k < n ? "" : "none";
  });
  nBtn.textContent = n === 2 ? "Use three inputs" : "Use two inputs";
  // The tour and the whole table would give the answer away
  autoBtn.disabled = mystery;
  revealAll.input.disabled = mystery;
  mysteryBtn.setAttribute("aria-pressed", String(mystery));
}

// The p5 sketch
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  // Builds the canvas, buttons, readouts and the click and key handlers
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");

    // Buttons: gates, one per input, input count, auto tour
    const buttons = document.getElementById("buttons");
    gateBtns = GATES.map((g) => SimKit.button(buttons, { label: g, onClick: () => setGate(g) }));
    inBtns = [0, 1, 2].map((k) => SimKit.button(buttons, { label: "", onClick: () => flip(k) }));
    nBtn = SimKit.button(buttons, { label: "", onClick: () => setN(n === 2 ? 3 : 2) });
    autoBtn = SimKit.button(buttons, {
      label: "Try every row",
      onClick: () => {
        auto = !auto;
        autoStart = p.millis();
        autoBtn.textContent = auto ? "Stop" : "Try every row";
      },
    });
    mysteryBtn = SimKit.button(buttons, { label: "Mystery gate", onClick: startMystery });
    revealAll = SimKit.checkbox(document.getElementById("controls"), { label: "Show the whole truth table now" });
    readouts = SimKit.readouts(document.getElementById("readouts"), { g: "Gate", s: "Inputs", q: "Output Q", r: "Rows found" });
    refresh();

    // One pointer listener covers mouse, touch and pen, so a tap never fires twice
    // A click on a switch flips it; a click on a table row sets the switches to that row
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      for (let k = 0; k < n; k++) {
        const [sx, sy] = inputSpot(k);
        if (Math.hypot(x - sx, y - sy) < 40) return flip(k);
      }
      const t = tableGeom();
      if (x > t.x0 && x < t.x0 + 250 && y > t.y0 + 22) {
        const i = Math.floor((y - t.y0 - 22) / t.rh);
        if (i >= 0 && i < rowCount()) setRow(i);
      }
    });
    // Keys: A B C flip inputs, I changes input count, 1 to 5 pick a gate
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") flip(0);
      else if (k === "b") flip(1);
      else if (k === "c") flip(2);
      else if (k === "i") setN(n === 2 ? 3 : 2);
      else if (k >= "1" && k <= "5") setGate(GATES[Number(k) - 1]);
    });
  };

  // Keeps the canvas fitted to its box
  p.windowResized = () => SimKit.fit(p, stage, W / H);

  // Each frame: step the auto tour, redraw everything and update the readouts
  p.draw = () => {
    // The tour moves to the next row every 1.3 seconds
    if (auto) {
      const i = Math.floor((p.millis() - autoStart) / 1300) % rowCount();
      if (i !== currentRow()) {
        rowBits(i).forEach((v, k) => (bits[k] = v));
        refresh();
      }
    }
    p.scale(p.width / W);
    SimKit.grid(p, 40);

    // Compute the output, remember this row as found, then draw
    const q = out(gate, bits.slice(0, n));
    visited.add(currentRow());
    drawInputs();
    drawGate(q);
    drawBulb(q);
    drawTable();

    // Readouts under the drawing
    readouts.set("g", mystery ? `hidden, ${flips} flips` : gate);
    readouts.set("s", bits.slice(0, n).map((v, k) => `${"ABC"[k]} = ${v}`).join(", "));
    readouts.set("q", q ? "lit (1)" : "dark (0)");
    readouts.set("r", `${visited.size} of ${rowCount()}`);
  };

  // ---------- Layout ----------

  // Gate box, input switch spots and table position; inputs are spread evenly down the gate's back edge
  const gx = 330; // gate left edge
  const gy = 120; // gate top
  const gw = 130;
  const gh = 220;
  const inputY = (k) => gy + gh * ((k + 0.5) / n);
  const inputSpot = (k) => [70, inputY(k)];
  const tableGeom = () => ({ x0: 640, y0: 70, rh: n === 3 ? 48 : 70 });

  // Draws each switch (closed when 1, open when 0), its label and its wire into the gate
  function drawInputs() {
    for (let k = 0; k < n; k++) {
      const [sx, sy] = inputSpot(k);
      const on = bits[k];
      // Closed switch is a flat line; open switch tilts up
      p.strokeWeight(5);
      p.stroke(on ? Chalk.green : Chalk.pink);
      if (on) p.line(sx - 30, sy, sx + 30, sy);
      else p.line(sx - 30, sy, sx + 22, sy - 26);
      p.noStroke();
      p.fill(Chalk.chalk);
      p.circle(sx - 30, sy, 12);
      p.circle(sx + 30, sy, 12);
      p.fill(on ? Chalk.green : Chalk.pink);
      p.textSize(20);
      p.textAlign(p.CENTER, p.CENTER);
      // Beside the switch on a phone, above its wire: below it, a third input leaves no room
      if (SimKit.small(p)) p.text(`${"ABC"[k]} = ${on}`, sx + 100, sy - 22);
      else p.text(`${"ABC"[k]} = ${on}`, sx, sy + 44);
      // Wire is yellow when the input is 1
      p.stroke(on ? Chalk.yellow : Chalk.chalk);
      p.strokeWeight(4);
      p.line(sx + 30, sy, gx + (gate === "XOR" && !mystery ? 8 : 0), sy);
    }
  }

  // Draws the gate shape, its output bubble and wire, and its name and rule
  function drawGate(q) {
    const mid = gy + gh / 2;
    if (mystery) {
      p.stroke(Chalk.chalk);
      p.strokeWeight(4);
      p.fill(q ? Chalk.yellow : Chalk.board);
      p.rect(gx, gy, gw, gh, 16);
      p.line(gx + gw, mid, 585, mid);
      p.noStroke();
      p.fill(q ? Chalk.board : Chalk.chalk);
      p.textSize(64);
      p.textAlign(p.CENTER, p.CENTER);
      p.text("?", gx + gw / 2, mid);
      return;
    }
    const orLike = gate === "OR" || gate === "NOR" || gate === "XOR";
    const bubble = gate === "NAND" || gate === "NOR";
    // AND and NAND share a round-front shape; OR, NOR and XOR share a pointed one
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.fill(q ? Chalk.yellow : Chalk.chalk);
    p.beginShape();
    if (!orLike) {
      // AND shape: flat back, round front
      p.vertex(gx, gy);
      p.vertex(gx + gw / 2, gy);
      for (let t = -90; t <= 90; t += 10) p.vertex(gx + gw / 2 + (gw / 2) * Math.cos((t * Math.PI) / 180), mid + (gh / 2) * Math.sin((t * Math.PI) / 180));
      p.vertex(gx + gw / 2, gy + gh);
      p.vertex(gx, gy + gh);
    } else {
      // OR shape: curved back, pointed front
      p.vertex(gx, gy);
      p.bezierVertex(gx + gw * 0.5, gy, gx + gw * 0.85, gy + gh * 0.2, gx + gw, mid);
      p.bezierVertex(gx + gw * 0.85, gy + gh * 0.8, gx + gw * 0.5, gy + gh, gx, gy + gh);
      p.bezierVertex(gx + gw * 0.3, gy + gh * 0.7, gx + gw * 0.3, gy + gh * 0.3, gx, gy);
    }
    p.endShape(p.CLOSE);
    if (gate === "XOR") {
      // XOR has a second curved line behind the back
      p.noFill();
      p.stroke(Chalk.chalk);
      p.beginShape();
      p.vertex(gx - 14, gy);
      p.bezierVertex(gx + gw * 0.3 - 14, gy + gh * 0.3, gx + gw * 0.3 - 14, gy + gh * 0.7, gx - 14, gy + gh);
      p.endShape();
    }
    // NAND and NOR add a small circle at the output meaning "flip it"
    let outX = gx + gw;
    if (bubble) {
      p.stroke(Chalk.chalk);
      p.fill(q ? Chalk.yellow : Chalk.board);
      p.circle(outX + 8, mid, 16);
      outX += 16;
    }
    // Output wire and the gate's labels
    p.stroke(q ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(4);
    p.line(outX, mid, 585, mid);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(16);
    p.textAlign(p.CENTER, p.TOP);
    p.text(`${gate} gate`, gx + gw / 2, gy + gh + 14);
    p.textSize(14);
    // Across the top on a phone, clear of the bulb
    if (SimKit.small(p)) {
      p.textAlign(p.LEFT, p.TOP);
      p.text(WORDS[gate], 20, 12);
    } else p.text(WORDS[gate], gx - 60, gy + gh + 40, 280, 50);
  }

  // Draws the output bulb, lit when Q is 1
  function drawBulb(q) {
    const cx = 560;
    const cy = 460;
    // The bulb sits below the output wire so the table and the picture agree
    p.stroke(q ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(4);
    p.line(585, gy + gh / 2, 585, cy - 32);
    p.noStroke();
    if (q) {
      p.fill(SimKit.fade(p, Chalk.yellow, 45));
      p.circle(585, cy, 110);
    }
    p.fill(q ? Chalk.yellow : Chalk.grid);
    p.stroke(q ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(3);
    p.circle(585, cy, 56);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(14);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(q ? "Q = 1, bulb lit" : "Q = 0, bulb dark", 585, cy + 44);
  }

  // Draws the truth table; unfound rows show ? until found or revealed
  function drawTable() {
    const { x0, y0, rh } = tableGeom();
    const cols = n === 3 ? [x0 + 35, x0 + 90, x0 + 145, x0 + 220] : [x0 + 45, x0 + 105, x0 + 190];
    const heads = n === 3 ? ["A", "B", "C", "Q"] : ["A", "B", "Q"];
    // Column headings and the lines under and beside them
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(20);
    p.textAlign(p.CENTER, p.CENTER);
    heads.forEach((h, i) => p.text(h, cols[i], y0));
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x0, y0 + 22, x0 + 250, y0 + 22);
    const sepX = n === 3 ? x0 + 185 : x0 + 150;
    p.line(sepX, y0 - 14, sepX, y0 + 22 + rowCount() * rh);

    // One line per row, highlighting the row the switches show now
    for (let i = 0; i < rowCount(); i++) {
      const y = y0 + 22 + rh * (i + 0.5);
      if (i === currentRow()) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 45));
        p.rect(x0, y - rh / 2, 250, rh, 6);
      }
      const r = rowBits(i);
      const q = out(gate, r);
      const show = (!mystery && revealAll.value()) || visited.has(i);
      p.noStroke();
      p.textSize(n === 3 ? 22 : 26);
      p.fill(Chalk.chalk);
      r.forEach((v, k) => p.text(v, cols[k], y));
      p.fill(show ? (q ? Chalk.yellow : Chalk.dim) : Chalk.pink);
      p.text(show ? q : "?", cols[cols.length - 1], y);
    }
  }
});
