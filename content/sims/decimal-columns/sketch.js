// decimal-columns/sketch.js - Draws two decimals in place-value columns, and a fraction divided out digit by digit.
//
// Two views:
//   ?mode=sum     add or take away two decimals with the points lined up (default); a tick box shows the same
//                 numbers written the wrong way, with their last digits lined up
//   ?mode=divide  a fraction as a decimal: divide, write the digit, trade what is left for ten of the next place
// For pictures: ?mode=sum&a=5&b=1.375&take=1&wrong=1 and ?mode=divide&top=1&bottom=7
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = DecimalColumns;
const COLS = [130, 200, 290, 370, 450];
const POINT = 245;
const ROWS = { head: 30, marks: 72, first: 118, second: 168, rule: 198, answer: 238, note: 304 };

let view = "sum";
const sum = { ...M.START };
const frac = { ...M.START_DIVIDE };
let wrong = false;
let yourself = false; // the answer row is the learner's to write
let mine = {}; // column -> the digit written there
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const adding = view === "sum";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === adding));
    b.className = (i === 0) === adding ? "primary" : "";
  });
  for (const key of ["firstWholes", "firstExtra", "secondWholes", "secondExtra"]) sliders[key].input.closest(".control").style.display = adding ? "" : "none";
  for (const key of ["take", "wrong", "own"]) sliders[key].input.closest(".check").style.display = adding ? "" : "none";
  for (const key of ["top", "bottom"]) sliders[key].input.closest(".control").style.display = adding ? "none" : "";
  for (const key of ["sum", "estimate", "answer"]) readouts.row(key).style.display = adding ? "" : "none";
  for (const key of ["decimal", "why"]) readouts.row(key).style.display = adding ? "none" : "";
  document.getElementById("hint").textContent = adding
    ? "Two decimals, written one under the other with their points in line. Each column holds one size of piece, and empty places are filled with pale zeros."
    : "A fraction is a division. Divide, write the digit, then trade what is left over for ten of the next smaller piece and divide again.";
  if (adding) {
    const w = M.work(sum);
    readouts.set("sum", `${M.name(w.first)} ${w.sign} ${M.name(w.second)}`);
    readouts.set("estimate", M.estimate(sum));
    const asked = JSON.stringify(sum);
    if (asked !== refresh.asked) { refresh.asked = asked; mine = {}; }
    readouts.set("answer", !w.done ? "the second number is bigger, so there is nothing to take it from" : yourself && !solved() ? "yours to write" : M.name(w.done.total));
  } else {
    readouts.set("decimal", `${frac.top}/${frac.bottom} = ${M.say(frac.top, frac.bottom)}`);
    readouts.set("why", M.why(frac.top, frac.bottom));
  }
}

// The columns the answer needs, and whether what is written in them is right
function columns() {
  const w = M.work(sum);
  const shown = Math.max(w.shown, w.done ? M.places(w.done.total) : 0);
  const d = w.done ? M.digits(w.done.total) : [];
  return (d[0] ? [0] : []).concat([1], Array.from({ length: shown }, (_, i) => 2 + i)).map((i) => ({ i, digit: d[i] }));
}
const solved = () => columns().every((c) => mine[c.i] === c.digit);

function setView(next) {
  view = next === "divide" ? "divide" : "sum";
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
    viewBtns = [SimKit.button(views, { label: "Add and take away", onClick: () => setView("sum") }), SimKit.button(views, { label: "A fraction as a decimal", onClick: () => setView("divide") })];
    const box = document.getElementById("readouts");
    const labels = { sum: "The sum", estimate: "To the nearest whole first", answer: "Answer", decimal: "As a decimal", why: "Why" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key, scale = 1) => (v) => {
      target[key] = Math.round(v * scale);
      refresh();
    };
    sliders.firstWholes = SimKit.slider(controls, { label: "First number: ones", min: 0, max: 9, step: 1, value: sum.firstWholes, digits: 0, onChange: change(sum, "firstWholes") });
    sliders.firstExtra = SimKit.slider(controls, { label: "First number: after the point", min: 0, max: 0.975, step: 0.025, value: sum.firstExtra / 1000, digits: 3, onChange: change(sum, "firstExtra", 1000) });
    sliders.secondWholes = SimKit.slider(controls, { label: "Second number: ones", min: 0, max: 9, step: 1, value: sum.secondWholes, digits: 0, onChange: change(sum, "secondWholes") });
    sliders.secondExtra = SimKit.slider(controls, { label: "Second number: after the point", min: 0, max: 0.975, step: 0.025, value: sum.secondExtra / 1000, digits: 3, onChange: change(sum, "secondExtra", 1000) });
    sliders.take = SimKit.checkbox(controls, { label: "Take the second number away", checked: false, onChange: change(sum, "takeAway") });
    sliders.wrong = SimKit.checkbox(controls, {
      label: "Write it the wrong way, last digits in line",
      checked: false,
      onChange: (v) => {
        wrong = v;
        refresh();
      },
    });
    sliders.own = SimKit.checkbox(controls, { label: "Write the answer yourself", onChange: (v) => { yourself = v; mine = {}; refresh(); } });
    // Tap a place in the answer row to write a digit there; tap again for the next one
    const canvas = stage.querySelector("canvas");
    canvas.addEventListener("click", (e) => {
      if (view !== "sum" || !yourself || wrong) return;
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width, y = ((e.clientY - box.top) * H) / box.height;
      const cell = columns().find((c) => Math.abs(x - COLS[c.i]) < 34 && Math.abs(y - ROWS.answer) < 30);
      if (!cell) return;
      mine[cell.i] = mine[cell.i] === undefined ? 0 : (mine[cell.i] + 1) % 10;
      refresh();
    });
    sliders.top = SimKit.slider(controls, { label: "Top of the fraction", min: 1, max: 12, step: 1, value: frac.top, digits: 0, onChange: change(frac, "top") });
    sliders.bottom = SimKit.slider(controls, { label: "Bottom of the fraction", min: 2, max: 12, step: 1, value: frac.bottom, digits: 0, onChange: change(frac, "bottom") });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    for (const [name, wholes, extra] of [["a", "firstWholes", "firstExtra"], ["b", "secondWholes", "secondExtra"]]) {
      if (!asked.has(name)) continue;
      const count = Math.max(0, Math.min(9975, Math.round((Number(asked.get(name)) || 0) * 40) * 25));
      sum[wholes] = Math.floor(count / 1000);
      sum[extra] = count % 1000;
      sliders[wholes].set(sum[wholes]);
      sliders[extra].set(sum[extra] / 1000);
    }
    if (asked.get("take")) {
      sum.takeAway = true;
      sliders.take.input.checked = true;
    }
    if (asked.get("wrong")) {
      wrong = true;
      sliders.wrong.input.checked = true;
    }
    const whole = (name, least, most) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round(Number(asked.get(name))) || least)) : null);
    frac.top = whole("top", 1, 12) ?? frac.top;
    frac.bottom = whole("bottom", 2, 12) ?? frac.bottom;
    sliders.top.set(frac.top);
    sliders.bottom.set(frac.bottom);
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

  // One number across the columns. Places it doesn't use, up to `shown` places after the point, get pale zeros
  function inColumns(count, y, shown, tint) {
    const d = M.digits(count);
    const own = M.places(count);
    if (d[0]) words(String(d[0]), COLS[0], y, 30, tint);
    words(String(d[1]), COLS[1], y, 30, tint);
    if (shown > 0) words(".", POINT, y, 30, own ? tint : Chalk.dim);
    for (let i = 0; i < shown; i++) words(String(d[2 + i]), COLS[2 + i], y, 30, i < own ? tint : Chalk.dim);
  }

  // The same number written as a plain string whose last digit sits in the last column
  function lastInLine(count, y, tint) {
    const text = M.name(count);
    [...text].reverse().forEach((mark, i) => words(mark, COLS[4] - i * 46, y, 30, tint));
  }

  function drawSum() {
    const w = M.work(sum);
    if (wrong) {
      const clash = M.lastDigits(w.first, w.second);
      lastInLine(w.first, ROWS.first, Chalk.chalk);
      lastInLine(w.second, ROWS.second, Chalk.chalk);
      words(w.sign, 60, ROWS.second, 30, Chalk.chalk);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.line(40, ROWS.rule, W - 40, ROWS.rule);
      words("?", COLS[4], ROWS.answer, 30, Chalk.pink);
      if (clash) {
        const digits = (count) => Number(M.name(count).replace(".", ""));
        const places = Math.max(M.places(w.first), M.places(w.second));
        const got = (digits(w.first) + (sum.takeAway ? -1 : 1) * digits(w.second)) / 10 ** places;
        words(`Lined up like this you might get ${got.toFixed(places)}`, W / 2, ROWS.note + 26, 19, Chalk.pink);
      }
      words(clash ? `The points don't line up: ${clash.first} sit over ${clash.second}` : "Same number of digits after the point, so the points still line up", W / 2, ROWS.note, 19, clash ? Chalk.pink : Chalk.chalk);
      return;
    }
    const shown = Math.max(w.shown, w.done ? M.places(w.done.total) : 0);
    M.COLUMNS.forEach((head, i) => {
      if (i >= 2 + shown || (i === 0 && ![w.first, w.second, w.done ? w.done.total : 0].some((n) => n >= 10000))) return;
      words(head, COLS[i], ROWS.head, 19, Chalk.dim);
    });
    inColumns(w.first, ROWS.first, shown, Chalk.chalk);
    inColumns(w.second, ROWS.second, shown, Chalk.chalk);
    words(w.sign, 60, ROWS.second, 30, Chalk.chalk);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(40, ROWS.rule, W - 40, ROWS.rule);
    if (!w.done) {
      words("The second number is bigger", W / 2, ROWS.note, 19, Chalk.pink);
      return;
    }
    if (yourself) {
      for (const c of columns()) {
        p.noFill();
        p.stroke(mine[c.i] === undefined ? Chalk.yellow : mine[c.i] === c.digit ? Chalk.green : Chalk.pink);
        p.strokeWeight(2);
        p.rect(COLS[c.i] - 24, ROWS.answer - 24, 48, 48, 8);
        if (mine[c.i] !== undefined) words(String(mine[c.i]), COLS[c.i], ROWS.answer, 30, mine[c.i] === c.digit ? Chalk.green : Chalk.pink);
      }
      if (columns().length > 1) words(".", POINT, ROWS.answer, 30, Chalk.chalk);
      words(solved() ? "Every place is right" : "Tap a box to write its digit. Start at the right", W / 2, ROWS.note, 19, solved() ? Chalk.green : Chalk.chalk);
      return;
    }
    // A small 1 over each column that was carried into, or that gave one of its own to the column on its right
    w.done.marks.forEach((marked, i) => marked && words(sum.takeAway ? "−1" : "+1", COLS[i], ROWS.marks, 19, Chalk.yellow));
    inColumns(w.done.total, ROWS.answer, shown, Chalk.green);
    const any = w.done.marks.some(Boolean);
    words(!any ? "Every column worked by itself" : sum.takeAway ? "−1: that column gave one to its right" : "+1: carried, from ten in the column to its right", W / 2, ROWS.note, 19, Chalk.yellow);
  }

  function drawDivide() {
    const d = M.divide(frac.top, frac.bottom);
    const w = M.written(frac.top, frac.bottom);
    const start = `${frac.top} ÷ ${frac.bottom} = ${w.lead}`;
    p.textSize(24);
    p.textAlign(p.LEFT, p.CENTER);
    words(`${start}${w.block}${w.block ? "…" : ""}`, 20, 30, 24, Chalk.green, p.LEFT);
    if (w.block) {
      // A bar over the block of digits that repeats
      p.textSize(24);
      const from = 20 + p.textWidth(start);
      p.stroke(Chalk.green);
      p.strokeWeight(2);
      p.line(from, 14, from + p.textWidth(w.block), 14);
    }
    d.steps.forEach((s, i) => {
      const last = i === d.steps.length - 1;
      const end = !last ? "" : d.ends ? ": it ends" : " again: it repeats";
      words(`${s.from} ÷ ${frac.bottom} → ${s.digit}, with ${s.left} left${end}`, 20, 76 + i * 34, 19, last ? (d.ends ? Chalk.green : Chalk.yellow) : Chalk.chalk, p.LEFT);
    });
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "sum") drawSum();
    else drawDivide();
    p.pop();
  };
});
