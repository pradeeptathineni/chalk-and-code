// paper-times/sketch.js - Draws a whole number multiplied in place-value columns, the way it is done on paper.
//
// Two views:
//   ?mode=one  by one digit, with every carry shown (default)
//   ?mode=two  by a two-digit number: a row for the ones digit, a row for the tens digit, then the two added
// For pictures: ?mode=one&n=347&by=6&hide=1 and ?mode=two&n=236&by=24&zero=1
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 360;
const M = PaperTimes;
const COLS = [180, 260, 340, 420, 500];
const ONE = { head: 28, marks: 74, top: 120, by: 170, rule: 200, answer: 244, note: 318 };
const TWO = { head: 26, top: 64, by: 104, rule: 132, first: 166, second: 208, under: 238, answer: 272, note: 330 };

let view = "one";
const one = { ...M.START };
const two = { ...M.START_TWO };
let hidden = false;
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const single = view === "one";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === single));
    b.className = (i === 0) === single ? "primary" : "";
  });
  for (const key of ["hundreds", "rest", "by"]) sliders[key].input.closest(".control").style.display = single ? "" : "none";
  for (const key of ["twoHundreds", "twoRest", "tens", "ones"]) sliders[key].input.closest(".control").style.display = single ? "none" : "";
  sliders.noZero.input.closest(".check").style.display = single ? "none" : "";
  for (const key of ["steps", "parts"]) readouts.row(key).style.display = single ? "" : "none";
  for (const key of ["rowOnes", "rowTens"]) readouts.row(key).style.display = single ? "none" : "";
  document.getElementById("hint").textContent = single
    ? "Multiply each column by the one digit, starting from the right. Ten or more in a column: keep the ones digit there and carry the tens to the next column."
    : "One row for the ones digit of the multiplier, one row for its tens digit, then add the two rows.";
  const n = single ? M.amount(one.hundreds, one.rest) : M.amount(two.hundreds, two.rest);
  const by = single ? one.by : two.tens * 10 + two.ones;
  readouts.set("sum", `${M.name(n)} × ${by}`);
  readouts.set("estimate", M.estimate(n, by));
  if (single) {
    const done = M.byDigit(n, one.by);
    readouts.set("steps", hidden ? "hidden" : done.steps.map((s) => `${M.NAMES[s.column]}: ${s.sum}`).join("; "));
    readouts.set("parts", hidden ? "hidden" : M.partsLine(n, one.by));
    readouts.set("answer", hidden ? "hidden" : M.name(done.total));
  } else {
    const done = M.byTwo(n, two.tens, two.ones);
    readouts.set("rowOnes", hidden ? "hidden" : `${M.name(n)} × ${two.ones} = ${M.name(done.rowOnes)}`);
    readouts.set("rowTens", hidden ? "hidden" : two.noZero ? `${M.name(done.slipRow)}, with the zero left out` : `${M.name(n)} × ${two.tens * 10} = ${M.name(done.rowTens)}`);
    readouts.set("answer", hidden ? "hidden" : two.noZero ? `${M.name(done.slipTotal)}, which is wrong` : M.name(done.total));
  }
}

function setView(next) {
  view = next === "two" ? "two" : "one";
  refresh();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "By one digit", onClick: () => setView("one") }), SimKit.button(views, { label: "By two digits", onClick: () => setView("two") })];
    const box = document.getElementById("readouts");
    const labels = { sum: "On the board", estimate: "Rounded first", steps: "Column by column", parts: "As parts of a rectangle", rowOnes: "Row for the ones digit", rowTens: "Row for the tens digit", answer: "Answer" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = typeof v === "boolean" ? v : Math.round(v);
      refresh();
    };
    const whole = (label, target, key, min, max) => SimKit.slider(controls, { label, min, max, step: 1, value: target[key], digits: 0, onChange: change(target, key) });
    sliders.hundreds = whole("Top number: how many hundreds", one, "hundreds", 0, 9);
    sliders.rest = whole("Top number: tens and ones", one, "rest", 0, 99);
    sliders.by = whole("Multiply by (one digit)", one, "by", 2, 9);
    sliders.twoHundreds = whole("Top number: how many hundreds", two, "hundreds", 0, 9);
    sliders.twoRest = whole("Top number: tens and ones", two, "rest", 0, 99);
    sliders.tens = whole("Multiply by: tens digit", two, "tens", 1, 9);
    sliders.ones = whole("Multiply by: ones digit", two, "ones", 0, 9);
    sliders.noZero = SimKit.checkbox(controls, { label: "Leave out the zero in the second row", checked: false, onChange: change(two, "noZero") });
    sliders.hide = SimKit.checkbox(controls, {
      label: "Hide the answer",
      checked: false,
      onChange: (v) => {
        hidden = v;
        refresh();
      },
    });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const set = (slider, target, key, value) => {
      target[key] = value;
      sliders[slider].set(value);
    };
    const number = (name, max) => (asked.has(name) ? Math.max(0, Math.min(max, Math.round(Number(asked.get(name))) || 0)) : null);
    const n = number("n", 999);
    if (n !== null) {
      set("hundreds", one, "hundreds", Math.floor(n / 100));
      set("rest", one, "rest", n % 100);
      set("twoHundreds", two, "hundreds", Math.floor(n / 100));
      set("twoRest", two, "rest", n % 100);
    }
    const by = number("by", 99);
    if (by !== null && asked.get("mode") === "two" && by >= 10) {
      set("tens", two, "tens", Math.floor(by / 10));
      set("ones", two, "ones", by % 10);
    } else if (by !== null && by >= 2 && by <= 9) set("by", one, "by", by);
    if (asked.get("zero")) {
      two.noZero = true;
      sliders.noZero.input.checked = true;
    }
    if (asked.get("hide")) {
      hidden = true;
      sliders.hide.input.checked = true;
    }
    setView(asked.get("mode"));
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };

  // One number across the columns, with no zeros in front of its first digit
  function inColumns(count, y, tint) {
    const d = M.digits(count);
    const first = Math.min(4, d.findIndex((digit) => digit > 0) < 0 ? 4 : d.findIndex((digit) => digit > 0));
    for (let i = first; i < 5; i++) words(String(d[i]), COLS[i], y, 30, tint);
  }

  function heads(widest, y) {
    M.COLUMNS.forEach((head, i) => {
      if (widest >= 10 ** (4 - i) || i === 4) words(head, COLS[i], y, 19, Chalk.dim);
    });
  }

  function rule(y, from = 30) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(from, y, W - 14, y);
  }

  function drawOne() {
    const n = M.amount(one.hundreds, one.rest);
    const done = M.byDigit(n, one.by);
    heads(hidden ? n : done.total, ONE.head);
    inColumns(n, ONE.top, Chalk.chalk);
    words("×", 110, ONE.by, 30, Chalk.chalk);
    words(String(one.by), COLS[4], ONE.by, 30, Chalk.chalk);
    rule(ONE.rule, 90);
    if (hidden) {
      words("?", COLS[4], ONE.answer, 30, Chalk.yellow);
      words("Work it out on paper first", W / 2, ONE.note, 19, Chalk.chalk);
      return;
    }
    done.carried.forEach((carry, i) => carry > 0 && words(`+${carry}`, COLS[i], ONE.marks, 22, Chalk.yellow));
    inColumns(done.total, ONE.answer, Chalk.green);
    words(done.carried.some(Boolean) ? "+ was carried from the column at right" : "Nothing to carry this time", W / 2, ONE.note, 19, Chalk.yellow);
  }

  function drawTwo() {
    const n = M.amount(two.hundreds, two.rest);
    const done = M.byTwo(n, two.tens, two.ones);
    const total = two.noZero ? done.slipTotal : done.total;
    heads(hidden ? n : Math.max(total, done.rowOnes, two.noZero ? done.slipRow : done.rowTens, n), TWO.head);
    inColumns(n, TWO.top, Chalk.chalk);
    words("×", 110, TWO.by, 30, Chalk.chalk);
    words(String(two.tens), COLS[3], TWO.by, 30, Chalk.chalk);
    words(String(two.ones), COLS[4], TWO.by, 30, Chalk.chalk);
    rule(TWO.rule, 90);
    words(`× ${two.ones}`, 56, TWO.first, 22, Chalk.dim);
    words(`× ${two.noZero ? two.tens : two.tens * 10}`, 56, TWO.second, 22, two.noZero ? Chalk.pink : Chalk.dim);
    rule(TWO.under, 90);
    if (hidden) {
      for (const y of [TWO.first, TWO.second, TWO.answer]) words("?", COLS[4], y, 30, Chalk.yellow);
      words("Work out both rows on paper first", W / 2, TWO.note, 19, Chalk.chalk);
      return;
    }
    inColumns(done.rowOnes, TWO.first, Chalk.yellow);
    inColumns(two.noZero ? done.slipRow : done.rowTens, TWO.second, two.noZero ? Chalk.pink : Chalk.yellow);
    inColumns(total, TWO.answer, two.noZero ? Chalk.pink : Chalk.green);
    words(two.noZero ? "Wrong: the second row counts tens" : "Two rows, added", W / 2, TWO.note, 19, two.noZero ? Chalk.pink : Chalk.chalk);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "one") drawOne();
    else drawTwo();
    p.pop();
  };
});
