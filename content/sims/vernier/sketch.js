// Ruler and vernier: read a width off two tools and compare how close each one gets. The reading rules are in model.js.

const V = VernierModel;
const ask = new URLSearchParams(location.search);
let seed = Number(ask.get("seed")) || Date.now() % 100000;
// A small repeatable source of chance, so the same address shows the same thing to measure
const chance = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const set = { tool: ask.get("tool") === "caliper" ? "caliper" : "ruler", help: false };
let thing = V.pick(chance(), chance());
// The caliper's sliding jaw starts open; the learner closes it onto the thing and the lines move as it goes
const OPEN = 52;
let jaw = OPEN;
const closed = () => Math.abs(jaw - thing.width) < 0.005;
let tries = { ruler: [], caliper: [] }; // how far off each accepted or refused reading was
let readouts;
let redraw = () => {};

const say = (text) => (document.getElementById("say").textContent = text);

function describe() {
  const line = (tool) => {
    const good = tries[tool].filter((t) => t.ok);
    if (!tries[tool].length) return "no readings yet";
    return `${good.length} of ${tries[tool].length} right, to ${V.allowed[tool]} mm`;
  };
  readouts.set("thing", thing.name);
  readouts.set("ruler", line("ruler"));
  readouts.set("caliper", line("caliper"));
}

function check() {
  const box = document.getElementById("guess");
  const guess = Number(box.value);
  if (box.value.trim() === "" || !Number.isFinite(guess)) return say("Type your reading in millimeters first, such as 23.5.");
  if (set.tool === "caliper" && !closed()) return say("The jaws aren't on it yet. Drag the blue jaw until it stops against the side.");
  const result = V.judge(guess, thing.width, set.tool);
  tries[set.tool].push(result);
  const off = Math.abs(result.off);
  if (set.tool === "ruler") {
    say(result.ok
      ? `Good: within half a millimeter. A ruler can't promise better than that, because the last digit is a judgment by eye. Now try the caliper on the same thing.`
      : `That is ${off.toFixed(1)} mm ${result.off > 0 ? "too big" : "too small"}. Look at which two marks the right-hand edge falls between, and judge how far across the gap it is.`);
  } else {
    const p = V.parts(thing.width);
    say(result.ok
      ? `Right: ${result.target.toFixed(1)} mm. The main scale gave ${p.whole}, and vernier line ${p.line} matched, for ${p.line} tenths.`
      : `That is ${off.toFixed(1)} mm ${result.off > 0 ? "too big" : "too small"}. First read the whole millimeters just left of the vernier's zero. Then find the one vernier line that sits exactly on a line above it.`);
  }
  describe();
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 420;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  redraw = () => p.redraw();

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Above, the thing being measured, against a ruler or between the jaws of a caliper. Below, the scale magnified where it has to be read. The scale's marks are the measurement, so this picture has no text version: the lesson's worked example describes one reading in words.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { thing: "Measuring", ruler: "With the ruler", caliper: "With the caliper" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Check my reading", primary: true, onClick: check });
    SimKit.button(go, { label: "Measure something else", onClick: () => {
      thing = V.pick(chance(), chance());
      jaw = OPEN;
      document.getElementById("guess").value = "";
      say(`Now ${thing.name}. Read it with one tool, then the other.`);
      describe();
      p.redraw();
    } });
    document.getElementById("guess").addEventListener("keydown", (e) => e.key === "Enter" && check());
    const tool = document.getElementById("tool");
    const made = {};
    const names = { ruler: "Ruler", caliper: "Vernier caliper" };
    for (const [key, label] of Object.entries(names)) {
      made[key] = SimKit.button(tool, { label, onClick: () => {
        set.tool = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        document.getElementById("guess").value = "";
        say(key === "ruler"
          ? "The left edge sits on zero. Read where the right edge falls, and judge the last part of a millimeter by eye."
          : "Drag the blue jaw in until it stops against the side. Then read whole millimeters on the top scale, just left of the sliding scale's zero. Then find the sliding line that matches a line above: that is the tenths.");
        p.redraw();
      } });
      made[key].setAttribute("aria-pressed", String(key === set.tool));
    }
    SimKit.checkbox(document.getElementById("controls"), { label: "Point out the matching line", checked: false, onChange: (on) => { set.help = on; p.redraw(); } });
    // The jaw follows a finger on the small drawing of the whole tool; it cannot pass through the thing
    const close = (value) => {
      jaw = Math.max(thing.width, Math.min(OPEN, Math.round(value * 10) / 10));
      if (jaw - thing.width < 0.4) jaw = thing.width;
      say(closed() ? "It is against both sides. Read it now." : "Keep closing, and watch which lines below come together.");
      p.redraw();
    };
    const at = (e) => {
      const r = canvas.elt.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
      const left = narrow ? 0 : 150, wide = narrow ? W : 660;
      return { mm: (x - left - 20) / ((wide - 40) / 60), on: set.tool === "caliper" && y < 160 };
    };
    let held = null;
    canvas.elt.addEventListener("touchstart", (e) => { if (at(e.touches[0]).on) e.preventDefault(); }, { passive: false });
    canvas.elt.addEventListener("pointerdown", (e) => {
      const point = at(e);
      if (!point.on) return;
      canvas.elt.setPointerCapture(e.pointerId);
      held = jaw - point.mm;
    });
    canvas.elt.addEventListener("pointermove", (e) => held !== null && close(at(e).mm + held));
    for (const type of ["pointerup", "pointercancel"]) canvas.elt.addEventListener(type, () => (held = null));
    stage.tabIndex = 0;
    stage.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key];
      if (!step || set.tool !== "caliper") return;
      e.preventDefault();
      close(jaw + step);
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    say(set.tool === "ruler" ? `Here is ${thing.name}. Its left edge sits on the ruler's zero.` : `Here is ${thing.name}, held between the caliper's jaws.`);
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 490 : 420;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // The whole tool, small: so the magnified part below has a place to belong to
  function whole(x, y, w) {
    const mm = (w - 40) / 60; // pixels to a millimeter: 60 mm of scale across
    const X = (m) => x + 20 + m * mm;
    const base = y + 96;
    // The thing itself
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.yellow, 70));
    p.rect(X(0), base - 62, thing.width * mm, 56, 4);
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.noFill();
    p.rect(X(0), base - 62, thing.width * mm, 56, 4);
    words(thing.name, X(thing.width / 2), base - 34, Chalk.yellow, 12);
    // The scale body
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    p.rect(X(-2), base, 64 * mm, 22, 2);
    p.strokeWeight(1);
    for (let m = 0; m <= 60; m += 5) p.line(X(m), base, X(m), base + (m % 10 === 0 ? 12 : 7));
    for (let m = 0; m <= 60; m += 10) words(String(m), X(m), base + (narrow ? 40 : 34), Chalk.dim, 11);
    if (set.tool === "caliper") {
      // Fixed jaw at zero, sliding jaw at the width
      p.strokeWeight(3);
      p.stroke(Chalk.chalk);
      p.line(X(0), base, X(0), base - 76);
      p.stroke(Chalk.blue);
      p.line(X(jaw), base + 22, X(jaw), base - 76);
      p.strokeWeight(2);
      p.noFill();
      p.rect(X(jaw), base + 22, Math.min(13, 62 - jaw) * mm, 14, 2);
    }
    // A box around the part that is magnified below
    const from = Math.floor(set.tool === "caliper" ? jaw : thing.width) - (narrow ? 1 : 3);
    p.stroke(Chalk.pink);
    p.strokeWeight(1.5);
    p.noFill();
    p.drawingContext.setLineDash([4, 4]);
    p.rect(X(from), base - 6, (narrow ? 12 : 20) * mm, set.tool === "caliper" ? 48 : 34);
    p.drawingContext.setLineDash([]);
    return { from };
  }

  // The scale, magnified: twenty millimeters of it (twelve on a phone), starting just below the width
  function close(x, y, w, h, from) {
    const span = narrow ? 12 : 20;
    const mm = (w - 40) / span;
    const X = (m) => x + 20 + (m - from) * mm;
    const top = y + (narrow ? 52 : 30);
    const edge = top + (set.tool === "caliper" ? 70 : 96);
    p.stroke(Chalk.pink);
    p.strokeWeight(1.5);
    p.noFill();
    p.rect(x + 8, y + 6, w - 16, h - 12, 6);
    // Main scale: lines hang down from its lower edge
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(x + 20, edge, x + w - 20, edge);
    for (let m = from; m <= from + span; m++) {
      const tall = m % 10 === 0 ? 46 : m % 5 === 0 ? 36 : 26;
      p.stroke(Chalk.chalk);
      p.strokeWeight(m % 5 === 0 ? 2.5 : 1.8);
      p.line(X(m), edge, X(m), edge - tall);
      if (m % 5 === 0 || !narrow) words(String(m), X(m), edge - tall - (narrow ? 16 : 12), m % 5 === 0 ? Chalk.chalk : Chalk.dim, m % 5 === 0 ? 13 : 10);
    }
    if (set.tool === "ruler") {
      words("ruler, in millimeters", x + w / 2, y + (narrow ? 26 : 22), Chalk.dim, 12);
      // The thing's right-hand edge against the ruler
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.yellow, 70));
      p.rect(x + 9, edge + 2, X(thing.width) - x - 9, 60);
      p.stroke(Chalk.yellow);
      p.strokeWeight(2.5);
      p.line(X(thing.width), edge + 2, X(thing.width), edge + 62);
      words("the edge of " + thing.name, Math.max(x + 150, Math.min(X(thing.width), x + w - 150)), edge + (narrow ? 86 : 80), Chalk.yellow, 12);
      return;
    }
    // The vernier: ten divisions that span nine millimeters, sliding under the main scale
    const p0 = X(V.lineAt(jaw, 0));
    const p10 = X(V.lineAt(jaw, 10));
    p.stroke(Chalk.blue);
    p.strokeWeight(2);
    p.noFill();
    p.rect(p0 - 14, edge, p10 - p0 + 28, narrow ? 84 : 70, 3);
    const best = V.bestLine(jaw);
    for (let i = 0; i <= 10; i++) {
      const lx = X(V.lineAt(jaw, i));
      const pointed = set.help && i === best;
      p.stroke(pointed ? Chalk.yellow : Chalk.blue);
      p.strokeWeight(pointed ? 3 : i % 5 === 0 ? 2.5 : 1.8);
      p.line(lx, edge, lx, edge + (i % 5 === 0 ? 30 : 22));
      if (i % 5 === 0 || !narrow || pointed) words(String(i), lx, edge + (narrow ? 52 : 44), pointed ? Chalk.yellow : Chalk.blue, 12);
    }
    words("main scale, in millimeters", x + w / 2, y + (narrow ? 26 : 22), Chalk.dim, 12);
    words("sliding scale", (p0 + p10) / 2, edge + (narrow ? 104 : 88), Chalk.blue, 12);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const { from } = whole(narrow ? 0 : 150, 10, narrow ? W : 660);
    close(0, narrow ? 180 : 170, W, narrow ? 300 : 240, from);
  };
});
