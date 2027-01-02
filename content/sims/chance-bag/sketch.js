// chance-bag/sketch.js - Draws a bag of counters, the tree of two draws from it, and handfuls taken from a big bag.
//
// Two views, picked with the buttons or the page address:
//   ?mode=tree    two draws from a small bag, as a tree: tap a result at the end to pick it (default)
//   ?mode=sample  handfuls from a big closed bag, each marked on a line from 0% to 100% red
// The numbers come from model.js. Nothing needs dragging: tap, use the sliders, or use the arrow keys.

const W = 540;
const HEIGHTS = { tree: 530, sample: 480 };
// Tree view: where the root, the two first draws, and the four results sit
const TR = { root: [122, 262], first: { R: [248, 150], B: [248, 374] }, ends: { RR: 88, RB: 206, BR: 318, BB: 436 }, endX: 378, box: [156, 104] };
// Sample view: the handful at the top, and the line of marks below it
const SV = { left: 40, right: 500, line: 410, top: 210 };

const C = ChanceBag;
const VIEWS = ["tree", "sample"];
const KEYS = ["RR", "RB", "BR", "BB"];
const WORDS = { R: "red", B: "blue" };
const NAMES = { RR: "red then red", RB: "red then blue", BR: "blue then red", BB: "blue then blue" };
const TITLES = { tree: "Two draws from a bag", sample: "What a handful tells you" };
const HINTS = {
  tree: "Each branch shows the chance of that draw. Tap a result on the right to pick it. Keys: arrows move the box, Enter picks.",
  sample: "The bag is closed. Take a handful, count the red, and put it back. Each handful is one mark on the line.",
};

let view = "tree";
let back = false; // whether the first counter goes back in the bag
let picked = ["RR"]; // the results the learner has picked
let focus = 0; // which result the keyboard box is on
let tally = { RR: 0, RB: 0, BR: 0, BB: 0 };
let last = ""; // the result of the latest single go
let bag = 0; // which big bag
let open = false; // whether the big bag has been opened
let marks = []; // percent red in each handful so far
let hand = null; // the latest handful: { red, size }
let readouts, viewBtns, bagBtns, btns, sliders, guess;

const goes = () => KEYS.reduce((sum, key) => sum + tally[key], 0);
const clearTally = () => {
  tally = { RR: 0, RB: 0, BR: 0, BB: 0 };
  last = "";
};
const clearMarks = () => {
  marks = [];
  hand = null;
};
const pct = (value) => `${Math.round(value * 100)}%`;

function setView(v) {
  view = VIEWS.includes(v) ? v : "tree";
  const box = document.getElementById("readouts");
  box.textContent = "";
  readouts = SimKit.readouts(
    box,
    view === "tree" ? { one: "Picked", two: "Chance of picked", three: "Goes so far", what: "Goes that matched" } : { one: "Latest handful", two: "Handfuls taken", three: "Lowest to highest", what: "The bag" },
  );
  refresh();
  window.dispatchEvent(new Event("chance-bag-view"));
}
function togglePick(key) {
  picked = picked.includes(key) ? picked.filter((k) => k !== key) : KEYS.filter((k) => k === key || picked.includes(k));
  refresh();
}
function go(times) {
  const [red, blue] = [sliders.red.value(), sliders.blue.value()];
  for (let i = 0; i < times; i++) {
    last = C.draw(red, blue, back);
    tally[last]++;
  }
  if (times > 1) last = "";
  refresh();
}
function take(times) {
  const size = sliders.size.value();
  for (let i = 0; i < times; i++) {
    hand = { red: C.sample(C.bags[bag], size), size };
    marks.push(C.percent(hand.red, size));
  }
  refresh();
}

function refresh() {
  if (!btns) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("ask").style.display = view === "tree" ? "" : "none";
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const tree = view === "tree";
  document.getElementById("bags").style.display = tree ? "none" : "";
  bagBtns.forEach((btn, i) => {
    btn.className = i === bag ? "primary" : "";
    btn.setAttribute("aria-pressed", i === bag ? "true" : "false");
  });
  for (const key of ["red", "blue"]) sliders[key].input.closest(".control").style.display = tree ? "" : "none";
  sliders.size.input.closest(".control").style.display = tree ? "none" : "";
  for (const key of ["back", "once", "many", "clear"]) btns[key].style.display = tree ? "" : "none";
  for (const key of ["take", "thirty", "wipe", "open"]) btns[key].style.display = tree ? "none" : "";
  btns.back.textContent = back ? "Keep the first counter out" : "Put the first counter back";
  btns.open.textContent = open ? "Close the bag" : "Open the bag";

  if (tree) {
    const t = C.tree(sliders.red.value(), sliders.blue.value(), back);
    const f = C.chance(t, picked);
    const n = goes();
    const hit = picked.reduce((sum, key) => sum + tally[key], 0);
    readouts.set("one", picked.length ? picked.map((k) => NAMES[k]).join(", or ") : "nothing yet: tap a result");
    guess.sync();
    readouts.set("two", !picked.length ? "–" : guess.covered() ? "guess it first, in percent" : `${C.show(f)}, which is ${pct(f.value)}`);
    readouts.set("three", String(n));
    readouts.set("what", n ? `${hit} of ${n}, which is ${C.percent(hit, n)}%` : "none yet: draw some");
    return;
  }
  const r = C.range(marks);
  const b = C.bags[bag];
  readouts.set("one", hand ? `${hand.red} red of ${hand.size}, which is ${C.percent(hand.red, hand.size)}%` : "none yet");
  readouts.set("two", String(marks.length));
  readouts.set("three", marks.length ? `${r.low}% to ${r.high}%, ${r.wide} points apart` : "–");
  readouts.set("what", open ? `${b.red} red of ${b.all}, which is ${C.percent(b.red, b.all)}%` : "closed");
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    p.resizeCanvas(w, Math.round((w * HEIGHTS[view]) / W));
  };
  window.addEventListener("chance-bag-view", () => stage && fit());

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, HEIGHTS.tree).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Two draws", onClick: () => setView("tree") }), SimKit.button(views, { label: "Handfuls", onClick: () => setView("sample") })];
    const bags = document.getElementById("bags");
    bagBtns = C.bags.map((b, i) =>
      SimKit.button(bags, {
        label: b.name,
        onClick: () => {
          bag = i;
          open = false;
          clearMarks();
          refresh();
        },
      }),
    );
    const controls = document.getElementById("controls");
    const changed = () => {
      clearTally();
      refresh();
    };
    sliders = {
      red: SimKit.slider(controls, { label: "Red counters", min: 1, max: 6, step: 1, value: 3, digits: 0, onChange: changed }),
      blue: SimKit.slider(controls, { label: "Blue counters", min: 1, max: 6, step: 1, value: 2, digits: 0, onChange: changed }),
      size: SimKit.slider(controls, {
        label: "Handful size",
        min: 5,
        max: 80,
        step: 5,
        value: 20,
        unit: "counters",
        digits: 0,
        onChange: () => {
          clearMarks();
          refresh();
        },
      }),
    };
    const row = document.getElementById("buttons");
    btns = {
      back: SimKit.button(row, {
        label: "",
        onClick: () => {
          back = !back;
          clearTally();
          refresh();
        },
      }),
      once: SimKit.button(row, { label: "Draw two counters", primary: true, onClick: () => go(1) }),
      many: SimKit.button(row, { label: "Draw two, 100 times", onClick: () => go(100) }),
      clear: SimKit.button(row, {
        label: "Clear the tally",
        onClick: () => {
          clearTally();
          refresh();
        },
      }),
      take: SimKit.button(row, { label: "Take a handful", primary: true, onClick: () => take(1) }),
      thirty: SimKit.button(row, { label: "Take 30 handfuls", onClick: () => take(30) }),
      wipe: SimKit.button(row, {
        label: "Clear the handfuls",
        onClick: () => {
          clearMarks();
          refresh();
        },
      }),
      open: SimKit.button(row, {
        label: "",
        onClick: () => {
          open = !open;
          refresh();
        },
      }),
    };
    const chance = () => C.chance(C.tree(sliders.red.value(), sliders.blue.value(), back), picked);
    guess = SimGuess({
      parent: document.getElementById("guessing"),
      truth: () => Math.round(chance().value * 100),
      answer: () => `${pct(chance().value)}`,
      question: () => `${sliders.red.value()} ${sliders.blue.value()} ${back} ${picked.join()}`,
      change: () => refresh(),
      near: 3,
    });
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    setView(wanted || "tree");

    stage.addEventListener("pointerdown", (e) => {
      if (view !== "tree") return;
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      KEYS.forEach((key, i) => {
        if (x >= TR.endX - 6 && Math.abs(y - TR.ends[key]) <= TR.box[1] / 2 + 4) {
          focus = i;
          togglePick(key);
        }
      });
    });
    stage.addEventListener("keydown", (e) => {
      if (view !== "tree") return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        focus = (focus + (e.key === "ArrowUp" ? 3 : 1)) % 4;
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePick(KEYS[focus]);
      }
    });
    new ResizeObserver(fit).observe(stage);
  };

  // One counter: red is filled and marked R, blue is a ring marked B, so color is never the only sign
  function counter(x, y, kind, size = 26) {
    p.strokeWeight(2.5);
    if (kind === "R") {
      p.stroke(Chalk.pink);
      p.fill(Chalk.pink);
    } else {
      p.stroke(Chalk.blue);
      p.noFill();
    }
    p.circle(x, y, size);
    if (size < 20) return;
    p.noStroke();
    p.fill(kind === "R" ? Chalk.board : Chalk.blue);
    p.textSize(15);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(kind, x, y + 1);
  }
  function fraction(f, x, y, tint) {
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(x - 24, y - 15, 48, 30, 6);
    p.fill(tint);
    p.textSize(21);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(`${f.top}/${f.bottom}`, x, y + 1);
  }

  function drawTree() {
    const [red, blue] = [sliders.red.value(), sliders.blue.value()];
    const t = C.tree(red, blue, back);
    // The bag, with its counters in rows of three
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.rect(8, 172, 100, 180, 16);
    const all = [...Array(red).fill("R"), ...Array(blue).fill("B")];
    all.forEach((kind, i) => counter(28 + (i % 3) * 30, 326 - Math.floor(i / 3) * 34, kind));
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(19);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text("the bag", 58, 166);
    p.textAlign(p.LEFT, p.TOP);
    p.fill(Chalk.chalk);
    p.text(back ? "The first counter goes back in." : "The first counter stays out.", 8, 8);

    // Branches: from the root to each first draw, then on to each result
    const [rx, ry] = TR.root;
    for (const a of "RB") {
      const [fx, fy] = TR.first[a];
      const lit = last && last[0] === a;
      p.stroke(lit ? Chalk.yellow : Chalk.chalk);
      p.strokeWeight(lit ? 4 : 2);
      p.line(rx, ry, fx - 16, fy);
      for (const b of "RB") {
        const ey = TR.ends[a + b];
        const on = last === a + b;
        p.stroke(on ? Chalk.yellow : Chalk.chalk);
        p.strokeWeight(on ? 4 : 2);
        p.line(fx + 16, fy, TR.endX - 6, ey);
      }
    }
    for (const a of "RB") {
      const [fx, fy] = TR.first[a];
      fraction(t.first[a], (rx + fx) / 2, (ry + fy) / 2, Chalk.yellow);
      counter(fx, fy, a, 30);
      for (const b of "RB") fraction(t.second[a][b], (fx + TR.endX) / 2 + 4, (fy + TR.ends[a + b]) / 2, Chalk.yellow);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(rx, ry, 10);

    // The four results: the two draws, the fractions multiplied, and the tally
    const n = goes();
    KEYS.forEach((key, i) => {
      const y = TR.ends[key];
      const on = picked.includes(key);
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(on ? 3.5 : 1.5);
      p.fill(Chalk.board);
      p.rect(TR.endX, y - TR.box[1] / 2, TR.box[0], TR.box[1], 10);
      if (i === focus && document.activeElement === stage) {
        p.noFill();
        p.stroke(Chalk.chalk);
        p.strokeWeight(1.5);
        p.rect(TR.endX - 5, y - TR.box[1] / 2 - 5, TR.box[0] + 10, TR.box[1] + 10, 13);
      }
      counter(TR.endX + 22, y - 34, key[0], 24);
      counter(TR.endX + 52, y - 34, key[1], 24);
      p.noStroke();
      p.fill(on ? Chalk.yellow : Chalk.chalk);
      p.textSize(19);
      p.textAlign(p.LEFT, p.CENTER);
      const e = t.ends[key];
      p.text(`${t.first[key[0]].top}/${t.first[key[0]].bottom} × ${t.second[key[0]][key[1]].top}/${t.second[key[0]][key[1]].bottom}`, TR.endX + 10, y - 8);
      p.text(`= ${e.top}/${e.bottom}`, TR.endX + 10, y + 14);
      p.fill(Chalk.dim);
      p.textSize(17);
      p.text(n ? `${tally[key]} of ${n} goes` : "", TR.endX + 10, y + 37);
    });
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(19);
    p.textAlign(p.LEFT, p.BOTTOM);
    p.text(last ? `That go: ${NAMES[last]}.` : "Multiply along a path. Add the paths you picked.", 8, HEIGHTS.tree - 8);
  }

  function drawSample() {
    const b = C.bags[bag];
    const size = sliders.size.value();
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(19);
    p.textAlign(p.LEFT, p.TOP);
    p.text(hand ? `The latest handful: ${hand.red} red of ${hand.size}` : `Take a handful of ${size} from the bag of ${b.all}.`, SV.left, 12);
    p.fill(Chalk.dim);
    p.textAlign(p.RIGHT, p.TOP);
    p.text("filled: red, ring: blue", SV.right, 38);
    // The handful, red first so it can be counted by eye, 20 to a row
    if (hand) {
      for (let i = 0; i < hand.size; i++) counter(SV.left + 12 + (i % 20) * 23, 78 + Math.floor(i / 20) * 24, i < hand.red ? "R" : "B", 17);
    }
    // The line from 0% to 100% red
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(SV.left, SV.line, SV.right, SV.line);
    const at = (percent) => SV.left + ((SV.right - SV.left) * percent) / 100;
    for (let k = 0; k <= 10; k++) {
      p.stroke(Chalk.chalk);
      p.line(at(k * 10), SV.line, at(k * 10), SV.line + (k % 5 === 0 ? 12 : 7));
      if (k % 2 === 0) {
        p.noStroke();
        p.fill(Chalk.chalk);
        p.textSize(18);
        p.textAlign(p.CENTER, p.TOP);
        p.text(`${k * 10}%`, at(k * 10), SV.line + 15);
      }
    }
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(19);
    p.textAlign(p.CENTER, p.TOP);
    p.text("share of red in each handful", (SV.left + SV.right) / 2, SV.line + 40);
    // One mark for each handful, stacked where handfuls agree
    const stacks = {};
    let tallest = 1;
    for (const m of marks) tallest = Math.max(tallest, (stacks[m] = (stacks[m] || 0) + 1));
    const step = Math.min(11, (SV.line - SV.top) / tallest);
    const seen = {};
    marks.forEach((m, i) => {
      seen[m] = (seen[m] || 0) + 1;
      const newest = i === marks.length - 1;
      p.fill(newest ? Chalk.yellow : Chalk.green);
      p.noStroke();
      p.circle(at(m), SV.line - 2 - (seen[m] - 0.5) * step, Math.min(10, step + 2));
    });
    if (open) {
      const x = at((100 * b.red) / b.all);
      p.stroke(Chalk.pink);
      p.strokeWeight(2.5);
      p.line(x, SV.top - 30, x, SV.line);
      p.noStroke();
      p.fill(Chalk.pink);
      p.textSize(19);
      p.textAlign(x > 380 ? p.RIGHT : p.LEFT, p.BOTTOM);
      p.text(`the bag: ${C.percent(b.red, b.all)}% red`, x + (x > 380 ? -6 : 6), SV.top - 14);
    }
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "tree") drawTree();
    else drawSample();
    p.pop();
  };
});
