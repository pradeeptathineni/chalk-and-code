// fraction-line/sketch.js - Draws whole bars cut into equal parts above a number line, filled past one whole.
//
// Two views:
//   ?mode=line  one number: choose the parts in a whole and how many to count, and read it as one fraction
//               and as a mixed number (default). "New target" gives a number to make.
//   ?mode=sum   two mixed numbers with the same size of part, added or taken away, one step at a time
// For pictures: ?parts=4&count=11&target=1 and ?mode=sum&parts=4&a=3.1&b=1.3&take=1 (a and b are wholes.extra).
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const H = 200;
const M = FractionLine;
const LEFT = 30;
const RIGHT = 510;
const BAR = { top: 76, tall: 46 };
const LINE_Y = 146;

let view = "line";
let one = { ...M.START };
let sum = { ...M.START_SUM };
let target = -1;
let readouts, viewBtns;
let guessing = false, placed = null; // Place it yourself: the answer stays covered until checked
const sliders = {};
const buttons = {};

const wholesShown = () => (view === "line" ? M.WHOLES : M.SUM_WHOLES);
const unit = () => (RIGHT - LEFT) / wholesShown();
const parts = () => (view === "line" ? one.parts : sum.parts);
const xOf = (count) => LEFT + (count * unit()) / parts();

function refresh() {
  if (!readouts) return;
  const line = view === "line";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === line));
    b.className = (i === 0) === line ? "primary" : "";
  });
  for (const key of ["count"]) sliders[key].input.closest(".control").style.display = line ? "" : "none";
  for (const key of ["firstWholes", "firstExtra", "secondWholes", "secondExtra"]) sliders[key].input.closest(".control").style.display = line ? "none" : "";
  sliders.take.input.closest(".check").style.display = line ? "none" : "";
  buttons.target.style.display = line ? "" : "none";
  buttons.clear.style.display = line && target >= 0 ? "" : "none";
  for (const key of ["single", "mixed", "between", "target"]) readouts.row(key).style.display = line ? "" : "none";
  for (const key of ["s1", "s2", "s3", "answer", "other"]) readouts.row(key).style.display = line ? "none" : "";
  readouts.row("target").style.display = line && target >= 0 ? "" : "none";
  const task = JSON.stringify([view, sum]);
  if (task !== refresh.task) { refresh.task = task; placed = null; }
  document.getElementById("place").hidden = line;
  document.getElementById("hint").textContent = line
    ? "Each bar is one whole. Choose how many equal parts a whole is cut into, then count parts. Keep counting past the end of the first bar."
    : "Two mixed numbers with the same size of part. Solid parts are the first number. Striped parts are added on, and crossed parts are taken away.";
  if (line) {
    const spots = M.between(one.count, one.parts);
    readouts.set("single", M.fraction(one.count, one.parts));
    readouts.set("mixed", M.mixedName(one.count, one.parts));
    readouts.set("between", spots.length === 1 ? `exactly ${spots[0]}` : `${spots[0]} and ${spots[1]}`);
    if (target >= 0) {
      const t = M.TARGETS[target];
      readouts.set("target", M.made(t, one) ? `made it with ${M.fraction(one.count, one.parts)}` : `make ${t.say}`);
    }
  } else {
    const s = M.steps(sum);
    const covered = guessing && placed !== "checked";
    readouts.set("s1", covered ? "find it first" : s.lines[0]);
    readouts.set("s2", covered ? "–" : s.lines[1] || "–");
    readouts.set("s3", covered ? "–" : s.lines[2] || "–");
    readouts.set("answer", covered ? "?" : s.answer);
    readouts.set("other", covered ? "?" : s.single);
  }
}

// The one slider for parts serves both views, so its range and value follow the view
function setParts(value) {
  if (view === "line") {
    one.parts = value;
    one.count = Math.min(one.count, M.WHOLES * value);
    sliders.count.input.max = M.WHOLES * value;
    sliders.count.set(one.count);
  } else {
    sum.parts = value;
    for (const key of ["firstExtra", "secondExtra"]) {
      sum[key] = Math.min(sum[key], value - 1);
      sliders[key].input.max = value - 1;
      sliders[key].set(sum[key]);
    }
  }
}

function setView(next) {
  view = next === "sum" ? "sum" : "line";
  sliders.parts.input.max = view === "line" ? 12 : 8;
  sliders.parts.set(parts());
  setParts(parts());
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
    viewBtns = [SimKit.button(views, { label: "One number", onClick: () => setView("line") }), SimKit.button(views, { label: "Add and take away", onClick: () => setView("sum") })];
    const box = document.getElementById("readouts");
    const labels = { single: "As one fraction", mixed: "As a mixed number", between: "It sits between", target: "Target", s1: "Step 1", s2: "Step 2", s3: "Step 3", answer: "Answer", other: "As single fractions" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (key) => (v) => {
      sum[key] = v;
      refresh();
    };
    sliders.parts = SimKit.slider(controls, {
      label: "Equal parts in one whole",
      min: 2,
      max: 12,
      step: 1,
      value: one.parts,
      digits: 0,
      onChange: (v) => {
        setParts(v);
        refresh();
      },
    });
    sliders.count = SimKit.slider(controls, {
      label: "Parts counted",
      min: 0,
      max: M.WHOLES * one.parts,
      step: 1,
      value: one.count,
      digits: 0,
      onChange: (v) => {
        one.count = v;
        refresh();
      },
    });
    sliders.firstWholes = SimKit.slider(controls, { label: "First number: wholes", min: 0, max: 3, step: 1, value: sum.firstWholes, digits: 0, onChange: change("firstWholes") });
    sliders.firstExtra = SimKit.slider(controls, { label: "First number: extra parts", min: 0, max: sum.parts - 1, step: 1, value: sum.firstExtra, digits: 0, onChange: change("firstExtra") });
    sliders.secondWholes = SimKit.slider(controls, { label: "Second number: wholes", min: 0, max: 3, step: 1, value: sum.secondWholes, digits: 0, onChange: change("secondWholes") });
    sliders.secondExtra = SimKit.slider(controls, { label: "Second number: extra parts", min: 0, max: sum.parts - 1, step: 1, value: sum.secondExtra, digits: 0, onChange: change("secondExtra") });
    sliders.take = SimKit.checkbox(controls, { label: "Take the second number away", checked: false, onChange: change("takeAway") });
    const row = document.getElementById("buttons");
    buttons.target = SimKit.button(row, {
      label: "New target",
      primary: true,
      onClick: () => {
        target = (target + 1) % M.TARGETS.length;
        refresh();
      },
    });
    buttons.clear = SimKit.button(row, {
      label: "Clear the target",
      onClick: () => {
        target = -1;
        refresh();
      },
    });

    const place = document.getElementById("place");
    SimKit.checkbox(place, { label: "Put the answer on the line first", onChange: (v) => { guessing = v; placed = null; check.hidden = !v; document.getElementById("say").textContent = v ? "Tap or drag on the number line where you think the answer is." : ""; refresh(); } });
    const check = SimKit.button(place, { label: "Check my mark", onClick: () => {
      const w = M.work(sum);
      if (!w || typeof placed !== "number") return (document.getElementById("say").textContent = "Mark the line first.");
      const said = M.mixedName(placed, sum.parts);
      document.getElementById("say").textContent = placed === w.total ? `Yes: ${said}.` : `You marked ${said}. Count the parts again: it is ${M.mixedName(w.total, sum.parts)}.`;
      placed = "checked";
      refresh();
    } });
    check.hidden = true;
    hands(stage.querySelector("canvas"));

    const asked = new URLSearchParams(window.location.search);
    const whole = (name, least, most) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round(Number(asked.get(name))) || least)) : null);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    if (wanted === "sum") {
      sum.parts = whole("parts", 2, 8) ?? sum.parts;
      for (const [name, wholes, extra] of [["a", "firstWholes", "firstExtra"], ["b", "secondWholes", "secondExtra"]]) {
        if (!asked.has(name)) continue;
        const [w, e] = asked.get(name).split(".").map(Number);
        sum[wholes] = Math.max(0, Math.min(3, w || 0));
        sum[extra] = Math.max(0, Math.min(sum.parts - 1, e || 0));
      }
      if (asked.get("take")) {
        sum.takeAway = true;
        sliders.take.input.checked = true;
      }
      for (const key of ["firstWholes", "firstExtra", "secondWholes", "secondExtra"]) {
        if (key.endsWith("Extra")) sliders[key].input.max = sum.parts - 1;
        sliders[key].set(sum[key]);
      }
    } else {
      one.parts = whole("parts", 2, 12) ?? one.parts;
      sliders.count.input.max = M.WHOLES * one.parts;
      one.count = whole("count", 0, M.WHOLES * one.parts) ?? one.count;
      const t = whole("target", 0, M.TARGETS.length - 1);
      if (t !== null) target = t;
    }
    setView(wanted || "line");
    fit();
  };
  p.windowResized = fit;

  // Count along the number line with a finger
  function hands(canvas) {
    let holding = false;
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const takes = (e) => at(e).y > BAR.top - 4 && (view === "line" || guessing);
    const act = (e) => {
      const count = Math.max(0, Math.min(wholesShown() * parts(), Math.round(((at(e).x - LEFT) / unit()) * parts())));
      if (view === "line") { one.count = count; sliders.count.set(count); } else placed = count;
      refresh();
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !takes(e)) return; holding = true; canvas.setPointerCapture(e.pointerId); act(e); });
    canvas.addEventListener("pointermove", (e) => { if (holding) act(e); });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (holding = false));
  }

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };

  // One part of a bar: empty, solid (the first number), striped (added on), or crossed (taken away)
  function part(index, kind) {
    const d = parts();
    const [x, w] = [xOf(index), unit() / d];
    const gap = index % d === 0 ? 2 : 0;
    const end = (index + 1) % d === 0 ? 2 : 0;
    const [left, wide] = [x + gap, w - gap - end];
    p.stroke(kind === "empty" ? Chalk.dim : Chalk.chalk);
    p.strokeWeight(1);
    p.fill(kind === "solid" ? Chalk.blue : kind === "striped" ? SimKit.fade(p, Chalk.yellow, 70) : Chalk.board);
    p.rect(left, BAR.top, wide, BAR.tall);
    if (kind === "striped") {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      for (let k = 0; k * 9 < wide + BAR.tall; k++) {
        // Slanted lines, cut off at the edges of the part
        const from = Math.max(0, k * 9 - BAR.tall);
        const to = Math.min(wide, k * 9);
        if (to > from) p.line(left + from, BAR.top + k * 9 - from, left + to, BAR.top + k * 9 - to);
      }
    }
    if (kind === "crossed") {
      p.stroke(Chalk.pink);
      p.strokeWeight(2);
      p.line(left + 2, BAR.top + 3, left + wide - 2, BAR.top + BAR.tall - 3);
      p.line(left + 2, BAR.top + BAR.tall - 3, left + wide - 2, BAR.top + 3);
    }
  }

  // A name above the bars with a small pointer down to where the filled parts end
  function mark(count, name, tint) {
    const x = xOf(count);
    p.noStroke();
    p.fill(tint);
    p.triangle(x - 6, BAR.top - 12, x + 6, BAR.top - 12, x, BAR.top - 3);
    words(name, x, BAR.top - 24, 19, tint);
    p.stroke(tint);
    p.strokeWeight(3);
    p.line(x, LINE_Y - 12, x, LINE_Y + 12);
  }

  function numberLine() {
    const d = parts();
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(LEFT, LINE_Y, RIGHT, LINE_Y);
    for (let i = 0; i <= wholesShown() * d; i++) {
      const whole = i % d === 0;
      p.stroke(whole ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(whole ? 2 : 1);
      p.line(xOf(i), LINE_Y - (whole ? 9 : 5), xOf(i), LINE_Y + (whole ? 9 : 5));
      if (whole) words(String(i / d), xOf(i), LINE_Y + 28, 19, Chalk.chalk);
    }
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const d = parts();
    const all = wholesShown() * d;
    if (view === "line") {
      for (let i = 0; i < all; i++) part(i, i < one.count ? "solid" : "empty");
      numberLine();
      const { wholes, extra } = M.mixed(one.count, d);
      const name = M.fraction(one.count, d);
      const top = one.count === 0 ? "Nothing counted yet" : extra === 0 ? `${name} is exactly ${wholes}` : wholes === 0 ? `${name} is less than 1 whole` : `${name} is the same as ${M.mixedName(one.count, d)}`;
      const done = target >= 0 && M.made(M.TARGETS[target], one);
      words(done ? `Made it: ${top}` : top, W / 2, 22, 20, done ? Chalk.green : Chalk.chalk);
      mark(one.count, name, Chalk.yellow);
    } else {
      const w = M.work(sum);
      const s = M.steps(sum);
      if (w && guessing && placed !== "checked") {
        const first = M.count(sum.firstWholes, sum.firstExtra, d);
        const second = M.count(sum.secondWholes, sum.secondExtra, d);
        for (let i = 0; i < all; i++) part(i, i < first ? "solid" : "empty");
        numberLine();
        words(`${M.mixedName(first, d)} ${sum.takeAway ? "−" : "+"} ${M.mixedName(second, d)} = ?`, W / 2, 22, 20, Chalk.yellow);
        if (typeof placed === "number") mark(placed, "yours", Chalk.pink);
      } else if (!w) {
        const first = M.count(sum.firstWholes, sum.firstExtra, d);
        for (let i = 0; i < all; i++) part(i, i < first ? "solid" : "empty");
        numberLine();
        words(`${s.sum}: the second number is bigger`, W / 2, 22, 20, Chalk.pink);
        mark(first, M.mixedName(first, d), Chalk.blue);
      } else {
        const keep = sum.takeAway ? w.total : w.first;
        const end = sum.takeAway ? w.first : w.total;
        for (let i = 0; i < all; i++) part(i, i < keep ? "solid" : i < end ? (sum.takeAway ? "crossed" : "striped") : "empty");
        numberLine();
        words(`${s.sum} = ${M.mixedName(w.total, d)}`, W / 2, 22, 20, Chalk.green);
        // The first number's own mark shows only when it stands clear of the answer's
        if (Math.abs(xOf(w.first) - xOf(w.total)) > 70) mark(w.first, M.mixedName(w.first, d), Chalk.blue);
        mark(w.total, M.mixedName(w.total, d), Chalk.yellow);
      }
    }
    p.pop();
  };
});
