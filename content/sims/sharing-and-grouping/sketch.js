// Sharing and grouping: the two meanings of division, and long division by chunks.
//
// Share   24 ÷ 4 asks: deal 24 fairly onto 4 plates. How many on each plate?
// Group   24 ÷ 4 asks: make groups of 4 from 24. How many groups?
// Chunks  Long division takes groups away in big easy chunks (100 groups, 10 groups, 1 group)
//         and adds the chunks up. It is the same question as Group, asked about a big number.
// In every mode:   total = (number of groups) × (size of a group) + what is left over
// Open with ?mode=group or ?mode=chunks to start there.

const MODES = { share: "Share", group: "Group", chunks: "Chunks" };
const HINTS = {
  share: "Deal the counters onto the plates, one round at a time. Each plate must get the same number.",
  group: "Scoop the counters into groups of the same size until there are too few for another group.",
  chunks: "Take away many groups at once. Any chunk that fits is allowed: the answer comes out the same.",
};
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "share";
let total, parts, big, by; // sliders
let done = 0; // rounds dealt, or groups made
let taken = []; // chunks: how many groups each chunk took
let readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {}, panels = {};
  const say = (text) => (document.getElementById("say").textContent = text);

  const restart = () => { done = 0; taken = []; say(""); refresh(); };

  // How far the dealing can go, and what would be left
  const limit = () => Math.floor(total.value() / parts.value());
  const groupsTaken = () => taken.reduce((a, b) => a + b, 0);
  const left = () => (mode === "chunks" ? big.value() - groupsTaken() * by.value() : total.value() - done * parts.value());

  function take(n) {
    const d = by.value();
    if (n * d > left()) return say(`Too big: ${n} groups of ${d} is ${n * d}, and only ${left()} are left.`);
    taken.push(n);
    say(left() < d ? `Finished. ${big.value()} ÷ ${d} = ${groupsTaken()}${left() ? ` remainder ${left()}` : ""}.` : "");
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();

    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; restart(); } });
    }
    const controls = document.getElementById("controls"), buttons = document.getElementById("buttons");
    const row = (...keys) => { const div = document.createElement("div"); div.className = "buttons"; buttons.before(div); keys.forEach((k) => (panels[k] = div)); return div; };

    total = SimKit.slider(controls, { label: "Counters", min: 1, max: 60, step: 1, value: 23, digits: 0, onChange: restart });
    parts = SimKit.slider(controls, { label: "Plates", min: 1, max: 12, step: 1, value: 4, digits: 0, onChange: restart });
    big = SimKit.slider(controls, { label: "Number to divide", min: 20, max: 999, step: 1, value: 868, digits: 0, onChange: restart });
    by = SimKit.slider(controls, { label: "Size of one group", min: 2, max: 12, step: 1, value: 7, digits: 0, onChange: restart });

    const small = row("share", "group");
    SimKit.button(small, { label: "One step", primary: true, onClick: () => {
      if (done < limit()) done++;
      else say(left() ? `Stop: ${left()} left, too few to go round again.` : "Nothing is left.");
      refresh();
    } });
    SimKit.button(small, { label: "All the way", onClick: () => { done = limit(); refresh(); } });
    const chunk = row("chunks");
    SimKit.button(chunk, { label: "Take 100 groups", onClick: () => take(100) });
    SimKit.button(chunk, { label: "Take 10 groups", onClick: () => take(10) });
    SimKit.button(chunk, { label: "Take 1 group", onClick: () => take(1) });
    SimKit.button(chunk, { label: "Undo", onClick: () => { taken.pop(); say(""); refresh(); } });
    SimKit.button(buttons, { label: "Start over", onClick: restart });

    readouts = SimKit.readouts(document.getElementById("readouts"), { sum: "Division", check: "Check" });
    refresh();
  };

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = HINTS[mode];
    const chunks = mode === "chunks";
    panels.share.hidden = chunks;
    panels.chunks.hidden = !chunks;
    total.input.closest("label").hidden = parts.input.closest("label").hidden = chunks;
    big.input.closest("label").hidden = by.input.closest("label").hidden = !chunks;
    parts.input.closest("label").querySelector(".row span").textContent = mode === "group" ? "Size of one group" : "Plates";

    const [n, d] = chunks ? [big.value(), by.value()] : [total.value(), parts.value()];
    const q = chunks ? groupsTaken() : done, r = left();
    const finished = r < d;
    readouts.set("sum", `${n} ÷ ${d} = ${finished ? `${q}${r ? ` remainder ${r}` : ""}` : "?"}`);
    readouts.set("check", `${d} × ${q} + ${r} = ${d * q + r}`);
    fit();
    p.redraw();
  }

  function fit() {
    const narrow = (stage.clientWidth || 800) < 600;
    SimKit.fit(p, stage, mode === "chunks" ? (narrow ? 0.85 : 2.8) : narrow ? 0.95 : 1.9);
  }
  p.windowResized = () => { fit(); p.redraw(); };

  // Counters laid out in rows inside a box
  function counters(count, x, y, w, size, color) {
    const across = Math.max(1, Math.floor(w / size));
    p.noStroke(); p.fill(color);
    for (let i = 0; i < count; i++) p.circle(x + (i % across + 0.5) * size, y + (Math.floor(i / across) + 0.5) * size, size * 0.78);
    return Math.ceil(count / across) * size;
  }

  function drawSmall() {
    const n = total.value(), d = parts.value(), r = left();
    const sharing = mode === "share";
    // Sharing shows d plates filling up; grouping shows the groups made so far
    const boxes = sharing ? d : done;
    const inEach = sharing ? done : d;
    const m = 14, top = p.height * 0.36;
    const size = Math.min(22, (p.width - 2 * m) / 20);

    p.fill(Chalk.dim); p.noStroke(); p.textSize(14); p.textAlign(p.LEFT, p.TOP);
    p.text(r === n ? `${n} counters` : done >= limit() ? `Left over: ${r}` : `Not yet ${sharing ? "dealt" : "grouped"}: ${r}`, m, 8);
    counters(r, m, 30, p.width - 2 * m, size, done >= limit() && r ? Chalk.pink : Chalk.yellow);

    const across = Math.min(Math.max(boxes, 1), p.width < 600 ? 4 : 6);
    const rows = Math.ceil(Math.max(boxes, 1) / across);
    const bw = (p.width - 2 * m) / across, bh = (p.height - top - m) / Math.max(rows, 2);
    for (let i = 0; i < boxes; i++) {
      const x = m + (i % across) * bw, y = top + Math.floor(i / across) * bh;
      p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.fill(SimKit.fade(p, Chalk.blue, 30));
      p.rect(x + 4, y + 4, bw - 8, bh - 8, sharing ? 40 : 8);
      const s = Math.min(size, (bw - 24) / 4, (bh - 24) / Math.ceil(inEach / 4 || 1));
      counters(inEach, x + (bw - Math.min(inEach, 4) * s) / 2, y + (bh - Math.ceil(inEach / 4) * s) / 2, 4 * s + 1, s, Chalk.blue);
    }
    if (!boxes) {
      p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.CENTER, p.CENTER);
      p.text("No groups yet. Press One step.", p.width / 2, top + (p.height - top) / 2);
    }
  }

  function drawChunks() {
    const n = big.value(), d = by.value(), q = groupsTaken(), r = left();
    const wide = p.width >= 600;
    const m = 16, colW = wide ? 190 : p.width - 2 * m;
    // The bar: its whole area is the number. One side is the group size, so the other side is the answer.
    const bx = m + 34, bw = (wide ? p.width - colW - 2 * m : p.width - m) - bx - 8, by0 = 46, bh = wide ? p.height * 0.5 : p.height * 0.2;
    const full = n / d; // the bar's length in groups, if it could all be used
    p.noStroke(); p.fill(Chalk.dim); p.textSize(13); p.textAlign(p.LEFT, p.TOP);
    p.text(`A strip ${d} high holding ${n} squares. How long is it?`, m, 12);
    p.textAlign(p.RIGHT, p.CENTER); p.text(`${d}`, bx - 8, by0 + bh / 2);
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.fill(SimKit.fade(p, Chalk.yellow, 40));
    p.rect(bx, by0, bw, bh, 3);
    let x = bx;
    const colors = [Chalk.blue, Chalk.green, Chalk.pink];
    taken.forEach((groups, i) => {
      const w = (groups / full) * bw;
      p.stroke(Chalk.chalk); p.strokeWeight(1); p.fill(SimKit.fade(p, colors[i % 3], 150));
      p.rect(x, by0, w, bh);
      if (w > 26) {
        p.noStroke(); p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
        p.text(`${groups * d}`, x + w / 2, by0 + bh / 2);
        p.fill(Chalk.dim); p.textSize(12); p.text(`${groups}`, x + w / 2, by0 + bh + 12);
      }
      x += w;
    });
    p.noStroke(); p.fill(Chalk.yellow); p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
    if (bx + bw - x > 60) p.text(`${r} left`, (x + bx + bw) / 2, by0 + bh / 2);
    p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.TOP); p.textSize(14);
    p.text(`Length so far: ${taken.length ? taken.join(" + ") + " = " : ""}${q} groups`, m, by0 + bh + 26);

    // The same work written as a column of subtractions
    const cx = wide ? p.width - m - colW : m, cy = wide ? 12 : by0 + bh + 58;
    // The lines keep a readable size. When the chunks no longer fit, the early ones fold into one line
    const line = 20, room = Math.max(1, Math.floor((p.height - cy - 8) / (2 * line)) - 1), folded = Math.max(0, taken.length - room);
    p.textSize(14);
    let rest = n - taken.slice(0, folded).reduce((sum, groups) => sum + groups * d, 0), y = cy;
    const num = (text, yy, color) => { p.fill(color); p.textAlign(p.RIGHT, p.TOP); p.text(text, cx + 70, yy); };
    num(`${rest}`, y, Chalk.chalk);
    if (folded) { p.fill(Chalk.dim); p.textAlign(p.LEFT, p.TOP); p.text(`after ${folded} chunk${folded > 1 ? "s" : ""}`, cx + 84, y); }
    taken.slice(folded).forEach((groups) => {
      y += line;
      num(`− ${groups * d}`, y, Chalk.dim);
      p.fill(Chalk.dim); p.textAlign(p.LEFT, p.TOP); p.text(`${groups} × ${d}`, cx + 84, y);
      y += line;
      p.stroke(Chalk.dim); p.strokeWeight(1); p.line(cx + 14, y - 2, cx + 72, y - 2); p.noStroke();
      rest -= groups * d;
      num(`${rest}`, y, rest < d ? Chalk.yellow : Chalk.chalk);
    });
  }

  p.draw = () => {
    p.background(Chalk.board);
    if (mode === "chunks") drawChunks(); else drawSmall();
  };
});
