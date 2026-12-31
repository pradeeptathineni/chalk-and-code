// Slide rule: multiplying by adding lengths.
//
// Add       Two ordinary rulers. Slide the top one so its 0 sits over a, look at b on the top ruler,
//           and the bottom ruler underneath reads a + b. Sliding adds lengths.
// Multiply  The same two moves on rulers whose marks are spaced by powers: the distance from 1 to a number
//           is its logarithm (how many times you multiply by 10 to reach it, allowing parts of a time).
//           Adding those lengths multiplies the numbers, because 10^p × 10^q = 10^(p + q).
// For 350 years, until pocket calculators arrived in the 1970s, this was how engineers multiplied.
// Open with ?mode=multiply to start there.

const MODES = { add: "Add", multiply: "Multiply" };
const HINTS = {
  add: "Slide the top ruler so its 0 sits over the first number. Find the second number on the top ruler and read the bottom ruler under it.",
  multiply: "The same two moves, on scales spaced by powers. Slide the top scale's 1 over the first number, find the second on top, and read underneath.",
};
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "add";
let first, second, a, b, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};
  const sig = (n) => `${Number(n.toPrecision(3))}`;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; refresh(); } });
    }
    const controls = document.getElementById("controls");
    first = SimKit.slider(controls, { label: "Slide the top ruler: its 0 sits over", min: 0, max: 10, step: 1, value: 3, digits: 0, onChange: refresh });
    second = SimKit.slider(controls, { label: "Look at this number on the top ruler", min: 0, max: 10, step: 1, value: 4, digits: 0, onChange: refresh });
    a = SimKit.slider(controls, { label: "Slide the top scale: its 1 sits over", min: 1, max: 10, step: 0.05, value: 2, digits: 2, onChange: refresh });
    b = SimKit.slider(controls, { label: "Look at this number on the top scale", min: 1, max: 10, step: 0.05, value: 3, digits: 2, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { sum: "Read underneath", back: "Backwards" });
    refresh();
  };

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = HINTS[mode];
    const adding = mode === "add";
    for (const s of [first, second]) s.input.closest("label").hidden = !adding;
    for (const s of [a, b]) s.input.closest("label").hidden = adding;
    if (adding) {
      readouts.set("sum", `${first.value()} + ${second.value()} = ${first.value() + second.value()}`);
      readouts.set("back", `${first.value() + second.value()} − ${second.value()} = ${first.value()}`);
    } else {
      readouts.set("sum", `${sig(a.value())} × ${sig(b.value())} = ${sig(a.value() * b.value())}`);
      readouts.set("back", `${sig(a.value() * b.value())} ÷ ${sig(b.value())} = ${sig(a.value())}`);
    }
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.5 : 3);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const adding = mode === "add";
    const m = 22, x0 = m, x1 = p.width - m, mid = p.height / 2, tall = Math.min(46, p.height * 0.24);
    const narrow = p.width < 600;
    // Where a number sits along the bottom ruler, as a share of its length
    const place = adding ? (v) => v / 20 : (v) => Math.log10(v) / 2;
    const X = (v) => x0 + place(v) * (x1 - x0);
    const shift = adding ? X(first.value()) - X(0) : X(a.value()) - X(1);
    const look = adding ? second.value() : b.value();

    const ruler = (top, dx, values, color, name) => {
      const lo = X(values[0]) + dx, hi = X(values[values.length - 1]) + dx;
      const y = top ? mid - tall : mid;
      p.stroke(color); p.strokeWeight(1.5); p.fill(SimKit.fade(p, color, 30));
      p.rect(lo - 10, y, hi - lo + 20, tall, 4);
      p.textSize(12);
      for (const v of values) {
        const major = adding ? v % (narrow ? 5 : 1) === 0 : Number.isInteger(Math.log10(v)) || (v < 10 ? Number.isInteger(v) : v % 10 === 0);
        const named = adding ? major : major && (!narrow || [1, 2, 3, 5, 10, 20, 30, 50, 100].includes(v));
        const x = X(v) + dx, len = major ? tall * 0.34 : tall * 0.18;
        p.stroke(color); p.strokeWeight(major ? 1.5 : 1);
        p.line(x, top ? mid : mid, x, top ? mid - len : mid + len);
        if (named) {
          // A dark edge keeps a number readable where the cursor line runs behind it
          p.stroke(Chalk.board); p.strokeWeight(4); p.strokeJoin(p.ROUND); p.fill(Chalk.chalk); p.textAlign(p.CENTER, top ? p.BOTTOM : p.TOP);
          p.text(`${v}`, x, top ? mid - len - 3 : mid + len + 3);
        }
      }
      p.noStroke(); p.fill(color); p.textAlign(p.LEFT, top ? p.BOTTOM : p.TOP);
      p.text(name, Math.max(lo - 8, 4), top ? y - 5 : y + tall + 5);
    };

    const start = X(adding ? 0 : 1), join = start + shift, end = X(look) + shift, below = mid + tall + 26;
    p.stroke(Chalk.yellow); p.strokeWeight(2);
    p.line(end, mid - tall - 16, end, below + 8);

    const whole = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    // One decade of marks: every tenth up to 2, every half up to 10
    const decade = (k) => [...whole(10, 20).map((v) => (v / 10) * k), ...whole(5, 20).map((v) => (v / 2) * k)].filter((v, i, all) => all.indexOf(v) === i);
    if (adding) {
      ruler(false, 0, whole(0, 20), Chalk.blue, "bottom ruler");
      ruler(true, shift, whole(0, 10), Chalk.green, "top ruler");
    } else {
      ruler(false, 0, [...decade(1), ...decade(10).slice(1)], Chalk.blue, "bottom scale (D)");
      ruler(true, shift, decade(1), Chalk.green, "top scale (C)");
    }

    // The two lengths being added, and the cursor line
    const bar = (from, to, y, color, words) => {
      p.stroke(color); p.strokeWeight(3); p.line(from, y, to, y);
      p.line(from, y - 4, from, y + 4); p.line(to, y - 4, to, y + 4);
      p.noStroke(); p.fill(color); p.textSize(12); p.textAlign(p.CENTER, p.TOP);
      if (to - from > 14) p.text(words, (from + to) / 2, y + 5);
    };
    bar(start, join, below, Chalk.blue, adding || narrow ? `${adding ? first.value() : sig(a.value())}` : `length for ${sig(a.value())}`);
    bar(join, end, below, Chalk.green, adding || narrow ? `${adding ? second.value() : sig(b.value())}` : `length for ${sig(b.value())}`);
    p.noStroke(); p.fill(Chalk.yellow); p.textSize(14); p.textAlign(end > p.width - 120 ? p.RIGHT : p.LEFT, p.BOTTOM);
    const answer = adding ? `${first.value() + second.value()}` : sig(a.value() * b.value());
    p.text(`reads ${answer}`, end + (end > p.width - 120 ? -6 : 6), mid - tall - 18);
  };
});
