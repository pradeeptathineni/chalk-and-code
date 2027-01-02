// paper-sums/sketch.js - Draws two whole numbers in place-value columns, added or taken away the way it is done on paper,
// and one number on a stretch of number line between the two round numbers nearest to it.
//
// Two views:
//   ?mode=sum    add or take away two numbers up to 9,999 (default), with every carry and every opened piece shown
//   ?mode=round  round a number to the nearest ten, hundred, or thousand
// For pictures: ?mode=sum&a=4003&b=1267&take=1&hide=1 and ?mode=round&n=3437&place=100
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = PaperSums;
const COLS = [120, 205, 290, 375, 460];
const ROWS = { head: 28, marks: 74, first: 120, second: 170, rule: 200, answer: 240, note: 306 };
const LINE = { from: 60, to: 480, y: 170 };

let view = "sum";
const sum = { ...M.START };
const rounding = { ...M.START_ROUND };
let hidden = false;
let readouts, viewBtns, placeBtns;
// Doing it yourself: a box for each column's digit, and a tick for each carry or opened piece
let mine = false, columnsFor = "";
function columns() {
  const box = document.getElementById("mine");
  if (!box) return;
  const show = mine && view === "sum";
  box.hidden = !show;
  const w = M.work(sum);
  const key = show ? `${w.first}${w.sign}${w.second}` : "";
  if (key === columnsFor) return;
  columnsFor = key;
  box.replaceChildren();
  if (!show || !w.done) return;
  const widest = Math.max(w.first, w.second, w.done.total);
  const row = document.createElement("div");
  row.className = "cols";
  const cells = M.COLUMNS.flatMap((head, i) => {
    if (widest < 10 ** (4 - i)) return [];
    const cell = document.createElement("div");
    cell.innerHTML = `<b>${head}</b><label><input type="checkbox" aria-label="${sum.takeAway ? "Gave one of its own" : "Got a carried 1"}, ${M.NAMES[i]}" /> ${sum.takeAway ? "gave" : "+1"}</label><input type="text" inputmode="numeric" maxlength="1" aria-label="Answer digit, ${M.NAMES[i]}" />`;
    row.append(cell);
    const [tick, digit] = cell.querySelectorAll("input");
    return [{ i, tick, digit }];
  });
  const say = document.createElement("p");
  say.className = "hint";
  say.setAttribute("role", "status");
  say.textContent = sum.takeAway ? "Start at the right. Write each digit, and tick each column that gave one of its own." : "Start at the right. Write each digit, and tick each column a 1 was carried into.";
  const check = document.createElement("button");
  check.type = "button";
  check.className = "primary";
  check.textContent = "Check my columns";
  check.addEventListener("click", () => {
    // The first wrong column from the right is the one to look at: mistakes spread leftward from it
    const digits = M.digits(w.done.total);
    const wrong = [...cells].reverse().find(({ i, tick, digit }) => tick.checked !== w.done.marks[i] || Number(digit.value || (digits[i] === 0 && w.done.total < 10 ** (4 - i) ? 0 : -1)) !== digits[i]);
    for (const { tick } of cells) tick.closest("div").classList.remove("wrong");
    if (!wrong) {
      say.textContent = `All correct: ${M.name(w.done.total)}.`;
      return;
    }
    wrong.tick.closest("div").classList.add("wrong");
    say.textContent = wrong.tick.checked !== w.done.marks[wrong.i] ? `Look at the ${M.NAMES[wrong.i]}: check the ${sum.takeAway ? "tick for giving one away" : "carried 1"}. The columns to the right of it are fine.` : `Look at the ${M.NAMES[wrong.i]}: that digit is not right yet. The columns to the right of it are fine.`;
  });
  const bar = document.createElement("div");
  bar.className = "buttons";
  bar.append(check);
  box.append(row, bar, say);
}
const sliders = {};

function refresh() {
  if (!readouts) return;
  columns();
  const adding = view === "sum";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === adding));
    b.className = (i === 0) === adding ? "primary" : "";
  });
  placeBtns.forEach((b, i) => {
    const on = M.PLACES[i] === rounding.place;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
    b.style.display = adding ? "none" : "";
  });
  for (const key of ["firstHundreds", "firstRest", "secondHundreds", "secondRest"]) sliders[key].input.closest(".control").style.display = adding ? "" : "none";
  sliders.take.input.closest(".check").style.display = adding ? "" : "none";
  for (const label of document.querySelectorAll("#controls .check")) if (label.textContent.includes("columns")) label.style.display = adding ? "" : "none";
  for (const key of ["hundreds", "rest"]) sliders[key].input.closest(".control").style.display = adding ? "none" : "";
  for (const key of ["sum", "estimate", "answer", "check"]) readouts.row(key).style.display = adding ? "" : "none";
  for (const key of ["number", "between", "look", "rounds"]) readouts.row(key).style.display = adding ? "none" : "";
  document.getElementById("hint").textContent = adding
    ? "Two numbers, written one under the other with ones under ones, tens under tens, and so on. Work from the right. Each column holds one size of piece."
    : "A number sits between two round numbers, unless it is round already. Rounding picks the nearer one. A number exactly halfway goes up.";
  if (adding) {
    const w = M.work(sum);
    const covered = hidden || mine;
    readouts.set("sum", `${M.name(w.first)} ${w.sign} ${M.name(w.second)}`);
    readouts.set("estimate", M.estimate(sum));
    readouts.set("answer", !w.done ? "the second number is bigger, so there is not enough to take it from" : covered ? "hidden" : M.name(w.done.total));
    readouts.set("check", covered && w.done ? "hidden" : M.check(sum));
  } else {
    const n = M.amount(rounding.hundreds, rounding.rest);
    const r = M.round(n, rounding.place);
    readouts.set("number", `${M.name(n)}, to the nearest ${M.PLACE_NAMES[rounding.place]}`);
    readouts.set("between", r.exact ? "–" : `${M.name(r.low)} and ${M.name(r.high)}; halfway is ${M.name(r.half)}`);
    readouts.set("look", hidden ? "hidden" : M.lookAt(n, rounding.place));
    readouts.set("rounds", hidden ? "hidden" : M.name(r.to));
  }
}

function setView(next) {
  view = next === "round" ? "round" : "sum";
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
    viewBtns = [SimKit.button(views, { label: "Add and take away", onClick: () => setView("sum") }), SimKit.button(views, { label: "Round to a place", onClick: () => setView("round") })];
    const box = document.getElementById("readouts");
    const labels = { sum: "On the board", estimate: "Rounded first", answer: "Answer", check: "Check by undoing it", number: "The number", between: "It sits between", look: "Look at", rounds: "Rounds to" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = typeof v === "boolean" ? v : Math.round(v);
      refresh();
    };
    const whole = (label, target, key) => SimKit.slider(controls, { label, min: 0, max: 99, step: 1, value: target[key], digits: 0, onChange: change(target, key) });
    sliders.firstHundreds = whole("First number: how many hundreds", sum, "firstHundreds");
    sliders.firstRest = whole("First number: tens and ones", sum, "firstRest");
    sliders.secondHundreds = whole("Second number: how many hundreds", sum, "secondHundreds");
    sliders.secondRest = whole("Second number: tens and ones", sum, "secondRest");
    sliders.hundreds = whole("The number: how many hundreds", rounding, "hundreds");
    sliders.rest = whole("The number: tens and ones", rounding, "rest");
    sliders.take = SimKit.checkbox(controls, { label: "Take the second number away", checked: false, onChange: change(sum, "takeAway") });
    SimKit.checkbox(controls, { label: "Let me do the columns", checked: false, onChange: (v) => { mine = v; refresh(); } });
    sliders.hide = SimKit.checkbox(controls, {
      label: "Hide the answer",
      checked: false,
      onChange: (v) => {
        hidden = v;
        refresh();
      },
    });
    const places = document.getElementById("buttons");
    placeBtns = M.PLACES.map((place) =>
      SimKit.button(places, {
        label: `Nearest ${M.PLACE_NAMES[place]}`,
        onClick: () => {
          rounding.place = place;
          refresh();
        },
      }),
    );

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const number = (name) => (asked.has(name) ? Math.max(0, Math.min(9999, Math.round(Number(asked.get(name))) || 0)) : null);
    for (const [name, target, hundreds, rest] of [["a", sum, "firstHundreds", "firstRest"], ["b", sum, "secondHundreds", "secondRest"], ["n", rounding, "hundreds", "rest"]]) {
      const count = number(name);
      if (count === null) continue;
      target[hundreds] = Math.floor(count / 100);
      target[rest] = count % 100;
      sliders[hundreds].set(target[hundreds]);
      sliders[rest].set(target[rest]);
    }
    if (asked.get("take")) {
      sum.takeAway = true;
      sliders.take.input.checked = true;
    }
    if (asked.get("hide")) {
      hidden = true;
      sliders.hide.input.checked = true;
    }
    if (M.PLACES.includes(Number(asked.get("place")))) rounding.place = Number(asked.get("place"));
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

  function drawSum() {
    const w = M.work(sum);
    const widest = Math.max(w.first, w.second, w.done ? w.done.total : 0);
    M.COLUMNS.forEach((head, i) => {
      if (widest < 10 ** (4 - i)) return;
      words(head, COLS[i], ROWS.head, 19, Chalk.dim);
    });
    inColumns(w.first, ROWS.first, Chalk.chalk);
    inColumns(w.second, ROWS.second, Chalk.chalk);
    words(w.sign, 50, ROWS.second, 30, Chalk.chalk);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(30, ROWS.rule, W - 30, ROWS.rule);
    if (!w.done) {
      words("The second number is bigger", W / 2, ROWS.note, 19, Chalk.pink);
      return;
    }
    if (hidden || mine) {
      words("?", COLS[4], ROWS.answer, 30, Chalk.yellow);
      words(mine ? "Fill in the columns below" : "Work it out on paper first", W / 2, ROWS.note, 19, Chalk.chalk);
      return;
    }
    const any = w.done.marks.some(Boolean);
    if (sum.takeAway) {
      // Over each column that changed: what it holds once the pieces are opened, with the old digit struck through
      w.done.changed.forEach((changed, i) => {
        if (!changed) return;
        words(String(w.done.top[i]), COLS[i], ROWS.marks, 22, Chalk.yellow);
        p.stroke(Chalk.yellow);
        p.strokeWeight(2);
        p.line(COLS[i] - 14, ROWS.first + 12, COLS[i] + 14, ROWS.first - 12);
      });
    } else {
      // A small 1 over each column that was carried into
      w.done.marks.forEach((marked, i) => marked && words("+1", COLS[i], ROWS.marks, 22, Chalk.yellow));
    }
    inColumns(w.done.total, ROWS.answer, Chalk.green);
    words(!any ? "Every column worked by itself" : sum.takeAway ? "Top row: each column after a piece was opened" : "+1: carried, from ten in the column to its right", W / 2, ROWS.note, 19, Chalk.yellow);
  }

  function drawRound() {
    const n = M.amount(rounding.hundreds, rounding.rest);
    const r = M.round(n, rounding.place);
    const kind = M.PLACE_NAMES[rounding.place];
    words(`${M.name(n)} to the nearest ${kind}`, W / 2, 34, 22, Chalk.chalk);
    if (r.exact) {
      words(M.name(n), W / 2, LINE.y, 30, Chalk.green);
      words(`Already a whole number of ${kind}s`, W / 2, ROWS.note, 19, Chalk.chalk);
      return;
    }
    const x = LINE.from + ((LINE.to - LINE.from) * r.below) / rounding.place;
    const mid = (LINE.from + LINE.to) / 2;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(LINE.from, LINE.y, LINE.to, LINE.y);
    for (const at of [LINE.from, LINE.to]) p.line(at, LINE.y - 14, at, LINE.y + 14);
    p.stroke(Chalk.dim);
    p.line(mid, LINE.y - 9, mid, LINE.y + 9);
    words(M.name(r.low), LINE.from, LINE.y + 34, 20, !hidden && !r.up ? Chalk.green : Chalk.chalk);
    words(M.name(r.high), LINE.to, LINE.y + 34, 20, !hidden && r.up ? Chalk.green : Chalk.chalk);
    words(`halfway: ${M.name(r.half)}`, mid, LINE.y + 34, 19, Chalk.dim);
    // The number itself: a dot on the line with its name above
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(x, LINE.y, 14);
    words(M.name(n), Math.max(LINE.from + 10, Math.min(LINE.to - 10, x)), LINE.y - 34, 22, Chalk.yellow);
    if (hidden) {
      words("Which end is nearer? Decide first", W / 2, ROWS.note, 19, Chalk.chalk);
      return;
    }
    words(`${r.below} above ${M.name(r.low)}`, LINE.from - 30, LINE.y + 74, 19, Chalk.chalk, p.LEFT);
    words(`${r.above} below ${M.name(r.high)}`, LINE.to + 30, LINE.y + 74, 19, Chalk.chalk, p.RIGHT);
    words(r.tie ? `Exactly halfway: the rule sends it up, to ${M.name(r.to)}` : `Nearer ${M.name(r.to)}, so it rounds to ${M.name(r.to)}`, W / 2, ROWS.note, 19, Chalk.green);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "sum") drawSum();
    else drawRound();
    p.pop();
  };
});
