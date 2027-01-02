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
let setBtns, showBtns, takeBox;
const mine = {}; // each table's counts as the learner has changed them
const table = (k) => {
  const data = M.set(k);
  mine[data.key] = mine[data.key] || data.counts.map((row) => [...row]);
  return { ...data, counts: mine[data.key] };
};
const XS = [4, 178, 298, 418, 536];
const YS = [10, 70, 140, 210, 280];

function refresh() {
  if (!setBtns) return;
  const mark = (buttons, names, now) => buttons.forEach((b, i) => {
    b.setAttribute("aria-pressed", String(names[i] === now));
    b.className = names[i] === now ? "primary" : "";
  });
  mark(setBtns, M.SETS.map((s) => s.key), key);
  mark(showBtns, SHOWS.map((s) => s[0]), show);
  document.getElementById("hint").textContent = `${SAID[show]} Each dot is a person. Tap one of the four middle boxes to add 5 people there.`;
  const data = table(key);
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
    takeBox = SimKit.checkbox(document.getElementById("buttons"), { label: "A tap takes 5 away" });
    SimKit.button(document.getElementById("buttons"), { label: "Start this table again", onClick: () => { delete mine[M.set(key).key]; refresh(); } });
    const el = stage.querySelector("canvas");
    el.addEventListener("click", (e) => {
      const box = el.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width, y = ((e.clientY - box.top) * W) / box.width;
      const j = [0, 1].find((n) => x >= XS[n + 1] && x < XS[n + 2]), i = [0, 1].find((n) => y >= YS[n + 1] && y < YS[n + 2]);
      if (i === undefined || j === undefined) return;
      const row = table(key).counts[i];
      row[j] = Math.max(0, Math.min(95, row[j] + (takeBox.value() ? -5 : 5)));
      refresh();
    });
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
    const data = table(key);
    const xs = XS;
    const ys = YS;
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
        const inner = i < 2 && j < 2;
        p.text(M.cell(data.counts, i, j, show), (xs[j + 1] + xs[j + 2]) / 2, (ys[i + 1] + ys[i + 2]) / 2 - (inner ? 20 : 0));
        if (!inner) continue;
        p.fill(j === 0 ? Chalk.blue : Chalk.pink);
        for (let n = 0; n < data.counts[i][j]; n++) p.circle(xs[j + 1] + 9 + (n % 19) * 5.7, ys[i + 1] + 38 + Math.floor(n / 19) * 6, 4);
      }
    }
  };
});
