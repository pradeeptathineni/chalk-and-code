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
let first, second, a, b, readouts, guess;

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
    const geometry = () => ({ x0: 22, x1: p.width - 22, mid: p.height / 2, tall: Math.min(46, p.height * 0.24) });
    const place = (v) => { const g = geometry(); return g.x0 + (mode === "add" ? v / 20 : Math.log10(v) / 2) * (g.x1 - g.x0); };
    const number = (x) => { const g = geometry(), share = (x - g.x0) / (g.x1 - g.x0); return mode === "add" ? share * 20 : 10 ** (share * 2); };
    const ends = () => {
      const shift = place((mode === "add" ? first : a).value()) - place(mode === "add" ? 0 : 1);
      return { shift, cursor: place((mode === "add" ? second : b).value()) + shift };
    };
    // Drag on the picture; elsewhere a finger still scrolls the page
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * p.width) / box.width, ((e.clientY - box.top) * p.height) / box.height]; };
    // The cursor line by itself, or the whole top ruler
    const grabbed = (e) => {
      const [x, y] = at(e), g = geometry(), now = ends();
      if (Math.abs(x - now.cursor) < 16 && y > g.mid - g.tall - 20 && y < g.mid + g.tall + 40) return { what: "cursor" };
      return y > g.mid - g.tall - 10 && y < g.mid && x > place(mode === "add" ? 0 : 1) + now.shift - 20 && x < place(10) + now.shift + 20 ? { what: "ruler", x, shift: now.shift } : null;
    };
    const move = (e) => {
      const x = at(e)[0], adding = mode === "add";
      const slider = held.what === "ruler" ? (adding ? first : a) : adding ? second : b;
      const want = held.what === "ruler" ? number(place(adding ? 0 : 1) + held.shift + x - held.x) : number(x - ends().shift);
      const lo = adding ? 0 : 1, value = Math.max(lo, Math.min(10, adding ? Math.round(want) : Math.round(want * 20) / 20));
      if (value === slider.value()) return;
      slider.set(value);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    guess = SimGuess({
      parent: document.getElementById("say"),
      near: 0.5,
      truth: () => (mode === "add" ? first.value() + second.value() : Number((a.value() * b.value()).toPrecision(3))),
      answer: () => (mode === "add" ? `${first.value() + second.value()}` : sig(a.value() * b.value())),
      question: () => (mode === "add" ? `${first.value()} + ${second.value()}` : `${a.value()} × ${b.value()}`),
      change: () => refresh(),
    });
    refresh();
  };

  function refresh() {
    if (!guess) return;
    guess.sync();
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
    if (guess.covered()) {
      readouts.set("sum", "?");
      readouts.set("back", "?");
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
    p.text(guess && guess.covered() ? "reads ?" : `reads ${answer}`, end + (end > p.width - 120 ? -6 : 6), mid - tall - 18);
  };
});
