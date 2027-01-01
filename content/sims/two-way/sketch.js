// two-way/sketch.js - A two-way table that shows counts, or each count as a share of its row, its column, or everyone.
//
// Opens with ?set=walk&show=counts (show: counts, row, column, all).
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 300;
const M = TwoWay;
const SHOWS = [["counts", "Counts"], ["row", "Share of each row"], ["column", "Share of each column"], ["all", "Share of everyone"]];
const SAID = {
  counts: "Each number is how many people. Totals are along the right and the bottom.",
  row: "Each count is divided by its row's total, so every row adds to 100%.",
  column: "Each count is divided by its column's total, so every column adds to 100%.",
  all: "Each count is divided by the number of people in the whole table.",
};

let key = "walk";
let show = "counts";
let setBtns, showBtns;

function refresh() {
  if (!setBtns) return;
  const mark = (buttons, names, now) => buttons.forEach((b, i) => {
    b.setAttribute("aria-pressed", String(names[i] === now));
    b.className = names[i] === now ? "primary" : "";
  });
  mark(setBtns, M.SETS.map((s) => s.key), key);
  mark(showBtns, SHOWS.map((s) => s[0]), show);
  document.getElementById("hint").textContent = SAID[show];
  const data = M.set(key);
  // The same numbers in words, for a reader who can't see the drawing
  document.getElementById("stage").setAttribute("aria-label", data.rows.map((r, i) => `${r}: ${data.cols.map((c, j) => `${c} ${M.cell(data.counts, i, j, show)}`).join(", ")}`).join(". "));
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
    showBtns = SHOWS.map(([name, label]) => SimKit.button(document.getElementById("views"), { label, onClick: () => { show = name; refresh(); } }));
    setBtns = M.SETS.map((s) => SimKit.button(document.getElementById("buttons"), { label: s.name, onClick: () => { key = s.key; refresh(); } }));
    const asked = new URLSearchParams(window.location.search);
    key = M.set(asked.get("set")).key;
    if (SHOWS.some((s) => s[0] === asked.get("show"))) show = asked.get("show");
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.scale(p.width / W);
    const data = M.set(key);
    const xs = [4, 178, 298, 418, 536];
    const ys = [10, 70, 140, 210, 280];
    // The cells the current shares are taken across, tinted together
    p.noStroke();
    const tints = [Chalk.blue, Chalk.pink];
    for (let i = 0; i < 2; i++) {
      p.fill(SimKit.fade(p, tints[i], 45));
      if (show === "row") p.rect(xs[1], ys[i + 1], xs[4] - xs[1], 70);
      if (show === "column") p.rect(xs[i + 1], ys[1], 120, 210);
    }
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    for (const x of xs.slice(1)) p.line(x, ys[0], x, ys[4]);
    for (const y of ys.slice(1)) p.line(xs[0], y, xs[4], y);
    p.noStroke();
    p.textSize(16);
    p.textAlign(p.CENTER, p.CENTER);
    [...data.cols, "Total"].forEach((name, j) => {
      p.fill(Chalk.yellow);
      p.text(name, (xs[j + 1] + xs[j + 2]) / 2, (ys[0] + ys[1]) / 2);
    });
    p.textAlign(p.LEFT, p.CENTER);
    [...data.rows, "Total"].forEach((name, i) => {
      p.fill(Chalk.yellow);
      p.text(name, xs[0] + 4, (ys[i + 1] + ys[i + 2]) / 2);
    });
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(20);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        p.fill(i < 2 && j < 2 ? Chalk.chalk : Chalk.dim);
        p.text(M.cell(data.counts, i, j, show), (xs[j + 1] + xs[j + 2]) / 2, (ys[i + 1] + ys[i + 2]) / 2);
      }
    }
  };
});
