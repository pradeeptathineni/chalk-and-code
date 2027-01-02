// Build a circuit from loose parts on nine posts. Physics in model.js.
// With reduced motion the moving dots are left out; the arrowheads on each part still show which way the current goes.

const M = KitModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let board = M.starter();
let chosen = 0; // the gap the part buttons act on
let readouts;
let drift = 0;
let goal = 0; // which goal is open
let carried = null; // a part being dragged from the tray, in the drawing's units

const lit = (s) => s.bulbs.filter((b) => b.lit);
// Goals, easiest first. Each is checked against what the board is doing now
const GOALS = [
  ["Light a bulb.", (s) => lit(s).length >= 1],
  ["Light two bulbs, equally bright.", (s) => lit(s).length >= 2 && Math.max(...lit(s).map((b) => b.glow)) - Math.min(...lit(s).map((b) => b.glow)) < 0.05],
  ["Light two bulbs, each as bright as one alone on one battery.", (s) => lit(s).filter((b) => Math.abs(b.glow - 1) < 0.12).length >= 2],
  ["Add a switch that puts out one bulb and leaves another lit.", (s, b) => b.some((g, i) => g?.part === "switch" && !g.open && lit(s).length >= 2 && lit(M.look(b.map((o, k) => (k === i ? { ...o, open: true } : o)))).length >= 1 && lit(M.look(b.map((o, k) => (k === i ? { ...o, open: true } : o)))).length < lit(s).length)],
  ["Make a bulb glow brighter than one battery can, without a short circuit.", (s) => lit(s).some((b) => b.glow > 1.4)],
];

const NAMES = { wire: "Wire", battery: "Battery", bulb: "Bulb", switch: "Switch" };
const cap = (text) => text[0].toUpperCase() + text.slice(1);

new p5((p) => {
  let stage;
  let W = 960;
  let H = 520;
  let narrow = false;
  let gapSelect;
  let act;
  const partButtons = [];

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // Where post n sits
  function post(n) {
    const col = n % 3;
    const row = Math.floor(n / 3);
    const dx = narrow ? 170 : 250;
    const dy = narrow ? 230 : 180;
    return [W / 2 + (col - 1) * dx, H / 2 + (row - 1) * dy + (narrow ? 0 : 6)];
  }
  const ends = (i) => [post(M.GAPS[i].from), post(M.GAPS[i].to)];

  function describe() {
    const s = M.look(board);
    readouts.set("i", s.batteries.length ? M.tidy(s.most) : "no battery");
    readouts.set("b", s.bulbs.length ? `${s.lit} of ${s.bulbs.length}` : "no bulbs on the board");
    readouts.set("l", !s.batteries.length || !s.flowing ? (s.cancel ? "no: the pushes cancel" : "no") : s.short ? "yes: a short circuit" : "yes");
    const say = document.getElementById("say");
    const text = M.say(board);
    if (say.textContent !== text) say.textContent = text;
    document.getElementById("list").textContent = M.list(board);
    const done = goal < GOALS.length && !s.short && GOALS[goal][1](s, board);
    const words = goal >= GOALS.length ? "Every goal met. Build whatever you like." : `Goal ${goal + 1} of ${GOALS.length}: ${GOALS[goal][0]}${done ? " Done." : ""}`;
    const line = document.getElementById("goal");
    if (line.textContent !== words) line.textContent = words;
    document.getElementById("next").hidden = !done;
  }

  function changed() {
    describe();
    const g = board[chosen];
    gapSelect.value = String(chosen);
    [...gapSelect.options].forEach((o, i) => { o.textContent = `${cap(M.GAPS[i].name)}: ${board[i] ? (board[i].part === "switch" ? `switch, ${board[i].open ? "open" : "closed"}` : board[i].part) : "empty"}`; });
    partButtons.forEach(([part, button]) => { const on = (g ? g.part : "empty") === part; button.className = on ? "primary" : ""; button.setAttribute("aria-pressed", on); });
    act.style.display = g && (g.part === "switch" || g.part === "battery") ? "" : "none";
    if (g && g.part === "switch") act.textContent = g.open ? "Close the switch" : "Open the switch";
    if (g && g.part === "battery") act.textContent = "Turn the battery around";
    if (!still) p.loop();
    p.redraw();
  }

  function put(part) {
    board[chosen] = part === "empty" ? null : part === "switch" ? { part, open: true } : { part };
    changed();
  }

  function action() {
    const g = board[chosen];
    if (!g) return;
    if (g.part === "switch") g.open = !g.open;
    if (g.part === "battery") g.flipped = !g.flipped;
    changed();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Nine posts in a square, three by three, with the parts placed in the gaps between them. A lit bulb glows, and arrowheads show which way the current goes. The chosen gap is ringed. The words and the list below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { l: "Current flowing", i: "Through the battery", b: "Bulbs lit" });

    gapSelect = document.getElementById("gap");
    M.GAPS.forEach((g, i) => { const o = document.createElement("option"); o.value = String(i); gapSelect.append(o); });
    gapSelect.addEventListener("change", () => { chosen = Number(gapSelect.value); changed(); });

    const parts = document.getElementById("parts");
    for (const part of ["empty", "wire", "battery", "bulb", "switch"]) partButtons.push([part, SimKit.button(parts, { label: part === "empty" ? "Nothing" : NAMES[part], onClick: () => put(part) })]);
    const buttons = document.getElementById("buttons");
    const next = SimKit.button(document.getElementById("goals"), { label: "Next goal", primary: true, onClick: () => { goal++; changed(); } });
    next.id = "next";
    partButtons.forEach(([part, button]) => tray(canvas.elt, part, button));
    act = SimKit.button(buttons, { label: "Close the switch", onClick: action });
    SimKit.button(buttons, { label: "Start again", onClick: () => { board = M.starter(); chosen = 0; changed(); } });
    SimKit.button(buttons, { label: "Clear the board", onClick: () => { board = M.empty(); chosen = 6; changed(); } });
    document.getElementById("controls").style.display = "none";

    // Tap a gap to choose it. Tap a switch that is already chosen to open or close it.
    canvas.elt.addEventListener("click", (e) => {
      const best = gapAt(canvas.elt, e);
      if (best < 0) return;
      if (best === chosen && board[best] && board[best].part === "switch") return action();
      chosen = best;
      changed();
    });

    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  function point(canvas, e) {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H];
  }
  // The gap nearest a press, or -1
  function gapAt(canvas, e) {
    const [x, y] = point(canvas, e);
    let best = -1;
    let reach = narrow ? 70 : 62;
    M.GAPS.forEach((g, i) => {
      const [a, b] = ends(i);
      const d = Math.hypot(x - (a[0] + b[0]) / 2, y - (a[1] + b[1]) / 2);
      if (d < reach) { reach = d; best = i; }
    });
    return best;
  }

  // Drag a part from its button straight into a gap. A plain press still puts it in the chosen gap
  function tray(canvas, part, button) {
    button.style.touchAction = "none";
    let start = null;
    let moved = false;
    button.addEventListener("pointerdown", (e) => { if (e.button > 0) return; start = [e.clientX, e.clientY]; moved = false; button.setPointerCapture(e.pointerId); });
    button.addEventListener("pointermove", (e) => {
      if (!start) return;
      moved ||= Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 12;
      if (!moved) return;
      carried = { part, at: point(canvas, e) };
      const over = gapAt(canvas, e);
      if (over >= 0) chosen = over;
      p.redraw();
    });
    button.addEventListener("pointercancel", () => { start = carried = null; p.redraw(); });
    button.addEventListener("pointerup", (e) => {
      start = carried = null;
      if (!moved) return;
      const over = gapAt(canvas, e);
      if (over < 0) return changed();
      chosen = over;
      put(part);
    });
    // The click that ends a drag is not a press
    button.addEventListener("click", (e) => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
  }

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 640 : 520;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // Draw one part lying along x from 0 to len, with its middle at len / 2
  function drawPart(g, len, amps, bulb) {
    const mid = len / 2;
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.noFill();
    if (g.part === "wire") p.line(0, 0, len, 0);
    if (g.part === "switch") {
      p.line(0, 0, mid - 26, 0);
      p.line(mid + 26, 0, len, 0);
      p.strokeWeight(4);
      p.stroke(Chalk.yellow);
      if (g.open) p.line(mid - 26, 0, mid + 18, -28); else p.line(mid - 26, 0, mid + 26, 0);
      p.noStroke();
      p.fill(Chalk.chalk);
      p.circle(mid - 26, 0, 9);
      p.circle(mid + 26, 0, 9);
    }
    if (g.part === "battery") {
      // A cell drawn as the thing itself: a case, with a button at its + end
      const plusFirst = !g.flipped;
      p.line(0, 0, mid - 38, 0);
      p.line(mid + 38, 0, len, 0);
      p.strokeWeight(2);
      p.fill(SimKit.fade(p, Chalk.green, 70));
      p.rect(mid - 32, -15, 64, 30, 5);
      p.fill(Chalk.chalk);
      p.rect(plusFirst ? mid - 38 : mid + 32, -6, 6, 12, 2);
    }
    if (g.part === "bulb") {
      p.line(0, 0, mid - 22, 0);
      p.line(mid + 22, 0, len, 0);
      if (bulb && bulb.lit) {
        p.noStroke();
        for (let ring = 3; ring >= 1; ring--) { p.fill(SimKit.fade(p, Chalk.yellow, 26 * bulb.glow)); p.circle(mid, 0, 44 + ring * 20 * bulb.glow); }
      }
      p.stroke(Chalk.chalk);
      p.strokeWeight(2.5);
      p.fill(bulb && bulb.lit ? SimKit.fade(p, Chalk.yellow, Math.min(255, 110 + 110 * bulb.glow)) : Chalk.board);
      p.circle(mid, 0, 44);
      p.noFill();
      p.stroke(bulb && bulb.lit ? Chalk.board : Chalk.dim);
      p.strokeWeight(2);
      p.line(mid - 9, 9, mid - 5, -6);
      p.line(mid - 5, -6, mid, 4);
      p.line(mid, 4, mid + 5, -6);
      p.line(mid + 5, -6, mid + 9, 9);
    }
    // Which way the current goes: an arrowhead near the gap's first post
    if (amps !== 0) {
      const at = g.part === "wire" ? mid : 26;
      const way = amps > 0 ? 1 : -1;
      p.noStroke();
      p.fill(Chalk.pink);
      p.triangle(at + way * 9, 0, at - way * 7, -8, at - way * 7, 8);
    }
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.scale(p.width / W);
    const s = M.look(board);
    const bulbAt = Object.fromEntries(s.bulbs.map((b) => [b.gap, b]));

    M.GAPS.forEach((gap, i) => {
      const [a, b] = ends(i);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const g = board[i];
      p.push();
      p.translate(a[0], a[1]);
      p.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      if (!g) {
        p.stroke(SimKit.fade(p, Chalk.dim, 110));
        p.strokeWeight(1.5);
        p.drawingContext.setLineDash([4, 9]);
        p.line(16, 0, len - 16, 0);
        p.drawingContext.setLineDash([]);
      } else drawPart(g, len, s.amps[i], bulbAt[i]);
      if (i === chosen) {
        p.noFill();
        p.stroke(Chalk.blue);
        p.strokeWeight(2.5);
        p.rect(10, narrow ? -44 : -40, len - 20, narrow ? 88 : 80, 14);
      }
      p.pop();
      // Moving dots: faster for more current, heading the way the current goes
      if (g && s.amps[i] !== 0 && !still) {
        const speed = Math.min(5, 0.6 + Math.abs(s.amps[i]) * 9);
        const step = 34;
        const shift = ((drift * speed * Math.sign(s.amps[i])) % step + step) % step;
        p.noStroke();
        p.fill(Chalk.pink);
        for (let d = shift; d < len; d += step) {
          const f = d / len;
          if (g.part !== "wire" && Math.abs(f - 0.5) < 0.24) continue;
          p.circle(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 6);
        }
      }
    });

    for (let n = 0; n < 9; n++) {
      const [x, y] = post(n);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.fill(Chalk.board);
      p.circle(x, y, 16);
    }

    // Each battery's + end, in words beside it
    board.forEach((g, i) => {
      if (!g || g.part !== "battery") return;
      const [a, b] = ends(i);
      const plus = g.flipped ? b : a;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      const across = a[1] === b[1];
      const px = mx + (plus[0] - mx) * 0.42 + (across ? 0 : (narrow ? 30 : 28));
      const py = my + (plus[1] - my) * 0.42 + (across ? (narrow ? 34 : 30) : 0);
      words("+", px, py, Chalk.chalk, 15);
    });

    if (carried) {
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.blue, 210));
      p.rect(carried.at[0] - 60, carried.at[1] - 70, 120, 40, 10);
      words(carried.part === "empty" ? "Nothing" : NAMES[carried.part], carried.at[0], carried.at[1] - 50, Chalk.board, 13);
    }
    if (s.short) words("Short circuit", W / 2, narrow ? 22 : 20, Chalk.pink, 15);
    drift += 1;
    if (!s.flowing && !carried) p.noLoop();
  };
});
