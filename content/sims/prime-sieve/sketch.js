// Prime sieve: find the primes by crossing out, and see factors as rectangles.
//
// Sieve       Write 1 to 100. Pick the first number still standing and cross out every multiple of it
//             (not the number itself). Whatever is never crossed out has no smaller factor: it is prime.
//             Nothing new is crossed out after 7, because 11 × 11 is already past 100.
// Rectangles  n counters can be laid in a rectangle a wide and b high exactly when a × b = n.
//             A prime makes only one rectangle: a single row.
// Open with ?mode=rectangles to start there.

const MODES = { sieve: "Sieve", rectangles: "Rectangles" };
const HINTS = {
  sieve: "Tap a number to cross out its multiples, or press the button to do the next one. Which numbers are never crossed out?",
  rectangles: "Every rectangle you can make from the counters is a pair of factors. Which numbers make only one?",
};
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "sieve";
const LAST = 100;
let crossed = {}; // number → the number whose multiples crossed it out
let used = []; // numbers whose multiples have been crossed out
let count, readouts;
let hop = null; // the crossing being drawn: { n, at }
let timer = 0;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};
  const say = (text) => (document.getElementById("say").textContent = text);
  const tints = () => ({ 2: Chalk.blue, 3: Chalk.green, 5: Chalk.pink, 7: Chalk.yellow });

  // The smallest number still standing whose multiples haven't been crossed out yet
  const next = () => { for (let n = 2; n <= LAST; n++) if (!crossed[n] && !used.includes(n)) return n; return null; };
  const standing = () => { const out = []; for (let n = 2; n <= LAST; n++) if (!crossed[n]) out.push(n); return out; };

  function cross(n) {
    if (n < 2) return say("1 is left out: it has only one factor, so it is neither prime nor made from primes.");
    if (crossed[n]) return say(`${n} is already crossed out: it is a multiple of ${crossed[n]}.`);
    if (used.includes(n)) return say(`The multiples of ${n} are already crossed out.`);
    finish();
    let fresh = 0, first = 0;
    for (let m = 2 * n; m <= LAST; m += n) if (!crossed[m]) { crossed[m] = n; fresh++; first ||= m; }
    used.push(n);
    // Jump from multiple to multiple, unless motion is turned off
    if (n * 2 <= LAST && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hop = { n, at: n };
      timer = setInterval(() => {
        hop.at += n;
        if (hop.at > LAST) finish();
        p.redraw();
      }, Math.max(40, 1200 / Math.floor(LAST / n)));
    }
    say(fresh ? `Multiples of ${n}: ${fresh} more crossed out. The first new one was ${n} × ${first / n} = ${first}.`
      : n * n > LAST ? `Multiples of ${n}: nothing new. ${n} × ${n} = ${n * n} is past ${LAST}, and every smaller multiple was already gone.`
      : `Multiples of ${n}: nothing new. They were all crossed out already.`);
    refresh();
  }

  function finish() { clearInterval(timer); hop = null; }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(600, 400).parent(stage).elt;
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; say(""); refresh(); } });
    }
    const buttons = document.getElementById("buttons");
    const sieve = document.createElement("div");
    sieve.className = "buttons"; sieve.id = "sieve"; buttons.before(sieve);
    SimKit.button(sieve, { label: "Cross out the next number's multiples", primary: true, onClick: () => { const n = next(); if (n) cross(n); else say("Done. Every number still standing is prime."); } });
    SimKit.button(sieve, { label: "Start over", onClick: () => { finish(); crossed = {}; used = []; say(""); refresh(); } });
    count = SimKit.slider(document.getElementById("controls"), { label: "Counters", min: 1, max: 60, step: 1, value: 12, digits: 0, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Still standing", b: "Crossed out" });
    canvas.addEventListener("click", (e) => {
      if (mode !== "sieve") return;
      const rect = canvas.getBoundingClientRect(), k = p.width / rect.width;
      const col = Math.floor(((e.clientX - rect.left) * k) / (p.width / 10)), row = Math.floor(((e.clientY - rect.top) * k) / (p.height / 10));
      if (col >= 0 && col < 10 && row >= 0 && row < 10) cross(row * 10 + col + 1);
    });
    refresh();
  };

  function pairs(n) { const out = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; }

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = HINTS[mode];
    const sieving = mode === "sieve";
    document.getElementById("sieve").hidden = !sieving;
    document.getElementById("controls").hidden = sieving;
    const labels = [...document.getElementById("readouts").children];
    if (sieving) {
      labels[0].firstChild.textContent = "Still standing: "; labels[1].firstChild.textContent = "Crossed out: ";
      readouts.set("a", `${standing().length}`);
      readouts.set("b", `${Object.keys(crossed).length}`);
    } else {
      const n = count.value(), list = pairs(n);
      labels[0].firstChild.textContent = "Factor pairs: "; labels[1].firstChild.textContent = "So it is: ";
      readouts.set("a", list.map(([a, b]) => `${a} × ${b}`).join(", "));
      readouts.set("b", n === 1 ? "neither prime nor composite" : list.length === 1 ? "prime" : n === list[list.length - 1][0] ** 2 ? "composite, and a square" : "composite");
    }
    fit();
    p.redraw();
  }

  function fit() { SimKit.fit(p, stage, mode === "sieve" ? ((stage.clientWidth || 800) < 600 ? 1 : 1.7) : (stage.clientWidth || 800) < 600 ? 0.9 : 2); }
  p.windowResized = () => { fit(); p.redraw(); };

  function drawSieve() {
    const w = p.width / 10, h = p.height / 10, tint = tints();
    p.textAlign(p.CENTER, p.CENTER);
    for (let n = 1; n <= LAST; n++) {
      const x = ((n - 1) % 10) * w, y = Math.floor((n - 1) / 10) * h;
      // A number the jumps have not reached yet still looks untouched
      const by = hop && crossed[n] === hop.n && n > hop.at ? 0 : crossed[n], prime = n > 1 && !by;
      p.stroke(Chalk.grid); p.strokeWeight(1);
      p.fill(by ? SimKit.fade(p, tint[by] ?? Chalk.dim, 70) : used.includes(n) ? SimKit.fade(p, tint[n] ?? Chalk.chalk, 150) : Chalk.board);
      p.rect(x, y, w, h);
      p.noStroke();
      p.fill(by || n === 1 ? Chalk.dim : Chalk.chalk);
      p.textSize(Math.min(18, h * 0.42)); p.textStyle(prime ? p.BOLD : p.NORMAL);
      p.text(`${n}`, x + w / 2, y + h / 2);
      if (by) { p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(x + w * 0.25, y + h * 0.72, x + w * 0.75, y + h * 0.28); }
    }
    p.textStyle(p.NORMAL);
    if (hop) { p.noFill(); p.stroke(Chalk.chalk); p.strokeWeight(3); p.circle((((hop.at - 1) % 10) + 0.5) * w, (Math.floor((hop.at - 1) / 10) + 0.5) * h, Math.min(w, h) * 0.9); }
  }

  function drawRectangles() {
    const n = count.value(), list = pairs(n), m = 14;
    // Lay the rectangles side by side, all drawn with the same size of counter
    const gap = 1.5, widths = list.map(([a]) => a), total = widths.reduce((s, a) => s + a + gap, -gap);
    const tall = list[0][1];
    const size = Math.min((p.width - 2 * m) / total, (p.height - 2 * m - 56) / tall, 26);
    // Names sit on one line under all the rectangles, and on three lines in turn when the rectangles are too narrow for them
    const narrow = list.length > 1 && list.some(([a], i) => i + 1 < list.length && ((a + list[i + 1][0]) / 2 + gap) * size < 58);
    const base = (p.height - 56 + tall * size) / 2 + 6;
    let x = (p.width - total * size) / 2;
    list.forEach(([a, b], i) => {
      const y = (p.height - 56 + tall * size) / 2 - b * size;
      p.noStroke(); p.fill(list.length === 1 ? Chalk.yellow : [Chalk.blue, Chalk.green, Chalk.pink, Chalk.yellow][i % 4]);
      for (let c = 0; c < a; c++) for (let r = 0; r < b; r++) p.circle(x + (c + 0.5) * size, y + (r + 0.5) * size, Math.max(2, size * 0.76));
      p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.CENTER, p.TOP);
      p.text(`${a} × ${b}`, x + (a * size) / 2, base + (narrow ? (i % 3) * 16 : 0));
      x += (a + gap) * size;
    });
  }

  p.draw = () => { p.background(Chalk.board); if (mode === "sieve") drawSieve(); else drawRectangles(); };
});
