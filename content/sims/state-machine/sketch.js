// state-machine/sketch.js - Draws a traffic light run by two flip-flops, and a lock whose state table the learner fills in.
//
// Two views, picked with the buttons or the page address:
//   ?mode=light  a crossing: tick the clock, let a car wait, and watch the state move around its table (default)
//   ?mode=lock   a lock with two buttons: fill in where each press leads, try it, and have every press list checked
// The tables come from model.js. Nothing needs dragging: tap, or use the keys the hint names.

const W = 540;
const M = StateMachine;
const VIEWS = ["light", "lock"];
const TITLES = { light: "A traffic light with states", lock: "Design a lock" };
const HINTS = {
  light: "Two flip-flops hold the state. The gates work out the next state all the time, and the flip-flops take it at a tick. Keys: T ticks, C puts a car on the side road.",
  lock: "Drag an L or R in the diagram onto a state to say where that press leads, or tap a box in the table. Keys: arrows move the box, Enter changes it, L and R press the lock's buttons.",
};
// Light view: where the four states sit in their ring, and the table under them
const RING = [
  [128, 286],
  [412, 286],
  [412, 406],
  [128, 406],
];
const BOX = [172, 62];
const LT = { top: 482, row: 30, cols: [20, 224, 330] };
// Lock view: the table of boxes
const KT = { top: 190, row: 54, head: 34, cols: [14, 196, 368], wide: 160 };
const BITS = { top: 486, row: 25 };

let view = "light";
let state = 0; // the light's state, 0 to 3
let car = false;
let ticks = 0;
let timer = null; // the running clock, if it is running
let key = M.codes[0]; // the lock's code
let table = M.blank(); // the learner's table
let at = 0; // the lock's state while the learner tries it
let presses = ""; // the presses tried since the start
let stuck = false; // a press met an empty box
let verdict = ""; // what the last check said
let failed = null; // the list of presses the last check found wrong, or null
let good = false; // whether the last check passed
let showBits = false;
let focus = [0, 0]; // the keyboard's box: row, column
let readouts, viewBtns, codeBtns, btns, carBox;

const height = () => (view === "light" ? 650 : showBits ? 750 : 454);
const codeWords = (k) => M.say(k);

function stopClock() {
  if (timer) clearInterval(timer);
  timer = null;
}
function tick() {
  state = M.lightNext(state, car ? 1 : 0);
  ticks++;
  refresh();
}
function press(which) {
  if (stuck) return;
  const next = table[at][which];
  presses += which;
  if (next === null) stuck = true;
  else at = next;
  refresh();
}
function restart() {
  at = 0;
  presses = "";
  stuck = false;
  refresh();
}
function setCell(row, col, value) {
  table[row][col ? "R" : "L"] = value;
  verdict = "";
  good = false;
  restart();
}
function cycle(row, col) {
  const now = table[row][col ? "R" : "L"];
  setCell(row, col, now === null ? 0 : (now + 1) % 4);
}
function checkTable() {
  const gaps = M.empty(table);
  failed = null;
  if (gaps) {
    verdict = `Fill in every box first: ${gaps} ${gaps === 1 ? "is" : "are"} empty.`;
    good = false;
  } else {
    const result = M.check(table, key);
    good = result.ok;
    if (!result.ok) failed = result;
    verdict = result.ok
      ? `Right. All ${result.tried} lists of up to 8 presses come out as they should.`
      : `Press ${M.say(result.presses)}. The lock should be ${result.should ? "open" : "shut"}, and yours is ${result.open ? "open" : "shut"}.`;
  }
  refresh();
}

// Dragging an arrow's letter onto a state fills that box of the table. The table itself stays the keyboard's way
const SPOTS = [[80, 80], [240, 80], [240, 220], [80, 220]];
function dragArrows() {
  const svg = document.getElementById("diagram");
  let held = null, line = null;
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const drop = () => { line?.remove(); held = line = null; };
  svg.addEventListener("touchstart", (e) => { if (e.target.closest(".grip")) e.preventDefault(); }, { passive: false });
  svg.addEventListener("pointerdown", (e) => {
    const g = e.target.closest(".grip");
    if (!g || held) return;
    held = { from: Number(g.dataset.from), which: g.dataset.which, id: e.pointerId };
    const [x, y] = SPOTS[held.from];
    line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("class", held.which === "L" ? "left" : "right");
    line.setAttribute("d", `M${x} ${y} L${at(e).join(" ")}`);
    line.setAttribute("stroke-dasharray", "6 5");
    svg.append(line);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (e.pointerId !== held?.id) return;
    const [x, y] = SPOTS[held.from];
    line.setAttribute("d", `M${x} ${y} L${at(e).join(" ")}`);
  });
  svg.addEventListener("pointerup", (e) => {
    if (e.pointerId !== held?.id) return;
    const [x, y] = at(e), to = SPOTS.findIndex(([sx, sy]) => Math.hypot(x - sx, y - sy) <= 38);
    const { from, which } = held;
    drop();
    if (to >= 0) setCell(from, which === "R" ? 1 : 0, to);
  });
  svg.addEventListener("pointercancel", drop);
}

// The table as a picture: a circle for each state and an arrow for each filled box
function diagram() {
  const NS = "http://www.w3.org/2000/svg", svg = document.getElementById("diagram");
  const s = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text !== undefined) n.textContent = text; return n; };
  const spots = SPOTS, R = 30;
  const grips = [];
  const grip = (x, y, from, which, kind, filled) => {
    const g = s("g", { class: "grip", "data-from": from, "data-which": which });
    g.append(s("circle", { cx: x, cy: y, r: 13, class: `hold ${kind}${filled ? "" : " empty"}` }), s("text", { x, y: y + 5, class: kind }, which));
    return g;
  };
  const parts = [s("defs", {})];
  parts[0].append(s("marker", { id: "head", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }));
  parts[0].firstChild.append(s("path", { d: "M0 0 L10 5 L0 10 z", class: "head" }));
  table.forEach((row, from) => {
    for (const which of ["L", "R"]) {
      const to = row[which];
      if (to === null) continue;
      const [x1, y1] = spots[from], [x2, y2] = spots[to], side = which === "L" ? 1 : -1;
      let d, lx, ly;
      if (to === from) {
        // A loop on the outer side of the circle: Left above or left, Right below or right
        const out = x1 < 160 ? -1 : 1, up = which === "L" ? -1 : 1;
        d = `M${x1 + out * 10} ${y1 + up * 28} C${x1 + out * 30} ${y1 + up * 72} ${x1 + out * 72} ${y1 + up * 40} ${x1 + out * 29} ${y1 + up * 8}`;
        [lx, ly] = [x1 + out * 52, y1 + up * 46];
      } else {
        // Each arrow bows to its own side, so the two directions between a pair stay apart
        const dx = x2 - x1, dy = y2 - y1, long = Math.hypot(dx, dy), bow = which === "L" ? 20 : 40;
        const cx = (x1 + x2) / 2 - (dy / long) * bow, cy = (y1 + y2) / 2 + (dx / long) * bow;
        const a = Math.hypot(cx - x1, cy - y1), b = Math.hypot(cx - x2, cy - y2);
        d = `M${x1 + ((cx - x1) / a) * R} ${y1 + ((cy - y1) / a) * R} Q${cx} ${cy} ${x2 + ((cx - x2) / b) * R} ${y2 + ((cy - y2) / b) * R}`;
        [lx, ly] = [(x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4];
      }
      const kind = side > 0 ? "left" : "right";
      grips.push(grip(lx, ly, from, which, kind, true));
      parts.push(s("path", { d, class: kind, "marker-end": "url(#head)" }));
    }
  });
  // A press with nowhere to go yet waits beside its state, dashed, to be dragged
  table.forEach((row, from) => {
    const [x, y] = spots[from];
    ["L", "R"].forEach((which) => {
      if (row[which] === null) grips.push(grip(x + (which === "L" ? -22 : 22), y + (y < 150 ? -50 : 50), from, which, which === "L" ? "left" : "right", false));
    });
  });
  spots.forEach(([x, y], i) => parts.push(s("circle", { cx: x, cy: y, r: R, class: i === at && !stuck ? "now" : "" }), s("text", { x, y: y + 5 }, ["none", "one", "two", "open"][i])));
  svg.replaceChildren(...parts, ...grips);
  svg.setAttribute("aria-label", `Drag an L or R onto a state to change the table. The lock's table as a diagram: ${table.map((row, i) => `from ${M.lockStates[i]}, Left goes to ${row.L === null ? "nowhere yet" : M.lockStates[row.L]} and Right to ${row.R === null ? "nowhere yet" : M.lockStates[row.R]}`).join("; ")}.`);
}

function setView(v) {
  view = VIEWS.includes(v) ? v : "light";
  stopClock();
  const box = document.getElementById("readouts");
  box.textContent = "";
  readouts = SimKit.readouts(
    box,
    view === "light" ? { one: "State", two: "Flip-flops hold", three: "Waiting at their inputs", four: "Ticks" } : { one: "The code", two: "Presses so far", three: "The lock", four: "Check" },
  );
  refresh();
  window.dispatchEvent(new Event("state-machine-view"));
}

function refresh() {
  if (!btns) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const light = view === "light";
  document.getElementById("codes").style.display = light ? "none" : "";
  document.getElementById("controls").style.display = light ? "" : "none";
  codeBtns.forEach((btn, i) => {
    const on = M.codes[i] === key;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  for (const k of ["tick", "run", "home"]) btns[k].style.display = light ? "" : "none";
  for (const k of ["left", "right", "again", "check", "bits", "wipe"]) btns[k].style.display = light ? "none" : "";
  btns.run.textContent = timer ? "Stop the clock" : "Run the clock";
  btns.bits.textContent = showBits ? "Hide the bits" : "Show the bits";

  document.getElementById("diagram").toggleAttribute("hidden", light);
  if (light) {
    const g = M.lightGates((state >> 1) & 1, state & 1, car ? 1 : 0);
    readouts.set("one", M.light[state].name);
    readouts.set("two", M.code(state));
    readouts.set("three", `${g.d1}${g.d0}, which is ${M.light[g.d1 * 2 + g.d0].name}`);
    readouts.set("four", String(ticks));
    return;
  }
  diagram();
  readouts.set("one", codeWords(key));
  readouts.set("two", presses ? M.say(presses) : "none yet");
  readouts.set("three", stuck ? "stopped at an empty box" : at === 3 ? "open" : `shut, in state ${M.lockStates[at]}`);
  readouts.set("four", verdict || "not checked yet");
  window.dispatchEvent(new Event("state-machine-view"));
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * height()) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };
  window.addEventListener("state-machine-view", () => stage && fit());

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, height()).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Traffic light", onClick: () => setView("light") }), SimKit.button(views, { label: "Lock", onClick: () => setView("lock") })];
    const codes = document.getElementById("codes");
    codeBtns = M.codes.map((k) =>
      SimKit.button(codes, {
        label: `Code: ${codeWords(k)}`,
        onClick: () => {
          key = k;
          verdict = "";
          good = false;
          restart();
        },
      }),
    );
    carBox = SimKit.checkbox(document.getElementById("controls"), {
      label: "A car waits on the side road",
      onChange: (on) => {
        car = on;
        refresh();
      },
    });
    const row = document.getElementById("buttons");
    btns = {
      tick: SimKit.button(row, { label: "Tick", primary: true, onClick: tick }),
      run: SimKit.button(row, {
        label: "Run the clock",
        onClick: () => {
          if (timer) stopClock();
          else timer = setInterval(tick, 1300);
          refresh();
        },
      }),
      home: SimKit.button(row, {
        label: "Back to the start",
        onClick: () => {
          stopClock();
          state = 0;
          ticks = 0;
          refresh();
        },
      }),
      left: SimKit.button(row, { label: "Press Left", primary: true, onClick: () => press("L") }),
      right: SimKit.button(row, { label: "Press Right", primary: true, onClick: () => press("R") }),
      again: SimKit.button(row, { label: "Start again", onClick: restart }),
      check: SimKit.button(row, { label: "Check my table", onClick: checkTable }),
      bits: SimKit.button(row, {
        label: "Show the bits",
        onClick: () => {
          showBits = !showBits;
          refresh();
        },
      }),
      wipe: SimKit.button(row, {
        label: "Empty the table",
        onClick: () => {
          table = M.blank();
          verdict = "";
          good = false;
          restart();
        },
      }),
    };
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    if (M.codes.includes(asked.get("code"))) key = asked.get("code");
    // ?table=10121310 fills the table, a row at a time, Left box first (for pictures and tests)
    const filled = asked.get("table");
    if (filled && /^[0-3]{8}$/.test(filled)) table = [0, 1, 2, 3].map((n) => ({ L: Number(filled[n * 2]), R: Number(filled[n * 2 + 1]) }));
    setView(wanted || "light");

    stage.addEventListener("pointerdown", (e) => {
      if (view !== "lock") return;
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      const rowAt = Math.floor((y - KT.top - KT.head) / KT.row);
      if (rowAt < 0 || rowAt > 3) return;
      for (const col of [0, 1])
        if (x >= KT.cols[col + 1] && x <= KT.cols[col + 1] + KT.wide) {
          focus = [rowAt, col];
          cycle(rowAt, col);
        }
    });
    const typed = (e) => {
      if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (view === "light") {
        if (k === "t") tick();
        else if (k === "c") {
          car = !car;
          carBox.input.checked = car;
          refresh();
        }
        return;
      }
      if (k === "l") press("L");
      else if (k === "r") press("R");
    };
    window.addEventListener("keydown", typed);
    stage.addEventListener("keydown", (e) => {
      if (view !== "lock") return;
      const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (moves[e.key]) {
        e.preventDefault();
        focus = [(focus[0] + moves[e.key][0] + 4) % 4, (focus[1] + moves[e.key][1] + 2) % 2];
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cycle(focus[0], focus[1]);
      } else if (/^[0-3]$/.test(e.key)) setCell(focus[0], focus[1], Number(e.key));
    });
    dragArrows();
    new ResizeObserver(fit).observe(stage);
  };

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };

  // One set of lamps. The lit lamp is filled and carries its letter, so color is never the only sign.
  function lamps(x, y, lit, name) {
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.noFill();
    p.rect(x - 24, y, 48, 126, 10);
    const tints = { red: Chalk.pink, yellow: Chalk.yellow, green: Chalk.green };
    ["red", "yellow", "green"].forEach((lamp, i) => {
      const on = lamp === lit;
      p.stroke(on ? tints[lamp] : Chalk.dim);
      p.strokeWeight(on ? 2.5 : 1.5);
      if (on) p.fill(tints[lamp]);
      else p.noFill();
      p.circle(x, y + 23 + i * 40, 32);
      if (on) words(lamp[0].toUpperCase(), x, y + 24 + i * 40, 19, Chalk.board, p.CENTER);
    });
    words(name, x, y + 132, 18, Chalk.chalk, p.CENTER, p.TOP);
    words(lit, x, y + 153, 18, tints[lit], p.CENTER, p.TOP);
  }

  // A flip-flop bit, or the bit waiting at its input
  function bit(x, y, value, label, held) {
    p.stroke(held ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(held ? 3 : 1.5);
    p.fill(Chalk.board);
    p.rect(x, y, 50, 46, 8);
    words(String(value), x + 25, y + 24, 28, held ? Chalk.yellow : Chalk.chalk, p.CENTER);
    words(label, x + 25, y - 5, 18, Chalk.dim, p.CENTER, p.BOTTOM);
  }

  function arrowTo(x1, y1, x2, y2, tint, weight) {
    p.stroke(tint);
    p.strokeWeight(weight);
    p.line(x1, y1, x2, y2);
    p.push();
    p.translate(x2, y2);
    p.rotate(Math.atan2(y2 - y1, x2 - x1));
    p.noStroke();
    p.fill(tint);
    p.triangle(0, 0, -11, 6, -11, -6);
    p.pop();
  }

  function drawLight() {
    const s = M.light[state];
    const g = M.lightGates((state >> 1) & 1, state & 1, car ? 1 : 0);
    const next = g.d1 * 2 + g.d0;
    lamps(52, 8, s.main, "Main road");
    lamps(168, 8, s.side, "Side road");
    // The car on the side road
    if (car) {
      p.noStroke();
      p.fill(Chalk.blue);
      p.rect(222, 96, 44, 22, 6);
      p.rect(230, 82, 26, 16, 5);
      p.fill(Chalk.board);
      p.circle(232, 119, 11);
      p.circle(256, 119, 11);
      words("car", 244, 132, 18, Chalk.blue, p.CENTER, p.TOP);
    }
    // The flip-flops and what waits at their inputs
    words("The gates", 388, 74, 18, Chalk.dim, p.RIGHT);
    words("say next:", 388, 96, 18, Chalk.dim, p.RIGHT);
    bit(400, 62, g.d1, "D1", false);
    bit(470, 62, g.d0, "D0", false);
    arrowTo(425, 114, 425, 136, Chalk.dim, 2);
    arrowTo(495, 114, 495, 136, Chalk.dim, 2);
    words("at a tick", 388, 125, 18, Chalk.dim, p.RIGHT);
    words("The flip-flops", 388, 178, 18, Chalk.dim, p.RIGHT);
    words("hold:", 388, 200, 18, Chalk.dim, p.RIGHT);
    bit(400, 166, (state >> 1) & 1, "Q1", true);
    bit(470, 166, state & 1, "Q0", true);

    // The ring of states
    const edge = (from, to) => {
      const [x1, y1] = RING[from];
      const [x2, y2] = RING[to];
      const live = state === from && next === to;
      const tint = live ? Chalk.yellow : Chalk.dim;
      if (y1 === y2) arrowTo(x1 + (x2 > x1 ? BOX[0] / 2 : -BOX[0] / 2), y1, x2 + (x2 > x1 ? -BOX[0] / 2 - 3 : BOX[0] / 2 + 3), y2, tint, live ? 4 : 2);
      else arrowTo(x1, y1 + (y2 > y1 ? BOX[1] / 2 : -BOX[1] / 2), x2, y2 + (y2 > y1 ? -BOX[1] / 2 - 3 : BOX[1] / 2 + 3), tint, live ? 4 : 2);
    };
    edge(0, 1);
    edge(1, 2);
    edge(2, 3);
    edge(3, 0);
    words("a car waits", 270, 272, 18, state === 0 && car ? Chalk.yellow : Chalk.dim, p.CENTER, p.BOTTOM);
    // Main green's loop back to itself
    const stay = state === 0 && !car;
    p.noFill();
    p.stroke(stay ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(stay ? 4 : 2);
    p.arc(RING[0][0] - BOX[0] / 2, RING[0][1], 44, 40, p.HALF_PI * 0.6, p.TWO_PI - p.HALF_PI * 0.6);
    words("no car", 8, 250, 18, stay ? Chalk.yellow : Chalk.dim, p.LEFT, p.BOTTOM);
    RING.forEach(([x, y], n) => {
      const on = n === state;
      p.stroke(on ? Chalk.yellow : Chalk.chalk);
      p.strokeWeight(on ? 4 : 1.5);
      p.fill(Chalk.board);
      p.rect(x - BOX[0] / 2, y - BOX[1] / 2, BOX[0], BOX[1], 12);
      words(M.code(n), x - BOX[0] / 2 + 12, y, 24, on ? Chalk.yellow : Chalk.chalk);
      words(M.light[n].name, x - BOX[0] / 2 + 50, y, 19, on ? Chalk.yellow : Chalk.chalk);
    });

    // The state table, with the row in use marked
    words("Now", LT.cols[0], LT.top, 18, Chalk.dim);
    words("Car?", LT.cols[1], LT.top, 18, Chalk.dim);
    words("Next", LT.cols[2], LT.top, 18, Chalk.dim);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(12, LT.top + 15, W - 12, LT.top + 15);
    M.lightRows.forEach((row, i) => {
      const y = LT.top + (i + 1) * LT.row + 2;
      const on = row.state === state && (row.car === null || row.car === (car ? 1 : 0));
      if (on) {
        p.noFill();
        p.stroke(Chalk.yellow);
        p.strokeWeight(2.5);
        p.rect(12, y - LT.row / 2 + 1, W - 24, LT.row - 2, 6);
      }
      const tint = on ? Chalk.yellow : Chalk.chalk;
      words(`${M.code(row.state)}  ${M.light[row.state].name}`, LT.cols[0], y, 19, tint);
      words(row.car === null ? "either" : row.car ? "yes" : "no", LT.cols[1], y, 19, tint);
      words(`${M.code(row.next)}  ${M.light[row.next].name}`, LT.cols[2], y, 19, tint);
    });
  }

  function drawLock() {
    const open = at === 3 && !stuck;
    // The table is the learner's, so the lock can be open when it should be shut, and shut when it should be open
    const should = M.shouldBeOpen(presses, key);
    const wrong = !stuck && open !== should;
    // The lock: a body and a shackle that lifts when it opens
    const [lx, ly] = [62, 78];
    p.noFill();
    p.stroke(open ? Chalk.green : Chalk.chalk);
    p.strokeWeight(7);
    p.arc(lx + (open ? 22 : 0), ly - 14 - (open ? 10 : 0), 46, 60, p.PI, p.TWO_PI);
    p.line(lx - 23 + (open ? 22 : 0), ly - 14 - (open ? 10 : 0), lx - 23 + (open ? 22 : 0), ly + 2 - (open ? 10 : 0));
    if (!open) p.line(lx + 23, ly - 14, lx + 23, ly + 2);
    p.noStroke();
    p.fill(open ? Chalk.green : Chalk.chalk);
    p.rect(lx - 38, ly, 76, 62, 10);
    words(open ? "OPEN" : "SHUT", lx, ly + 32, 19, Chalk.board, p.CENTER);
    words(`The code: ${codeWords(key)}`, 128, 30, 20, Chalk.chalk);
    words(presses ? `Pressed: ${presses.length > 12 ? "... " : ""}${[...presses.slice(-12)].join(" ")}` : "Pressed: nothing yet", 128, 62, 20, Chalk.chalk);
    words(
      stuck ? "That press met an empty box. Fill it in." : wrong ? (open ? "Open, but that was not the code." : "Shut, but that was the code.") : open ? "The last three presses were the code." : `Now in state ${at}: ${M.lockStates[at]}`,
      128,
      94,
      19,
      stuck || wrong ? Chalk.pink : open ? Chalk.green : Chalk.yellow,
    );
    // A failed list goes on two short lines, so the words stay clear of the lock on a narrow phone
    if (verdict && failed) {
      words(`Check: press ${[...failed.presses].join(" ")}.`, 128, 124, 18, Chalk.pink);
      words(`It should be ${failed.should ? "open" : "shut"}. Yours is ${failed.open ? "open" : "shut"}.`, 128, 150, 18, Chalk.pink);
    } else if (verdict) words(verdict, 128, 111, 18, good ? Chalk.green : Chalk.pink, p.LEFT, p.TOP);

    // The table: one row for each state, one box for each press
    words("The lock is in", KT.cols[0], KT.top + 14, 18, Chalk.dim);
    words("Left sends it to", KT.cols[1], KT.top + 14, 18, Chalk.dim);
    words("Right sends it to", KT.cols[2], KT.top + 14, 18, Chalk.dim);
    for (let n = 0; n < 4; n++) {
      const y = KT.top + KT.head + n * KT.row;
      const here = n === at && !stuck;
      if (here) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 40));
        p.rect(6, y + 2, W - 12, KT.row - 4, 8);
      }
      words(`${n}  ${M.lockStates[n]}`, KT.cols[0], y + KT.row / 2, 20, here ? Chalk.yellow : Chalk.chalk);
      [0, 1].forEach((col) => {
        const value = table[n][col ? "R" : "L"];
        const x = KT.cols[col + 1];
        p.stroke(value === null ? Chalk.dim : Chalk.blue);
        p.strokeWeight(2);
        p.fill(Chalk.board);
        p.rect(x, y + 6, KT.wide, KT.row - 12, 8);
        if (focus[0] === n && focus[1] === col && document.activeElement === stage) {
          p.noFill();
          p.stroke(Chalk.chalk);
          p.strokeWeight(1.5);
          p.rect(x - 4, y + 2, KT.wide + 8, KT.row - 4, 10);
        }
        words(value === null ? "?  tap to fill" : `${value}  ${M.lockStates[value]}`, x + 12, y + KT.row / 2, 19, value === null ? Chalk.dim : Chalk.blue);
      });
    }
    if (!showBits) return;

    // The same table as bits: what the gates must put at the flip-flops' inputs
    const rows = M.bits(table);
    const cols = [40, 100, 176, 300, 360, 450];
    words("Left is 0 and Right is 1. Open is Q1 AND Q0.", 14, BITS.top - 22, 18, Chalk.dim);
    ["Q1", "Q0", "Press", "D1", "D0"].forEach((name, i) => words(name, cols[i], BITS.top + 6, 18, Chalk.dim, p.CENTER));
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(12, BITS.top + 19, 400, BITS.top + 19);
    p.line(238, BITS.top - 4, 238, BITS.top + 19 + 8 * BITS.row);
    rows.forEach((r, i) => {
      const y = BITS.top + 34 + i * BITS.row;
      const here = !stuck && r.q1 * 2 + r.q0 === at;
      const tint = here ? Chalk.yellow : Chalk.chalk;
      [r.q1, r.q0, r.press, r.d1 === null ? "?" : r.d1, r.d0 === null ? "?" : r.d0].forEach((v, k) => words(String(v), cols[k], y, 19, k > 2 ? (r.d1 === null ? Chalk.dim : Chalk.blue) : tint, p.CENTER));
    });
    words("now", 70, BITS.top + 34 + 8 * BITS.row, 18, Chalk.dim, p.CENTER);
    words("next", 330, BITS.top + 34 + 8 * BITS.row, 18, Chalk.dim, p.CENTER);
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "light") drawLight();
    else drawLock();
    p.pop();
  };
});
