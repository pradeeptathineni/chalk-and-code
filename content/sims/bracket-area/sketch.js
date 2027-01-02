// bracket-area/sketch.js - Draws a rectangle split into two parts, so an expression with brackets and the same
// expression without them are seen to be one area.
//
// Two views:
//   ?mode=open    the number outside is the height, x and the number inside make the width (default); drawn to scale
//   ?mode=factor  an expression such as 6x + 9 and a height to try: does a rectangle that high hold both parts?
// For pictures: ?mode=open&outside=4&inside=3&x=7&take=1 and ?mode=factor&xs=8&ones=12&height=2
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 340;
// The rectangle's corner and the size of one square in the opened view
const TOP = 86;
const LEFT = 56;
const UNIT = 16;
const M = BracketArea;

let view = "open";
const open = { ...M.START };
const fac = { ...M.START_FACTOR };
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const opening = view === "open";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === opening));
    b.className = (i === 0) === opening ? "primary" : "";
  });
  for (const key of ["outside", "inside", "x"]) sliders[key].input.closest(".control").style.display = opening ? "" : "none";
  sliders.take.input.closest(".check").style.display = opening ? "" : "none";
  for (const key of ["xs", "ones", "height"]) sliders[key].input.closest(".control").style.display = opening ? "none" : "";
  for (const key of ["brackets", "opened", "check"]) readouts.row(key).style.display = opening ? "" : "none";
  for (const key of ["expression", "factored", "note"]) readouts.row(key).style.display = opening ? "none" : "";
  document.getElementById("hint").textContent = opening
    ? "The number outside the brackets is the rectangle's height. What is inside the brackets is its width, in two parts. The area can be written two ways. Drag the yellow dot to stretch x."
    : "Going backwards: the two parts are given. Try a height. If it divides both parts evenly, that number comes out in front of the brackets. The boxes are a sketch, not to scale.";
  if (opening) {
    readouts.set("brackets", M.withBrackets(open));
    readouts.set("opened", M.opened(open));
    readouts.set("check", M.drawable(open) ? `${M.check(open)}` : `x has to be more than ${open.inside} for there to be anything left`);
  } else {
    const f = M.factor(fac);
    readouts.set("expression", M.expression(fac));
    readouts.set("factored", f.written ?? "–");
    readouts.set("note", f.say);
  }
}

function setView(next) {
  view = next === "factor" ? "factor" : "open";
  refresh();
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
    // Drag the yellow dot to stretch x: the two ways of writing the area stay equal at every length
    const el = stage.querySelector("canvas");
    let dragging = false;
    const at = (e) => {
      const box = el.getBoundingClientRect();
      return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width];
    };
    const onDot = (e) => {
      if (view !== "open" || !M.drawable(open)) return false;
      const [x, y] = at(e);
      return Math.hypot(x - (LEFT + open.x * UNIT), y - (TOP + open.outside * UNIT)) < 36;
    };
    el.addEventListener("pointerdown", (e) => {
      if (!onDot(e)) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const x = Math.max(open.takeAway ? open.inside + 1 : 1, Math.min(10, Math.round((at(e)[0] - LEFT) / UNIT)));
      if (x === open.x) return;
      open.x = x;
      sliders.x.set(x);
      refresh();
    });
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (dragging = false));
    el.addEventListener("touchstart", (e) => onDot(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => dragging && e.preventDefault(), { passive: false });
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Open the brackets", onClick: () => setView("open") }), SimKit.button(views, { label: "Put the brackets back", onClick: () => setView("factor") })];
    const box = document.getElementById("readouts");
    const labels = { brackets: "With brackets", opened: "Opened", check: "When x is this long", expression: "Expression", factored: "With brackets", note: "This height" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = v;
      refresh();
    };
    sliders.outside = SimKit.slider(controls, { label: "Number outside the brackets", min: 2, max: 9, step: 1, value: open.outside, digits: 0, onChange: change(open, "outside") });
    sliders.inside = SimKit.slider(controls, { label: "Number inside the brackets", min: 1, max: 9, step: 1, value: open.inside, digits: 0, onChange: change(open, "inside") });
    sliders.x = SimKit.slider(controls, { label: "x stands for", min: 1, max: 10, step: 1, value: open.x, digits: 0, onChange: change(open, "x") });
    sliders.take = SimKit.checkbox(controls, { label: "Take away inside the brackets", checked: false, onChange: change(open, "takeAway") });
    sliders.xs = SimKit.slider(controls, { label: "How many x", min: 1, max: 12, step: 1, value: fac.xs, digits: 0, onChange: change(fac, "xs") });
    sliders.ones = SimKit.slider(controls, { label: "The plain number", min: 1, max: 24, step: 1, value: fac.ones, digits: 0, onChange: change(fac, "ones") });
    sliders.height = SimKit.slider(controls, { label: "Height to try", min: 1, max: 12, step: 1, value: fac.height, digits: 0, onChange: change(fac, "height") });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const whole = (name, least, most) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round(Number(asked.get(name))) || least)) : null);
    for (const [name, target, key, least, most] of [["outside", open, "outside", 2, 9], ["inside", open, "inside", 1, 9], ["x", open, "x", 1, 10], ["xs", fac, "xs", 1, 12], ["ones", fac, "ones", 1, 24], ["height", fac, "height", 1, 12]]) {
      const v = whole(name, least, most);
      if (v === null) continue;
      target[key] = v;
      sliders[name].set(v);
    }
    if (asked.get("take")) {
      open.takeAway = true;
      sliders.take.input.checked = true;
    }
    setView(asked.get("mode"));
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

  // The opened view, to scale: one small square is 1 by 1. The x part has no squares across, because x could be any length
  function drawOpen() {
    const top = TOP;
    // Small enough that the widest rectangle, 19 across, still leaves room for the three areas beside it
    const unit = UNIT;
    const left = LEFT;
    const tall = open.outside * unit;
    const a = M.areas(open);
    words(`${M.withBrackets(open)} = ${M.opened(open)}`, W / 2, 24, 22, Chalk.green);
    if (!M.drawable(open)) {
      words(open.x === open.inside ? `x is ${open.x}, so taking ${open.inside} leaves no rectangle` : `x is ${open.x}, too short to take ${open.inside} from`, W / 2, H / 2, 19, Chalk.pink);
      return;
    }
    const xWide = open.x * unit;
    const inWide = open.inside * unit;
    // Adding: the number part sits to the right of the x part. Taking away: it is the right-hand end of the x part, crossed out
    const numberLeft = open.takeAway ? left + xWide - inWide : left + xWide;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.blue, 70));
    p.rect(left, top, open.takeAway ? xWide - inWide : xWide, tall);
    p.fill(SimKit.fade(p, open.takeAway ? Chalk.pink : Chalk.yellow, 60));
    p.rect(numberLeft, top, inWide, tall);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    for (let i = 1; i < open.inside; i++) p.line(numberLeft + i * unit, top, numberLeft + i * unit, top + tall);
    for (let j = 1; j < open.outside; j++) p.line(numberLeft, top + j * unit, numberLeft + inWide, top + j * unit);
    if (open.takeAway) {
      p.stroke(Chalk.pink);
      p.strokeWeight(2);
      p.line(numberLeft, top, numberLeft + inWide, top + tall);
      p.line(numberLeft, top + tall, numberLeft + inWide, top);
    }
    p.stroke(Chalk.board);
    p.strokeWeight(2);
    p.fill(Chalk.yellow);
    p.circle(left + xWide, top + tall, 16);
    // The height on the left; above, the two lengths that make the width
    words(String(open.outside), left - 22, top + tall / 2, 20, Chalk.chalk);
    if (open.takeAway) {
      words("x", left + xWide / 2, top - 38, 20, Chalk.blue);
      p.stroke(Chalk.blue);
      p.strokeWeight(2);
      p.line(left, top - 24, left + xWide, top - 24);
      words(String(open.inside), numberLeft + inWide / 2, top - 12, 19, Chalk.pink);
    } else {
      words("x", left + xWide / 2, top - 16, 20, Chalk.blue);
      words(String(open.inside), numberLeft + inWide / 2, top - 16, 20, Chalk.yellow);
    }
    // The areas, to the right of the rectangle where there is always room
    const noteLeft = left + (open.takeAway ? xWide : xWide + inWide) + 16;
    words(`${open.takeAway ? "whole x" : "x part"}: ${a.first}`, noteLeft, top + 14, 19, Chalk.blue, p.LEFT);
    words(`${open.takeAway ? "cut off" : "squares"}: ${a.second}`, noteLeft, top + 46, 19, open.takeAway ? Chalk.pink : Chalk.yellow, p.LEFT);
    words(`${open.takeAway ? "left" : "in all"}: ${a.parts}`, noteLeft, top + 78, 19, Chalk.green, p.LEFT);
  }

  // The factoring view is a sketch, not to scale: two boxes side by side, one for the x part and one for the number
  function drawFactor() {
    const f = M.factor(fac);
    const box = { left: 70, top: 96, tall: 150, first: 210, second: 170 };
    words(f.greatest === 1 && f.fits ? M.expression(fac) : f.written ? `${M.expression(fac)} = ${f.written}` : `${M.expression(fac)} = ${fac.height}( ? )`, W / 2, 24, 22, f.full ? Chalk.green : f.fits ? Chalk.yellow : Chalk.pink);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.blue, 70));
    p.rect(box.left, box.top, box.first, box.tall);
    p.fill(SimKit.fade(p, Chalk.yellow, 60));
    p.rect(box.left + box.first, box.top, box.second, box.tall);
    words(String(fac.height), box.left - 24, box.top + box.tall / 2, 20, Chalk.chalk);
    words(`area ${M.lots(fac.xs)}`, box.left + box.first / 2, box.top + box.tall / 2, 20, Chalk.chalk);
    words(`area ${fac.ones}`, box.left + box.first + box.second / 2, box.top + box.tall / 2, 20, Chalk.chalk);
    words(f.fitsX ? M.lots(fac.xs / fac.height) : "?", box.left + box.first / 2, box.top - 18, 20, f.fitsX ? Chalk.blue : Chalk.pink);
    words(f.fitsOnes ? String(fac.ones / fac.height) : "?", box.left + box.first + box.second / 2, box.top - 18, 20, f.fitsOnes ? Chalk.yellow : Chalk.pink);
    words(!f.fits ? "This height doesn't fit both parts" : f.full ? (f.greatest === 1 ? "Nothing to take out" : "Fully factored") : "It fits, but more can come out", W / 2, H - 40, 19, f.full ? Chalk.green : f.fits ? Chalk.yellow : Chalk.pink);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "open") drawOpen();
    else drawFactor();
    p.pop();
  };
});
