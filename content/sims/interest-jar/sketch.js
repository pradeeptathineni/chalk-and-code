// interest-jar/sketch.js - Draws one bar for each year of money that earns interest.
//
// Three views:
//   ?mode=simple    interest on the starting amount only (default)
//   ?mode=compound  interest on everything that is there
//   ?mode=both      the two side by side
// For pictures: ?mode=compound&amount=500&rate=10&years=8&hide=1
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 360;
const M = InterestJar;
const PLOT = { left: 24, right: 516, top: 82, base: 308 };
const VIEWS = ["simple", "compound", "both"];
const NAMES = ["Simple", "Compound", "Side by side"];

let view = "simple";
const set = { ...M.START };
let hidden = false;
let guess = null; // cents: how tall the learner thinks the last bar will be
let grown = null; // years shown so far while the bars grow
// While the answer is hidden the height scale is fixed, so the scale itself gives nothing away
const roof = () => set.amount * 100 * (set.years <= 10 ? 4 : 10);
let readouts, viewBtns;
const sliders = {};

const last = (compound) => M.grow(set.amount, set.rate, set.years, compound)[set.years];

function refresh() {
  if (!readouts) return;
  viewBtns.forEach((b, i) => {
    const on = VIEWS[i] === view;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  const both = view === "both";
  for (const key of ["lastYear", "all", "end"]) readouts.row(key).style.display = both ? "none" : "";
  for (const key of ["simple", "compound", "gap"]) readouts.row(key).style.display = both ? "" : "none";
  document.getElementById("hint").textContent =
    view === "simple"
      ? "Simple interest: every year earns the same percent of the starting amount."
      : view === "compound"
        ? "Compound interest: every year earns a percent of everything there, earlier interest included."
        : "The same money at the same rate, counted both ways.";
  readouts.set("start", `${M.money(set.amount * 100)} at ${set.rate}% a year, ${set.years} ${set.years === 1 ? "year" : "years"}`);
  const now = last(view === "compound");
  readouts.set("lastYear", hidden ? "hidden" : M.money(now.earned));
  readouts.set("all", hidden ? "hidden" : M.money(now.total - set.amount * 100));
  readouts.set("end", hidden ? "hidden" : M.money(now.total));
  const [simple, compound] = [last(false), last(true)];
  readouts.set("simple", hidden ? "hidden" : M.money(simple.total));
  readouts.set("compound", hidden ? "hidden" : M.money(compound.total));
  readouts.set("gap", hidden ? "hidden" : M.money(compound.total - simple.total));
  const end = last(view !== "simple").total;
  document.getElementById("guess").textContent =
    guess === null
      ? hidden
        ? "Tap the chart at the height you think the last bar will reach."
        : ""
      : hidden || grown !== null
        ? `Your mark: about ${M.money(Math.round(guess / 100) * 100)}.`
        : `You marked about ${M.money(Math.round(guess / 100) * 100)}. It came to ${M.money(end)}.`;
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
    viewBtns = VIEWS.map((name, i) =>
      SimKit.button(views, {
        label: NAMES[i],
        onClick: () => {
          view = name;
          refresh();
        },
      }),
    );
    const box = document.getElementById("readouts");
    const labels = { start: "On the board", lastYear: "Earned in the last year", all: "Interest altogether", end: "Amount at the end", simple: "With simple interest", compound: "With compound interest", gap: "Compound is ahead by" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (key) => (v) => {
      set[key] = Math.round(v);
      guess = grown = null;
      refresh();
    };
    const whole = (label, key, min, max, step) => SimKit.slider(controls, { label, min, max, step, value: set[key], digits: 0, onChange: change(key) });
    sliders.amount = whole("Starting amount in USD", "amount", 100, 1000, 50);
    sliders.rate = whole("Percent each year", "rate", 1, 12, 1);
    sliders.years = whole("Number of years", "years", 1, 20, 1);
    sliders.hide = SimKit.checkbox(controls, {
      label: "Hide the answer",
      checked: false,
      onChange: (v) => {
        hidden = v;
        guess = grown = null;
        refresh();
      },
    });

    let ticking = 0;
    SimKit.button(controls, { label: "Grow year by year", onClick: () => {
      clearInterval(ticking);
      hidden = false;
      sliders.hide.input.checked = false;
      grown = 0;
      refresh();
      ticking = setInterval(() => {
        if (grown === null || grown >= set.years) { clearInterval(ticking); grown = null; } else grown += 1;
        refresh();
        p.redraw();
      }, Math.max(150, 3000 / set.years));
    } });
    stage.addEventListener("click", (e) => {
      if (!hidden) return;
      const box = stage.querySelector("canvas").getBoundingClientRect();
      const y = ((e.clientY - box.top) * W) / box.width;
      if (y < PLOT.top - 10 || y > PLOT.base) return;
      guess = ((PLOT.base - y) / (PLOT.base - PLOT.top)) * roof();
      refresh();
    });
    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (VIEWS.includes(asked.get("mode"))) {
      view = asked.get("mode");
      if (view !== "both") views.style.display = "none";
    }
    for (const [key, min, max] of [["amount", 100, 1000], ["rate", 1, 12], ["years", 1, 20]]) {
      if (!asked.has(key)) continue;
      set[key] = Math.max(min, Math.min(max, Math.round(Number(asked.get(key))) || min));
      sliders[key].set(set[key]);
    }
    if (asked.get("hide")) {
      hidden = true;
      sliders.hide.input.checked = true;
    }
    refresh();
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

  // A bar in three pieces, bottom first: the starting amount, interest on it, interest on interest
  function bar(x, width, entry, scale) {
    const pieces = [[set.amount * 100, Chalk.dim], [entry.onStart, Chalk.yellow], [entry.onInterest, Chalk.green]];
    let y = PLOT.base;
    p.noStroke();
    for (const [cents, tint] of pieces) {
      if (cents <= 0) continue;
      const h = cents * scale;
      p.fill(tint);
      p.rect(x, y - h, width, h);
      y -= h;
    }
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    // Both ways share one height scale, set by the bigger of the two, so they can be compared
    const top = last(true).total;
    const scale = (PLOT.base - PLOT.top) / (hidden || guess !== null ? Math.max(roof(), top) : top);
    words("Start", 34, 22, 19, Chalk.dim, p.LEFT);
    p.noStroke();
    p.fill(Chalk.dim);
    p.rect(14, 15, 14, 14);
    words("Interest on start", 130, 22, 19, Chalk.yellow, p.LEFT);
    p.fill(Chalk.yellow);
    p.rect(110, 15, 14, 14);
    if (view !== "simple") {
      words("Interest on interest", 326, 22, 19, Chalk.green, p.LEFT);
      p.fill(Chalk.green);
      p.rect(306, 15, 14, 14);
    }
    const slot = (PLOT.right - PLOT.left) / (set.years + 1);
    const simple = M.grow(set.amount, set.rate, set.years, false);
    const compound = M.grow(set.amount, set.rate, set.years, true);
    for (let year = 0; year <= set.years; year++) {
      const x = PLOT.left + slot * year;
      const shown = (!hidden || year === 0) && (grown === null || year <= grown);
      if (shown) {
        if (view === "both") {
          bar(x + slot * 0.08, slot * 0.4, simple[year], scale);
          bar(x + slot * 0.52, slot * 0.4, compound[year], scale);
        } else bar(x + slot * 0.15, slot * 0.7, (view === "simple" ? simple : compound)[year], scale);
      } else words("?", x + slot / 2, PLOT.base - 20, 19, Chalk.yellow);
      if (set.years <= 10 || year % 5 === 0) words(String(year), x + slot / 2, PLOT.base + 18, 19, Chalk.chalk);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(PLOT.left - 6, PLOT.base, PLOT.right + 6, PLOT.base);
    words("years", W / 2, PLOT.base + 38, 19, Chalk.dim);
    if (guess !== null) {
      const y = PLOT.base - guess * scale;
      p.stroke(Chalk.blue);
      p.strokeWeight(3);
      p.drawingContext.setLineDash([8, 6]);
      p.line(PLOT.right - 2.5 * slot, y, PLOT.right, y);
      p.drawingContext.setLineDash([]);
    }
    if (!hidden) {
      const final = view === "simple" ? simple : compound;
      words(view === "both" ? "Left bar simple, right bar compound" : `Year ${set.years}: ${M.money(final[set.years].total)}`, W / 2, 54, 19, Chalk.chalk);
    } else words("Work it out before you look", W / 2, 54, 19, Chalk.chalk);
    p.pop();
  };
});
