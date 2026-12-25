// Fraction bars and pizzas.
//
// A fraction n/d is n parts out of d EQUAL parts of one whole.
// Compare:  n1/d1 = n2/d2 exactly when n1 × d2 = n2 × d1 (no rounding needed).
// Add:      cut both wholes into L parts, L = least common multiple of d1 and d2,
//           then count: n1/d1 + n2/d2 = (n1 × L/d1 + n2 × L/d2) / L
// Multiply: "n1/d1 of n2/d2" is an area: (n1 × n2) / (d1 × d2)
// Open with ?mode=add or ?mode=multiply to start there.

const asked = new URLSearchParams(location.search).get("mode");
let mode = asked === "add" || asked === "multiply" ? asked : "compare";
let n1, d1, n2, d2, pizza, readouts;

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }
// The simplest form, written as " = 1/2", or nothing when it is already simplest.
function alsoSimplest(n, d) {
  return simplest(n, d) === `${n}/${d}` ? "" : ` = ${simplest(n, d)}`;
}
function simplest(n, d) {
  const g = gcd(n, d) || 1;
  return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`;
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    fit();
    p.textFont("Helvetica");

    const modes = document.getElementById("modes");
    const names = { compare: "Compare", add: "Add", multiply: "Multiply" };
    for (const key in names) modeButtons[key] = SimKit.button(modes, { label: names[key], onClick: () => { mode = key; } });

    const controls = document.getElementById("controls");
    const slider = (label, min, value, onChange) => SimKit.slider(controls, { label, min, max: 12, step: 1, value, digits: 0, onChange });
    n1 = slider("Pink: parts taken", 0, 1, () => clampPair(n1, d1));
    d1 = slider("Pink: equal parts in the whole", 1, 2, () => clampPair(n1, d1));
    n2 = slider("Blue: parts taken", 0, 1, () => clampPair(n2, d2));
    d2 = slider("Blue: equal parts in the whole", 1, 3, () => clampPair(n2, d2));
    pizza = SimKit.checkbox(controls, { label: "Draw pizzas instead of bars" });

    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Pink", b: "Blue", c: "Result" });
  };

  // Each fraction here is at most one whole.
  function clampPair(n, d) {
    if (n.value() > d.value()) n.set(d.value());
  }

  function fit() {
    const narrow = (stage.clientWidth || 800) < 600;
    SimKit.fit(p, stage, narrow ? 1 : 1.9);
  }
  p.windowResized = fit;

  // Draw one whole cut into d parts, with the first n filled in colour.
  // colour may also be a function of the part number, for two-colour sums.
  function whole(x, y, w, h, n, d, colour) {
    const fill = (i) => (i >= n ? Chalk.board : typeof colour === "function" ? colour(i) : colour);
    const size = Math.min(w, h);
    // Thin the cut lines when the pieces are narrow, so the colour still shows.
    const part = pizza.value() ? (Math.PI * size) / d : w / d;
    p.stroke(Chalk.chalk);
    p.strokeWeight(Math.min(2, part * 0.08));
    for (let i = 0; i < d; i++) {
      p.fill(fill(i));
      if (!pizza.value()) p.rect(x + (i * w) / d, y, w / d, h);
      else {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / d;
        const b = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / d;
        if (d === 1) p.circle(x + w / 2, y + h / 2, size);
        else p.arc(x + w / 2, y + h / 2, size, size, a, b, p.PIE);
      }
    }
    // One clear outline around the whole
    p.noFill();
    p.strokeWeight(2);
    if (pizza.value()) p.circle(x + w / 2, y + h / 2, size);
    else p.rect(x, y, w, h);
    p.strokeWeight(1);
  }

  function label(text, x, y) {
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.textAlign(p.LEFT, p.BOTTOM);
    p.text(text, x, y);
  }

  p.draw = () => {
    SimKit.grid(p, 40);
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    const a = n1.value(), b = d1.value(), c = n2.value(), d = d2.value();
    const x = 16, w = p.width - 32;
    readouts.set("a", `${a}/${b}`);
    readouts.set("b", `${c}/${d}`);

    if (mode === "compare") {
      const h = (p.height - 90) / 2;
      label(`${a}/${b}`, x, 28);
      whole(x, 34, w, h, a, b, Chalk.pink);
      label(`${c}/${d}`, x, 62 + h);
      whole(x, 68 + h, w, h, c, d, Chalk.blue);
      const left = a * d, right = c * b;
      const sign = left === right ? "=" : left > right ? ">" : "<";
      readouts.set("c", `${a}/${b} ${sign} ${c}/${d}` + (left === right ? " (equivalent)" : ""));
      return;
    }

    if (mode === "add") {
      const L = lcm(b, d);
      const pa = (a * L) / b, pc = (c * L) / d, sum = pa + pc;
      const h = (p.height - 130) / 3;
      label(`${a}/${b} = ${pa}/${L}`, x, 26);
      whole(x, 32, w, h, pa, L, Chalk.pink);
      label(`${c}/${d} = ${pc}/${L}`, x, 58 + h);
      whole(x, 64 + h, w, h, pc, L, Chalk.blue);
      label(`Together: ${sum}/${L}`, x, 90 + 2 * h);
      // The sum can pass one whole, so draw up to two wholes side by side.
      const count = sum > L ? 2 : 1;
      const gap = 14, ww = (w - gap * (count - 1)) / count;
      for (let k = 0; k < count; k++) {
        const y = 96 + 2 * h;
        const filled = Math.max(0, Math.min(L, sum - k * L));
        // The first pa parts are the pink addend, the rest are the blue one.
        whole(x + k * (ww + gap), y, ww, h, filled, L, (i) => (k * L + i < pa ? Chalk.pink : Chalk.blue));
      }
      readouts.set("c", `${pa}/${L} + ${pc}/${L} = ${sum}/${L}${alsoSimplest(sum, L)}`);
      return;
    }

    // Multiply: a square cut d ways across (blue) and b ways down (pink).
    const side = Math.min(w, p.height - 70);
    const sx = (p.width - side) / 2, sy = 40;
    label(`${a}/${b} of ${c}/${d}`, sx, 30);
    for (let r = 0; r < b; r++) {
      for (let col = 0; col < d; col++) {
        const inPink = r < a, inBlue = col < c;
        p.stroke(Chalk.chalk);
        p.fill(inPink && inBlue ? Chalk.yellow : inPink ? Chalk.pink : inBlue ? Chalk.blue : Chalk.board);
        p.rect(sx + (col * side) / d, sy + (r * side) / b, side / d, side / b);
      }
    }
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.CENTER, p.TOP);
    p.text("Yellow is the answer: in both.", p.width / 2, sy + side + 8);
    readouts.set("c", `${a}/${b} × ${c}/${d} = ${a * c}/${b * d}${alsoSimplest(a * c, b * d)}`);
  };
});
