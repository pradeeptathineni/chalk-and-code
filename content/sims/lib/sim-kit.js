// Chalk & Code sim kit: small helpers shared by every p5.js sim.
// Each sim keeps its physics in its own sketch.js; this file only builds controls
// and draws the chalkboard look, so a sim reads like a lesson, not like plumbing.

const chalkFallbacks = {
  board: "#1f2f28",
  grid: "#2b4237",
  chalk: "#f4f1e8",
  dim: "#aab8b0",
  yellow: "#f2d46b",
  pink: "#f29fb5",
  blue: "#8fc9f2",
  green: "#9fe0a8",
};

// Resolve host theme tokens before drawing so canvas APIs receive concrete colors
const Chalk = {};
const chalkProperties = {
  board: "--board",
  grid: "--board-line",
  chalk: "--chalk",
  dim: "--chalk-dim",
  yellow: "--chalk-yellow",
  pink: "--chalk-pink",
  blue: "--chalk-blue",
  green: "--chalk-green",
};

function refreshChalk() {
  const style = getComputedStyle(document.documentElement);
  for (const [key, property] of Object.entries(chalkProperties)) {
    Chalk[key] = style.getPropertyValue(property).trim() || chalkFallbacks[key];
  }
  window.dispatchEvent(new Event("chalk-theme-change"));
}

refreshChalk();
new MutationObserver(refreshChalk).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["style"],
});

const SimKit = {
  // One of the board's colors, partly see-through, so it follows a light or dark board.
  // Alpha runs from 0 (clear) to 255 (solid).
  fade(p, color, alpha) {
    const c = p.color(color);
    c.setAlpha(alpha);
    return c;
  },

  // A labelled slider. Returns { value() } and calls onChange(value) on input.
  slider(parent, { label, min, max, step, value, unit = "", digits = 1, onChange }) {
    const wrap = document.createElement("label");
    wrap.className = "control";
    const row = document.createElement("span");
    row.className = "row";
    const name = document.createElement("span");
    name.textContent = label;
    const out = document.createElement("output");
    row.append(name, out);
    const input = document.createElement("input");
    Object.assign(input, { type: "range", min, max, step, value });
    const show = () => (out.textContent = `${Number(input.value).toFixed(digits)} ${unit}`.trim());
    input.addEventListener("input", () => {
      show();
      if (onChange) onChange(Number(input.value));
    });
    show();
    wrap.append(row, input);
    parent.append(wrap);
    return {
      value: () => Number(input.value),
      set: (v) => {
        input.value = v;
        show();
      },
      input,
    };
  },

  checkbox(parent, { label, checked = false, onChange }) {
    const wrap = document.createElement("label");
    wrap.className = "check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", () => onChange && onChange(input.checked));
    wrap.append(input, document.createTextNode(label));
    parent.append(wrap);
    return { value: () => input.checked, input };
  },

  button(parent, { label, primary = false, onClick }) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (primary) b.className = "primary";
    b.addEventListener("click", onClick);
    parent.append(b);
    return b;
  },

  // Readouts: SimKit.readouts(el, { t: "Time" }) then r.set("t", "1.20 s")
  readouts(parent, labels) {
    const spans = {};
    for (const [key, label] of Object.entries(labels)) {
      const s = document.createElement("span");
      const b = document.createElement("b");
      b.textContent = "–";
      s.append(`${label}: `, b);
      parent.append(s);
      spans[key] = b;
    }
    return { set: (key, text) => (spans[key].textContent = text) };
  },

  // Light chalkboard grid, spacing in pixels.
  grid(p, spacing) {
    p.background(Chalk.board);
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let x = 0; x <= p.width; x += spacing) p.line(x, 0, x, p.height);
    for (let y = 0; y <= p.height; y += spacing) p.line(0, y, p.width, y);
  },

  // An arrow from (x, y) along (dx, dy) in pixels, with a label at the tip.
  arrow(p, x, y, dx, dy, color, label) {
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    p.push();
    p.stroke(color);
    p.fill(color);
    p.strokeWeight(3);
    p.line(x, y, x + dx, y + dy);
    p.translate(x + dx, y + dy);
    p.rotate(Math.atan2(dy, dx));
    const h = Math.min(10, len * 0.4);
    p.noStroke();
    p.triangle(0, 0, -h, h * 0.5, -h, -h * 0.5);
    p.pop();
    if (label) {
      p.noStroke();
      p.fill(color);
      p.textSize(14);
      // Past the tip, so an arrow pointing left doesn't run through its own label
      p.text(label, dx < 0 ? x + dx - 6 - p.textWidth(label) : x + dx + 6, y + dy - 6);
    }
  },

  // A drawing shrinks to fit a phone, but its words stop shrinking at 9 pixels, or at the floor a sim asks for
  // (13 is the size of a label on the page around it). Words that would then run off the canvas break onto
  // another line, or move back in.
  keepWords(p, floor = 9) {
    p.wordsFloor = floor;
    const size = p.textSize.bind(p);
    const write = p.text.bind(p);
    const least = () => {
      const { a, b } = p.drawingContext.getTransform();
      return (p.wordsFloor * p.pixelDensity()) / Math.hypot(a, b);
    };
    p.textSize = (n) => (n === undefined ? size() : size(Math.max(n, least())));
    // The space between two lines: what the drawing asks for, or enough for words at their floor
    p.lineOf = (n) => Math.max(n, least() * 1.15);
    p.text = (words, x, y, ...box) => {
      const { a, b, e } = p.drawingContext.getTransform();
      if (box.length || Math.abs(b) > 0.001 || a <= 0) return write(words, x, y, ...box);
      const edge = 4;
      const [left, right] = [(0 - e) / a + edge, (p.drawingContext.canvas.width - e) / a - edge];
      const { horizontal, vertical } = p.textAlign();
      const wide = p.textWidth(String(words));
      const room = horizontal === p.RIGHT ? x - left : horizontal === p.CENTER ? 2 * Math.min(x - left, right - x) : right - x;
      if (wide <= room) return write(words, x, y);
      const from = horizontal === p.RIGHT ? x - wide : horizontal === p.CENTER ? x - wide / 2 : x;
      const parts = String(words).split(" ");
      // Nearly fits, or can't be broken: move it in. Words wider than the whole canvas always break
      const fits = wide <= right - left;
      if (parts.length < 2 || (fits && (parts.length < 3 || wide < room * 1.15)) || room < size() * 5) {
        return write(words, x + (from + wide > right ? right - from - wide : left - from), y);
      }
      const lines = [""];
      for (const part of parts) {
        const longer = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${part}` : part;
        if (p.textWidth(longer) <= room || !lines[lines.length - 1]) lines[lines.length - 1] = longer;
        else lines.push(part);
      }
      const step = size() * 1.15;
      const top = vertical === p.CENTER ? y - ((lines.length - 1) * step) / 2 : y;
      lines.forEach((line, i) => write(line, x, top + i * step));
    };
  },

  // With reduced motion asked for, a sim that moves on its own starts still. A touch or a control draws it afresh, and
  // the learner can set it moving
  calm(p) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let playing = false;
    p.noLoop();
    const again = () => { if (!playing) requestAnimationFrame(() => p.redraw()); };
    for (const type of ["click", "input", "change", "keydown", "pointerdown", "pointerup"]) window.addEventListener(type, again, true);
    window.addEventListener("pointermove", (e) => e.buttons && again(), true);
    setTimeout(() => {
      const button = SimKit.button(document.querySelector("#buttons, .buttons") || document.querySelector("main"), { label: "Play the motion", onClick: () => {
        playing = !playing;
        button.textContent = playing ? "Stop the motion" : "Play the motion";
        if (playing) p.loop(); else p.noLoop();
      } });
    }, 0);
  },

  // Fit the canvas to its container width, keeping an aspect ratio.
  fit(p, stage, aspect) {
    if (!p.wordsFloor) SimKit.keepWords(p);
    const w = Math.min(stage.clientWidth || 800, 960);
    p.resizeCanvas(w, Math.round(w / aspect));
  },
};
