// content/sims/flip-the-sign/sketch.js - an inequality on a number line, and what multiplying both sides by −1 does to it.
//
// Multiplying by −1 reflects every number through zero, so the numbers that were on the right of the boundary
// land on the left of its opposite. The shaded side swaps, and that is why the sign flips.

const SIGNS = [">", "≥", "<", "≤"], OPPOSITE = { ">": "<", "≥": "≤", "<": ">", "≤": "≥" };
let bound, tryX, sign = ">", flipped = 0, target = 0, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const show = (v) => (v < 0 ? `−${-v}` : `${v}`);
  const fits = (x, s, b) => (s === ">" ? x > b : s === "≥" ? x >= b : s === "<" ? x < b : x <= b);

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 240).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "The top line shows every x that fits. The bottom line shows −x for the same numbers.";
    const modes = document.getElementById("modes");
    for (const s of SIGNS) SimKit.button(modes, { label: `x ${s}`, onClick: () => { sign = s; refresh(); } });
    const controls = document.getElementById("controls");
    bound = SimKit.slider(controls, { label: "Boundary", min: -8, max: 8, step: 1, value: 3, digits: 0, onChange: refresh });
    tryX = SimKit.slider(controls, { label: "Try x =", min: -10, max: 10, step: 1, value: 5, digits: 0, onChange: refresh });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Multiply both sides by −1", onClick: () => { target = 1; p.loop(); refresh(); } });
    SimKit.button(buttons, { label: "Undo", onClick: () => { target = 0; p.loop(); refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Statement", b: "Times −1", c: "Test" });
    refresh();
  };

  function refresh() {
    const b = bound.value(), x = tryX.value(), ok = fits(x, sign, b);
    readouts.set("a", `x ${sign} ${show(b)}`);
    readouts.set("b", target ? `−x ${OPPOSITE[sign]} ${show(-b)}` : "not yet");
    readouts.set("c", `x = ${show(x)}: ${show(x)} ${sign} ${show(b)} is ${ok ? "true" : "false"}` + (target ? `, and ${show(-x)} ${OPPOSITE[sign]} ${show(-b)} is ${fits(-x, OPPOSITE[sign], -b) ? "true" : "false"}` : ""));
    document.getElementById("say").textContent = target ? "Every number went to its opposite, so the shaded side swapped. Keeping the old sign would shade the wrong side." : "";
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
    const row = (y, name, at, toRight, color, faded) => {
      p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(m, y, p.width - m, y);
      p.textSize(11); p.textAlign(p.CENTER, p.TOP);
      for (let v = -10; v <= 10; v++) {
        p.stroke(Chalk.dim); p.line(X(v), y - (v % 5 ? 3 : 6), X(v), y + (v % 5 ? 3 : 6));
        if (v % 5 === 0) { p.noStroke(); p.fill(Chalk.dim); p.text(show(v), X(v), y + 9); }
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
    row(low, flipped > 0.5 ? `−x ${OPPOSITE[sign]} ${show(-b)}` : "−x", -b, !right, Chalk.pink, flipped);
    // The test value on the top line, and its opposite below
    const x = tryX.value(), ok = fits(x, sign, b);
    p.stroke(Chalk.board); p.strokeWeight(2); p.fill(ok ? Chalk.yellow : Chalk.dim);
    p.triangle(X(x), top - 9, X(x) - 7, top - 22, X(x) + 7, top - 22);
    p.drawingContext.globalAlpha = flipped; p.triangle(X(-x), low - 9, X(-x) - 7, low - 22, X(-x) + 7, low - 22); p.drawingContext.globalAlpha = 1;
    if (flipped > 0) { p.stroke(Chalk.dim); p.strokeWeight(1); p.drawingContext.setLineDash([4, 5]); p.line(X(x), top + 8, X(x + (-x - x) * flipped), top + 8 + (low - 30 - top) * flipped); p.drawingContext.setLineDash([]); }
  };
});
