// Zoom in on a square root: trap it between two decimals, then between two closer ones, and so on.
//
// The square root of n is the side of a square whose area is n. For most whole numbers no decimal is exactly right:
// 1.4² is too small for 2 and 1.5² is too big; 1.41² is too small and 1.42² is too big; and it never ends.
// Each zoom cuts the gap into ten and keeps the piece where the squares cross n.
// A number whose root comes out exactly (1, 4, 9, 16, ...) is a perfect square.
// ?mode=cube hunts for the cube root instead: the edge of a cube whose volume is n. 8 and 27 are perfect cubes.

let n, readouts, rootButtons;
let power = 2; // 2 hunts for a square root, 3 for a cube root
const kind = () => (power === 2 ? "square" : "cube");
const done = () => (power === 2 ? "squared" : "cubed");
let mark = null; // where the learner tapped on the line
let lo = 1, hi = 2, depth = 0; // the root lies from lo to hi; depth counts the zooms

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const say = (text) => (document.getElementById("say").textContent = text);
  const show = (v, extra = 0) => v.toFixed(depth + extra);
  // Whole-number arithmetic for the powers, so 1.41² is exactly 1.9881 and never 1.9880999
  const raise = (v, places) => {
    const k = BigInt(Math.round(v * 10 ** places));
    const digits = places * power;
    return (power === 2 ? k * k : k * k * k).toString().padStart(digits + 1, "0").replace(new RegExp(`(\\d{${digits}})$`), places ? ".$1" : "$1");
  };
  // The whole-number part of the root, right for perfect powers where a floating root lands just under
  const whole = (v) => {
    let r = Math.floor(v ** (1 / power));
    while ((r + 1) ** power <= v) r++;
    return r;
  };
  const times = (r) => Array(power).fill(r).join(" × ");

  function restart() {
    const root = whole(n.value());
    lo = root; hi = root + 1; depth = 0; mark = null;
    say(root ** power === n.value() ? `${n.value()} is a perfect ${kind()}: ${times(root)} = ${n.value()} exactly.` : "");
    refresh();
  }

  function zoom() {
    const target = n.value();
    if (Math.round(lo) ** power === target && depth === 0) return say(`Nothing to hunt for: ${times(lo)} is exactly ${target}.`);
    if (depth >= (power === 2 ? 7 : 3)) return say("That is as far as this ruler goes. The digits never end and never fall into a repeating pattern.");
    mark = null;
    const step = (hi - lo) / 10;
    let k = 0;
    while (k < 9 && (lo + (k + 1) * step) ** power <= target + 1e-9) k++;
    lo = Number((lo + k * step).toFixed(depth + 1)); hi = Number((lo + step).toFixed(depth + 1)); depth++;
    say(`Zoomed in ${depth} time${depth > 1 ? "s" : ""}. Still not exact: one ${kind()} is under ${target} and the next is over.`);
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 300).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    const hint = () => (document.getElementById("hint").textContent = `Which number, ${power === 2 ? "times itself" : "used three times in a multiplication"}, makes the target? Blue marks ${kind()} to less than the target and pink marks to more. Tap the line to try a number of your own, or zoom into the gap between them.`);
    const choose = (next) => {
      power = next;
      rootButtons.forEach((button, i) => {
        button.className = i === power - 2 ? "primary" : "";
        button.setAttribute("aria-pressed", String(i === power - 2));
      });
      document.querySelector("h1").textContent = `Zoom in on a ${kind()} root`;
      n.input.closest(".control").querySelector(".row span").textContent = `Target: find the ${kind()} root of`;
      hint();
      restart();
    };
    rootButtons = [["Square root", 2], ["Cube root", 3]].map(([label, p2]) => SimKit.button(document.getElementById("modes"), { label, onClick: () => choose(p2) }));
    n = SimKit.slider(document.getElementById("controls"), { label: "Target: find the square root of", min: 2, max: 30, step: 1, value: 2, digits: 0, onChange: restart });
    SimKit.button(document.getElementById("buttons"), { label: "Zoom into the gap", primary: true, onClick: zoom });
    SimKit.button(document.getElementById("buttons"), { label: "Zoom back out", onClick: restart });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "The root is between", b: "Multiplied out" });
    const el = stage.querySelector("canvas");
    el.addEventListener("click", (e) => {
      const box = el.getBoundingClientRect(), x = ((e.clientX - box.left) * p.width) / box.width;
      if (x < 30 || x > p.width - 30) return;
      mark = Number((lo + ((x - 30) / (p.width - 60)) * (hi - lo)).toFixed(depth + 2));
      const made = mark ** power;
      say(`${mark.toFixed(depth + 2)} ${done()} is ${made.toFixed(Math.min(2 * depth + 3, 8))}: ${Math.abs(made - n.value()) < 1e-9 ? "exactly the target" : made < n.value() ? "under the target, so the root is further right" : "over the target, so the root is further left"}.`);
      p.redraw();
    });
    choose(new URLSearchParams(window.location.search).get("mode") === "cube" ? 3 : 2);
  };

  function refresh() {
    readouts.set("a", `${show(lo)} and ${show(hi)}`);
    readouts.set("b", `${raise(lo, depth)} and ${raise(hi, depth)}`);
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
      const v = Number((lo + k * step).toFixed(depth + 1)), under = v ** power < target - 1e-9, exact = Math.abs(v ** power - target) < 1e-9;
      const color = exact ? Chalk.yellow : under ? Chalk.blue : Chalk.pink;
      p.stroke(color); p.strokeWeight(k % 10 === 0 ? 3 : 2);
      p.line(X(v), y - 12, X(v), y + 12);
      if (narrow && k % 5 !== 0) continue;
      p.noStroke(); p.fill(color); p.textSize(13); p.textAlign(p.CENTER, p.BOTTOM);
      p.text(v.toFixed(depth + 1).replace(/0$/, "").replace(/\.$/, ""), X(v), y - 16);
      p.fill(Chalk.dim); p.textSize(11); p.textAlign(p.CENTER, p.TOP);
      if (!narrow || k % 10 === 0) p.text(`${done()}:`, X(v), y + 18);
      p.fill(color); p.text(raise(v, depth + 1).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""), X(v), y + 18 + p.lineOf(14));
    }
    if (mark !== null) {
      p.stroke(Chalk.green); p.strokeWeight(3); p.line(X(mark), y - 10, X(mark), y + 10);
      p.noStroke(); p.fill(Chalk.green); p.circle(X(mark), y, 9);
    }
    // Where the root really is
    const root = power === 2 ? Math.sqrt(target) : Math.cbrt(target);
    p.stroke(Chalk.yellow); p.strokeWeight(1.5); p.drawingContext.setLineDash([4, 4]);
    // In two pieces, so the line doesn't strike out the number above a mark
    p.line(X(root), y - 44, X(root), y - 31);
    p.line(X(root), y - 13, X(root), y + 14);
    p.drawingContext.setLineDash([]);
    p.noStroke(); p.fill(Chalk.yellow); p.textSize(14); p.textAlign(X(root) > p.width - 110 ? p.RIGHT : p.LEFT, p.BOTTOM);
    p.text(`${power === 2 ? "√" : "∛"}${target} is here`, X(root) + (X(root) > p.width - 110 ? -6 : 6), y - 46);
    p.fill(Chalk.dim); p.textSize(12); p.textAlign(p.CENTER, p.BOTTOM);
    p.text(`This whole line is ${depth ? `1 ÷ ${10 ** depth}` : "1"} wide`, p.width / 2, p.height - 8);
  };
});
