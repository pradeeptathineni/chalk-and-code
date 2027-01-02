// Powers of ten ruler: sizes from an atom to a galaxy on one line.
//
// Each step to the right is ten times as large. A size is written in scientific notation as
//     (a number from 1 up to 10) × 10^(a whole number)
// The exponent says which step of the ruler you are on; the first number says how far along that step.
// Sizes are rounded to two or three figures: they are for comparing, not for looking up.

const THINGS = [
  ["an atom", 1e-10], ["the width of DNA", 2e-9], ["a flu virus", 1e-7], ["a bacterium", 2e-6], ["a red blood cell", 8e-6],
  ["the width of a hair", 8e-5], ["a grain of sand", 5e-4], ["an ant", 5e-3], ["the width of a thumb", 2e-2], ["a seven-year-old", 1.2],
  ["a bus", 12], ["a soccer field", 105], ["the tallest building", 830], ["Mount Everest", 8850], ["a marathon", 42200],
  ["the width of Earth", 1.27e7], ["Earth to the Moon", 3.84e8], ["the width of the Sun", 1.39e9], ["Earth to the Sun", 1.5e11],
  ["the Sun to Neptune", 4.5e12], ["a light-year", 9.46e15], ["the Sun to the nearest star", 4.0e16], ["the width of the Milky Way", 9.5e20],
];
let pick, other, readouts, zoom;
let middle = 5.5; // the power of ten in the middle of the picture
let hunt = null; // { thing, guess }: a thing to place on the ruler before its size is shown

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  // 384000000 → ["3.84", 8]
  const parts = (v) => { const e = Math.floor(Math.log10(v) + 1e-9); return [`${Number((v / 10 ** e).toPrecision(3))}`, e]; };
  const sup = (e) => `${e}`.replace(/[-\d]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  const sci = (v) => { const [a, e] = parts(v); return `${a} × 10${sup(e)}`; };
  // Written out in full, by moving the decimal point rather than by floating-point arithmetic
  const plain = (v) => {
    const [a, e] = parts(v), digits = a.replace(".", ""), point = a.indexOf(".") < 0 ? a.length : a.indexOf(".");
    const at = point + e;
    if (at <= 0) return `0.${"0".repeat(-at)}${digits}`;
    if (at >= digits.length) return (digits + "0".repeat(at - digits.length)).replace(/\B(?=(\d{3})+$)/g, ",");
    return `${digits.slice(0, at).replace(/\B(?=(\d{3})+$)/g, ",")}.${digits.slice(at)}`;
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Every step to the right on this ruler is ten times as large. Pick two things and see how many times larger one is than the other. Zoom in, then drag the ruler to slide along it.";
    const controls = document.getElementById("controls");
    const named = (slider) => { const set = () => { slider.input.previousSibling.lastChild.textContent = THINGS[slider.value()][0]; slider.input.setAttribute("aria-valuetext", THINGS[slider.value()][0]); }; slider.input.addEventListener("input", set); set(); };
    pick = SimKit.slider(controls, { label: "This", min: 0, max: THINGS.length - 1, step: 1, value: 16, digits: 0, onChange: refresh });
    other = SimKit.slider(controls, { label: "Compared with", min: 0, max: THINGS.length - 1, step: 1, value: 15, digits: 0, onChange: refresh });
    named(pick); named(other);
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Size", b: "Written out", c: "Compared" });
    zoom = SimKit.slider(controls, { label: "Zoom", min: 1, max: 8, step: 0.5, value: 1, digits: 1, unit: "×", onChange: () => { middle = (Math.log10(THINGS[pick.value()][1]) + Math.log10(THINGS[other.value()][1])) / 2; refresh(); } });
    SimKit.button(document.getElementById("buttons"), { label: "Place a thing", primary: true, onClick: () => {
      let n;
      do n = Math.floor(Math.random() * THINGS.length); while (hunt && n === hunt.thing);
      hunt = { thing: n, guess: null };
      zoom.set(1);
      document.getElementById("say").textContent = `Where on the ruler is ${THINGS[n][0]}? Tap the ruler.`;
      refresh();
    } });
    // Drag the ruler to slide it when zoomed; tap it to place a thing, or to pick one up
    const el = stage.querySelector("canvas");
    const X = (e) => { const box = el.getBoundingClientRect(); return ((e.clientX - box.left) * p.width) / box.width; };
    let from = null, moved = false;
    el.addEventListener("pointerdown", (e) => { from = { x: X(e), middle }; moved = false; if (zoom.value() > 1) el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!from || zoom.value() === 1 || Math.abs(X(e) - from.x) < 6) return;
      moved = true;
      middle = Math.max(-11, Math.min(22, from.middle - ((X(e) - from.x) / (p.width - 48)) * (33 / zoom.value())));
      p.redraw();
    });
    el.addEventListener("pointercancel", () => (from = null));
    el.addEventListener("click", (e) => {
      if (moved) return;
      const [lo, hi] = view(), power = lo + ((X(e) - 24) / (p.width - 48)) * (hi - lo);
      if (hunt && hunt.guess === null) {
        hunt.guess = power;
        const [name, size] = THINGS[hunt.thing], off = Math.abs(power - Math.log10(size));
        document.getElementById("say").textContent = `${name[0].toUpperCase()}${name.slice(1)} is ${sci(size)} m. ${off < 0.7 ? "You were within one step of ten." : `You were off by about ${Math.round(off)} steps of ten.`}`;
        pick.set(hunt.thing);
        pick.input.dispatchEvent(new Event("input"));
        return;
      }
      let best = -1, near = 14;
      THINGS.forEach(([, size], i) => { const d = Math.abs(power - Math.log10(size)) / (hi - lo) * (p.width - 48); if (d < near) [best, near] = [i, d]; });
      if (best >= 0) { pick.set(best); pick.input.dispatchEvent(new Event("input")); }
    });
    el.style.touchAction = "pan-y pinch-zoom";
    refresh();
  };
  const view = () => { const span = 33 / zoom.value(), mid = zoom.value() === 1 ? 5.5 : middle; return [mid - span / 2, mid + span / 2]; };

  function refresh() {
    if (!zoom) return;
    const [name, size] = THINGS[pick.value()], [name2, size2] = THINGS[other.value()];
    readouts.set("a", `${sci(size)} m`);
    readouts.set("b", `${plain(size)} m`);
    const [big, small] = size >= size2 ? [size, size2] : [size2, size];
    const ratio = big / small;
    const times = ratio >= 1e6 ? `about ${sci(Number(ratio.toPrecision(2)))}` : `about ${plain(Number(ratio.toPrecision(2)))}`;
    readouts.set("c", pick.value() === other.value() ? "the same thing" : `${size >= size2 ? name : name2} is ${times} times ${size >= size2 ? name2 : name}`);
    if (hunt && hunt.guess === null) { readouts.set("a", "?"); readouts.set("b", "?"); readouts.set("c", "place it first"); }
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.2 : 2.8);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const m = 24, y = p.height * 0.55, [lo, hi] = view(), close = zoom.value() >= 2.5;
    const inside = (v) => Math.log10(v) >= lo && Math.log10(v) <= hi;
    const X = (v) => m + ((Math.log10(v) - lo) / (hi - lo)) * (p.width - 2 * m);
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.line(m, y, p.width - m, y);
    p.textSize(11);
    for (let e = Math.ceil(lo); e <= hi; e++) {
      const major = close || e % 3 === 0;
      p.stroke(Chalk.chalk); p.strokeWeight(1); p.line(X(10 ** e), y, X(10 ** e), y + (major ? 10 : 5));
      if (major && (close || p.width > 600 || e % 6 === 0)) { p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.CENTER, p.TOP); p.text(`10${sup(e)}`, X(10 ** e), y + 13); }
    }
    p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.RIGHT, p.TOP); p.text("meters", p.width - m, y + 30);
    const seeking = hunt && hunt.guess === null;
    if (hunt && hunt.guess !== null && inside(10 ** hunt.guess)) {
      p.stroke(Chalk.green); p.strokeWeight(3); p.line(X(10 ** hunt.guess), y - 2, X(10 ** hunt.guess), y - 24);
    }
    if (seeking) return;
    THINGS.forEach(([, size], i) => {
      if (!inside(size)) return;
      const chosen = i === pick.value(), second = i === other.value();
      p.stroke(chosen ? Chalk.yellow : second ? Chalk.pink : Chalk.blue); p.strokeWeight(chosen || second ? 3 : 1.5);
      p.line(X(size), y - (chosen || second ? 26 : 10), X(size), y);
    });
    const label = (i, color, up) => {
      const [name, size] = THINGS[i], x = X(size);
      if (!inside(size)) return;
      p.noStroke(); p.fill(color); p.textSize(14); p.textAlign(x > p.width / 2 ? p.RIGHT : p.LEFT, p.BOTTOM);
      // On a phone the name and the size take a line each, so a long name never wraps into the label beside it
      const lines = p.width < 520 ? [name, `${sci(size)} m`] : [`${name}: ${sci(size)} m`], step = p.lineOf(18);
      lines.forEach((line, k) => p.text(line, x + (x > p.width / 2 ? 4 : -4), y - 30 - (up * lines.length + lines.length - 1 - k) * step));
    };
    if (pick.value() !== other.value()) label(other.value(), Chalk.pink, 1);
    label(pick.value(), Chalk.yellow, 0);
    // The jump between the two, counted in powers of ten
    if (pick.value() !== other.value() && inside(THINGS[pick.value()][1]) && inside(THINGS[other.value()][1])) {
      const [a, b] = [THINGS[pick.value()][1], THINGS[other.value()][1]].sort((s, t) => s - t);
      p.stroke(Chalk.green); p.strokeWeight(2); p.line(X(a), y + 44, X(b), y + 44); p.line(X(a), y + 40, X(a), y + 48); p.line(X(b), y + 40, X(b), y + 48);
      p.noStroke(); p.fill(Chalk.green); p.textSize(12); p.textAlign(p.CENTER, p.TOP);
      const steps = Math.round(Math.log10(b / a));
      p.text(steps ? `about ${steps} step${steps > 1 ? "s" : ""} of ten` : "less than one step of ten", (X(a) + X(b)) / 2, y + 52);
    }
  };
});
