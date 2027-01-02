// Middle and spread: the median, the quartiles, and the box plot they make.
//
// Line the values up in order. The median is the middle one (or halfway between the middle two).
// The lower quartile is the median of the lower half, and the upper quartile the median of the upper half.
// A box plot draws those three as a box with a line in it, and "whiskers" out to the smallest and largest value.
// The box holds the middle half of the data. Its width, the interquartile range, says how spread out the middle is,
// and one very large or small value hardly moves it, while the range and the mean jump.
// The data sets are invented. Open with ?mode=pay or ?mode=jumps to start on another.

const SETS = {
  scores: { label: "Quiz scores", unit: "", lo: 0, hi: 20, values: [7, 9, 10, 11, 12, 12, 13, 14, 14, 15, 17] },
  pay: { label: "Weekly pay at a small shop", unit: "$", lo: 0, hi: 2000, values: [380, 400, 410, 420, 430, 450, 460, 480, 1900] },
  jumps: { label: "Long jumps", unit: " cm", lo: 200, hi: 400, values: [262, 270, 281, 285, 290, 294, 301, 305, 312, 318, 330, 341] },
};
const asked = new URLSearchParams(location.search).get("mode");
let key = SETS[asked] ? asked : "scores";
let values = [...SETS[key].values], extra, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const setButtons = {};
  const say = (text) => (document.getElementById("say").textContent = text);
  const median = (list) => { const n = list.length, h = Math.floor(n / 2); return n % 2 ? list[h] : (list[h - 1] + list[h]) / 2; };
  // Five numbers: smallest, lower quartile, median, upper quartile, largest. With an odd count the middle value is left out of both halves.
  const five = () => {
    const s = [...values].sort((a, b) => a - b), h = Math.floor(s.length / 2);
    return [s[0], median(s.slice(0, h)), median(s), median(s.slice(s.length - h)), s[s.length - 1]];
  };
  const show = (v) => { const set = SETS[key], n = (Math.round(v * 10) / 10).toLocaleString("en-US"); return set.unit === "$" ? `$${n}` : `${n}${set.unit}`; };

  function load(next) {
    key = next; values = [...SETS[key].values];
    const set = SETS[key];
    Object.assign(extra.input, { min: set.lo, max: set.hi, step: (set.hi - set.lo) / 200 }); extra.set(set.hi * 0.9);
    say("");
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Each dot is one value. The box holds the middle half of them. Tap the line to add a value, or drag a dot. What moves, and what barely does?";
    for (const [k, set] of Object.entries(SETS)) setButtons[k] = SimKit.button(document.getElementById("modes"), { label: set.label, onClick: () => load(k) });
    extra = SimKit.slider(document.getElementById("controls"), { label: "A new value", min: 0, max: 20, step: 1, value: 18, digits: 0, onChange: () => {} });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Add the new value", primary: true, onClick: () => {
      if (values.length >= 30) return say("That is as many as fit. Take one away first.");
      const before = five(), mean = values.reduce((a, b) => a + b, 0) / values.length;
      values.push(Math.round(extra.value()));
      const after = five(), now = values.reduce((a, b) => a + b, 0) / values.length;
      say(`Added ${show(values[values.length - 1])}. The median moved by ${show(Math.abs(after[2] - before[2])).replace("$", "")} and the mean by ${show(Math.abs(now - mean)).replace("$", "")}.`);
      refresh();
    } });
    SimKit.button(buttons, { label: "Take away the last one added", onClick: () => { if (values.length > SETS[key].values.length) values.pop(); else say("Only the values you added can be taken away."); refresh(); } });
    SimKit.button(buttons, { label: "Start over", onClick: () => load(key) });
    // Tap the line to add a value there; drag any dot to move it and watch the box follow
    const el = stage.querySelector("canvas");
    let grab = null, moved = false;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.height) / box.height]; };
    const value = (x) => Math.round(Math.max(SETS[key].lo, Math.min(SETS[key].hi, SETS[key].lo + ((x - 28) / (p.width - 56)) * (SETS[key].hi - SETS[key].lo))));
    const spot = (v) => 28 + ((v - SETS[key].lo) / (SETS[key].hi - SETS[key].lo)) * (p.width - 56);
    const nearest = (e) => {
      const [x, y] = at(e);
      if (y < p.height - 130 || y > p.height - 44) return null;
      let best = null;
      values.forEach((v, i) => { const d = Math.abs(spot(v) - x); if (d < 14 && (best === null || d < Math.abs(spot(values[best]) - x))) best = i; });
      return best;
    };
    el.addEventListener("pointerdown", (e) => { moved = false; grab = nearest(e); if (grab !== null) el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (grab === null) return;
      const v = value(at(e)[0]);
      if (v === values[grab]) return;
      moved = true;
      values[grab] = v;
      say(`You moved a value to ${show(v)}. The median is ${show(five()[2])} and the mean ${show(values.reduce((a, b) => a + b, 0) / values.length)}.`);
      refresh();
    });
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (grab = null));
    el.addEventListener("touchstart", (e) => nearest(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => grab !== null && e.preventDefault(), { passive: false });
    el.addEventListener("click", (e) => {
      const [x, y] = at(e);
      if (moved || nearest(e) !== null || y < p.height - 130 || y > p.height - 20 || values.length >= 30) return;
      values.push(value(x));
      say(`Added ${show(values[values.length - 1])}.`);
      refresh();
    });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Median", b: "Quartiles", c: "Middle half is", d: "Range", e: "Mean" });
    load(key);
  };

  function refresh() {
    for (const k in setButtons) setButtons[k].className = k === key ? "primary" : "";
    const [lo, q1, mid, q3, hi] = five();
    readouts.set("a", show(mid));
    readouts.set("b", `${show(q1)} and ${show(q3)}`);
    readouts.set("c", `${show(q3 - q1)} wide`);
    readouts.set("d", `${show(hi - lo)} (${show(lo)} to ${show(hi)})`);
    readouts.set("e", show(values.reduce((a, b) => a + b, 0) / values.length));
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.3 : 2.8);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const set = SETS[key], m = 28, axis = p.height - 44;
    const X = (v) => m + ((v - set.lo) / (set.hi - set.lo)) * (p.width - 2 * m);
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.line(m, axis, p.width - m, axis);
    p.textSize(11);
    for (let i = 0; i <= 10; i++) {
      const v = set.lo + ((set.hi - set.lo) * i) / 10;
      p.stroke(Chalk.chalk); p.line(X(v), axis, X(v), axis + 6);
      if (p.width > 600 || i % 2 === 0) { p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.CENTER, p.TOP); p.text(show(v), X(v), axis + 9); }
    }
    // Dots stacked where values repeat or crowd
    const sorted = [...values].sort((a, b) => a - b), r = 5, seen = [];
    for (const v of sorted) {
      const level = seen.filter((x) => Math.abs(X(x) - X(v)) < 2 * r).length;
      seen.push(v);
      p.noStroke(); p.fill(values.indexOf(v) >= SETS[key].values.length || values.lastIndexOf(v) >= SETS[key].values.length ? Chalk.pink : Chalk.blue);
      p.circle(X(v), axis - 10 - level * (2 * r + 1), 2 * r);
    }
    // The box plot above them
    const [lo, q1, mid, q3, hi] = five(), y = Math.max(34, axis - 96), h = 30;
    p.stroke(Chalk.chalk); p.strokeWeight(2);
    p.line(X(lo), y + h / 2, X(q1), y + h / 2); p.line(X(q3), y + h / 2, X(hi), y + h / 2);
    p.line(X(lo), y + 6, X(lo), y + h - 6); p.line(X(hi), y + 6, X(hi), y + h - 6);
    p.fill(SimKit.fade(p, Chalk.green, 70)); p.stroke(Chalk.green); p.rect(X(q1), y, X(q3) - X(q1), h);
    p.stroke(Chalk.yellow); p.strokeWeight(3); p.line(X(mid), y, X(mid), y + h);
    p.noStroke(); p.textSize(12); p.textAlign(p.CENTER, p.BOTTOM);
    p.fill(Chalk.yellow); p.text("median", X(mid), y - 4);
    p.fill(Chalk.green);
    if (X(mid) - X(q1) > 60) p.text("lower quartile", X(q1), y - 4 - p.lineOf(14));
    if (X(q3) - X(mid) > 60) p.text("upper quartile", X(q3), y - 4 - p.lineOf(14));
  };
});
