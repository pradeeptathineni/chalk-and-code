// content/sims/strips-that-fit/sketch.js - dividing by a fraction as "how many pieces this long fit?"
//
// The upper strip is the amount to divide, in wholes. The piece is a fraction of one whole.
// Cutting every whole into the piece's denominator turns the question into counting small parts:
// 3 ÷ 3/4 is 12 quarters taken 3 at a time, which is 3 × 4 ÷ 3.

let amount, upper, lower, cut = false, readouts;
let laid = 0, drag = null, said = ""; // pieces put on the strip, the one being carried, and the guess

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 260).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "How many pieces fit into the strip? Guess, then lay them one at a time, or cut the wholes to count.";
    const controls = document.getElementById("controls");
    amount = SimKit.slider(controls, { label: "Wholes to divide", min: 1, max: 6, step: 1, value: 3, digits: 0, onChange: again });
    upper = SimKit.slider(controls, { label: "Piece: top number", min: 1, max: 6, step: 1, value: 3, digits: 0, onChange: again });
    lower = SimKit.slider(controls, { label: "Piece: bottom number", min: 2, max: 6, step: 1, value: 4, digits: 0, onChange: again });
    SimKit.checkbox(controls, { label: "Cut every whole into parts", onChange: (on) => { cut = on; refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Division", b: "In small parts", c: "Pieces that fit" });
    const buttons = document.getElementById("buttons");
    const field = Object.assign(document.createElement("input"), { id: "guess", type: "number", min: "0", step: "any", inputMode: "decimal" });
    const label = Object.assign(document.createElement("label"), { textContent: "Your guess: " });
    label.append(field);
    buttons.append(label);
    field.addEventListener("change", () => { said = field.value; refresh(); });
    SimKit.button(buttons, { label: "Lay a piece", primary: true, onClick: lay });
    SimKit.button(buttons, { label: "Lay them all", onClick: () => { laid = needed(); refresh(); } });
    SimKit.button(buttons, { label: "Take them back", onClick: again });
    carry(stage.querySelector("canvas"));
    refresh();
  };

  const needed = () => Math.ceil((amount.value() * lower.value()) / upper.value() - 1e-9);
  function lay() { if (laid < needed()) laid++; refresh(); }
  function again() { laid = 0; refresh(); }

  // Drag the spare piece from the bottom of the drawing up onto the row of pieces
  function carry(canvas) {
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * p.width) / box.width, y: ((e.clientY - box.top) * p.height) / box.height }; };
    const takes = (pt) => pt.y > 184 && pt.x < 16 + ((p.width - 32) / 6) * (upper.value() / lower.value()) + 30 && laid < needed();
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !takes(at(e))) return; drag = at(e); canvas.setPointerCapture(e.pointerId); p.redraw(); });
    canvas.addEventListener("pointermove", (e) => { if (drag) { drag = at(e); p.redraw(); } });
    canvas.addEventListener("pointercancel", () => { drag = null; p.redraw(); });
    canvas.addEventListener("pointerup", (e) => { if (!drag) return; const end = at(e); drag = null; if (end.y < 184) lay(); else p.redraw(); });
  }

  function refresh() {
    const a = amount.value(), n = upper.value(), d = lower.value(), parts = a * d, full = Math.floor(parts / n), over = parts - full * n;
    readouts.set("a", `${a} ÷ ${n}/${d}`);
    readouts.set("b", cut ? `${a} × ${d} = ${parts} parts, taken ${n} at a time` : "cut the wholes to see");
    const done = laid >= needed();
    laid = Math.min(laid, needed());
    const answer = `${parts} ÷ ${n} = ${frac(parts, n)}${over ? `: ${full} whole pieces and ${frac(over, n)} of another` : ""}`;
    const guess = said === "" ? "" : Math.abs(Number(said) - parts / n) < 0.05 ? ` Your guess of ${said} was right.` : ` Your guess was ${said}.`;
    readouts.set("c", cut || done ? `${answer}.${done ? guess : ""}` : laid ? `${laid} laid so far` : "guess first");
    document.getElementById("say").textContent = cut && n > d ? "The piece is longer than one whole, so fewer pieces fit than there are wholes." : cut && n < d ? "The piece is shorter than one whole, so more pieces fit than there are wholes." : "";
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.25 : 2.4);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const a = amount.value(), n = upper.value(), d = lower.value(), m = 16, u = (p.width - 2 * m) / 6, h = 40, y1 = 34, y2 = 130;
    p.textSize(13);
    p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.BOTTOM); p.text(`The strip: ${a} whole${a > 1 ? "s" : ""}`, m, y1 - 6);
    for (let i = 0; i < a; i++) {
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.blue); p.rect(m + i * u, y1, u, h);
      if (cut) { p.stroke(Chalk.board); p.strokeWeight(1); for (let k = 1; k < d; k++) p.line(m + i * u + (k * u) / d, y1, m + i * u + (k * u) / d, y1 + h); }
    }
    // Pieces laid end to end under the strip, each at its true length: a last one that overhangs shows its spare part faded
    const piece = (u * n) / d, total = a * u, colors = [Chalk.green, Chalk.yellow];
    p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.BOTTOM); p.text(`Pieces ${n}/${d} of a whole long`, m, y2 - 6);
    for (let k = 0; k < laid; k++) {
      const x = k * piece, inside = Math.min(piece, total - x);
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(colors[k % 2]); p.rect(m + x, y2, inside, h);
      if (inside < piece - 0.01) { p.drawingContext.globalAlpha = 0.3; p.rect(m + total, y2, Math.min(piece - inside, p.width - m - total), h); p.drawingContext.globalAlpha = 1; }
      if (inside >= 16) { p.noStroke(); p.fill(Chalk.board); p.textAlign(p.CENTER, p.CENTER); p.text(`${k + 1}`, m + x + inside / 2, y2 + h / 2); }
    }
    // The spare piece, to drag up
    if (laid < needed()) {
      p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.BOTTOM); p.text("Drag a piece up onto the row", m, 206);
      p.fill(Chalk.pink); p.rect(m, 212, piece, h);
      if (drag) { p.drawingContext.globalAlpha = 0.8; p.rect(drag.x - piece / 2, drag.y - h - 8, piece, h); p.drawingContext.globalAlpha = 1; }
    }
    // Where the strip ends, so a piece that would overhang is seen to stop there
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.drawingContext.setLineDash([5, 5]); p.line(m + total, y1 - 4, m + total, y2 + h + 6); p.drawingContext.setLineDash([]);
  };
});
