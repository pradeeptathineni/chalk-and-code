// content/sims/flip-the-sign/sketch.js - an inequality on a number line, and what multiplying both sides by −1 does to it.
//
// Multiplying by −1 reflects every number through zero, so the numbers that were on the right of the boundary
// land on the left of its opposite. The shaded side swaps, and that is why the sign flips.

const SIGNS = [">", "≥", "<", "≤"], OPPOSITE = { ">": "<", "≥": "≤", "<": ">", "≤": "≥" };
let bound, tryX, sign = ">", flipped = 0, target = 0, times = -1, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const show = (v) => (v < 0 ? `−${-v}` : `${v}`);
  const fits = (x, s, b) => (s === ">" ? x > b : s === "≥" ? x >= b : s === "<" ? x < b : x <= b);

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(600, 240).parent(stage).elt;
    // A finger on the top line moves the boundary, or the test value if it starts on the marker above
    let held = null;
    const value = (e) => {
      const box = canvas.getBoundingClientRect(), x = ((e.clientX - box.left) * p.width) / box.width;
      return Math.max(-10, Math.min(10, Math.round(((x - 22) / (p.width - 44)) * 20 - 10)));
    };
    const pick = (e) => {
      const box = canvas.getBoundingClientRect(), y = ((e.clientY - box.top) * p.height) / box.height, line = p.height * 0.3;
      return y > line + 16 ? null : y < line - 6 && Math.abs(value(e) - tryX.value()) <= 1 ? tryX : Math.abs(y - line) <= 16 ? bound : tryX;
    };
    const carry = (e) => { held.set(held === bound ? Math.max(-8, Math.min(8, value(e))) : value(e)); refresh(); };
    canvas.addEventListener("pointerdown", (e) => { held = pick(e); if (!held) return; canvas.setPointerCapture(e.pointerId); carry(e); });
    canvas.addEventListener("pointermove", (e) => held && carry(e));
    for (const name of ["pointerup", "pointercancel"]) canvas.addEventListener(name, () => (held = null));
    canvas.addEventListener("touchstart", (e) => pick(e.touches[0]) && e.preventDefault(), { passive: false });
    canvas.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "The top line shows every x that fits. The bottom line shows the same numbers after multiplying. Drag on the top line.";
    const modes = document.getElementById("modes");
    for (const s of SIGNS) SimKit.button(modes, { label: `x ${s}`, onClick: () => { sign = s; refresh(); } });
    const controls = document.getElementById("controls");
    bound = SimKit.slider(controls, { label: "Boundary", min: -8, max: 8, step: 1, value: 3, digits: 0, onChange: refresh });
    tryX = SimKit.slider(controls, { label: "Try x =", min: -10, max: 10, step: 1, value: 5, digits: 0, onChange: refresh });
    const buttons = document.getElementById("buttons");
    const by = SimKit.button(buttons, { label: "Multiply both sides by −1", onClick: () => { target = 1; p.loop(); refresh(); } });
    SimKit.slider(controls, { label: "Multiply by", min: -3, max: 3, step: 1, value: -1, digits: 0, onChange: (v) => { times = v; by.textContent = `Multiply both sides by ${show(v)}`; target = 0; flipped = 0; refresh(); } });
    SimKit.button(buttons, { label: "Undo", onClick: () => { target = 0; p.loop(); refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Statement", b: "After multiplying", c: "Test" });
    refresh();
  };

  const name = () => (times === -1 ? "−x" : times === 1 ? "x" : `${show(times)}x`);

  function refresh() {
    const b = bound.value(), x = tryX.value(), ok = fits(x, sign, b);
    readouts.set("a", `x ${sign} ${show(b)}`);
    const after = times < 0 ? OPPOSITE[sign] : sign;
    readouts.set("b", target ? `${name()} ${after} ${show(times * b)}` : "not yet");
    readouts.set("c", `x = ${show(x)}: ${show(x)} ${sign} ${show(b)} is ${ok ? "true" : "false"}` + (target ? `, and ${show(times * x)} ${after} ${show(times * b)} is ${fits(times * x, after, times * b) ? "true" : "false"}` : ""));
    document.getElementById("say").textContent = !target ? "" : times < 0 ? "Every number crossed to the other side of zero, so the shaded side swapped. Keeping the old sign would shade the wrong side." : times > 0 ? "Every number stayed on its side of zero, so the sign stays as it was." : "Times zero, every number lands on 0. The statement no longer says anything about x, which is why you can't multiply an inequality by zero.";
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.5 : 2.8);
    if (!p.isLooping()) p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    flipped = still ? target : flipped + (target - flipped) * 0.12;
    if (Math.abs(target - flipped) < 0.003) { flipped = target; p.noLoop(); }
    const m = 22, X = (v) => m + ((v + 10) / 20) * (p.width - 2 * m), b = bound.value(), right = sign === ">" || sign === "≥", closed = sign === "≥" || sign === "≤";
    const row = (y, name, at, toRight, color, faded, span = 10) => {
      const X = (v) => m + ((v + span) / (2 * span)) * (p.width - 2 * m);
      p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(m, y, p.width - m, y);
      p.textSize(11); p.textAlign(p.CENTER, p.TOP);
      for (let v = -span; v <= span; v += span / 10) {
        p.stroke(Chalk.dim); p.line(X(v), y - (v % (span / 2) ? 3 : 6), X(v), y + (v % (span / 2) ? 3 : 6));
        if (v % (span / 2) === 0) { p.noStroke(); p.fill(Chalk.dim); p.text(show(v), X(v), y + 9); }
      }
      p.drawingContext.globalAlpha = faded;
      p.stroke(color); p.strokeWeight(6); p.line(X(at), y, toRight ? p.width - m : m, y);
      p.strokeWeight(2.5); p.fill(closed ? color : Chalk.board); p.circle(X(at), y, 13);
      p.drawingContext.globalAlpha = 1;
      p.noStroke(); p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.LEFT, p.BOTTOM); p.text(name, m, y - 14);
    };
    const top = p.height * 0.3, low = p.height * 0.74;
    row(top, `x ${sign} ${show(b)}`, b, right, Chalk.blue, 1);
    // The reflected ray grows out of the boundary's opposite as the multiplying happens
    // The bottom line stretches so that twice or three times the numbers still fit on it
    const span = 10 * Math.max(1, Math.abs(times)), after = times < 0 ? OPPOSITE[sign] : sign;
    if (times) row(low, flipped > 0.5 ? `${name()} ${after} ${show(times * b)}` : name(), times * b, times < 0 ? !right : right, Chalk.pink, flipped, span);
    else row(low, "0x: every number lands here", 0, true, Chalk.pink, 0, span);
    const below = (v) => m + ((v + span) / (2 * span)) * (p.width - 2 * m);
    // The test value on the top line, and its opposite below
    const x = tryX.value(), ok = fits(x, sign, b);
    p.stroke(Chalk.board); p.strokeWeight(2); p.fill(ok ? Chalk.yellow : Chalk.dim);
    p.triangle(X(x), top - 9, X(x) - 7, top - 22, X(x) + 7, top - 22);
    const u = below(times * x);
    p.drawingContext.globalAlpha = flipped; p.triangle(u, low - 9, u - 7, low - 22, u + 7, low - 22); p.drawingContext.globalAlpha = 1;
    if (flipped > 0) { p.stroke(Chalk.dim); p.strokeWeight(1); p.drawingContext.setLineDash([4, 5]); p.line(X(x), top + 8, X(x) + (u - X(x)) * flipped, top + 8 + (low - 30 - top) * flipped); p.drawingContext.setLineDash([]); }
  };
});
