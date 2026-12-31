// content/sims/strips-that-fit/sketch.js - dividing by a fraction as "how many pieces this long fit?"
//
// The upper strip is the amount to divide, in wholes. The piece is a fraction of one whole.
// Cutting every whole into the piece's denominator turns the question into counting small parts:
// 3 ÷ 3/4 is 12 quarters taken 3 at a time, which is 3 × 4 ÷ 3.

let amount, upper, lower, cut = false, readouts;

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
    document.getElementById("hint").textContent = "How many pieces fit into the strip? Guess, then cut the wholes to count.";
    const controls = document.getElementById("controls");
    amount = SimKit.slider(controls, { label: "Wholes to divide", min: 1, max: 6, step: 1, value: 3, digits: 0, onChange: refresh });
    upper = SimKit.slider(controls, { label: "Piece: top number", min: 1, max: 6, step: 1, value: 3, digits: 0, onChange: refresh });
    lower = SimKit.slider(controls, { label: "Piece: bottom number", min: 2, max: 6, step: 1, value: 4, digits: 0, onChange: refresh });
    SimKit.checkbox(controls, { label: "Cut every whole into parts", onChange: (on) => { cut = on; refresh(); } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Division", b: "In small parts", c: "Pieces that fit" });
    refresh();
  };

  function refresh() {
    const a = amount.value(), n = upper.value(), d = lower.value(), parts = a * d, full = Math.floor(parts / n), over = parts - full * n;
    readouts.set("a", `${a} ÷ ${n}/${d}`);
    readouts.set("b", cut ? `${a} × ${d} = ${parts} parts, taken ${n} at a time` : "cut the wholes to see");
    readouts.set("c", cut ? `${parts} ÷ ${n} = ${frac(parts, n)}${over ? `: ${full} whole pieces and ${frac(over, n)} of another` : ""}` : "guess first");
    document.getElementById("say").textContent = cut && n > d ? "The piece is longer than one whole, so fewer pieces fit than there are wholes." : cut && n < d ? "The piece is shorter than one whole, so more pieces fit than there are wholes." : "";
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.5 : 2.8);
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
    // Pieces laid end to end under the strip, a last part piece in a lighter shade
    const piece = (u * n) / d, total = a * u, colors = [Chalk.green, Chalk.yellow];
    p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.BOTTOM); p.text(`Pieces ${n}/${d} of a whole long`, m, y2 - 6);
    let x = 0, count = 0;
    while (x < total - 0.01) {
      const w = Math.min(piece, total - x), whole = w > piece - 0.01;
      p.drawingContext.globalAlpha = whole ? 1 : 0.45;
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(colors[count % 2]); p.rect(m + x, y2, w, h);
      p.drawingContext.globalAlpha = 1;
      if (cut && whole && w >= 16) { p.noStroke(); p.fill(Chalk.board); p.textAlign(p.CENTER, p.CENTER); p.text(`${count + 1}`, m + x + w / 2, y2 + h / 2); }
      x += w; count++;
      if (!cut) break; // one piece only until the wholes are cut, so the guess stays a guess
    }
    // Where the strip ends, so a piece that would overhang is seen to stop there
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.drawingContext.setLineDash([5, 5]); p.line(m + total, y1 - 4, m + total, y2 + h + 6); p.drawingContext.setLineDash([]);
  };
});
