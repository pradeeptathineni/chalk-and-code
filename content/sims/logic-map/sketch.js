// logic-map/sketch.js - Draws a truth table turning into a circuit, two circuits compared row by row, and the map.
//
// Three views, picked with the buttons or the page address:
//   ?mode=table  set a table's outputs; each row that is 1 gets its own AND gate, and one OR joins them (default)
//   ?mode=rules  two circuits side by side; test rows to see whether they are the same circuit
//   ?mode=map    the table laid out as a map; circle blocks of 1s to make the circuit smaller
// ?table=vote (or chime, one, fan, corners, checker) chooses the table to start from.
// The logic is in rules.js. Nothing here needs dragging: tap a cell, press a button, or use the keys.

// Canvas size in drawing units. One upright layout serves every screen, as a lesson page gives the
// simulation a narrow column even on a desktop.
const W = 540;
// Each view is as tall as what it draws: a table of 8 rows, a pair's rows, or the map with its list of circles
function heightNow() {
  if (view === "table") return TV.top + M.rowsOf(n) * TV.step - 8;
  if (view === "rules") return RV.top + M.rowsOf(rule.inputs) * RV.step + 6;
  return MV.y + M.mapShape(n).rows * MV.cell + 76 + (n === 4 ? 6 : 4) * 32;
}
// Table view: input columns, the output column, then the gates
const TV = { top: 76, step: 56, ins: [36, 76, 116, 156], q: 208, and: 336, or: 440, lamp: 506 };
// Map view: where the grid starts and the size of a cell
const MV = { x: 122, y: 112, cell: 100 };
// Rules view: the row of headings and the rows under it
const RV = { top: 168, step: 46, ins: [50, 100, 150], left: 258, right: 366, mark: 468 };

const M = LogicMap;
const VIEWS = ["table", "rules", "map"];
const TITLES = {
  table: "From a table to a circuit",
  rules: "Same circuit, or not?",
  map: "The map that shrinks a circuit",
};
const HINTS = {
  table: "Tap an output to flip it. Each row that is 1 gets its own AND gate; a bar over a letter means it goes in through a NOT. Tap a row's inputs to send them through the circuit.",
  rules: "Two circuits. Choose a pair, then tap a row to test it. <b>T</b> tests every row.",
  map: "Tap 1s to pick them, then press <b>Circle the picked cells</b>. A circle is a rectangle of 1, 2, 4, 8 or 16 cells, all 1s, and may wrap around an edge. Keys: arrows, <b>Space</b> picks, <b>Enter</b> circles.",
};
const START = { table: "vote", map: "vote" };

// State shared by the buttons and the drawing
let view = "table";
let n = 3; // inputs in the table and map views
let outputs = [...M.TABLES.vote.outputs];
let tableName = "vote"; // which starting table is loaded, or "" once it is changed by hand
let row = 0; // the inputs now, as a row number
let picked = new Set(); // map cells picked for the next circle, as row numbers
let circles = []; // terms circled so far on the map
let said = ""; // why the last circle was refused
let editing = false; // map view: taps change the table and don't pick
let cursor = { y: 0, x: 0 }; // keyboard position on the map
let rule = M.RULES[0];
let tested = new Set(); // rules view: rows tested so far
let readouts, viewBtns, startBtns, inputBtns, btns, pairPick;

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
const gateWords = (g) => (g.all ? `${[g.not && `${g.not} NOT`, g.and && `${g.and} AND`, g.or && `${g.or} OR`].filter(Boolean).join(", ")}: ${plural(g.all, "gate")}` : "no gates, only a wire");

function load(key) {
  const t = M.TABLES[key] || M.TABLES.vote;
  tableName = M.TABLES[key] ? key : "vote";
  // The table view draws one AND gate beside each row, so it keeps to three inputs
  if (view === "table" && t.inputs > 3) return load("vote");
  n = t.inputs;
  outputs = [...t.outputs];
  clearWork();
}
function clearWork() {
  row = Math.min(row, M.rowsOf(n) - 1);
  picked = new Set();
  circles = [];
  said = "";
  cursor = { y: 0, x: 0 };
  refresh();
}
function setView(v) {
  view = VIEWS.includes(v) ? v : "table";
  const box = document.getElementById("readouts");
  box.textContent = "";
  const labels = {
    table: { one: "Inputs now", two: "Circuit", three: "Gates", what: "What is happening" },
    rules: { one: "Left", two: "Right", three: "Rows tested", what: "What the table shows" },
    map: { one: "Your circuit", two: "Gates", three: "Read off the table", what: "What is happening" },
  };
  readouts = SimKit.readouts(box, labels[view]);
  if (view === "table" && n > 3) load("vote");
  if (view === "rules") tested = new Set();
  row = 0;
  clearWork();
}
function setRow(r) {
  used.add("input");
  row = r;
  if (view === "rules") tested.add(r);
  refresh();
}
function flipInput(i) {
  const count = view === "rules" ? rule.inputs : n;
  setRow(row ^ (1 << (count - 1 - i)));
}
function flipOutput(r) {
  used.add("table");
  outputs[r] = outputs[r] ? 0 : 1;
  tableName = "";
  picked = new Set();
  circles = [];
  said = "";
  refresh();
}
function setInputs(count) {
  if (count === n) return;
  n = count;
  outputs = Array(M.rowsOf(n)).fill(0);
  tableName = "";
  row = 0;
  clearWork();
}
function pick(r) {
  if (editing) return flipOutput(r);
  if (picked.has(r)) picked.delete(r);
  else picked.add(r);
  said = "";
  refresh();
}
function circle() {
  used.add("map");
  const verdict = M.judgeBlock([...picked], outputs, n);
  if (!verdict.ok) said = verdict.why;
  else if (circles.some((t) => t.join() === verdict.term.join())) said = "That circle is already drawn.";
  else {
    circles.push(verdict.term);
    picked = new Set();
    said = "";
  }
  refresh();
}
function undo() {
  used.add("map");
  circles.pop();
  said = "";
  refresh();
}
function setRule(id) {
  rule = M.RULES.find((r) => r.id === id) || M.RULES[0];
  tested = new Set();
  row = 0;
  refresh();
}
function testAll() {
  for (let r = 0; r < M.rowsOf(rule.inputs); r++) tested.add(r);
  refresh();
}

// Each view opens with its one action. The other buttons arrive once it has been used
const used = new Set();
// Brings the buttons, the hint and the readouts in line with the state
function refresh() {
  if (!btns) return;
  window.dispatchEvent(new Event("logic-map-view"));
  document.getElementById("hint").innerHTML = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const rules = view === "rules";
  const count = rules ? rule.inputs : n;
  inputBtns.forEach((btn, i) => {
    btn.style.display = i < count && view !== "map" ? "" : "none";
    const on = M.bitOf(row, i, count);
    btn.textContent = `${M.NAMES[i]}: ${on}`;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.getElementById("starts").style.display = rules ? "none" : "";
  Object.entries(startBtns).forEach(([key, btn]) => {
    btn.style.display = view === "table" && M.TABLES[key].inputs > 3 ? "none" : "";
    btn.className = key === tableName ? "primary" : "";
    btn.setAttribute("aria-pressed", key === tableName ? "true" : "false");
  });
  pairPick.parentElement.style.display = rules ? "" : "none";
  btns.all.style.display = rules && tested.size ? "" : "none";
  btns.flip.style.display = view === "table" && used.has("input") ? "" : "none";
  const more = used.has(view === "map" ? "map" : "table");
  btns.size.style.display = !rules && more ? "" : "none";
  if (!more && view === "table") document.getElementById("starts").style.display = "none";
  btns.size.textContent = view === "table" ? `Inputs: ${n} (change to ${n === 2 ? 3 : 2})` : `Inputs: ${n} (change to ${n === 3 ? 4 : 3})`;
  btns.circle.style.display = view === "map" ? "" : "none";
  for (const key of ["undo", "edit"]) btns[key].style.display = view === "map" && more ? "" : "none";
  btns.edit.textContent = `Change the table: ${editing ? "on" : "off"}`;
  btns.edit.setAttribute("aria-pressed", editing ? "true" : "false");
  btns.again.style.display = !rules && more ? "" : "none";

  if (view === "table") {
    const terms = M.termsOfTable(outputs, n);
    const q = outputs[row];
    readouts.set("one", `${M.rowText(row, n)}, so Q is ${q}`);
    readouts.set("two", `Q = ${M.circuitText(terms)}`);
    readouts.set("three", gateWords(M.gatesOf(terms)));
    readouts.set(
      "what",
      !terms.length
        ? "No row is 1, so no AND gate is needed. Q is tied to 0."
        : q
          ? `Row ${M.rowText(row, n)} is a 1 row. Its own AND gate (${M.termText(M.termOfRow(row, n))}) gives 1${terms.length > 1 ? ", and the OR passes it on. Every other AND gives 0." : ". It is the only AND, so it feeds Q and no OR is needed."}`
          : `Row ${M.rowText(row, n)} is a 0 row. No AND gate was made for it, so ${terms.length > 1 ? "every AND gives 0" : "the one AND gives 0"} and Q is 0.`,
    );
  } else if (rules) {
    const rows = M.rowsOf(rule.inputs);
    const breaks = M.ruleBreaks(rule).filter((r) => tested.has(r));
    readouts.set("one", rule.left);
    readouts.set("two", rule.right);
    readouts.set("three", `${tested.size} of ${rows}`);
    readouts.set(
      "what",
      breaks.length
        ? `They differ in row ${breaks.map((r) => M.rowText(r, rule.inputs)).join(" and row ")}. One row that differs is enough: these are not the same circuit.`
        : tested.size === rows
          ? `The same in all ${rows} rows. These are the same circuit, so either can stand in for the other.`
          : tested.size
            ? "The same so far. It takes every row to say yes."
            : "Predict first: the same in every row, or not? Then test.",
    );
  } else {
    const j = M.judgeMap(circles, outputs, n);
    readouts.set("one", circles.length ? `Q = ${M.circuitText(circles)}` : "no circles yet");
    readouts.set("two", circles.length ? gateWords(j.gates) : "–");
    readouts.set("three", gateWords(M.gatesOf(M.termsOfTable(outputs, n))));
    readouts.set("what", editing ? "Tap a cell to flip it between 0 and 1. Turn this off to circle." : said || j.say);
  }
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    p.resizeCanvas(w, Math.round((w * heightNow()) / W));
  };
  window.addEventListener("logic-map-view", () => stage && fit());

  // The map's cell under a point in drawing units, or null
  function mapCell(x, y) {
    const { rows, cols } = M.mapShape(n);
    const [cx, cy] = [Math.floor((x - MV.x) / MV.cell), Math.floor((y - MV.y) / MV.cell)];
    return cx >= 0 && cx < cols && cy >= 0 && cy < rows ? { y: cy, x: cx } : null;
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, heightNow());
    c.parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [
      SimKit.button(views, { label: "Table to circuit", onClick: () => setView("table") }),
      SimKit.button(views, { label: "Same or not", onClick: () => setView("rules") }),
      SimKit.button(views, { label: "The map", onClick: () => setView("map") }),
    ];
    startBtns = {};
    for (const [key, t] of Object.entries(M.TABLES)) startBtns[key] = SimKit.button(document.getElementById("starts"), { label: t.name, onClick: () => load(key) });
    inputBtns = M.NAMES.map((_, i) => SimKit.button(document.getElementById("inputs"), { label: "", onClick: () => flipInput(i) }));
    const rowOf = document.getElementById("buttons");
    // The pairs of circuits, as a list to choose from
    const label = document.createElement("label");
    label.className = "check";
    label.append("Pair: ");
    pairPick = document.createElement("select");
    for (const r of M.RULES) pairPick.add(new Option(r.name, r.id));
    pairPick.addEventListener("change", () => setRule(pairPick.value));
    label.append(pairPick);
    rowOf.append(label);
    btns = {
      all: SimKit.button(rowOf, { label: "Test every row (T)", onClick: testAll }),
      flip: SimKit.button(rowOf, { label: "Flip this row's output (F)", onClick: () => flipOutput(row) }),
      circle: SimKit.button(rowOf, { label: "Circle the picked cells", primary: true, onClick: circle }),
      undo: SimKit.button(rowOf, { label: "Undo last circle (U)", onClick: undo }),
      edit: SimKit.button(rowOf, {
        label: "",
        onClick: () => {
          editing = !editing;
          picked = new Set();
          refresh();
        },
      }),
      size: SimKit.button(rowOf, { label: "", onClick: () => setInputs(view === "table" ? (n === 2 ? 3 : 2) : n === 3 ? 4 : 3) }),
      again: SimKit.button(rowOf, { label: "Start over (S)", onClick: () => (tableName ? load(tableName) : clearWork()) }),
    };
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    view = VIEWS.includes(wanted) ? wanted : "table";
    const first = asked.get("table");
    if (M.TABLES[first]) {
      n = M.TABLES[first].inputs;
      outputs = [...M.TABLES[first].outputs];
      tableName = first;
    }
    if (M.RULES.some((r) => r.id === asked.get("pair"))) {
      rule = M.RULES.find((r) => r.id === asked.get("pair"));
      pairPick.value = rule.id;
    }
    setView(view);

    // One pointer listener covers mouse, touch and pen
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      if (view === "map") {
        const cell = mapCell(x, y);
        if (cell) {
          cursor = cell;
          pick(M.rowAt(cell.y, cell.x, n));
        }
        return;
      }
      const [top, step, count] = view === "table" ? [TV.top, TV.step, n] : [RV.top, RV.step, rule.inputs];
      const at = Math.floor((y - top + step / 2) / step);
      if (at < 0 || at >= M.rowsOf(count)) return;
      if (view === "table" && Math.abs(x - TV.q) < 30) flipOutput(at);
      else if (view === "rules" || x < TV.q - 30) setRow(at);
    });
    stage.addEventListener("keydown", (e) => {
      const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (moves[e.key]) {
        e.preventDefault();
        const [dy, dx] = moves[e.key];
        if (view === "map") {
          const { rows, cols } = M.mapShape(n);
          cursor = { y: (cursor.y + dy + rows) % rows, x: (cursor.x + dx + cols) % cols };
          refresh();
        } else if (dy) {
          const rows = M.rowsOf(view === "rules" ? rule.inputs : n);
          setRow((row + dy + rows) % rows);
        }
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (view === "map") e.key === " " ? pick(M.rowAt(cursor.y, cursor.x, n)) : circle();
        else if (view === "table") flipOutput(row);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "t" && view === "rules") testAll();
      else if (k === "f" && view === "table") flipOutput(row);
      else if (k === "u" && view === "map") undo();
      else if (k === "s" && view !== "rules") tableName ? load(tableName) : clearWork();
    });
    new ResizeObserver(fit).observe(stage);
  };

  // A 0 or 1 in a box. lit fills the box
  function cell(x, y, value, color, w, h, lit) {
    p.stroke(color);
    p.strokeWeight(2);
    p.fill(lit ? SimKit.fade(p, color, 80) : SimKit.fade(p, color, 0));
    p.rect(x - w / 2, y - h / 2, w, h, 6);
    p.noStroke();
    p.fill(lit ? Chalk.chalk : color);
    p.textSize(Math.min(26, h * 0.62));
    p.textAlign(p.CENTER, p.CENTER);
    p.text(value, x, y + 1);
  }
  // A term as letters, a bar over each letter that goes through a NOT. Drawn centered on x
  function barred(term, x, y, size, color) {
    const letters = [];
    term.forEach((want, i) => want !== null && letters.push({ name: M.NAMES[i], bar: want === 0 }));
    if (!letters.length) letters.push({ name: "1", bar: false });
    p.textSize(size);
    const gap = size * 0.95;
    const start = x - ((letters.length - 1) * gap) / 2;
    letters.forEach((l, i) => {
      p.noStroke();
      p.fill(color);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(l.name, start + i * gap, y);
      if (l.bar) {
        p.stroke(color);
        p.strokeWeight(2);
        p.line(start + i * gap - size * 0.34, y - size * 0.62, start + i * gap + size * 0.34, y - size * 0.62);
      }
    });
  }
  // An AND gate's shape: flat back, round front, its output at x + 22
  function andGate(x, y, on) {
    p.stroke(on ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(2);
    p.fill(on ? p.lerpColor(p.color(Chalk.board), p.color(Chalk.yellow), 0.38) : p.color(Chalk.board));
    p.beginShape();
    p.vertex(x - 20, y - 17);
    p.vertex(x + 4, y - 17);
    p.bezierVertex(x + 28, y - 17, x + 28, y + 17, x + 4, y + 17);
    p.vertex(x - 20, y + 17);
    p.endShape(p.CLOSE);
  }
  // An OR gate's shape: curved back, pointed front, its output at x + 26
  function orGate(x, y, h, on) {
    p.stroke(on ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(2);
    p.fill(on ? p.lerpColor(p.color(Chalk.board), p.color(Chalk.yellow), 0.38) : p.color(Chalk.board));
    p.beginShape();
    p.vertex(x - 22, y - h / 2);
    p.bezierVertex(x, y - h / 2, x + 16, y - h / 4, x + 26, y);
    p.bezierVertex(x + 16, y + h / 4, x, y + h / 2, x - 22, y + h / 2);
    p.bezierVertex(x - 12, y + h / 4, x - 12, y - h / 4, x - 22, y - h / 2);
    p.endShape(p.CLOSE);
  }

  function drawTable() {
    const rows = M.rowsOf(n);
    const ys = [...Array(rows).keys()].map((r) => TV.top + r * TV.step);
    p.noStroke();
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(24);
    p.fill(Chalk.blue);
    for (let i = 0; i < n; i++) p.text(M.NAMES[i], TV.ins[i], 30);
    p.fill(Chalk.yellow);
    p.text("Q", TV.q, 30);
    p.fill(Chalk.dim);
    p.textSize(17);
    p.text("an AND for each 1 row", TV.and + 34, 30);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(20, 48, TV.q + 34, 48);

    const ones = ys.filter((_, r) => outputs[r]);
    const middle = ones.length ? (ones[0] + ones[ones.length - 1]) / 2 : heightNow() / 2;
    const q = outputs[row];
    // Wires first, so the gates sit on top of them
    ys.forEach((y, r) => {
      if (!outputs[r]) return;
      const on = r === row;
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(on ? 3 : 2);
      p.noFill();
      if (ones.length === 1) p.line(TV.and + 22, y, TV.lamp - 18, y);
      else {
        const into = middle + (ones.indexOf(y) - (ones.length - 1) / 2) * Math.min(14, 100 / ones.length);
        // Each wire turns at its own place, the outer wires nearest the OR, so no two run along each other
        const k = ones.indexOf(y);
        const bend = TV.or - 24 - Math.min(k, ones.length - 1 - k) * 9;
        p.line(TV.and + 22, y, bend, y);
        p.line(bend, y, bend, into);
        p.line(bend, into, TV.or - 14, into);
      }
    });
    ys.forEach((y, r) => {
      const here = r === row;
      if (here) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 34));
        p.rect(14, y - TV.step / 2 + 4, TV.q + 26, TV.step - 8, 8);
      }
      p.noStroke();
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(26);
      p.fill(here ? Chalk.chalk : Chalk.dim);
      for (let i = 0; i < n; i++) p.text(M.bitOf(r, i, n), TV.ins[i], y);
      cell(TV.q, y, outputs[r], Chalk.yellow, 44, 38, outputs[r] === 1);
      if (!outputs[r]) return;
      barred(M.termOfRow(r, n), TV.and - 62, y, 22, here ? Chalk.yellow : Chalk.chalk);
      p.stroke(here ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(2);
      p.line(TV.and - 30, y, TV.and - 20, y);
      andGate(TV.and, y, here);
    });
    // The OR gate and the output lamp
    const lampY = ones.length === 1 ? ones[0] : middle;
    if (ones.length > 1) {
      const tall = Math.max(46, Math.min(150, ones.length * 22));
      orGate(TV.or, middle, tall, q === 1);
      p.noStroke();
      p.fill(q ? Chalk.yellow : Chalk.chalk);
      p.textSize(15);
      p.textAlign(p.CENTER, p.CENTER);
      p.text("OR", TV.or - 2, middle);
      p.stroke(q ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(q ? 3 : 2);
      p.line(TV.or + 26, middle, TV.lamp - 18, middle);
    }
    if (!ones.length) {
      p.noStroke();
      p.fill(Chalk.dim);
      p.textSize(17);
      p.textAlign(p.CENTER, p.CENTER);
      p.text("No row is 1.", TV.and + 40, lampY - 14);
      p.text("Q is tied to 0.", TV.and + 40, lampY + 12);
    }
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.fill(q ? Chalk.yellow : SimKit.fade(p, Chalk.yellow, 0));
    p.circle(TV.lamp, lampY, 34);
    p.noStroke();
    p.fill(q ? Chalk.board : Chalk.yellow);
    p.textSize(18);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(q, TV.lamp, lampY + 1);
    p.fill(Chalk.yellow);
    p.textSize(16);
    p.text("Q", TV.lamp, lampY - 30);
  }

  function drawRules() {
    const rows = M.rowsOf(rule.inputs);
    p.noStroke();
    p.textAlign(p.LEFT, p.TOP);
    p.textSize(18);
    p.fill(Chalk.dim);
    p.text("Left", 24, 10);
    p.text("Right", 24, 64);
    p.textSize(24);
    p.fill(Chalk.blue);
    p.text(rule.left, 24, 32);
    p.fill(Chalk.pink);
    p.text(rule.right, 24, 86);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(22);
    p.fill(Chalk.chalk);
    for (let i = 0; i < rule.inputs; i++) p.text(M.NAMES[i], RV.ins[i], RV.top - 36);
    p.fill(Chalk.blue);
    p.text("Left", RV.left, RV.top - 36);
    p.fill(Chalk.pink);
    p.text("Right", RV.right, RV.top - 36);
    p.fill(Chalk.dim);
    p.text("Same?", RV.mark, RV.top - 36);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(20, RV.top - 20, W - 20, RV.top - 20);
    for (let r = 0; r < rows; r++) {
      const y = RV.top + r * RV.step;
      const here = r === row;
      const known = tested.has(r);
      const got = M.ruleRow(rule, r);
      if (here) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 34));
        p.rect(16, y - RV.step / 2 + 2, W - 32, RV.step - 4, 8);
      }
      p.noStroke();
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(26);
      p.fill(here ? Chalk.chalk : Chalk.dim);
      got.ins.forEach((v, i) => p.text(v, RV.ins[i], y));
      p.fill(known ? Chalk.blue : Chalk.dim);
      p.text(known ? got.left : "?", RV.left, y);
      p.fill(known ? Chalk.pink : Chalk.dim);
      p.text(known ? got.right : "?", RV.right, y);
      if (known) {
        p.fill(got.same ? Chalk.green : Chalk.yellow);
        p.textSize(21);
        p.text(got.same ? "same" : "differs", RV.mark, y);
      }
    }
  }

  function drawMap() {
    const { rows, cols, side, top } = M.mapShape(n);
    const labels = M.mapLabels(n);
    const names = M.NAMES.slice(0, n).join("");
    const [x0, y0, s] = [MV.x, MV.y, MV.cell];
    p.noStroke();
    p.textAlign(p.CENTER, p.CENTER);
    p.fill(Chalk.blue);
    p.textSize(24);
    p.text(names.slice(side), x0 + (cols * s) / 2, y0 - 76);
    p.text(names.slice(0, side), x0 - 94, y0 + (rows * s) / 2);
    p.fill(Chalk.chalk);
    p.textSize(24);
    labels.top.forEach((t, x) => p.text(t, x0 + x * s + s / 2, y0 - 30));
    labels.side.forEach((t, y) => p.text(t, x0 - 40, y0 + y * s + s / 2));
    const tints = [Chalk.blue, Chalk.pink, Chalk.green, Chalk.yellow];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const r = M.rowAt(y, x, n);
        const [cx, cy] = [x0 + x * s, y0 + y * s];
        p.stroke(Chalk.dim);
        p.strokeWeight(1);
        p.fill(picked.has(r) ? SimKit.fade(p, Chalk.yellow, 70) : SimKit.fade(p, Chalk.chalk, 0));
        p.rect(cx, cy, s, s);
        p.noStroke();
        p.fill(outputs[r] ? Chalk.chalk : Chalk.dim);
        p.textSize(outputs[r] ? 40 : 32);
        p.textAlign(p.CENTER, p.CENTER);
        p.text(outputs[r], cx + s / 2, cy + s / 2);
      }
    }
    // Each circle is drawn cell by cell: a line on every side where the circle stops. Where it carries on into
    // the next cell the lines run through the gap. A side on the map's edge is left open when the circle goes on
    // at the far edge, which is how a circle that wraps around is shown.
    circles.forEach((term, k) => {
      const has = (y, x) => M.termIs(term, M.rowAt(y, x, n), n);
      const inset = 6 + (k % 4) * 5;
      p.stroke(tints[k % 4]);
      p.strokeWeight(3);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!has(y, x)) continue;
          // A circle that fills a whole row or column of the map has no far side to wrap to: it is closed at the edge
          const wholeColumn = [...Array(rows).keys()].every((yy) => has(yy, x));
          const wholeRow = [...Array(cols).keys()].every((xx) => has(y, xx));
          // For each side: "on" when the circle carries on into the next cell, "wrap" when it goes on at the far edge
          const side = (dy, dx) => {
            const [ny, nx] = [y + dy, x + dx];
            if (ny >= 0 && ny < rows && nx >= 0 && nx < cols) return has(ny, nx) ? "on" : "stop";
            if (dy ? wholeColumn : wholeRow) return "stop";
            return has((ny + rows) % rows, (nx + cols) % cols) ? "wrap" : "stop";
          };
          const [up, down, left, right] = [side(-1, 0), side(1, 0), side(0, -1), side(0, 1)];
          const [l, t, r, b] = [x0 + x * s + inset, y0 + y * s + inset, x0 + (x + 1) * s - inset, y0 + (y + 1) * s - inset];
          const reach = (how) => (how === "on" ? 2 * inset : how === "wrap" ? inset : 0);
          const [xl, xr, yt, yb] = [l - reach(left), r + reach(right), t - reach(up), b + reach(down)];
          if (up === "stop") p.line(xl, t, xr, t);
          if (down === "stop") p.line(xl, b, xr, b);
          if (left === "stop") p.line(l, yt, l, yb);
          if (right === "stop") p.line(r, yt, r, yb);
        }
      }
    });
    // The keyboard's place, when the drawing has the keys
    if (document.activeElement === stage) {
      p.noFill();
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.drawingContext.setLineDash([5, 5]);
      p.rect(x0 + cursor.x * s + 2, y0 + cursor.y * s + 2, s - 4, s - 4);
      p.drawingContext.setLineDash([]);
    }
    // The circles as a list, each with the inputs it keeps
    const listY = y0 + rows * s + 34;
    p.noStroke();
    p.textAlign(p.LEFT, p.CENTER);
    p.textSize(21);
    p.fill(Chalk.dim);
    p.text(circles.length ? "What each circle keeps:" : "No circles yet.", 30, listY);
    circles.slice(0, n === 4 ? 5 : 4).forEach((term, k) => {
      const y = listY + 34 + k * 32;
      p.noStroke();
      p.fill(tints[k % 4]);
      p.rect(30, y - 8, 16, 16, 3);
      p.fill(Chalk.chalk);
      p.textSize(21);
      p.text(`${M.termText(term)}   (${plural(M.rowsOfTerm(term, n).length, "cell")})`, 56, y);
    });
    const shown = n === 4 ? 5 : 4;
    if (circles.length > shown) {
      p.fill(Chalk.dim);
      p.text(`and ${circles.length - shown} more, listed under the drawing`, 56, listY + 34 + shown * 32);
    }
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "table") drawTable();
    else if (view === "rules") drawRules();
    else drawMap();
    p.pop();
  };
});
