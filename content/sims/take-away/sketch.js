// take-away/sketch.js - Draws four-bit numbers below zero and an adder that subtracts.
//
// Three views, picked with the buttons or the page address:
//   ?mode=wheel     one pattern on a ring of sixteen, read as a plain count and as a signed number
//   ?mode=subtract  A and B go into the four-bit adder; a switch flips B and sets the carry in (default)
//   ?mode=flags     the same adder, with the zero and carry flags and what each one says
// The arithmetic is in rules.js. Nothing here needs dragging: tap a bit, press a button, or press a key.

// Canvas size in drawing units. One upright layout serves every screen: a lesson page gives the simulation
// a narrow column even on a desktop, so the drawing is made for that width and never grows past 620 pixels.
const W = 540;
const H = 630;
const WIDEST = 620;
// Where the four bit columns sit in the adder views (8s, 4s, 2s, 1s)
const COLS = [140, 240, 340, 440];
const CELL = { w: 80, h: 56 };
const ROWS = { a: 84, b: 190, sent: 296, adder: 380, sum: 468, foot: 582 };
// The ring of sixteen in the wheel view, and the four bits in its middle
const RING = { x: 270, y: 296, r: 172 };
const MID = { x: 204, step: 44, y: 268 };

const T = TakeAway;
const VIEWS = ["wheel", "subtract", "flags"];
const TITLES = {
  wheel: "Ring of sixteen: four bits read two ways",
  subtract: "Take away: subtracting with an adder",
  flags: "Flags: what the adder noticed",
};
const HINTS = {
  wheel: "One pattern of four bits, on a ring of all sixteen. Tap a bit or press <b>8</b>, <b>4</b>, <b>2</b> or <b>1</b> to flip it. <b>U</b> goes up one, <b>D</b> goes down one, <b>F</b> flips every bit, <b>S</b> starts over.",
  subtract: "Two numbers go into the four-bit adder. Tap any bit of A or B to flip it. <b>M</b> turns the subtract switch on and off, <b>S</b> starts over.",
  flags: "The adder with its two flags. Tap any bit of A or B to flip it. <b>M</b> turns the subtract switch on and off, <b>S</b> starts over. The numbers are read as plain counts, 0 to 15.",
};

// State shared by the buttons and the drawing
let view = "subtract";
let a = 5;
let b = 3;
let subtract = true;
let last = ""; // the last thing done in the wheel view, for its sentence
let readouts, viewBtns, bitBtnsA, bitBtnsB, btns;

// Puts every view back to its starting numbers
function startOver() {
  a = view === "wheel" ? 3 : 5;
  b = 3;
  subtract = view !== "wheel";
  last = "";
  refresh();
}
function setView(v) {
  view = VIEWS.includes(v) ? v : "subtract";
  // The wheel names its readouts differently, so build them again for the view
  const box = document.getElementById("readouts");
  box.textContent = "";
  readouts = SimKit.readouts(
    box,
    view === "wheel" ? { one: "Bits", two: "As a plain count", three: "As a signed number", what: "What is happening" } : { one: "A", two: "B", three: "Answer", what: "What is happening" },
  );
  startOver();
}
// Flips one bit of A or B; place is 8, 4, 2 or 1
function flipBit(which, place) {
  if (which === "a") a ^= place;
  else b ^= place;
  last = "";
  refresh();
}
// Wheel view moves
let walking = 0;
// Takes 5 away one step at a time, and says where the ring wraps
function walkBack() {
  clearInterval(walking);
  let left = 5, said = "";
  walking = setInterval(() => {
    if (!left-- || view !== "wheel") return clearInterval(walking);
    const was = a;
    step(-1);
    if (was === 0) said += " It passed from 0 round to 15: as a plain count, that is a borrow.";
    if (was === 8) said += " It passed from −8 round to 7: as a signed number, that is overflow.";
    readouts.set("what", `Taking away 5: ${5 - left} done.${said}`);
  }, 450);
}
function step(by) {
  a = (a + by + T.SIZE) & T.MASK;
  last = by > 0 ? "up" : "down";
  refresh();
}
function flipAll() {
  a = T.flipped(a);
  last = "flip";
  refresh();
}
function toggleSubtract() {
  if (view === "wheel") return;
  subtract = !subtract;
  refresh();
}

// Brings the buttons, the hint and the readouts in line with the state
function refresh() {
  if (!btns) return;
  const wheel = view === "wheel";
  document.getElementById("hint").innerHTML = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  T.PLACES.forEach((place, i) => {
    const onA = a & place ? 1 : 0;
    bitBtnsA[i].textContent = `${wheel ? "" : "A, "}${place}s bit: ${onA}`;
    bitBtnsA[i].setAttribute("aria-pressed", onA ? "true" : "false");
    const onB = b & place ? 1 : 0;
    bitBtnsB[i].textContent = `B, ${place}s bit: ${onB}`;
    bitBtnsB[i].setAttribute("aria-pressed", onB ? "true" : "false");
  });
  document.getElementById("bitsB").style.display = wheel ? "none" : "";
  btns.up.style.display = btns.down.style.display = btns.flip.style.display = btns.walk.style.display = wheel ? "" : "none";
  btns.sub.style.display = wheel ? "none" : "";
  btns.sub.textContent = `Subtract switch (M): ${subtract ? "on" : "off"}`;
  btns.sub.setAttribute("aria-pressed", subtract ? "true" : "false");

  if (wheel) {
    readouts.set("one", T.bitsOf(a));
    readouts.set("two", `${a}`);
    readouts.set("three", T.show(T.signedOf(a)));
    readouts.set("what", T.tellWheel(a, last));
    return;
  }
  const w = T.work(a, b, subtract);
  readouts.set("one", `${T.bitsOf(a)} (${a})`);
  readouts.set("two", `${T.bitsOf(b)} (${b})`);
  readouts.set("three", view === "flags" ? `${T.bitsOf(w.sum)} (${w.sum}), Z = ${w.zero}, C = ${w.carry}` : `${T.bitsOf(w.sum)}, carry out ${w.carry}`);
  // Read as signed numbers, the true answer may not fit in four bits
  const real = T.signedOf(a) + (subtract ? -T.signedOf(b) : T.signedOf(b));
  const over = view === "subtract" && (real < -8 || real > 7) ? ` Read as signed numbers this is overflow: ${T.show(T.signedOf(a))} ${subtract ? "−" : "+"} ${T.show(T.signedOf(b))} is ${T.show(real)}, outside −8 to 7, and the bits read ${T.show(T.signedOf(w.sum))}.` : "";
  readouts.set("what", (view === "flags" ? T.tellFlags(w) : T.tellSubtract(w)) + over);
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    fit();
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [
      SimKit.button(views, { label: "Ring of sixteen", onClick: () => setView("wheel") }),
      SimKit.button(views, { label: "Subtract", onClick: () => setView("subtract") }),
      SimKit.button(views, { label: "Flags", onClick: () => setView("flags") }),
    ];
    bitBtnsA = T.PLACES.map((place) => SimKit.button(document.getElementById("bitsA"), { label: "", onClick: () => flipBit("a", place) }));
    bitBtnsB = T.PLACES.map((place) => SimKit.button(document.getElementById("bitsB"), { label: "", onClick: () => flipBit("b", place) }));
    const row = document.getElementById("buttons");
    btns = {
      up: SimKit.button(row, { label: "Up one (U)", onClick: () => step(1) }),
      down: SimKit.button(row, { label: "Down one (D)", onClick: () => step(-1) }),
      flip: SimKit.button(row, { label: "Flip every bit (F)", onClick: flipAll }),
      walk: SimKit.button(row, { label: "Take away 5, step by step", onClick: walkBack }),
      sub: SimKit.button(row, { label: "", onClick: toggleSubtract }),
      again: SimKit.button(row, { label: "Start over (S)", onClick: startOver }),
    };
    const wanted = new URLSearchParams(window.location.search).get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    setView(wanted || "subtract");

    // One pointer listener covers mouse, touch and pen. A tap on a drawn bit flips it
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      if (view === "wheel") {
        T.PLACES.forEach((place, i) => {
          if (Math.abs(x - (MID.x + i * MID.step)) < MID.step / 2 && Math.abs(y - MID.y) < 34) flipBit("a", place);
        });
        return;
      }
      COLS.forEach((cx, i) => {
        if (Math.abs(x - cx) > CELL.w / 2 + 8) return;
        if (Math.abs(y - ROWS.a) < CELL.h / 2 + 8) flipBit("a", T.PLACES[i]);
        else if (Math.abs(y - ROWS.b) < CELL.h / 2 + 8) flipBit("b", T.PLACES[i]);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "s") startOver();
      else if (k === "m") toggleSubtract();
      else if (view === "wheel" && k === "u") step(1);
      else if (view === "wheel" && k === "d") step(-1);
      else if (view === "wheel" && k === "f") flipAll();
      else if (view === "wheel" && ["8", "4", "2", "1"].includes(k)) flipBit("a", Number(k));
    });
  };

  // Fits the canvas to the column, up to the widest size the drawing is made for
  function fit() {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p); // bright keeps words readable in its own frame
    const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * H) / W));
  }
  p.windowResized = fit;

  // A box holding one bit. Lit when the bit is 1
  function cell(x, y, bit, color, w = CELL.w, h = CELL.h) {
    p.stroke(color);
    p.strokeWeight(3);
    p.fill(bit ? SimKit.fade(p, color, 70) : SimKit.fade(p, color, 0));
    p.rect(x - w / 2, y - h / 2, w, h, 10);
    p.noStroke();
    p.fill(bit ? Chalk.chalk : Chalk.dim);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(h * 0.6);
    p.text(bit, x, y + 2);
  }
  // A row of four bits, with its name written above it on the left
  function bitRow(y, value, color, name, below = false) {
    T.PLACES.forEach((place, i) => cell(COLS[i], y, value & place ? 1 : 0, color));
    p.noStroke();
    p.textAlign(p.LEFT, p.CENTER);
    p.textSize(21);
    const [x, at] = [COLS[0] - CELL.w / 2, below ? y + CELL.h / 2 + 18 : y - CELL.h / 2 - 16];
    // A patch of board behind the name, so a wire never runs through the words
    p.fill(Chalk.board);
    p.rect(x - 4, at - 13, p.textWidth(name) + 8, 26);
    p.fill(color);
    p.text(name, x, at);
  }
  // A round lamp with a label under it
  function lamp(x, y, on, color, label) {
    p.stroke(color);
    p.strokeWeight(3);
    p.fill(on ? color : SimKit.fade(p, color, 0));
    p.circle(x, y, 44);
    p.noStroke();
    p.fill(on ? Chalk.board : Chalk.dim);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(26);
    p.text(on, x, y + 1);
    p.fill(Chalk.chalk);
    p.textSize(20);
    p.text(label, x, y + 42);
  }

  function drawAdder() {
    const w = T.work(a, b, subtract);
    const flags = view === "flags";
    // Place names above the columns
    p.noStroke();
    p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(18);
    T.PLACES.forEach((place, i) => p.text(`${place}s`, COLS[i], 14));

    // Wires from B down to what is sent, and through the adder to the answer
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    COLS.forEach((cx) => {
      p.line(cx, ROWS.b + CELL.h / 2, cx, ROWS.sent - CELL.h / 2);
      p.line(cx, ROWS.sent + CELL.h / 2, cx, ROWS.adder - 22);
      p.line(cx, ROWS.adder + 22, cx, ROWS.sum - CELL.h / 2);
    });
    // Carry in comes from the right into the ones column; carry out leaves on the left
    p.line(508, ROWS.sent + 22, 508, ROWS.adder);
    p.line(508, ROWS.adder, COLS[3] + 60, ROWS.adder);
    p.line(COLS[0] - 60, ROWS.adder, 50, ROWS.adder);
    p.line(50, ROWS.adder, 50, ROWS.sum - 22);

    bitRow(ROWS.a, a, Chalk.blue, `A = ${a}`);
    bitRow(ROWS.b, b, Chalk.pink, `B = ${b}`);
    bitRow(ROWS.sent, w.sent, subtract ? Chalk.yellow : Chalk.pink, subtract ? "B, every bit flipped" : "B, as it is");
    // The adder
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.fill(Chalk.board);
    p.rect(COLS[0] - 60, ROWS.adder - 22, COLS[3] - COLS[0] + 120, 44, 10);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(21);
    p.text("four-bit adder", (COLS[0] + COLS[3]) / 2, ROWS.adder + 1);
    lamp(508, ROWS.sent, w.carryIn, Chalk.yellow, "");
    lamp(50, ROWS.sum, w.carry, Chalk.green, "");
    p.fill(Chalk.chalk);
    p.textSize(18);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("carry in", 534, ROWS.sent - 38);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("carry out", 8, ROWS.sum + 46);

    const signed = !flags && subtract && a < b;
    bitRow(ROWS.sum, w.sum, Chalk.green, signed && b - a > 8 ? "Too far below 0 for four bits" : signed ? `Answer = ${T.show(T.signedOf(w.sum))}, read as a signed number` : `Answer = ${w.sum}`, true);

    p.noStroke();
    if (flags) {
      lamp(COLS[0] - 10, ROWS.foot, w.zero, Chalk.blue, "");
      lamp(COLS[2] - 30, ROWS.foot, w.carry, Chalk.green, "");
      p.fill(Chalk.chalk);
      p.textSize(20);
      p.textAlign(p.LEFT, p.CENTER);
      p.text("Z, zero flag", COLS[0] + 22, ROWS.foot);
      p.text("C, carry flag", COLS[2] + 2, ROWS.foot);
    } else {
      p.fill(Chalk.chalk);
      p.textSize(26);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(`${a} ${subtract ? "−" : "+"} ${b} = ${T.show(subtract ? a - b : a + b)}`, W / 2, ROWS.foot);
    }
  }

  function drawWheel() {
    // The sixteen patterns, 0000 at the top, going clockwise
    for (let n = 0; n < T.SIZE; n++) {
      const angle = (n / T.SIZE) * p.TWO_PI - p.HALF_PI;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      const here = n === a;
      if (here) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.yellow, 70));
        p.circle(RING.x + dx * RING.r, RING.y + dy * RING.r, 62);
      }
      p.noStroke();
      p.textAlign(p.CENTER, p.CENTER);
      p.fill(here ? Chalk.yellow : Chalk.chalk);
      p.textSize(19);
      p.text(T.bitsOf(n), RING.x + dx * RING.r, RING.y + dy * RING.r);
      // Outside: the signed reading. Inside: the plain count
      p.fill(T.signedOf(n) < 0 ? Chalk.pink : Chalk.green);
      p.textSize(24);
      p.text(T.show(T.signedOf(n)), RING.x + dx * (RING.r + 54), RING.y + dy * (RING.r + 54));
      p.fill(Chalk.dim);
      p.textSize(18);
      p.text(n, RING.x + dx * (RING.r - 46), RING.y + dy * (RING.r - 46));
    }
    // Dashed marks where the top bit changes: between 0111 and 1000, and between 1111 and 0000
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.drawingContext.setLineDash([6, 6]);
    for (const n of [7.5, 15.5]) {
      const angle = (n / T.SIZE) * p.TWO_PI - p.HALF_PI;
      p.line(RING.x + Math.cos(angle) * (RING.r - 60), RING.y + Math.sin(angle) * (RING.r - 60), RING.x + Math.cos(angle) * (RING.r + 70), RING.y + Math.sin(angle) * (RING.r + 70));
    }
    p.drawingContext.setLineDash([]);
    // The chosen pattern in the middle, as four bits that can be tapped
    T.PLACES.forEach((place, i) => cell(MID.x + i * MID.step, MID.y, a & place ? 1 : 0, Chalk.yellow, 40, 50));
    p.noStroke();
    p.textAlign(p.CENTER, p.CENTER);
    p.fill(Chalk.dim);
    p.textSize(18);
    p.text(`plain count ${a}`, RING.x, MID.y + 48);
    p.fill(T.signedOf(a) < 0 ? Chalk.pink : Chalk.green);
    p.textSize(20);
    p.text(`signed ${T.show(T.signedOf(a))}`, RING.x, MID.y + 74);
    // Key to the two rings of numbers
    p.textSize(18);
    p.fill(Chalk.green);
    p.text("outside the ring: read as a signed number", W / 2, 578);
    p.fill(Chalk.dim);
    p.text("inside the ring: read as a plain count", W / 2, 606);
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "wheel") drawWheel();
    else drawAdder();
    p.pop();
  };
});
