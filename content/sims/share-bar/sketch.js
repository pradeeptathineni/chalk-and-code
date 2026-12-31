// share-bar/sketch.js - Draws an amount as a bar cut into equal parts, with some parts shaded.
//
// Two views:
//   ?mode=of     the whole amount is known: share it out, then count the shaded parts (default)
//   ?mode=whole  the ticked parts are known: find one part, then the whole bar
// For pictures: ?mode=of&amount=10&top=3&bottom=4 and ?mode=whole&known=12&top=2&bottom=5
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 300;
const M = ShareBar;

let view = "of";
const fwd = { ...M.START };
const back = { ...M.START_WHOLE };
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const forwards = view === "of";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === forwards));
    b.className = (i === 0) === forwards ? "primary" : "";
  });
  sliders.amount.input.closest(".control").style.display = forwards ? "" : "none";
  sliders.known.input.closest(".control").style.display = forwards ? "none" : "";
  const now = forwards ? M.of(fwd) : M.whole(back);
  document.getElementById("hint").textContent = forwards
    ? "The whole bar is the amount. The bottom number cuts it into equal parts, and the top number says how many parts to take. The top number can't pass the bottom number here."
    : "This time only the ticked parts are known. Share that amount among the ticked parts to find one part, then count every part of the bar. The top number can't pass the bottom number here.";
  readouts.set("share", now.share);
  readouts.label("count", forwards ? (now.top === 1 ? "The part" : `The ${M.parts(now.top)}`) : `All ${M.parts(now.bottom)}`);
  readouts.set("count", now.count);
  readouts.set("say", now.say);
}

function setView(next) {
  view = next === "whole" ? "whole" : "of";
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
    p.frameRate(12);
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "A fraction of an amount", onClick: () => setView("of") }), SimKit.button(views, { label: "Find the whole", onClick: () => setView("whole") })];
    const box = document.getElementById("readouts");
    const labels = { share: "One part", count: "The parts", say: "So" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    // The middle row's name changes with the view: the shaded parts, or all of them
    readouts.label = (key, text) => {
      const name = rows[Object.keys(labels).indexOf(key)].firstChild;
      if (name) name.textContent = `${text}: `;
    };
    const controls = document.getElementById("controls");
    // The top number can't pass the bottom one, and its slider is moved back so it always shows what is drawn
    const both = (key) => (v) => {
      fwd[key] = v;
      back[key] = v;
      if (fwd.top > fwd.bottom) {
        fwd.top = fwd.bottom;
        back.top = fwd.bottom;
        sliders.top.set(fwd.bottom);
      }
      refresh();
    };
    sliders.amount = SimKit.slider(controls, { label: "The whole amount", min: 1, max: 40, step: 1, value: fwd.amount, digits: 0, onChange: (v) => { fwd.amount = v; refresh(); } });
    sliders.known = SimKit.slider(controls, { label: "The ticked parts make", min: 1, max: 40, step: 1, value: back.known, digits: 0, onChange: (v) => { back.known = v; refresh(); } });
    sliders.bottom = SimKit.slider(controls, { label: "Bottom number: equal parts", min: 2, max: 8, step: 1, value: fwd.bottom, digits: 0, onChange: both("bottom") });
    sliders.top = SimKit.slider(controls, { label: "Top number: parts ticked", min: 1, max: 8, step: 1, value: fwd.top, digits: 0, onChange: both("top") });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const whole = (name, least, most) => (asked.has(name) ? Math.max(least, Math.min(most, Math.round(Number(asked.get(name))) || least)) : null);
    for (const [name, targets, least, most] of [["amount", [fwd], 1, 40], ["known", [back], 1, 40], ["bottom", [fwd, back], 2, 8], ["top", [fwd, back], 1, 8]]) {
      const v = whole(name, least, most);
      if (v === null) continue;
      for (const target of targets) target[name] = v;
      sliders[name].set(v);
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
  // A square bracket lying on its side, opening toward the bar
  function bracket(x1, x2, y, lip, tint) {
    p.stroke(tint);
    p.strokeWeight(2);
    p.noFill();
    p.line(x1, y, x2, y);
    p.line(x1, y, x1, y + lip);
    p.line(x2, y, x2, y + lip);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const forwards = view === "of";
    const now = forwards ? M.of(fwd) : M.whole(back);
    const bar = { left: 40, top: 110, wide: 460, tall: 70 };
    const each = bar.wide / now.bottom;
    for (let i = 0; i < now.bottom; i++) {
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.fill(i < now.top ? SimKit.fade(p, Chalk.yellow, 130) : SimKit.fade(p, Chalk.blue, 40));
      p.rect(bar.left + i * each, bar.top, each, bar.tall);
      // Ticked parts are shaded and carry a mark, so they are told apart without color
      if (i < now.top) words("✓", bar.left + (i + 0.5) * each, bar.top + bar.tall / 2, 22, Chalk.chalk);
    }
    // Over the ticked parts: what they come to. Under the first part: one part. Under the whole bar: all of it.
    const shaded = now.top * each;
    bracket(bar.left, bar.left + shaded, bar.top - 14, 8, Chalk.yellow);
    words(`${M.parts(now.top)}: ${now.taken}`, bar.left, bar.top - 34, 20, Chalk.yellow, p.LEFT);
    // With one part ticked, the bracket over it already says what one part is
    if (now.top > 1) {
      bracket(bar.left, bar.left + each, bar.top + bar.tall + 12, -8, Chalk.green);
      words(`1 part: ${now.one}`, bar.left, bar.top + bar.tall + 30, 20, Chalk.green, p.LEFT);
    }
    bracket(bar.left, bar.left + bar.wide, bar.top + bar.tall + 58, -8, Chalk.chalk);
    words(`the whole bar: ${now.whole}`, bar.left + bar.wide, bar.top + bar.tall + 76, 20, Chalk.chalk, p.RIGHT);
    words(`${now.top}/${now.bottom}`, W / 2, 26, 24, Chalk.chalk);
    p.pop();
  };
});
