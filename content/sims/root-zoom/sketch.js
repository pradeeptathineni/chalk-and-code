// Zoom in on a square root: trap it between two decimals, then between two closer ones, and so on.
//
// The square root of n is the side of a square whose area is n. For most whole numbers no decimal is exactly right:
// 1.4² is too small for 2 and 1.5² is too big; 1.41² is too small and 1.42² is too big; and it never ends.
// Each zoom cuts the gap into ten and keeps the piece where the squares cross n.
// A number whose root comes out exactly (1, 4, 9, 16, ...) is a perfect square.

let n, readouts;
let lo = 1, hi = 2, depth = 0; // the root lies from lo to hi; depth counts the zooms

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const say = (text) => (document.getElementById("say").textContent = text);
  const show = (v, extra = 0) => v.toFixed(depth + extra);
  // Whole-number arithmetic for the squares, so 1.41² is exactly 1.9881 and never 1.9880999
  const square = (v, places) => { const k = Math.round(v * 10 ** places); return (BigInt(k) * BigInt(k)).toString().padStart(2 * places + 1, "0").replace(new RegExp(`(\\d{${2 * places}})$`), places ? ".$1" : "$1"); };

  function restart() {
    const root = Math.floor(Math.sqrt(n.value()));
    lo = root; hi = root + 1; depth = 0;
    say(root * root === n.value() ? `${n.value()} is a perfect square: ${root} × ${root} = ${n.value()} exactly.` : "");
    refresh();
  }

  function zoom() {
    const target = n.value();
    if (Math.round(lo) ** 2 === target && depth === 0) return say(`Nothing to hunt for: ${lo} × ${lo} is exactly ${target}.`);
    if (depth >= 7) return say("That is as far as this ruler goes. The digits never end and never fall into a repeating pattern.");
    const step = (hi - lo) / 10;
    let k = 0;
    while (k < 9 && (lo + (k + 1) * step) ** 2 <= target) k++;
    lo = Number((lo + k * step).toFixed(depth + 1)); hi = Number((lo + step).toFixed(depth + 1)); depth++;
    say(`Zoomed in ${depth} time${depth > 1 ? "s" : ""}. Still not exact: one square is under ${target} and the next is over.`);
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Which number, times itself, makes the target? Blue marks square to less than the target and pink marks to more. Zoom into the gap between them.";
    n = SimKit.slider(document.getElementById("controls"), { label: "Target: find the square root of", min: 2, max: 30, step: 1, value: 2, digits: 0, onChange: restart });
    SimKit.button(document.getElementById("buttons"), { label: "Zoom into the gap", primary: true, onClick: zoom });
    SimKit.button(document.getElementById("buttons"), { label: "Zoom back out", onClick: restart });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "The root is between", b: "Their squares" });
    restart();
  };

  function refresh() {
    readouts.set("a", `${show(lo)} and ${show(hi)}`);
    readouts.set("b", `${square(lo, depth)} and ${square(hi, depth)}`);
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.25 : 2.8);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const target = n.value(), m = 30, y = p.height * 0.42, narrow = p.width < 600;
    const X = (v) => m + ((v - lo) / (hi - lo)) * (p.width - 2 * m);
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.line(m, y, p.width - m, y);
    const step = (hi - lo) / 10;
    for (let k = 0; k <= 10; k++) {
      const v = Number((lo + k * step).toFixed(depth + 1)), under = v * v < target - 1e-12, exact = Math.abs(v * v - target) < 1e-12;
      const color = exact ? Chalk.yellow : under ? Chalk.blue : Chalk.pink;
      p.stroke(color); p.strokeWeight(k % 10 === 0 ? 3 : 2);
      p.line(X(v), y - 12, X(v), y + 12);
      if (narrow && k % 5 !== 0) continue;
      p.noStroke(); p.fill(color); p.textSize(13); p.textAlign(p.CENTER, p.BOTTOM);
      p.text(v.toFixed(depth + 1).replace(/0$/, "").replace(/\.$/, ""), X(v), y - 16);
      p.fill(Chalk.dim); p.textSize(11); p.textAlign(p.CENTER, p.TOP);
      if (!narrow || k % 10 === 0) p.text(`squared:`, X(v), y + 18);
      p.fill(color); p.text(square(v, depth + 1).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""), X(v), y + 18 + p.lineOf(14));
    }
    // Where the root really is
    const root = Math.sqrt(target);
    p.stroke(Chalk.yellow); p.strokeWeight(1.5); p.drawingContext.setLineDash([4, 4]);
    p.line(X(root), y - 44, X(root), y + 14);
    p.drawingContext.setLineDash([]);
    p.noStroke(); p.fill(Chalk.yellow); p.textSize(14); p.textAlign(X(root) > p.width - 110 ? p.RIGHT : p.LEFT, p.BOTTOM);
    p.text(`√${target} is here`, X(root) + (X(root) > p.width - 110 ? -6 : 6), y - 46);
    p.fill(Chalk.dim); p.textSize(12); p.textAlign(p.CENTER, p.BOTTOM);
    p.text(`This whole line is ${depth ? `1 ÷ ${10 ** depth}` : "1"} wide`, p.width / 2, p.height - 8);
  };
});
