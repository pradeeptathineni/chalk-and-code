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
let guessing = false, checked = false; // Guess first: the numbers stay covered until the guess is checked
const covered = () => guessing && !checked;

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
  // A changed bar is a new question
  const asked = JSON.stringify([view, now.top, now.bottom, forwards ? now.amount : now.known]);
  if (asked !== refresh.asked) { refresh.asked = asked; checked = false; const line = document.getElementById("say"); if (line) line.textContent = ""; }
  readouts.set("share", covered() ? "guess first" : now.share);
  readouts.label("count", forwards ? (now.top === 1 ? "The part" : `The ${M.parts(now.top)}`) : `All ${M.parts(now.bottom)}`);
  readouts.set("count", covered() ? "guess first" : now.count);
  readouts.set("say", covered() ? "?" : now.say);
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
    const buttons = document.getElementById("buttons");
    SimKit.checkbox(controls, { label: "Guess first", onChange: (on) => { guessing = on; checked = false; buttons.hidden = !on; refresh(); } });
    const field = Object.assign(document.createElement("input"), { id: "guess", type: "number", min: "0", step: "any", inputMode: "decimal" });
    field.setAttribute("aria-label", "Your guess");
    buttons.append(field);
    SimKit.button(buttons, { label: "Check my guess", primary: true, onClick: () => {
      if (field.value === "") return (document.getElementById("say").textContent = "Type a number first.");
      const forwards = view === "of";
      const truth = forwards ? (fwd.amount * fwd.top) / fwd.bottom : (back.known * back.bottom) / back.top;
      checked = true;
      refresh();
      document.getElementById("say").textContent = Math.abs(Number(field.value) - truth) < 0.05 ? `Yes, ${field.value}.` : `You said ${field.value}. The bar shows ${forwards ? M.of(fwd).taken : M.whole(back).whole}.`;
    } });
    buttons.hidden = true;
    hands(stage.querySelector("canvas"));
    setView(asked.get("mode"));
    fit();
  };
  p.windowResized = fit;

  // Tap or drag along the bar to tick parts; drag the first cut sideways to make more or fewer parts
  function hands(canvas) {
    let holding = null;
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const now = () => (view === "of" ? M.of(fwd) : M.whole(back));
    const what = ({ x, y }) => (x < 30 || x > 510 || y < 100 || y > 190 ? null : Math.abs(x - (40 + 460 / now().bottom)) < 16 && y > 150 ? "cut" : "tick");
    const act = (pt) => {
      if (holding === "cut") sliders.bottom.set(Math.max(2, Math.min(8, Math.round(460 / Math.max(pt.x - 40, 1)))));
      else sliders.top.set(Math.max(1, Math.min(now().bottom, Math.floor((pt.x - 40) / (460 / now().bottom)) + 1)));
      sliders[holding === "cut" ? "bottom" : "top"].input.dispatchEvent(new Event("input"));
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && what(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { const pt = at(e); if (e.button > 0 || !what(pt)) return; holding = what(pt); canvas.setPointerCapture(e.pointerId); if (holding === "tick") act(pt); });
    canvas.addEventListener("pointermove", (e) => { if (holding) act(at(e)); });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (holding = null));
  }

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
    words(`${M.parts(now.top)}: ${covered() && forwards ? "?" : now.taken}`, bar.left, bar.top - 34, 20, Chalk.yellow, p.LEFT);
    // With one part ticked, the bracket over it already says what one part is
    if (now.top > 1) {
      bracket(bar.left, bar.left + each, bar.top + bar.tall + 12, -8, Chalk.green);
      words(`1 part: ${covered() ? "?" : now.one}`, bar.left, bar.top + bar.tall + 30, 20, Chalk.green, p.LEFT);
    }
    bracket(bar.left, bar.left + bar.wide, bar.top + bar.tall + 58, -8, Chalk.chalk);
    words(`the whole bar: ${covered() && !forwards ? "?" : now.whole}`, bar.left + bar.wide, bar.top + bar.tall + 76, 20, Chalk.chalk, p.RIGHT);
    words(`${now.top}/${now.bottom}`, W / 2, 26, 24, Chalk.chalk);
    // The handle on the first cut
    p.noStroke();
    p.fill(Chalk.pink);
    p.circle(bar.left + each, bar.top + bar.tall, 14);
    p.pop();
  };
});
