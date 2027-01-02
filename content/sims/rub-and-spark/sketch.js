// Rub and spark: a balloon rubbed on a sweater, and a walk across a carpet to a doorknob. Physics in model.js.
// Nothing here moves by itself, so reduced motion needs no special case: each press redraws the picture once.

const M = RubModel;
const view = { scene: "balloon", moved: 0, place: 20, ended: null, steps: 0, damp: false, gap: 10, sparked: null };
let readouts;

new p5((p) => {
  let stage;
  let W = 960;
  let H = 480;
  let narrow = false;
  let placeSlider, gapSlider, dampBox;
  const sceneButtons = [];
  const only = { balloon: [], knob: [] }; // controls that belong to one scene

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };
  // A + or a − sign, drawn rather than typed so it is the same size in every font
  function sign(x, y, plus, size = 6) {
    p.stroke(plus ? Chalk.pink : Chalk.blue);
    p.strokeWeight(2.4);
    p.line(x - size, y, x + size, y);
    if (plus) p.line(x, y - size, x, y + size);
  }

  function describe() {
    const say = document.getElementById("say");
    let text;
    if (view.scene === "balloon") {
      const c = M.counts(view.moved);
      readouts.set("a", `${c.sweater.plus} + and ${c.sweater.minus} −: ${c.sweater.net ? `${c.sweater.net} extra +` : "neutral"}`);
      readouts.set("b", `${c.balloon.plus} + and ${c.balloon.minus} −: ${c.balloon.net ? `${-c.balloon.net} extra −` : "neutral"}`);
      readouts.set("c", `${c.sweater.plus + c.balloon.plus} + and ${c.sweater.minus + c.balloon.minus} −, as at the start`);
      text = M.sayBalloon(view.moved, view.place / 100, view.ended);
    } else {
      const v = M.volts(view.steps, view.damp);
      readouts.set("a", view.steps ? `${view.steps} scuff${view.steps === 1 ? "" : "s"}: ${M.thousands(v)}` : "neutral");
      readouts.set("b", view.steps ? M.mm(M.reach(view.steps, view.damp)) : "nothing to jump");
      readouts.set("c", M.mm(view.gap));
      text = M.sayKnob(view.steps, view.damp, view.gap, view.sparked);
    }
    if (say.textContent !== text) say.textContent = text;
  }

  function labels() {
    const names = view.scene === "balloon" ? ["On the sweater", "On the balloon", "Together"] : ["You carry", "A spark can jump", "Hand to doorknob"];
    document.querySelectorAll("#readouts > span").forEach((span, i) => { if (span.firstChild && span.firstChild.nodeType === 3) span.firstChild.textContent = `${names[i]}: `; });
  }

  function changed() {
    // A spark jumps the moment the gap is small enough
    if (view.scene === "knob" && !view.sparked && M.jumps(view.steps, view.damp, view.gap)) {
      view.sparked = { volts: M.volts(view.steps, view.damp), gap: view.gap };
      view.steps = 0;
    }
    sceneButtons.forEach(([scene, button]) => { const on = view.scene === scene; button.className = on ? "primary" : ""; button.setAttribute("aria-pressed", on); });
    for (const [scene, list] of Object.entries(only)) list.forEach((el) => { el.style.display = view.scene === scene ? "" : "none"; });
    labels();
    describe();
    p.redraw();
  }

  // Where things stand on the drawing, for a finger to find them
  const balloonRange = () => {
    const left = narrow ? 14 : 60, sw = narrow ? 120 : 190, wallX = W - (narrow ? 60 : 130), rx = 70;
    return { from: left + sw + rx - (narrow ? 22 : 6), to: wallX - rx + 4, y: (narrow ? 120 : 90) + 150 - (narrow ? 20 : 10) };
  };

  // Drag the balloon: scrubbing it against the sweater rubs charge across. Drag your hand toward the knob
  function hands(canvas) {
    let held = null;
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const takes = (e) => {
      const pt = at(e);
      if (view.scene === "balloon") {
        const r = balloonRange(), bx = r.from + (r.to - r.from) * (view.ended === "sweater" ? 0 : view.ended ? 1 : view.place / 100);
        const by = view.ended === "falls" || view.ended === "slides" ? H - (narrow ? 104 : 88) - 8 : r.y;
        return Math.hypot(pt.x - bx, pt.y - by) < 100;
      }
      return Math.abs(pt.y - (H - 70 - (narrow ? 190 : 170))) < 80 && pt.x > W * 0.3;
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !takes(e)) return;
      held = { last: at(e), scrubbed: 0 };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!held) return;
      const pt = at(e);
      if (view.scene === "balloon") {
        const r = balloonRange();
        view.place = Math.round(Math.max(0, Math.min(100, ((pt.x - r.from) / (r.to - r.from)) * 100)) / 5) * 5;
        view.ended = null;
        // Moving up and down, or to and fro, while against the sweater is rubbing
        if (pt.x < r.from + 20) held.scrubbed += Math.hypot(pt.x - held.last.x, pt.y - held.last.y);
        if (held.scrubbed > 180) { held.scrubbed = 0; view.moved = M.rub(view.moved); }
        placeSlider.set(view.place);
      } else {
        const doorX = W - (narrow ? 90 : 200);
        const gap = (doorX - 29 - pt.x - 10) / (narrow ? 5 : 8);
        view.gap = Math.round(Math.max(0.5, Math.min(12, gap)) * 2) / 2;
        view.sparked = null;
        gapSlider.set(view.gap);
      }
      held.last = pt;
      changed();
    });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (held = null));
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two scenes. In the first, a sweater on the left, a balloon, and a wall on the right, each drawn with its + and − charges; rubbing moves − signs from the sweater to the balloon, and the − signs in the wall's surface shift back when the balloon comes near. In the second, a person on a carpet reaching for a metal doorknob, with the extra − they carry, and a spark across the gap when it is small enough. The words and numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "On the sweater", b: "On the balloon", c: "Together" });

    for (const [scene, label] of [["balloon", "Balloon and sweater"], ["knob", "Carpet and doorknob"]]) sceneButtons.push([scene, SimKit.button(document.getElementById("scenes"), { label, onClick: () => { view.scene = scene; changed(); } })]);

    const buttons = document.getElementById("buttons");
    const controls = document.getElementById("controls");
    const kids = () => new Set([...buttons.children, ...controls.children]);
    const added = (before) => [...buttons.children, ...controls.children].filter((el) => !before.has(el));

    let before = kids();
    SimKit.button(buttons, { label: "Rub the balloon on the sweater", primary: true, onClick: () => { view.moved = M.rub(view.moved); view.ended = null; view.place = 0; placeSlider.set(0); changed(); } });
    SimKit.button(buttons, { label: "Let go", onClick: () => { view.ended = M.letGo(view.moved, view.place / 100); changed(); } });
    SimKit.button(buttons, { label: "Start again", onClick: () => { view.moved = 0; view.ended = null; view.place = 20; placeSlider.set(20); changed(); } });
    placeSlider = SimKit.slider(controls, { label: "Hold the balloon: 0 is at the sweater, 100 is at the wall", min: 0, max: 100, step: 5, value: view.place, unit: "", digits: 0, onChange: (v) => { view.place = v; view.ended = null; changed(); } });
    only.balloon = added(before);

    before = kids();
    SimKit.button(buttons, { label: "Scuff across the carpet", primary: true, onClick: () => { view.sparked = null; view.steps = Math.min(M.MOST_STEPS, view.steps + 1); changed(); } });
    SimKit.button(buttons, { label: "Start again", onClick: () => { view.steps = 0; view.sparked = null; view.gap = 10; gapSlider.set(10); changed(); } });
    gapSlider = SimKit.slider(controls, { label: "From your hand to the doorknob", min: 0.5, max: 12, step: 0.5, value: view.gap, unit: "mm", digits: 1, onChange: (v) => { view.gap = v; view.sparked = null; changed(); } });
    dampBox = SimKit.checkbox(controls, { label: "A damp day", onChange: (on) => { view.damp = on; view.sparked = null; changed(); } });
    only.knob = added(before);

    hands(canvas.elt);
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 560 : 480;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // Pairs of + and − laid out in a grid inside a box; `extra` − are added (or, if negative, taken away)
  function charges(x, y, w, h, cols, rows, minusCount, pushX = 0) {
    let n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = x + (w * (c + 0.5)) / cols;
      const cy = y + (h * (r + 0.5)) / rows;
      sign(cx - 7, cy, true, 5);
      if (n < minusCount) sign(cx + 7 + pushX, cy, false, 5);
      n++;
    }
    return n;
  }

  function balloonScene() {
    const c = M.counts(view.moved);
    const left = narrow ? 14 : 60;
    const sw = narrow ? 120 : 190;
    const top = narrow ? 120 : 90;
    const sh = narrow ? 300 : 300;
    const wallX = W - (narrow ? 60 : 130);
    // The sweater
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.green, 40));
    p.rect(left, top, sw, sh, 18);
    charges(left + 8, top + 10, sw - 16, sh - 20, narrow ? 2 : 3, narrow ? 6 : 4, c.sweater.minus);
    words("Sweater", left + sw / 2, top - 22, Chalk.chalk, 15);
    // The wall, with the − in its surface pushed back by a near balloon
    const x = view.ended === "sweater" ? 0 : view.ended === "wall" || view.ended === "slides" ? 1 : view.place / 100;
    const push = M.shift(view.moved, x) * 22;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.dim, 30));
    p.rect(wallX, top - 40, narrow ? 50 : 90, sh + 80);
    for (let i = 0; i < 6; i++) {
      const cy = top - 10 + (i * (sh + 20)) / 5;
      sign(wallX + 12, cy, true, 5);
      sign(wallX + 26 + (i === 0 || i === 5 ? 0.3 : 1) * push * (narrow ? 0.55 : 1), cy, false, 5); // the part of the wall beside the balloon shifts most
    }
    words("Wall", wallX + (narrow ? 25 : 45), top - 62, Chalk.chalk, 15);
    // The balloon
    const rx = narrow ? 70 : 70;
    const ry = narrow ? 104 : 88;
    const from = left + sw + rx - (narrow ? 22 : 6);
    const to = wallX - rx + 4;
    const bx = from + (to - from) * x;
    let by = top + sh / 2 - (narrow ? 20 : 10);
    if (view.ended === "falls") by = H - ry - 8;
    if (view.ended === "slides") by = H - ry - 8;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.yellow, 60));
    p.ellipse(bx, by, rx * 2, ry * 2);
    p.noFill();
    if (!view.ended) p.line(bx, by + ry, bx - 6, by + ry + (narrow ? 50 : 60));
    // Its own twelve pairs, and under them the extra − that came from the sweater
    charges(bx - rx * 0.7, by - ry * 0.78, rx * 1.4, ry * 1.1, narrow ? 2 : 3, narrow ? 6 : 4, 12);
    for (let i = 0; i < view.moved; i++) sign(bx + ((i % 5) - 2) * (narrow ? 15 : 17), by + ry * (i < 5 ? 0.46 : 0.66), false, 5);
    if (view.moved > 0 && !view.ended) {
      const { toSweater, toWall } = M.pulls(view.moved, x);
      const big = Math.max(toSweater, toWall);
      const len = (f) => 18 + 70 * Math.min(1, Math.sqrt(f / big));
      SimKit.arrow(p, bx - rx - 4, by - ry - 12, -len(toSweater) * 0.6, 0, Chalk.pink);
      SimKit.arrow(p, bx + rx + 4, by - ry - 12, len(toWall) * 0.6, 0, Chalk.pink);
      words("pulls on the balloon", narrow ? Math.max(bx, 225) : bx, by - ry - (narrow ? 44 : 30), Chalk.dim, 12);
    }
  }

  function knobScene() {
    const floor = H - (narrow ? 70 : 70);
    // The carpet
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.green, 60));
    p.rect(0, floor, W, 22);
    words("Carpet", narrow ? 60 : 90, floor + 44, Chalk.dim, 13);
    // The door and its knob
    const doorX = W - (narrow ? 90 : 200);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.dim, 30));
    p.rect(doorX, floor - (narrow ? 400 : 360), narrow ? 80 : 150, narrow ? 400 : 360);
    const knobY = floor - (narrow ? 190 : 170);
    p.fill(Chalk.yellow);
    p.circle(doorX - 12, knobY, 34);
    words("Door with a metal knob", doorX + (narrow ? 80 : 150), floor - (narrow ? 400 : 360) - 20, Chalk.chalk, 13, p.RIGHT);
    // The person: head, body, legs, and an arm reaching for the knob
    const gapPx = 10 + view.gap * (narrow ? 5 : 8);
    const handX = doorX - 29 - gapPx;
    const px = handX - (narrow ? 120 : 170);
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.noFill();
    p.circle(px, knobY - 92, 50);
    p.line(px, knobY - 66, px, knobY + 50);
    p.line(px, knobY + 50, px - 26, floor);
    p.line(px, knobY + 50, px + 26, floor);
    p.line(px, knobY - 40, handX, knobY);
    p.line(px, knobY - 40, px - 36, knobY + 20);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(handX, knobY, 10);
    // The extra − the person carries: one drawn for each scuff
    for (let i = 0; i < view.steps; i++) {
      const a = (i / M.MOST_STEPS) * Math.PI * 2;
      sign(px + Math.cos(a) * (narrow ? 44 : 52), knobY - 20 + Math.sin(a) * (narrow ? 96 : 104), false, 5);
    }
    if (view.sparked) {
      // A jagged line across the gap
      p.stroke(Chalk.yellow);
      p.strokeWeight(3);
      p.noFill();
      const span = doorX - 29 - handX;
      p.beginShape();
      [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((f, i) => p.vertex(handX + span * f, knobY + (i % 2 ? -7 : 6) * (i > 0 && i < 5 ? 1 : 0)));
      p.endShape();
      words("Spark", handX + span / 2, knobY - 30, Chalk.yellow, 15);
    } else {
      words(M.mm(view.gap), handX + gapPx / 2 + 4, knobY - 26, Chalk.dim, 12);
    }
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (view.scene === "balloon") balloonScene(); else knobScene();
  };
});
