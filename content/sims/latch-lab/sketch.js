// latch-lab/sketch.js - Gates wired in a loop can hold a value.
//
// Two circuits, picked with the buttons or the page address (?mode=not or ?mode=sr):
//   "not": two NOT gates in a ring.  Q = NOT Qb  and  Qb = NOT Q.
//          Only two states agree with both gates: (Q, Qb) = (0, 1) or (1, 0).
//          You can force Q by hand. Let go and the ring keeps whatever you left.
//   "sr":  two NOR gates, each fed by the other's output (an SR latch).
//          Q  = NOR(R, Qb)    Qb = NOR(S, Q)
//          S = 1 sets Q to 1.  R = 1 resets Q to 0.  S = R = 0 keeps the last value.
//          S = R = 1 pushes both outputs to 0. Let go of both at once and the gates race.
//
// The latch is solved by repeating the two gate equations until nothing changes.
// Nothing here needs dragging: click or tap, press a button, or press a key.

// Canvas size in drawing units; the canvas is scaled to fit the page. A phone gets an upright drawing.
let W = 960;
let H = 560;
let narrow = false;
const SHIFT = { not: 150, sr: 60 }; // how far left each circuit moves on a phone
let guessing = false;
let pending = null; // a release waiting for a guess

// Circuit state shared by the logic, the buttons and the drawing
let mode = "not"; // "not" or "sr"
let Q = 0;
let Qb = 1;
let S = 0;
let R = 0;
let forced = null; // null, 0 or 1 (mode "not" only)
let msg = "";
// Page widgets, filled in during setup
let readouts, modeBtns, btns;

// NOR gate: outputs 1 only when both inputs are 0
const nor = (a, b) => (a || b ? 0 : 1);

// Repeats the gate equations until the outputs stop changing, so Q and Q-bar always agree with the gates
function settle() {
  if (mode === "not") {
    if (forced !== null) Q = forced;
    Qb = 1 - Q; // each NOT gate flips its input, so the ring agrees with itself
    return;
  }
  for (let i = 0; i < 8; i++) {
    // Both inputs 0 and both outputs 0: each NOR sees only 0s and wants to output 1.
    // They cannot both win, so the faster gate does. Real gates differ by tiny amounts, so pick at random.
    if (S === 0 && R === 0 && Q === 0 && Qb === 0) {
      Q = Math.random() < 0.5 ? 1 : 0;
      Qb = 1 - Q;
      msg = `Both inputs let go at once: the gates raced and Q landed on ${Q} by chance.`;
      return;
    }
    const nq = nor(R, Qb);
    const nqb = nor(S, Q);
    if (nq === Q && nqb === Qb) return;
    Q = nq;
    Qb = nqb;
  }
}

// Plain-words sentence for the readout, based on the current inputs
function describe() {
  if (pending) return msg;
  if (mode === "not") {
    if (forced !== null) return `A hand is holding Q at ${forced}. Let go to see what the loop does.`;
    return msg || `Nothing is forcing the loop. It holds Q = ${Q}, because each NOT gate agrees with the other.`;
  }
  if (msg.startsWith("Q is")) return msg;
  if (S === 1 && R === 1) return "S and R are both 1: both outputs are 0, so Q and Q-bar are not opposites. Avoid this pair.";
  if (S === 1) return "Set: S = 1 forces Q to 1.";
  if (R === 1) return "Reset: R = 1 forces Q to 0.";
  return msg || `Hold: S = R = 0, so the latch keeps Q = ${Q}.`;
}

// Switches circuit and resets it to a clean starting state
function setMode(m) {
  pending = null;
  mode = m;
  window.dispatchEvent(new Event("latch-mode"));
  S = 0;
  R = 0;
  forced = null;
  msg = "";
  Q = 0;
  Qb = 1;
  settle();
  refresh();
}
// Hand holds Q at v (two NOTs only)
function force(v) {
  if (mode !== "not") return;
  forced = v;
  msg = "";
  settle();
  refresh();
}
// Removes the hand; the loop keeps the value it was left with
function letGo() {
  if (mode !== "not") return;
  if (guessing && forced !== null && !pending) return ask(letGo);
  forced = null;
  msg = "You let go. The loop keeps the value you left.";
  settle();
  refresh();
}
// Holds a release back until the learner has said what Q will be
function ask(release) {
  pending = release;
  msg = "Before it lets go: what will Q be?";
  refresh();
}
function answer(guess) {
  if (!pending) return;
  pending();
  pending = null;
  msg = `Q is ${Q}. You said ${guess}: ${guess === Q ? "right." : "not this time."}`;
  refresh();
}
// Toggles S or R between 0 and 1 (SR latch only)
function flipInput(which) {
  if (mode !== "sr") return;
  if (guessing && (which === "S" ? S : R) === 1 && !pending) return ask(() => flipInput(which));
  msg = "";
  if (which === "S") S = 1 - S;
  else R = 1 - R;
  settle();
  refresh();
}
// Sets S and R to 0 together, which is the case where the gates race
function releaseBoth() {
  if (mode !== "sr") return;
  if (guessing && (S || R) && !pending) return ask(releaseBoth);
  msg = "";
  S = 0;
  R = 0;
  settle();
  refresh();
}
// Simulates power off and on; either stable state can win
function powerCycle() {
  forced = null;
  S = 0;
  R = 0;
  Q = Math.random() < 0.5 ? 1 : 0; // at power-on the gates settle either way
  Qb = 1 - Q;
  msg = `Power on: the loop settled on Q = ${Q} by chance. Power off and on again to see if it changes.`;
  refresh();
}
// Tapping the Q lamp forces it to the other value, or lets go if already forced
function clickLamp() {
  if (mode !== "not") return;
  if (forced === null) force(1 - Q);
  else letGo();
}

// Updates button highlights, which buttons show for this circuit, and their labels
function refresh() {
  if (!btns) return;
  modeBtns.forEach((b, i) => {
    const on = ["not", "sr"][i] === mode;
    b.className = on ? "primary" : "";
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const isNot = mode === "not";
  btns.f1.style.display = isNot ? "" : "none";
  btns.f0.style.display = isNot ? "" : "none";
  btns.go.style.display = isNot ? "" : "none";
  btns.s.style.display = isNot ? "none" : "";
  btns.r.style.display = isNot ? "none" : "";
  btns.rel.style.display = isNot ? "none" : "";
  btns.s.textContent = `Input S: ${S ? "1 (pressed)" : "0"}`;
  btns.r.textContent = `Input R: ${R ? "1 (pressed)" : "0"}`;
  for (const key of ["f1", "f0", "go", "s", "r", "rel", "pw"]) btns[key].disabled = Boolean(pending);
  btns.say0.style.display = btns.say1.style.display = pending ? "" : "none";
  btns.guess.textContent = guessing ? "Stop asking me" : "Ask me before it lets go";
  btns.go.textContent = forced === null ? "Let go (G)" : "Let go (G): hand is on";
}

// The p5 sketch: setup builds the page controls, draw repaints the circuit each frame
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  // Builds the canvas, buttons, readouts, click handling and keys
  window.addEventListener("latch-mode", () => stage && p.windowResized());
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    p.windowResized();
    p.textFont("Helvetica");

    // Buttons that pick the circuit
    const modes = document.getElementById("modes");
    modeBtns = [
      SimKit.button(modes, { label: "Two NOTs in a loop (N)", onClick: () => setMode("not") }),
      SimKit.button(modes, { label: "SR latch, two NORs (L)", onClick: () => setMode("sr") }),
    ];
    // Action buttons; refresh() shows only the ones that fit the current circuit
    const b = document.getElementById("buttons");
    btns = {
      f1: SimKit.button(b, { label: "Force Q = 1 (1)", onClick: () => force(1) }),
      f0: SimKit.button(b, { label: "Force Q = 0 (0)", onClick: () => force(0) }),
      go: SimKit.button(b, { label: "Let go (G)", onClick: letGo }),
      s: SimKit.button(b, { label: "", onClick: () => flipInput("S") }),
      r: SimKit.button(b, { label: "", onClick: () => flipInput("R") }),
      rel: SimKit.button(b, { label: "Let go of both at once", onClick: releaseBoth }),
      pw: SimKit.button(b, { label: "Power off and on (P)", onClick: powerCycle }),
      say0: SimKit.button(b, { label: "Q will be 0", primary: true, onClick: () => answer(0) }),
      say1: SimKit.button(b, { label: "Q will be 1", primary: true, onClick: () => answer(1) }),
      guess: SimKit.button(b, { label: "", onClick: () => { guessing = !guessing; pending = null; msg = ""; refresh(); } }),
    };
    readouts = SimKit.readouts(document.getElementById("readouts"), { m: "Circuit", i: "Inputs", q: "Q", qb: "Q-bar", w: "What is happening" });

    // Start in the circuit named in the page address, if any
    const wanted = new URLSearchParams(window.location.search).get("mode");
    setMode(wanted === "sr" ? "sr" : "not");

    // One pointer listener covers mouse, touch and pen, so a tap never fires twice
    // Taps on the input knobs (SR latch) or the Q lamp (two NOTs) act like their buttons
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      if (pending) return;
      const x = ((e.clientX - r.left) * W) / r.width + (narrow ? SHIFT[mode] : 0);
      const y = ((e.clientY - r.top) * W) / r.width;
      if (mode === "sr") {
        if (Math.hypot(x - 130, y - 120) < 55) flipInput("R");
        else if (Math.hypot(x - 130, y - 380) < 55) flipInput("S");
      } else if (Math.hypot(x - 700, y - 160) < 55) clickLamp();
    });
    // Keyboard shortcuts match the button labels
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "n") setMode("not");
      else if (k === "l") setMode("sr");
      else if (k === "p") powerCycle();
      else if (k === "1") force(1);
      else if (k === "0") force(0);
      else if (k === "g") letGo();
      else if (k === "s") flipInput("S");
      else if (k === "r") flipInput("R");
    });
  };

  // Keeps the canvas fitted when the window changes size
  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = !narrow ? 960 : mode === "not" ? 640 : 640;
    H = !narrow ? 560 : mode === "not" ? 560 : 760;
    SimKit.fit(p, stage, W / H);
  };

  // Draws the active circuit, then updates the readouts
  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    if (narrow) p.translate(-SHIFT[mode], 0);
    if (mode === "not") drawNot();
    else drawSR();
    readouts.set("m", mode === "not" ? "two NOTs" : "SR latch");
    readouts.set("i", mode === "not" ? (forced === null ? "none" : `Q forced to ${forced}`) : `S = ${S}, R = ${R}`);
    readouts.set("q", `${Q}`);
    readouts.set("qb", `${Qb}`);
    readouts.set("w", describe());
  };

  // ---------- Drawing helpers ----------

  // Chalk yellow for a 1 wire, plain chalk for a 0 wire
  const col = (v) => (v ? Chalk.yellow : Chalk.chalk);
  // Joins the points with a line colored by its value
  const wire = (pts, v) => {
    p.stroke(col(v));
    p.strokeWeight(4);
    p.noFill();
    for (let i = 0; i < pts.length - 1; i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  };
  // Junction dot where one wire splits in two
  const dot = (x, y, v) => {
    p.noStroke();
    p.fill(col(v));
    p.circle(x, y, 12);
  };
  // Text at a position; extra arguments set alignment, size and color
  const label = (t, x, y, align = p.CENTER, size = 16, color = Chalk.dim) => {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
    p.textAlign(align, p.CENTER);
    p.text(t, x, y);
  };
  // Output lamp that glows when its value is 1
  function lamp(cx, cy, v, name) {
    p.noStroke();
    if (v) {
      p.fill(SimKit.fade(p, Chalk.yellow, 45));
      p.circle(cx, cy, 110);
    }
    p.fill(v ? Chalk.yellow : Chalk.grid);
    p.stroke(v ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(3);
    p.circle(cx, cy, 56);
    label(`${name} = ${v}`, cx, cy + 50, p.CENTER, 18, v ? Chalk.yellow : Chalk.dim);
  }
  // NOT gate: a triangle with a bubble on its tip. dir = 1 points right, -1 points left.
  function notGate(x0, y0, dir, v) {
    const w = 90;
    const h = 80;
    const mid = y0 + h / 2;
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.fill(v ? Chalk.yellow : Chalk.chalk);
    p.beginShape();
    if (dir === 1) {
      p.vertex(x0, y0);
      p.vertex(x0 + w - 10, mid);
      p.vertex(x0, y0 + h);
    } else {
      p.vertex(x0 + w, y0);
      p.vertex(x0 + 10, mid);
      p.vertex(x0 + w, y0 + h);
    }
    p.endShape(p.CLOSE);
    p.fill(v ? Chalk.yellow : Chalk.board);
    p.circle(dir === 1 ? x0 + w - 4 : x0 + 4, mid, 12);
  }
  // NOR gate: an OR shape with a bubble on its point.
  function norGate(x0, y0, v) {
    const w = 90;
    const h = 80;
    const mid = y0 + h / 2;
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.fill(v ? Chalk.yellow : Chalk.chalk);
    p.beginShape();
    p.vertex(x0, y0);
    p.bezierVertex(x0 + w * 0.5, y0, x0 + w * 0.85, y0 + h * 0.2, x0 + w, mid);
    p.bezierVertex(x0 + w * 0.85, y0 + h * 0.8, x0 + w * 0.5, y0 + h, x0, y0 + h);
    p.bezierVertex(x0 + w * 0.3, y0 + h * 0.7, x0 + w * 0.3, y0 + h * 0.3, x0, y0);
    p.endShape(p.CLOSE);
    p.fill(v ? Chalk.yellow : Chalk.board);
    p.circle(x0 + w + 6, mid, 12);
  }

  // ---------- Two NOT gates in a ring ----------

  // Draws the ring: gate 1 reads Q-bar and writes Q, gate 2 reads Q and writes Q-bar
  function drawNot() {
    wire([[280, 400], [280, 160], [380, 160]], Qb); // Qb comes back round to gate 1
    wire([[472, 160], [620, 160], [620, 400], [470, 400]], Q); // Q goes round to gate 2
    wire([[378, 400], [280, 400]], Qb);
    wire([[620, 160], [668, 160]], Q);
    wire([[280, 400], [232, 400]], Qb);
    notGate(380, 120, 1, Q);
    notGate(380, 360, -1, Qb);
    dot(620, 160, Q);
    dot(280, 400, Qb);
    lamp(700, 160, Q, "Q");
    lamp(200, 400, Qb, "Q-bar");
    label("NOT gate 1: Q = NOT Q-bar", 425, 100, p.CENTER, 16);
    label("NOT gate 2: Q-bar = NOT Q", 425, 480, p.CENTER, 16);
    if (forced !== null) {
      // A hand pushing the wire to a fixed value.
      SimKit.arrow(p, 620, 70, 0, 74, Chalk.pink, "");
      label(`hand holds Q at ${forced}`, 620, 52, p.CENTER, 16, Chalk.pink);
    }
    label(forced === null ? "Tap the Q lamp to force it to the other value." : "Tap the Q lamp again to let go.", narrow ? 170 : 100, 535, p.LEFT, 15);
  }

  // ---------- SR latch: two NOR gates, each fed by the other ----------

  // Draws both NOR gates with their cross-wired feedback, the lamps and the truth table
  function drawSR() {
    // Inputs R and S
    wire([[160, 120], [314, 120]], R);
    wire([[160, 380], [314, 380]], S);
    inputKnob(130, 120, "R", R);
    inputKnob(130, 380, "S", S);
    // Gate 1: Q = NOR(R, Qb)
    wire([[402, 140], [590, 140]], Q);
    wire([[480, 140], [480, 270], [260, 270], [260, 340], [314, 340]], Q); // Q feeds gate 2
    // Gate 2: Qb = NOR(S, Q)
    wire([[402, 360], [590, 360]], Qb);
    wire([[560, 360], [560, 230], [240, 230], [240, 160], [314, 160]], Qb); // Qb feeds gate 1
    norGate(300, 100, Q);
    norGate(300, 320, Qb);
    dot(480, 140, Q);
    dot(560, 360, Qb);
    lamp(625, 140, Q, "Q");
    lamp(625, 360, Qb, "Q-bar");
    label("NOR 1", 345, 90, p.CENTER, 15);
    label("NOR 2", 345, 420, p.CENTER, 15);
    label("R = reset", 130, 70, p.CENTER, 15);
    label("S = set", 130, 430, p.CENTER, 15);
    label("Tap S or R to flip it.", narrow ? 80 : 100, 535, p.LEFT, 15);
    drawSRTable();
  }

  // Round button-like display for an input; green when 1, pink when 0
  function inputKnob(cx, cy, name, v) {
    p.stroke(v ? Chalk.green : Chalk.pink);
    p.strokeWeight(4);
    p.fill(v ? Chalk.green : Chalk.pink);
    p.circle(cx, cy, 60);
    // The name stands beside it already, and a phone has room for only the value
    label(SimKit.small(p) ? `${v}` : `${name} = ${v}`, cx, cy, p.CENTER, 18, Chalk.board);
  }

  // Truth table for S and R, with the row matching the current inputs highlighted
  function drawSRTable() {
    // S, R and the result for each combination
    const rows = [
      [0, 0, "keeps Q"],
      [0, 1, "Q = 0"],
      [1, 0, "Q = 1"],
      [1, 1, "avoid"],
    ];
    // On a phone the table sits under the circuit
    const dx = narrow ? -450 : 0;
    const x0 = 690 + dx;
    const y0 = narrow ? 500 + 60 : 220;
    const rh = 44;
    label("S", 725 + dx, y0, p.CENTER, 20, Chalk.chalk);
    label("R", 785 + dx, y0, p.CENTER, 20, Chalk.chalk);
    label("result", 870 + dx, y0, p.CENTER, 20, Chalk.chalk);
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(x0, y0 + 20, x0 + 250, y0 + 20);
    // Highlight the active row, then print its cells
    rows.forEach(([s, r, t], i) => {
      const y = y0 + 20 + rh * (i + 0.5);
      if (s === S && r === R) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 45));
        p.rect(x0, y - rh / 2, 250, rh, 6);
      }
      label(`${s}`, 725 + dx, y, p.CENTER, 22, Chalk.chalk);
      label(`${r}`, 785 + dx, y, p.CENTER, 22, Chalk.chalk);
      label(t, 870 + dx, y, p.CENTER, 19, i === 3 ? Chalk.pink : Chalk.yellow);
    });
  }
});
