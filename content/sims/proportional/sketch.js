// proportional/sketch.js - Draws two amounts that change together as a table or as a graph, and asks whether they are proportional.
//
// Two views:
//   ?mode=table  a tap fills a bucket: minutes, liters, and liters ÷ minutes for each row (default)
//   ?mode=graph  the same tap as points on a graph, with a ring at zero and a second tap to compare
// "New mystery" swaps the tap for a table of someone else's numbers to judge.
// For pictures: ?mode=graph&rate=2.5&already=3&second=4 and ?mode=table&mystery=1&said=no
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = Proportional;
const COLS = [95, 255, 430];
const PLOT = { left: 62, right: 516, top: 40, bottom: 280 };

let view = "table";
const set = { ...M.START };
const second = { on: false, rate: 4 };
let mystery = -1;
let said = null; // the learner's answer to the mystery: true, false, or null before they answer
const score = { right: 0, tried: 0 };
let readouts, viewBtns, guess;
let mostNow = 1; // the top of the graph as last drawn
const sliders = {};
const buttons = {};

const puzzle = () => (mystery >= 0 ? M.MYSTERIES[mystery] : null);

function refresh() {
  if (!readouts) return;
  const table = view === "table";
  const m = puzzle();
  if (guess) {
    guess.sync();
    document.getElementById("ask").textContent = m ? "" : `How many liters will be in the bucket after 10 minutes?${guess.covered() ? "" : ` ${M.tidy(set.already + 10 * set.rate)}.`}`;
    document.getElementById("ask").parentElement.style.display = m ? "none" : "";
  }
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === table));
    b.className = (i === 0) === table ? "primary" : "";
  });
  for (const key of ["rate", "already"]) sliders[key].input.closest(".control").style.display = m ? "none" : "";
  sliders.second.input.closest(".check").style.display = !m && !table ? "" : "none";
  sliders.secondRate.input.closest(".control").style.display = !m && !table && second.on ? "" : "none";
  document.getElementById("controls").style.display = m ? "none" : "";
  for (const key of ["yes", "no"]) buttons[key].style.display = m && said === null ? "" : "none";
  buttons.back.style.display = m ? "" : "none";
  for (const key of ["rule", "each", "verdict"]) readouts.row(key).style.display = m ? "none" : "";
  readouts.row("second").style.display = !m && !table && second.on ? "" : "none";
  for (const key of ["mystery", "answer", "score"]) readouts.row(key).style.display = m ? "" : "none";
  document.getElementById("hint").textContent = m
    ? table
      ? `${m.name}: someone wrote down ${m.across} and ${m.up}. Work out the second amount ÷ the first for each pair, then say whether they are proportional.`
      : `${m.name}: someone plotted ${m.across} across and ${m.up} up. Do the dots sit on a straight line through zero?`
    : table
      ? "A tap runs into a bucket. Choose how fast it runs and how much water was in the bucket already, then read liters ÷ minutes down the last column."
      : "The same tap as a graph: minutes across, liters up. Drag the line to change the tap. Look at where it starts, and at the ring around zero.";
  if (m) {
    readouts.set("mystery", `${m.name}: ${m.up} against ${m.across}`);
    readouts.set("answer", said === null ? "–" : `${said === m.proportional ? "Right." : "Not this time."} ${m.proportional ? "Proportional." : "Not proportional."} ${m.why}`);
    readouts.set("score", `${score.right} of ${score.tried}`);
  } else {
    const v = M.verdict(set);
    readouts.set("rule", M.rule(set));
    readouts.set("each", v.each);
    readouts.set("verdict", `${v.say}. ${v.why}`);
    const which = M.steeper(set.rate, second.rate);
    readouts.set("second", `${M.tidy(second.rate)} liters each minute, from an empty bucket. ${which === "the same" ? "Both lines are as steep as each other" : `The ${which} tap's line is steeper`}`);
  }
}

function setView(next) {
  view = next === "graph" ? "graph" : "table";
  refresh();
}

function answer(yes) {
  if (!puzzle() || said !== null) return;
  said = yes;
  score.tried += 1;
  if (yes === puzzle().proportional) score.right += 1;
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
    viewBtns = [SimKit.button(views, { label: "As a table", onClick: () => setView("table") }), SimKit.button(views, { label: "As a graph", onClick: () => setView("graph") })];
    const box = document.getElementById("readouts");
    const labels = { rule: "Rule", each: "Liters ÷ minutes", verdict: "So", second: "Second tap", mystery: "Mystery", answer: "Answer", score: "Right so far" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = v;
      refresh();
    };
    sliders.rate = SimKit.slider(controls, { label: "Liters each minute", min: 0.5, max: 6, step: 0.5, value: set.rate, digits: 1, onChange: change(set, "rate") });
    sliders.already = SimKit.slider(controls, { label: "Already in the bucket", min: 0, max: 8, step: 1, value: set.already, digits: 0, unit: "liters", onChange: change(set, "already") });
    sliders.second = SimKit.checkbox(controls, { label: "Add a second tap", checked: false, onChange: change(second, "on") });
    sliders.secondRate = SimKit.slider(controls, { label: "Speed of the second tap", min: 0.5, max: 6, step: 0.5, value: second.rate, digits: 1, onChange: change(second, "rate") });
    const row = document.getElementById("buttons");
    buttons.next = SimKit.button(row, {
      label: "New mystery",
      primary: true,
      onClick: () => {
        mystery = (mystery + 1) % M.MYSTERIES.length;
        said = null;
        refresh();
      },
    });
    buttons.yes = SimKit.button(row, { label: "Yes, proportional", onClick: () => answer(true) });
    buttons.no = SimKit.button(row, { label: "No, not proportional", onClick: () => answer(false) });
    buttons.back = SimKit.button(row, {
      label: "Back to the tap",
      onClick: () => {
        mystery = -1;
        said = null;
        refresh();
      },
    });

    guess = SimGuess({
      parent: document.getElementById("ask"),
      truth: () => set.already + 10 * set.rate,
      answer: () => `${M.tidy(set.already + 10 * set.rate)} liters`,
      question: () => `${set.rate} ${set.already}`,
      change: () => refresh(),
    });
    // On the graph, drag anywhere along the line's right half to tilt it
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => {
      if (view !== "graph" || puzzle()) return null;
      const [x, y] = at(e), minutes = ((x - PLOT.left) / (PLOT.right - PLOT.left)) * M.LAST;
      const on = upTo(set.already + set.rate * minutes, mostNow);
      return minutes > M.LAST * 0.25 && minutes < M.LAST + 0.5 && Math.abs(y - Math.max(PLOT.top, on)) < 30 ? "line" : null;
    };
    const move = (e) => {
      const [x, y] = at(e), minutes = Math.max(0.5, ((x - PLOT.left) / (PLOT.right - PLOT.left)) * M.LAST);
      const liters = ((PLOT.bottom - y) / (PLOT.bottom - PLOT.top)) * mostNow;
      const rate = Math.max(0.5, Math.min(6, Math.round(((liters - set.already) / minutes) * 2) / 2));
      if (rate === set.rate) return;
      set.rate = rate;
      sliders.rate.set(rate);
      refresh();
    };
    const release = () => {};
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; const was = held; held = null; release(was); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const asked = new URLSearchParams(window.location.search);
    const number = (name, least, most, by) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round(Number(asked.get(name)) / by) * by || least)) : null);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    set.rate = number("rate", 0.5, 6, 0.5) ?? set.rate;
    set.already = number("already", 0, 8, 1) ?? set.already;
    sliders.rate.set(set.rate);
    sliders.already.set(set.already);
    const other = number("second", 0.5, 6, 0.5);
    if (other !== null) {
      second.on = true;
      second.rate = other;
      sliders.second.input.checked = true;
      sliders.secondRate.set(other);
    }
    if (asked.has("mystery")) mystery = Math.max(0, Math.min(M.MYSTERIES.length - 1, Math.round(Number(asked.get("mystery"))) || 0));
    setView(asked.get("mode"));
    if (mystery >= 0 && asked.has("said")) answer(asked.get("said") === "yes");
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

  // Three columns: the first amount, the second, and the second divided by the first
  function drawTable(heads, pairs, shown, caption, tint) {
    heads.forEach((head, i) => words(head, COLS[i], 30, 19, i === 2 ? Chalk.yellow : Chalk.chalk));
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(20, 52, W - 20, 52);
    p.line(340, 16, 340, 56 + pairs.length * 40);
    pairs.forEach(([x, y], i) => {
      const at = 78 + i * 40;
      words(M.tidy(x), COLS[0], at, 20, Chalk.chalk);
      words(M.tidy(y), COLS[1], at, 20, Chalk.chalk);
      // Nothing can be divided by zero, so that row shows a dash
      words(!shown ? "?" : x === 0 ? "–" : M.tidy(y / x), COLS[2], at, 20, Chalk.yellow);
    });
    words(caption, W / 2, H - 22, 20, tint);
  }

  const acrossTo = (x, most) => PLOT.left + (x / most) * (PLOT.right - PLOT.left);
  const upTo = (y, most) => PLOT.bottom - (y / most) * (PLOT.bottom - PLOT.top);

  function axes(mostX, mostY, across, up, stepX = M.step(mostX)) {
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let x = stepX; x <= mostX; x += stepX) p.line(acrossTo(x, mostX), PLOT.top, acrossTo(x, mostX), PLOT.bottom);
    for (let y = M.step(mostY); y <= mostY; y += M.step(mostY)) p.line(PLOT.left, upTo(y, mostY), PLOT.right, upTo(y, mostY));
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(PLOT.left, PLOT.bottom, PLOT.right, PLOT.bottom);
    p.line(PLOT.left, PLOT.top, PLOT.left, PLOT.bottom);
    for (let x = 0; x <= mostX; x += stepX) words(M.tidy(x), acrossTo(x, mostX), PLOT.bottom + 20, 18, Chalk.chalk);
    for (let y = M.step(mostY); y <= mostY; y += M.step(mostY)) words(M.tidy(y), PLOT.left - 8, upTo(y, mostY), 18, Chalk.chalk, p.RIGHT);
    words(up, 8, 18, 19, Chalk.chalk, p.LEFT);
    words(across, PLOT.right, H - 16, 19, Chalk.chalk, p.RIGHT);
  }

  // A ring around zero: filled when the points start there
  function ring(through, mostX, mostY) {
    p.stroke(through ? Chalk.green : Chalk.pink);
    p.strokeWeight(3);
    p.fill(through ? Chalk.green : Chalk.board);
    p.circle(acrossTo(0, mostX), upTo(0, mostY), 16);
  }

  const dots = (pairs, mostX, mostY, tint) => {
    p.noStroke();
    p.fill(tint);
    for (const [x, y] of pairs) p.circle(acrossTo(x, mostX), upTo(y, mostY), 10);
  };

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const m = puzzle();
    if (view === "table") {
      if (m) {
        const tint = said === null ? Chalk.chalk : m.proportional ? Chalk.green : Chalk.pink;
        drawTable([m.across, m.up, "second ÷ first"], m.pairs, said !== null, said === null ? "Proportional, or not?" : m.proportional ? "The same every time: proportional" : "It changes: not proportional", tint);
      } else {
        const v = M.verdict(set);
        const pairs = M.rows(set).map((r) => [r.minutes, r.liters]);
        drawTable(["minutes", "liters", "liters ÷ minutes"], pairs, true, v.proportional ? `${M.tidy(set.rate)} every time: proportional` : "It changes: not proportional", v.proportional ? Chalk.green : Chalk.pink);
      }
    } else if (m) {
      const mostX = M.top(Math.max(...m.pairs.map(([x]) => x)));
      const mostY = M.top(Math.max(...m.pairs.map(([, y]) => y)));
      axes(mostX, mostY, m.across, m.up);
      if (said !== null) {
        p.stroke(Chalk.dim);
        p.strokeWeight(2);
        if (m.proportional) {
          // A straight line from zero through the first pair: proportional pairs all sit on it
          const [x, y] = m.pairs[0];
          const far = Math.min(mostX, (mostY * x) / y);
          p.line(acrossTo(0, mostX), upTo(0, mostY), acrossTo(far, mostX), upTo((far * y) / x, mostY));
        } else {
          // The pairs joined in order, so a bend or a start away from zero can be seen
          m.pairs.slice(1).forEach(([x, y], i) => p.line(acrossTo(m.pairs[i][0], mostX), upTo(m.pairs[i][1], mostY), acrossTo(x, mostX), upTo(y, mostY)));
        }
        ring(m.proportional, mostX, mostY);
      }
      dots(m.pairs, mostX, mostY, Chalk.yellow);
      const tint = said === null ? Chalk.chalk : m.proportional ? Chalk.green : Chalk.pink;
      words(said === null ? "Straight through zero?" : m.proportional ? "Straight, and through zero" : "Not straight through zero", PLOT.right, 18, 19, tint, p.RIGHT);
    } else {
      const mostY = M.TOP;
      mostNow = mostY;
      axes(M.LAST, mostY, "minutes", "liters", 1);
      // Each line stops where it reaches the top of the graph, and so do its points
      const line = (tap) => p.line(acrossTo(0, M.LAST), upTo(tap.already, mostY), acrossTo(M.leaves(tap), M.LAST), upTo(M.liters(tap, M.leaves(tap)), mostY));
      const points = (tap) => Array.from({ length: M.LAST + 1 }, (_, x) => [x, M.liters(tap, x)]).filter(([, y]) => y <= mostY);
      if (second.on) {
        // The second tap is drawn as open squares, so it can be told from the first without color
        const other = { rate: second.rate, already: 0 };
        p.stroke(Chalk.blue);
        p.strokeWeight(2);
        line(other);
        p.fill(Chalk.board);
        p.rectMode(p.CENTER);
        for (const [x, y] of points(other).slice(1)) p.square(acrossTo(x, M.LAST), upTo(y, mostY), 9);
        p.rectMode(p.CORNER);
      }
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      line(set);
      const through = set.already === 0;
      ring(through, M.LAST, mostY);
      dots(points(set), M.LAST, mostY, Chalk.yellow);
      words(through ? "Straight, and through zero" : `Straight, but it starts at ${set.already}`, PLOT.right, 18, 19, through ? Chalk.green : Chalk.pink, p.RIGHT);
    }
    p.pop();
  };
});
