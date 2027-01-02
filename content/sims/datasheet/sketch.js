// datasheet/sketch.js - Shows a datasheet page by page, with a chip to tap and a timing diagram to try.
//
// sheet.js holds the two sheets and the sums. This file lays out the pages and draws two pictures:
// the chip seen from above with its numbered pins, and a timing diagram that follows the sliders.
// The page address picks what a lesson opens:
//   ?part=register|counter   &view=pins|does|limits|timing   &try=one|two   &volts=2|4.5|6
//
// Reading the timing diagram:
//   two level lines     a signal that is steady (at 0 or at 1, it does not matter which)
//   a crossed patch     a signal that is changing, or may be
//   a green band        the stretch where the sheet needs the signal steady, and it is
//   a pink band         the same stretch, when the signal is not steady all through it

const asked = new URLSearchParams(location.search);
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
let part = pick(asked.get("part"), Object.keys(Sheet.SHEETS), "register");
let view = pick(asked.get("view"), ["pins", "does", "limits", "timing"], "pins");
let trial = pick(asked.get("try"), ["one", "two"], "one");
let volts = Number(pick(asked.get("volts"), ["2", "4.5", "6"], "4.5"));
let pin = 1; // the chosen pin on the chip drawing
let before, after, period; // the sliders' values, in ns
let readouts, redraw = () => {}, resize = () => {};
const groups = {};

const W = 540;
const WIDEST = 620;
const VIEWS = { pins: "Pins", does: "What it does", limits: "Limits", timing: "Timing" };
const sheet = () => Sheet.SHEETS[part];
const heightOf = () => (view === "pins" ? 70 + (sheet().pins.length / 2) * 30 : view === "timing" ? 300 : 10);
const named = (p) => (p.bar ? `<span class="bar">${p.name}</span>` : p.name);
const el = (id) => document.getElementById(id);

// The written page for the chosen view. Tables are real tables, so a screen reader can walk them.
function page() {
  const s = sheet();
  if (view === "pins") {
    return `<table><caption>Pin list. The chip is drawn below as seen from above: pin 1 is beside the notch, and the numbers run down the left side and back up the right.</caption><thead><tr><th class="num">Pin</th><th>Name</th><th>What it is</th></tr></thead><tbody>${s.pins.map((p) => `<tr><td class="num${p.n === pin ? " on" : ""}">${p.n}</td><td${p.n === pin ? ' class="on"' : ""}>${named(p)}</td><td${p.n === pin ? ' class="on"' : ""}>${p.does}</td></tr>`).join("")}</tbody></table>`;
  }
  if (view === "does") {
    const bars = s.pins.filter((p) => p.bar).map((p) => p.name);
    return `<table><caption>Function table: what the outputs do for each setting of the inputs.</caption><thead><tr>${s.table.head.map((h) => `<th>${bars.includes(h) ? `<span class="bar">${h}</span>` : h}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>${s.table.notes.map((note) => `<p>${note}</p>`).join("")}`;
  }
  if (view === "limits") {
    return `<table><caption>Limits: the conditions the maker's promises depend on.</caption><tbody>${s.limits.map(([name, value]) => `<tr><td>${name}</td><td class="num">${value}</td></tr>`).join("")}</tbody></table><p>Real parts of this kind are sold as the ${s.family} family. Their sheets are laid out like this one, with one column per voltage and per temperature.</p>`;
  }
  const col = Sheet.VOLTS.indexOf(volts);
  const cell = (n, i) => `<td class="num${i === col ? " on" : ""}">${n}</td>`;
  return `<table><caption>Timing, in nanoseconds (ns). One column for each supply voltage.</caption><thead><tr><th>What</th><th></th>${Sheet.VOLTS.map((v) => `<th class="num">${v} V</th>`).join("")}</tr></thead><tbody>${s.timing.map((row) => `<tr><td>${row.name}</td><td>${row.side}</td>${row.ns.map(cell).join("")}</tr>`).join("")}<tr><td>Fastest clock for this part alone, in MHz</td><td>at least</td>${s.fastest.map(cell).join("")}</tr></tbody></table>`;
}

// The sliders for the timing page, rebuilt when the part, the voltage or the experiment changes, because their ranges follow the sheet
function sliders() {
  const holder = el("sliders");
  holder.textContent = "";
  const setup = Sheet.time(part, "setup", volts);
  const hold = Sheet.time(part, "hold", volts);
  const delay = Sheet.time(part, "delay", volts);
  if (trial === "one") {
    before = setup * 2;
    after = Math.max(hold * 2, 10);
    SimKit.slider(holder, { label: "D settles this long before the clock rise", min: 0, max: setup * 2, step: 1, value: before, unit: "ns", digits: 0, onChange: (v) => { before = v; refresh(); } });
    SimKit.slider(holder, { label: "D changes again this long after it", min: 0, max: Math.max(hold * 3, 15), step: 1, value: after, unit: "ns", digits: 0, onChange: (v) => { after = v; refresh(); } });
  } else {
    const needs = delay + setup;
    period = Math.round(needs * 1.5);
    SimKit.slider(holder, { label: "Time between clock rises", min: Math.round(needs / 2), max: needs * 2, step: 1, value: period, unit: "ns", digits: 0, onChange: (v) => { period = v; refresh(); } });
  }
}

function refresh() {
  if (!readouts) return;
  const s = sheet();
  if (view === "pins") {
    const p = s.pins[pin - 1];
    readouts.set("now", `Pin ${p.n} is ${p.name}${p.bar ? " (written with a bar, so it acts at 0)" : ""}: ${p.does}.`);
  } else if (view === "does") readouts.set("now", `${s.table.rows.length} rows cover every setting of the inputs. Find the row that matches, then read across to Q.`);
  else if (view === "limits") readouts.set("now", "Outside these limits the maker promises nothing, and past the never-exceed line the part may be damaged.");
  else if (trial === "one") readouts.set("now", Sheet.caught(part, volts, before, after).words);
  else { const c = Sheet.chain(part, volts, period); readouts.set("now", `${c.words} That clock is ${Sheet.rate(period)}; the fastest that works is ${Sheet.rate(c.needs)}.`); }
  if (view === "pins") el("page").innerHTML = page();
  redraw();
}
function show() {
  const s = sheet();
  el("about").textContent = `${s.title}. ${s.about}`;
  el("page").innerHTML = page();
  for (const [name, buttons] of Object.entries(groups)) buttons.forEach(([value, b]) => b.setAttribute("aria-pressed", String(value === { parts: part, views: view, volts, tries: trial }[name])));
  for (const id of ["volts", "tries", "sliders"]) el(id).hidden = view !== "timing";
  el("steps").hidden = view !== "pins";
  el("stage").hidden = view === "does" || view === "limits";
  if (view === "timing") sliders();
  pin = Math.min(pin, s.pins.length);
  resize();
  refresh();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p); // bright keeps words readable in its own frame
    const w = Math.min(stage.clientWidth || el("page").clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * heightOf()) / W));
    p.redraw();
  };
  resize = fit;
  redraw = () => p.redraw();
  const group = (id, entries, onPick) => (groups[id] = entries.map(([value, label]) => [value, SimKit.button(el(id), { label, onClick: () => { onPick(value); show(); } })]));
  p.setup = () => {
    stage = el("stage");
    p.createCanvas(W, heightOf()).parent(stage);
    p.textFont("Helvetica");
    p.noLoop();
    group("parts", Object.entries(Sheet.SHEETS).map(([key, s]) => [key, s.short]), (v) => (part = v));
    group("views", Object.entries(VIEWS), (v) => (view = v));
    group("volts", Sheet.VOLTS.map((v) => [v, `Supply ${v} V`]), (v) => (volts = v));
    group("tries", [["one", "One part: when must D arrive?"], ["two", "Two parts: how fast can the clock tick?"]], (v) => (trial = v));
    const steps = el("steps");
    const step = (by) => { pin = ((pin - 1 + by + sheet().pins.length) % sheet().pins.length) + 1; refresh(); };
    SimKit.button(steps, { label: "Previous pin", onClick: () => step(-1) });
    SimKit.button(steps, { label: "Next pin", onClick: () => step(1) });
    readouts = SimKit.readouts(el("readouts"), { now: "Reading the sheet" });
    // On the one-part timing drawing, the two places where D changes can be pulled along with a finger
    let edge = null;
    const timeAt = (e) => {
      const box = stage.querySelector("canvas").getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W, y = ((e.clientY - box.top) / box.width) * W;
      const c = Sheet.caught(part, volts, before, after);
      const start = -c.setup * 2.3, end = Math.max(c.delay * 1.25, c.hold * 4, 20);
      return { y, t: start + ((x - LEFTX) / (W - 16 - LEFTX)) * (end - start) };
    };
    const onD = (e) => view === "timing" && trial === "one" && Math.abs(timeAt(e).y - 150) < 40;
    const pull = (e) => {
      const input = el("sliders").querySelectorAll("input[type=range]")[edge];
      const t = timeAt(e).t;
      input.value = Math.round(edge ? t : -t);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    stage.addEventListener("pointerdown", (e) => {
      if (!onD(e)) return;
      edge = timeAt(e).t < (after - before) / 2 ? 0 : 1;
      stage.setPointerCapture(e.pointerId);
      pull(e);
    });
    stage.addEventListener("pointermove", (e) => edge !== null && pull(e));
    for (const name of ["pointerup", "pointercancel"]) stage.addEventListener(name, () => (edge = null));
    stage.addEventListener("touchstart", (e) => onD(e.touches[0]) && e.preventDefault(), { passive: false });
    stage.addEventListener("touchmove", (e) => edge !== null && e.preventDefault(), { passive: false });
    // A tap on a pin of the drawing chooses it
    stage.addEventListener("pointerdown", (event) => {
      if (view !== "pins") return;
      const box = stage.querySelector("canvas").getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * W;
      const y = ((event.clientY - box.top) / box.width) * W;
      const half = sheet().pins.length / 2;
      const row = Math.round((y - 62) / 30);
      if (row < 0 || row >= half) return;
      pin = x < W / 2 ? row + 1 : sheet().pins.length - row;
      refresh();
    });
    show();
  };
  p.windowResized = fit;

  // A name with a bar over it, the way a sheet marks a pin that acts at 0
  const label = (text, x, y, bar) => {
    p.text(text, x, y);
    if (!bar) return;
    const wide = p.textWidth(text);
    const { horizontal } = p.textAlign();
    const left = horizontal === p.RIGHT ? x - wide : horizontal === p.CENTER ? x - wide / 2 : x;
    p.push();
    p.stroke(p.drawingContext.fillStyle);
    p.strokeWeight(1.5);
    p.line(left, y - p.textSize() * 0.62, left + wide, y - p.textSize() * 0.62);
    p.pop();
  };

  // The chip from above: a notch at the top, pin 1 beside it, numbers down the left and back up the right
  function chip() {
    const pins = sheet().pins;
    const half = pins.length / 2;
    const [left, right, top] = [180, 360, 34];
    const bottom = top + half * 30 + 26;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(SimKit.fade(p, Chalk.chalk, 18));
    p.rect(left, top, right - left, bottom - top, 10);
    p.noFill();
    p.arc(W / 2, top, 34, 34, 0, p.PI);
    pins.forEach((q) => {
      const onLeft = q.n <= half;
      const y = 62 + (onLeft ? q.n - 1 : pins.length - q.n) * 30;
      const chosen = q.n === pin;
      p.stroke(chosen ? Chalk.yellow : Chalk.chalk);
      p.strokeWeight(chosen ? 4 : 2.5);
      p.line(onLeft ? left - 26 : right, y, onLeft ? left : right + 26, y);
      p.noStroke();
      p.fill(chosen ? Chalk.yellow : Chalk.dim);
      p.textSize(17);
      p.textAlign(onLeft ? p.LEFT : p.RIGHT, p.CENTER);
      p.text(q.n, onLeft ? left + 10 : right - 10, y + 1);
      p.fill(chosen ? Chalk.yellow : Chalk.chalk);
      p.textSize(19);
      p.textAlign(onLeft ? p.RIGHT : p.LEFT, p.CENTER);
      label(q.name, onLeft ? left - 36 : right + 36, y + 1, q.bar);
    });
  }

  // Timing pieces: a steady stretch, a changing stretch, a band, and a row's name
  const LEFTX = 70;
  const steady = (x1, x2, y) => { if (x2 <= x1) return; p.stroke(Chalk.chalk); p.strokeWeight(2.5); p.line(x1, y - 12, x2, y - 12); p.line(x1, y + 12, x2, y + 12); };
  const changing = (x1, x2, y) => {
    if (x2 <= x1) return;
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.chalk, 50));
    p.rect(x1, y - 12, x2 - x1, 24);
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    for (let x = x1; x < x2; x += 12) { const to = Math.min(x + 12, x2); p.line(x, y - 12, to, y + 12); p.line(x, y + 12, to, y - 12); }
  };
  const band = (x1, x2, top, bottom, ok, words) => {
    p.noStroke();
    p.fill(SimKit.fade(p, ok ? Chalk.green : Chalk.pink, 70));
    p.rect(x1, top, Math.max(x2 - x1, 3), bottom - top, 4);
    p.fill(ok ? Chalk.green : Chalk.pink);
    p.textSize(16);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text(words, (x1 + x2) / 2, top - 3);
  };
  const rowName = (text, y) => { p.noStroke(); p.fill(Chalk.chalk); p.textSize(19); p.textAlign(p.RIGHT, p.CENTER); p.text(text, LEFTX - 12, y); };
  const clock = (rises, x1, x2, y, xOf, width) => {
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    let x = x1;
    rises.forEach((t) => { const up = xOf(t); const down = Math.min(up + width, x2); p.line(x, y + 12, up, y + 12); p.line(up, y + 12, up, y - 12); p.line(up, y - 12, down, y - 12); if (down < x2) p.line(down, y - 12, down, y + 12); x = down; });
    if (x < x2) p.line(x, y + 12, x2, y + 12);
  };
  const mark = (t, xOf, y, words) => { p.stroke(Chalk.dim); p.strokeWeight(1); p.line(xOf(t), 40, xOf(t), y - 14); p.noStroke(); p.fill(Chalk.dim); p.textSize(16); p.textAlign(p.CENTER, p.TOP); p.text(words, xOf(t), y - 10); };

  function timing() {
    const right = W - 16;
    const [rowClock, rowD, rowQ, foot] = [70, 150, 225, 282];
    if (trial === "one") {
      const c = Sheet.caught(part, volts, before, after);
      const from = -c.setup * 2.3;
      const to = Math.max(c.delay * 1.25, c.hold * 4, 20);
      const xOf = (t) => LEFTX + ((t - from) / (to - from)) * (right - LEFTX);
      band(xOf(-c.setup), xOf(c.hold), rowD - 22, rowD + 22, c.ok, "D must hold still here");
      rowName("CLK", rowClock);
      clock([0], LEFTX, right, rowClock, xOf, right);
      rowName("D", rowD);
      changing(LEFTX, xOf(-before), rowD);
      steady(xOf(-before), Math.min(xOf(after), right), rowD);
      changing(xOf(after), right, rowD);
      rowName("Q", rowQ);
      steady(LEFTX, xOf(0), rowQ);
      changing(xOf(0), xOf(c.delay), rowQ);
      steady(xOf(c.delay), right, rowQ);
      mark(-c.setup, xOf, foot, `−${c.setup}`);
      mark(0, xOf, foot, "0");
      mark(c.delay, xOf, foot, `${c.delay} ns`);
    } else {
      const c = Sheet.chain(part, volts, period);
      const from = -c.needs * 0.12;
      const to = c.needs * 2.15;
      const xOf = (t) => LEFTX + ((t - from) / (to - from)) * (right - LEFTX);
      band(xOf(period - c.setup), xOf(period), rowQ - 22, rowQ + 22, c.ok, "the next part needs Q still");
      rowName("CLK", rowClock);
      clock([0, period], LEFTX, right, rowClock, xOf, (xOf(period) - xOf(0)) / 2);
      rowName("Q", rowQ);
      steady(LEFTX, xOf(0), rowQ);
      changing(xOf(0), xOf(c.delay), rowQ);
      steady(xOf(c.delay), right, rowQ);
      p.noStroke();
      p.fill(Chalk.dim);
      p.textSize(16);
      p.textAlign(p.CENTER, p.CENTER);
      p.text("the first part's Q is the next part's D", (LEFTX + right) / 2, rowD);
      mark(0, xOf, foot, "0");
      mark(c.delay, xOf, foot, `${c.delay}`);
      mark(period, xOf, foot, `${period} ns`);
    }
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "pins") chip();
    else if (view === "timing") timing();
    p.pop();
  };
});
