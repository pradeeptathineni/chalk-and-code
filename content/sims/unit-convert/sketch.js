// unit-convert/sketch.js - Draws one bar against two rulers: the top ruler counts a bigger unit and the bottom ruler
// counts a smaller one, so the same amount has two counts.
//
// For pictures: ?pair=kg-g&amount=1.75&small=1&hide=1 (pairs: m-cm km-m kg-g l-ml ft-in lb-oz h-min)
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
const M = UnitConvert;
const RULER = { from: 60, to: 480, top: 112, bottom: 192 };

const set = { ...M.START };
let hidden = false;
let readouts, pairBtns;
const controls = {};

function refresh() {
  if (!readouts) return;
  pairBtns.forEach((b, i) => {
    const on = M.PAIRS[i].id === set.pair;
    b.setAttribute("aria-pressed", String(on));
    b.className = on ? "primary" : "";
  });
  const w = M.work(set);
  readouts.set("fact", M.fact(set.pair));
  readouts.set("start", w.start);
  readouts.set("sum", hidden ? "hidden" : w.sum);
  readouts.set("end", hidden ? "hidden" : w.end);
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
    p.frameRate(30);
    // Drag the end of the bar: both counts follow it
    const el = stage.querySelector("canvas");
    let held = false;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const onEnd = (e) => { const [px, y] = at(e); return Math.abs(px - x(set.amount)) < 30 && y > RULER.top - 10 && y < RULER.bottom + 10; };
    const move = (e) => {
      const raw = ((at(e)[0] - RULER.from) / (RULER.to - RULER.from)) * M.MAX;
      const amount = Math.max(0, Math.min(M.MAX, Math.round(raw / M.STEP) * M.STEP));
      if (amount === set.amount) return;
      set.amount = amount;
      controls.amount.set(amount);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { if (!onEnd(e)) return; held = true; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = false));
    el.addEventListener("touchstart", (e) => onEnd(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    document.getElementById("hint").textContent = "One amount, measured two ways. The smaller the unit, the more of them it takes. Drag the end of the bar, and decide whether the count should grow or shrink before you multiply or divide.";
    const views = document.getElementById("views");
    pairBtns = M.PAIRS.map((pair) =>
      SimKit.button(views, {
        label: pair.label,
        onClick: () => {
          set.pair = pair.id;
          refresh();
        },
      }),
    );
    readouts = SimKit.readouts(document.getElementById("readouts"), { fact: "The fact", start: "Start with", sum: "Working", end: "Same amount" });
    const box = document.getElementById("controls");
    controls.amount = SimKit.slider(box, {
      label: "How many of the bigger unit",
      min: 0,
      max: M.MAX,
      step: M.STEP,
      value: set.amount,
      digits: 2,
      onChange: (v) => {
        set.amount = Math.round(v / M.STEP) * M.STEP;
        refresh();
      },
    });
    controls.small = SimKit.checkbox(box, {
      label: "Start from the smaller unit",
      checked: false,
      onChange: (v) => {
        set.fromSmall = v;
        refresh();
      },
    });
    controls.hide = SimKit.checkbox(box, {
      label: "Hide the answer",
      checked: false,
      onChange: (v) => {
        hidden = v;
        refresh();
      },
    });

    const asked = new URLSearchParams(window.location.search);
    if (M.PAIRS.some((pair) => pair.id === asked.get("pair"))) set.pair = asked.get("pair");
    if (asked.has("amount")) {
      set.amount = Math.max(0, Math.min(M.MAX, Math.round((Number(asked.get("amount")) || 0) / M.STEP) * M.STEP));
      controls.amount.set(set.amount);
    }
    if (asked.get("small")) {
      set.fromSmall = true;
      controls.small.input.checked = true;
    }
    if (asked.get("hide")) {
      hidden = true;
      controls.hide.input.checked = true;
    }
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };
  const x = (amount) => RULER.from + ((RULER.to - RULER.from) * amount) / M.MAX;

  // One ruler: a line with a long mark at every whole bigger unit and a short one at every quarter
  function ruler(y, up, count) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(RULER.from, y, RULER.to, y);
    for (let quarter = 0; quarter <= M.MAX * 4; quarter++) {
      const whole = quarter % 4 === 0;
      p.stroke(whole ? Chalk.chalk : Chalk.dim);
      p.line(x(quarter / 4), y, x(quarter / 4), y + (up ? -1 : 1) * (whole ? 12 : 6));
    }
    for (let big = 0; big <= M.MAX; big++) words(count(big), x(big), y + (up ? -28 : 28), 20, Chalk.chalk);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const pair = M.pair(set.pair);
    const w = M.work(set);
    words(M.fact(set.pair), W / 2, 26, 22, Chalk.chalk);
    words(pair.big[1], RULER.from - 30, 58, 20, Chalk.dim, p.LEFT);
    words(pair.small[1], RULER.from - 30, 246, 20, Chalk.dim, p.LEFT);
    // The amount itself: one bar, the same length whichever ruler you read it on
    p.noStroke();
    p.fill(Chalk.yellow);
    p.rect(RULER.from, RULER.top + 14, x(set.amount) - RULER.from, RULER.bottom - RULER.top - 28);
    // While the answer is hidden, the ruler it would be read from keeps only its 0 and its 1
    ruler(RULER.top, true, (big) => (hidden && set.fromSmall && big > 1 ? "" : M.name(big)));
    ruler(RULER.bottom, false, (big) => (hidden && !set.fromSmall && big > 1 ? "" : M.name(big * pair.per)));
    p.stroke(Chalk.green);
    p.strokeWeight(3);
    p.line(x(set.amount), RULER.top - 14, x(set.amount), RULER.bottom + 14);
    p.fill(Chalk.green);
    p.circle(x(set.amount), (RULER.top + RULER.bottom) / 2, 18);
    words(hidden ? `${w.start} = ? ${w.endUnit}` : `${w.start} = ${w.end}`, W / 2, 284, 21, hidden ? Chalk.yellow : Chalk.green);
    words(hidden ? "More of them, or fewer? Decide first" : w.why, W / 2, 316, 20, Chalk.chalk);
    p.pop();
  };
});
