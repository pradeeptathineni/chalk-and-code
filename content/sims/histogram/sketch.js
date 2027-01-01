// histogram/sketch.js - Draws a histogram of one data set, with a dot for every value underneath.
//
// Pick a data set and change the bin width. Opens with ?set=heights&width=5&hide=1&middle=1 for a lesson or a picture.
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 360;
const M = Histogram;

let key = "trips";
let width = 10;
let hidden = false;
let middle = false;
let readouts, setBtns;
const sliders = {};

const one = (v) => (Math.round(v * 10) / 10).toLocaleString("en-US");

function refresh() {
  if (!readouts) return;
  const data = M.set(key);
  const list = M.bins(data.values, width);
  const top = M.tallest(list);
  setBtns.forEach((b, i) => {
    const on = M.SETS[i].key === key;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  const ties = list.filter((b) => b.n === top.n).length;
  readouts.set("count", String(data.values.length));
  readouts.set("bins", String(list.length));
  readouts.set("top", hidden ? "hidden" : ties > 1 ? `${ties} bins tie at ${top.n}` : `${top.from} to under ${top.to}: ${top.n}`);
  readouts.set("median", middle ? one(M.median(data.values)) : "hidden");
  readouts.set("mean", middle ? one(M.mean(data.values)) : "hidden");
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
    readouts = SimKit.readouts(document.getElementById("readouts"), { count: "Values", bins: "Bins", top: "Tallest bin", median: "Median", mean: "Mean" });
    const controls = document.getElementById("controls");
    sliders.width = SimKit.slider(controls, { label: "Bin width", min: 2, max: 20, step: 1, value: width, digits: 0, onChange: (v) => { width = Math.round(v); refresh(); } });
    sliders.hide = SimKit.checkbox(controls, { label: "Hide the bars", onChange: (v) => { hidden = v; refresh(); } });
    sliders.middle = SimKit.checkbox(controls, { label: "Show the mean and the median", onChange: (v) => { middle = v; refresh(); } });
    setBtns = M.SETS.map((s) => SimKit.button(document.getElementById("buttons"), { label: s.name, onClick: () => { key = s.key; refresh(); } }));

    const asked = new URLSearchParams(window.location.search);
    key = M.set(asked.get("set")).key;
    const w = Number(asked.get("width"));
    if (w >= 2 && w <= 20) width = Math.round(w);
    sliders.width.set(width);
    hidden = asked.get("hide") === "1";
    sliders.hide.input.checked = hidden;
    middle = asked.get("middle") === "1";
    sliders.middle.input.checked = middle;
    fit();
    refresh();
  };
  p.windowResized = () => fit();

  p.draw = () => {
    fit();
    const s = p.width / W;
    p.background(Chalk.board);
    p.scale(s);
    const data = M.set(key);
    const list = M.bins(data.values, width);
    const lo = list[0].from;
    const hi = list[list.length - 1].to;
    const left = 30;
    const right = W - 24;
    const axis = 262;
    const X = (v) => left + ((v - lo) / (hi - lo)) * (right - left);
    const most = M.tallest(list).n;
    // The tallest bar and its count stay under the words "mean" and "median"
    const unit = Math.min(30, 180 / most);

    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.LEFT, p.TOP);
    p.text(`Count`, 10, 4);
    if (!hidden) {
      for (const bin of list) {
        p.fill(SimKit.fade(p, Chalk.green, 90));
        p.stroke(Chalk.green);
        p.strokeWeight(2);
        if (bin.n) p.rect(X(bin.from), axis - bin.n * unit, X(bin.to) - X(bin.from), bin.n * unit);
      }
    }
    // The axis, with a tick at every bin edge and a number wherever one fits
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    p.line(left, axis, right, axis);
    const every = Math.max(1, Math.ceil(34 / (X(lo + width) - X(lo))));
    for (let i = 0; i <= list.length; i++) {
      const v = lo + i * width;
      p.stroke(Chalk.chalk);
      p.line(X(v), axis, X(v), axis + 6);
      if (i % every) continue;
      p.noStroke();
      p.fill(Chalk.chalk);
      p.textAlign(p.CENTER, p.TOP);
      p.text(String(v), X(v), axis + 9);
    }
    // One dot for each value, stacked where dots would land on each other
    const seen = [];
    const r = 7;
    p.noStroke();
    p.fill(Chalk.blue);
    for (const v of [...data.values].sort((a, b) => a - b)) {
      const level = seen.filter((x) => Math.abs(X(x) - X(v)) < r).length;
      seen.push(v);
      p.circle(X(v), axis + 38 + level * r, r - 1);
    }
    p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text(`Values in ${data.unit}`, W / 2, H - 6);
    if (middle) {
      const marks = [["median", M.median(data.values), Chalk.yellow, 30], ["mean", M.mean(data.values), Chalk.pink, 48]];
      for (const [name, v, color, y] of marks) {
        p.stroke(color);
        p.strokeWeight(2);
        p.drawingContext.setLineDash([5, 4]);
        p.line(X(v), y + 18, X(v), axis);
        p.drawingContext.setLineDash([]);
        p.noStroke();
        p.fill(color);
        p.textAlign(X(v) > W / 2 ? p.RIGHT : p.LEFT, p.TOP);
        p.text(name, X(v) + (X(v) > W / 2 ? -4 : 4), y);
      }
    }
    // The counts go on last, each on a patch of board, so the dashed lines don't cross them
    if (!hidden) {
      for (const bin of list) {
        if (!bin.n || X(bin.to) - X(bin.from) < 20) continue;
        const x = (X(bin.from) + X(bin.to)) / 2;
        const y = axis - bin.n * unit - 3;
        p.noStroke();
        p.fill(Chalk.board);
        p.rect(x - p.textWidth(String(bin.n)) / 2 - 2, y - 13, p.textWidth(String(bin.n)) + 4, 13);
        p.fill(Chalk.chalk);
        p.textAlign(p.CENTER, p.BOTTOM);
        p.text(String(bin.n), x, y);
      }
    }
  };
});
