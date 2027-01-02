// The field kit: six instruments in one room. What each reads, and whether a finding holds, is in model.js.

const K = FieldKitModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const say = (text) => ($("say").textContent = text);

let seed = Number(ask.get("seed")) > 0 ? Math.floor(Number(ask.get("seed"))) % 1000000 : 1 + Math.floor(Math.random() * 999999);
let place = K.room(seed);
let at = K.order.includes(ask.get("tool")) ? ask.get("tool") : "geiger";
// One logbook per instrument: readings, the claim, the learner's own words, and the verdict once filed
let books = Object.fromEntries(K.order.map((s) => [s, { log: [], claim: null, words: "", verdict: null }]));
let last = null; // the newest reading, for the picture: { station, target, value, ..., born }
let restored = window.parent === window;
let touched = false;
let allOut = K.order.includes(ask.get("tool"));
let far = 0; // how far off the Geiger counter or microphone is held
const moves = (station) => station === "geiger" || station === "mic";
let sketch;

const label = (station, target) => (target === -1 ? K.stations[station].control : target === 99 ? "The glowing tube" : K.stations[station].suspects[target]);
const show = (station, x) => (station === "scope" ? (x.rainbow ? "every color, no gaps" : `lines at ${x.lines.slice().sort((a, b) => a - b).join(", ")} nm`) : x.value.toFixed(K.stations[station].digits));
const filed = () => K.order.filter((s) => books[s].verdict && books[s].verdict.grade !== "none");

function measure(target) {
  const book = books[at];
  const held = moves(at) && target >= 0 ? far : 0;
  const reading = { target, ...K.read(place, at, target, Math.random, held), ...(held ? { far: held } : {}) };
  book.log.push(reading);
  // Three readings for each place: a fourth pushes out the oldest one from that same place, never the control's
  const here = book.log.filter((x) => x.target === target);
  const dropped = here.length > 3;
  if (dropped) book.log.splice(book.log.indexOf(here[0]), 1);
  book.verdict = null;
  last = { station: at, ...reading, born: performance.now() };
  touched = true;
  const s = K.stations[at];
  const tail = at === "mic" ? ` The loudest pitch was ${reading.pitch} kHz.` : "";
  say(at === "scope" ? `${label(at, target)}: ${show(at, reading)}.` : `${label(at, target)}${held ? `, ${K.DISTANCES[held].name.toLowerCase()}` : ""}: ${show(at, reading)} ${s.unit}.${tail}${dropped ? " The logbook keeps three readings for each place, so the oldest one here was dropped." : ""}`);
  render();
  if (sketch) still ? sketch.redraw() : sketch.loop();
}

function fileIt() {
  const book = books[at];
  const pick = $("claim").value;
  book.claim = pick === "" ? null : Number(pick);
  book.words = $("words").value.trim().slice(0, 160);
  book.verdict = K.judge(at, book.log, book.claim);
  touched = true;
  render();
}

function table(el, head, rows) {
  el.textContent = "";
  if (!rows.length) return;
  const t = document.createElement("table");
  const tr = document.createElement("tr");
  for (const h of head) { const th = document.createElement("th"); th.scope = "col"; th.textContent = h; tr.append(th); }
  t.append(tr);
  for (const row of rows) {
    const r = document.createElement("tr");
    for (const cell of row) { const td = document.createElement("td"); td.textContent = cell; r.append(td); }
    t.append(r);
  }
  el.append(t);
}

const grade = (v) => (!v ? "not filed" : v.grade === "strong" ? "holds, and strong" : v.grade === "holds" ? "holds" : "not yet");

function render() {
  const s = K.stations[at];
  const book = books[at];
  // The instruments come out of the case one at a time: the next arrives once the one before has taken a reading
  for (const b of $("stations").children) {
    const i = K.order.indexOf(b.dataset.key);
    if (i < 0) { b.style.display = allOut ? "none" : ""; continue; }
    b.setAttribute("aria-pressed", String(b.dataset.key === at));
    b.style.display = allOut || i === 0 || b.dataset.key === at || books[K.order[i - 1]].log.length || books[b.dataset.key].log.length ? "" : "none";
  }
  $("ask").textContent = s.ask;
  // Targets: the control first, then the tube (spectroscope only), then the suspects
  const targets = $("targets");
  targets.textContent = "";
  const list = [-1, ...(at === "scope" ? [99] : []), ...s.suspects.map((_, i) => i)];
  for (const t of list) SimKit.button(targets, { label: at === "scope" && t >= 0 && t < 99 ? `${label(at, t)} lamp` : label(at, t), onClick: () => measure(t) });
  const distance = $("distance");
  const focused = document.activeElement?.dataset?.far;
  distance.textContent = "";
  distance.hidden = !moves(at);
  if (moves(at)) {
    distance.append("How close:");
    K.DISTANCES.forEach((d, i) => {
      const b = SimKit.button(distance, { label: d.name, onClick: () => { far = i; render(); say(i ? `${d.name}. Measure the same suspect again and compare.` : "Held close."); } });
      b.dataset.far = i;
      b.setAttribute("aria-pressed", String(far === i));
      if (focused === String(i)) b.focus();
    });
  }
  // The logbook: one row per place measured
  const rows = list.filter((t) => book.log.some((x) => x.target === t)).map((t) => {
    const got = book.log.filter((x) => x.target === t);
    if (at === "scope") return [label(at, t), show(at, got[0])];
    const values = got.map((x) => x.value);
    return [label(at, t), got.map((x) => `${x.value.toFixed(s.digits)}${x.pitch ? ` at ${x.pitch} kHz` : ""}${x.far ? ` (${K.DISTANCES[x.far].name.toLowerCase()})` : ""}`).join(", "), (values.reduce((a, b) => a + b, 0) / values.length).toFixed(Math.max(1, s.digits))];
  });
  table($("book"), at === "scope" ? ["Looked at", "Seen"] : ["Measured", `Readings (${s.unit})`, "Average"], rows);
  const claim = $("claim");
  claim.textContent = "";
  for (const [value, text] of [["", "choose"], ...s.suspects.map((name, i) => [String(i), name])]) {
    const o = document.createElement("option");
    o.value = value; o.textContent = text;
    claim.append(o);
  }
  claim.value = book.claim === null ? "" : String(book.claim);
  $("words").value = book.words;
  $("verdict").textContent = !book.verdict ? "" : book.verdict.grade === "none" ? `Not yet. ${book.verdict.why}` : `${book.verdict.grade === "strong" ? "Strong finding." : "The finding holds."} ${book.verdict.why}`;
  table($("file"), ["Unseen thing", "Instrument", "Finding", "Evidence"], K.order.map((key) => [K.stations[key].unseen, K.stations[key].name, books[key].verdict && books[key].verdict.grade !== "none" ? K.stations[key].suspects[books[key].claim] : "–", grade(books[key].verdict)]));
  const n = filed().length;
  if (keepButton) keepButton.textContent = n >= 5 ? "Keep this evidence file" : `Keep the file so far (${n} of 5 findings)`;
}

// The file in words, for the notebook
function summary() {
  const lines = [`Evidence file, room ${seed}. ${filed().length} of 6 findings hold.`];
  for (const key of K.order) {
    const s = K.stations[key], book = books[key];
    if (!book.log.length) continue;
    lines.push("", `${s.unseen} (${s.name}). ${s.ask}`);
    for (const t of [-1, 99, ...s.suspects.map((_, i) => i)]) {
      const got = book.log.filter((x) => x.target === t);
      if (got.length) lines.push(`  ${label(key, t)}: ${key === "scope" ? show(key, got[0]) : `${got.map((x) => `${x.value.toFixed(s.digits)}${x.pitch ? ` dB at ${x.pitch} kHz` : ""}`).join(", ")}${key === "mic" ? "" : ` ${s.unit}`}`}`);
    }
    if (book.verdict) lines.push(`  Finding: ${book.claim === null ? "none" : s.suspects[book.claim]} (${grade(book.verdict)}).`);
    if (book.words) lines.push(`  In my words: ${book.words}`);
  }
  return lines.join("\n").slice(0, 7900);
}

let keepButton = null;
function keeping() {
  if (window.parent === window) return;
  keepButton = SimKit.button($("keep"), { label: "Keep the file so far", primary: true, onClick: () => {
    if (!restored) return say("One moment: still opening your notebook.");
    const state = { seed };
    for (const key of K.order) {
      state[`b_${key}`] = K.pack(books[key].log, books[key].verdict ? books[key].claim : null);
      if (books[key].words) state[`w_${key}`] = books[key].words;
    }
    say("Keeping your evidence file…");
    window.parent.postMessage({ sim: "keep", name: "My evidence file", text: summary(), state }, location.origin);
  } });
  window.addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
    if (e.data.sim === "restore") {
      restored = true;
      const state = e.data.state;
      // Work started here before the notebook answered is the learner's newest: leave it alone
      if (touched || !state || typeof state !== "object" || !(Number(state.seed) > 0)) return;
      seed = Math.floor(Number(state.seed)) % 1000000;
      place = K.room(seed);
      for (const key of K.order) {
        const back = K.unpack(key, state[`b_${key}`]);
        books[key] = { log: back.log, claim: back.claim, words: typeof state[`w_${key}`] === "string" ? state[`w_${key}`].slice(0, 160) : "", verdict: back.claim === null ? null : K.judge(key, back.log, back.claim) };
      }
      last = null;
      render();
      allOut = true;
      render();
      say("Your evidence file is back, in the same room. Carry on where you stopped.");
      if (sketch) sketch.redraw();
    }
    if (e.data.sim === "kept") say(!e.data.ok ? "That didn't keep. Try again in a moment." : e.data.saved ? "Kept in your notebook. It opens again here, and from your notebook, still working." : e.data.why === "look" ? "You are only looking, so nothing was kept." : "Sign in to keep your evidence file in your notebook.");
  });
}

// A color for a wavelength of light in nanometers, good enough to tell red from green from violet
function hue(nm) {
  const stops = [[380, 90, 0, 140], [440, 60, 60, 255], [490, 0, 200, 255], [510, 0, 230, 90], [580, 255, 235, 0], [645, 255, 60, 0], [720, 150, 0, 0]];
  for (let i = 1; i < stops.length; i++) {
    if (nm <= stops[i][0]) {
      const [a, b] = [stops[i - 1], stops[i]];
      const f = Math.max(0, (nm - a[0]) / (b[0] - a[0]));
      return [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * f));
    }
  }
  return [150, 0, 0];
}

new p5((p) => {
  sketch = p;
  let stage, W = 960, H = 400, narrow = false;
  const words = (text, x, y, size = 15, color = Chalk.chalk, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const fresh = (station) => (last && last.station === station ? last : null);
  // How far through its short showing-off the newest reading is, 0 to 1
  const grown = () => (still || !last ? 1 : Math.min(1, (performance.now() - last.born) / 1200));
  const spots = (n) => Array.from({ length: n }, (_, i) => W * (narrow ? 0.32 + 0.27 * i : 0.3 + 0.2 * i));

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "The instrument's view of whatever it was last pointed at. The newest reading is also written under the picture, and every reading is in the logbook table.");
    for (const key of K.order) {
      const b = SimKit.button($("stations"), { label: K.stations[key].name, onClick: () => { at = key; last = null; say(`${K.stations[key].name}. Start with the control: ${K.stations[key].control.toLowerCase()}.`); render(); p.redraw(); } });
      b.dataset.key = key;
    }
    SimKit.button($("stations"), { label: "Open the whole case", onClick: () => { allOut = true; render(); } });
    // Where the picture shows the things themselves, a tap on one points the instrument at it
    const thingAt = (e) => {
      const box = canvas.elt.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W;
      const xs = at === "geiger" || at === "heat" ? spots(3) : at === "gauge" ? [0, 1, 2].map((i) => W * (narrow ? 0.66 : 0.58) + i * (narrow ? 52 : 110)) : [];
      return xs.findIndex((cx) => Math.abs(x - cx) < (at === "gauge" ? 26 : 55));
    };
    canvas.elt.addEventListener("click", (e) => { const i = thingAt(e); if (i >= 0) measure(i); });
    $("fileIt").addEventListener("click", fileIt);
    $("clear").addEventListener("click", () => { books[at] = { log: [], claim: null, words: "", verdict: null }; last = null; touched = true; say("This logbook is empty again."); render(); p.redraw(); });
    $("words").addEventListener("input", () => { books[at].words = $("words").value.slice(0, 160); touched = true; });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    keeping();
    render();
    say(`${K.stations[at].name}. Start with the control: ${K.stations[at].control.toLowerCase()}.`);
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 330 : 400;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    views[at]();
    if (grown() >= 1) p.noLoop();
  };

  const views = {
    geiger() {
      const x = spots(3), y = H * 0.42, now = fresh("geiger");
      p.stroke(Chalk.dim); p.strokeWeight(3); p.line(x[0] - 70, y + 34, x[2] + 70, y + 34);
      x.forEach((cx, i) => {
        p.noStroke(); p.fill(SimKit.fade(p, Chalk.dim, 150));
        p.beginShape(); [[-36, 30], [-44, 4], [-20, -24], [14, -30], [40, -8], [34, 30]].forEach(([a, b]) => p.vertex(cx + a * (1 + 0.08 * i), y + b)); p.endShape(p.CLOSE);
        words(`Rock ${"ABC"[i]}`, cx, y + 60, 15, Chalk.chalk, p.CENTER);
      });
      // The counter's tube sits wherever it was last pointed
      const away = !now || now.target === -1, tx = away ? 22 : x[now.target] - 62, ty = away ? 50 : y - 10;
      p.stroke(Chalk.yellow); p.strokeWeight(6); p.line(tx, ty - 30, tx + 30, ty);
      if (away) words("far from the shelf", 14, 76, 13, Chalk.dim);
      // Each count is one tick along 30 seconds
      const [left, right, base] = [40, W - 40, H - 46];
      p.stroke(Chalk.dim); p.strokeWeight(1); p.line(left, base, right, base);
      words("0 s", left, base + 18, 13, Chalk.dim); words("30 s", right, base + 18, 13, Chalk.dim, p.RIGHT);
      if (!now) return words("Point the tube somewhere to count for 30 seconds.", W / 2, 40, 16, Chalk.dim, p.CENTER);
      const ticks = K.dice(now.value * 7919 + books.geiger.log.length);
      const shown = Math.round(now.value * grown());
      p.stroke(Chalk.yellow); p.strokeWeight(narrow ? 1 : 1.5);
      for (let i = 0; i < now.value; i++) { const t = ticks(); if (t <= grown()) p.line(left + t * (right - left), base - 26, left + t * (right - left), base - 2); }
      words(`${shown} counts`, W / 2, 44, 28, Chalk.yellow, p.CENTER);
    },
    scope() {
      const [left, right] = [50, W - 50], X = (nm) => left + ((nm - 390) / 330) * (right - left);
      const strip = (y, h, reading, name) => {
        p.noStroke(); p.fill(0); p.rect(left, y, right - left, h, 4);
        words(name, left, y - 8, 14, Chalk.chalk);
        if (!reading) return words("not looked at yet", W / 2, y + h / 2 + 5, 14, "#9aa", p.CENTER);
        if (reading.rainbow) { for (let px = left; px < right; px += 2) { p.fill(...hue(390 + ((px - left) / (right - left)) * 330)); p.rect(px, y, 2, h); } return; }
        reading.lines.forEach((nm, i) => { p.fill(...hue(nm), i === 0 ? 255 : 200); p.rect(X(nm) - (i === 0 ? 2.5 : 1.5), y, i === 0 ? 5 : 3, h); });
      };
      const h = narrow ? 62 : 84, tube = books.scope.log.find((x) => x.target === 99), now = fresh("scope");
      const other = now && now.target !== 99 ? now : books.scope.log.filter((x) => x.target !== 99).slice(-1)[0];
      strip(40, h, tube, "The glowing tube");
      strip(40 + h + 62, h, other, other ? (other.target === -1 ? "Filament bulb" : `Labeled ${label("scope", other.target).toLowerCase()} lamp`) : "A lamp to compare with");
      const sy = 40 + h + 8;
      p.stroke(Chalk.dim); p.strokeWeight(1); p.line(left, sy, right, sy);
      for (let nm = 400; nm <= 700; nm += 10) { const big = nm % 50 === 0; p.stroke(Chalk.dim); p.line(X(nm), sy, X(nm), sy + (big ? 9 : 4)); if (big && (!narrow || nm % 100 === 0)) words(`${nm}`, X(nm), sy + 24, 13, Chalk.dim, p.CENTER); }
      words("nanometers", right, sy + 40, 12, Chalk.dim, p.RIGHT);
    },
    mic() {
      const [left, right, base, top] = [60, W - 30, H - 50, 40], now = fresh("mic");
      const X = (khz) => left + ((khz - 20) / 42) * (right - left), Y = (db) => base - (db / 80) * (base - top);
      p.stroke(Chalk.dim); p.strokeWeight(1); p.line(left, base, right, base); p.line(left, base, left, top);
      for (let k = 20; k <= 60; k += 10) words(`${k} kHz`, X(k), base + 20, 13, Chalk.dim, p.CENTER);
      for (let d = 0; d <= 80; d += 20) words(`${d}`, left - 8, Y(d) + 4, 13, Chalk.dim, p.RIGHT);
      words("dB", left - 8, top - 12, 13, Chalk.dim, p.RIGHT);
      if (!now) return words("Hold the microphone somewhere to listen above 20 kHz.", W / 2 + 20, H / 2, 16, Chalk.dim, p.CENTER);
      const r = K.dice(now.value * 131 + now.pitch + books.mic.log.length);
      const loud = now.value > 35;
      p.noFill(); p.stroke(Chalk.blue); p.strokeWeight(2); p.beginShape();
      for (let k = 20; k <= 62; k += 0.5) {
        const floor = 9 + 7 * r();
        const peak = loud ? now.value * Math.exp(-(((k - now.pitch) / 0.9) ** 2)) : 0;
        p.vertex(X(k), Y(Math.max(floor, peak) * (0.25 + 0.75 * grown())));
      }
      p.endShape();
      words(`${label("mic", now.target)}: loudest ${now.value} dB at ${now.pitch} kHz`, right, top + 6, 15, Chalk.yellow, p.RIGHT);
    },
    heat() {
      const x = spots(3), y = H * 0.5, s = K.stations.heat;
      const tint = (c) => { const f = Math.max(0, Math.min(1, (c - place.heat.room + 1) / 5)); return [Math.round(40 + 215 * f), Math.round(60 + 110 * f * (1 - f) * 2), Math.round(200 * (1 - f))]; };
      const seen = (t) => books.heat.log.filter((r) => r.target === t).slice(-1)[0];
      const wall = seen(-1);
      p.noStroke(); p.fill(...(wall ? tint(wall.value) : [60, 60, 60]), wall ? 110 : 60); p.rect(20, 20, W - 40, H * 0.3, 6);
      words(wall ? `the wall ${wall.value.toFixed(1)} °C` : "the wall", 34, 46, 15, Chalk.chalk);
      x.forEach((cx, i) => {
        const got = seen(i);
        p.noStroke(); p.fill(...(got ? tint(got.value) : [70, 70, 70]));
        p.rect(cx - 44, y, 88, 16, 4); p.rect(cx - 44, y - 62, 14, 62, 4); p.rect(cx - 40, y + 16, 8, 50); p.rect(cx + 32, y + 16, 8, 50);
        words(got ? `${got.value.toFixed(1)} °C` : "?", cx, y + 92, 16, got ? Chalk.yellow : Chalk.dim, p.CENTER);
        words(s.suspects[i], cx, y + 112, 14, Chalk.chalk, p.CENTER);
      });
      words("Gray: not measured yet. Blue is cooler, red is warmer.", W / 2, H - 10, 13, Chalk.dim, p.CENTER);
    },
    micro() {
      const now = fresh("micro"), R = H * 0.4, cx = W / 2, cy = H / 2;
      p.stroke(Chalk.dim); p.strokeWeight(3); p.fill(SimKit.fade(p, Chalk.blue, 40)); p.circle(cx, cy, 2 * R);
      if (!now) return words("Put a drop on the stage to look.", cx, cy + 5, 16, Chalk.dim, p.CENTER);
      const r = K.dice(now.value * 53 + books.micro.log.length * 7 + 3), t = still ? 0 : performance.now() / 1000;
      // A few still specks of grit in every drop: they don't swim, so they don't count
      for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = r() * R * 0.85; p.noStroke(); p.fill(SimKit.fade(p, Chalk.dim, 160)); p.circle(cx + d * Math.cos(a), cy + d * Math.sin(a), 4 + 4 * r()); }
      for (let i = 0; i < now.value; i++) {
        const a = r() * 6.28, d = r() * R * 0.8, wob = r() * 6.28, size = 9 + 9 * r();
        const x = cx + d * Math.cos(a) + 10 * Math.sin(t * (0.8 + r()) + wob), y = cy + d * Math.sin(a) + 8 * Math.cos(t * (0.7 + r()) + wob);
        p.noStroke(); p.fill(SimKit.fade(p, Chalk.green, 210)); p.ellipse(x, y, size * 1.7, size);
        p.stroke(Chalk.green); p.strokeWeight(1); p.line(x - size * 0.85, y, x - size * 1.5, y + 4 * Math.sin(t * 9 + wob));
      }
      words(`${label("micro", now.target)}: ${now.value} moving`, cx, H - 8, 15, Chalk.yellow, p.CENTER);
      if (!still) p.loop();
    },
    gauge() {
      const now = fresh("gauge"), cx = narrow ? W * 0.3 : W * 0.28, cy = H * 0.62, R = H * 0.42;
      const angle = (kpa) => Math.PI + ((kpa - 60) / 50) * Math.PI;
      p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(3); p.arc(cx, cy, 2 * R, 2 * R, Math.PI, 2 * Math.PI);
      for (let k = 60; k <= 110; k += 5) {
        const a = angle(k), big = k % 10 === 0;
        p.stroke(Chalk.dim); p.strokeWeight(big ? 2 : 1); p.line(cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R - (big ? 12 : 6)) * Math.cos(a), cy + (R - (big ? 12 : 6)) * Math.sin(a));
        if (big) words(`${k}`, cx + (R - 26) * Math.cos(a), cy + (R - 26) * Math.sin(a) + 5, 13, Chalk.dim, p.CENTER);
      }
      words("kPa", cx, cy - R * 0.35, 13, Chalk.dim, p.CENTER);
      const value = now ? 60 + (now.value - 60) * grown() : 60, a = angle(Math.max(60, Math.min(110, value)));
      p.stroke(Chalk.yellow); p.strokeWeight(4); p.line(cx, cy, cx + (R - 34) * Math.cos(a), cy + (R - 34) * Math.sin(a));
      p.noStroke(); p.fill(Chalk.yellow); p.circle(cx, cy, 12);
      words(now ? `${label("gauge", now.target)}: ${now.value.toFixed(1)} kPa` : "Connect the gauge to read a pressure.", cx, cy + 34, 15, now ? Chalk.yellow : Chalk.dim, p.CENTER);
      [0, 1, 2].forEach((i) => {
        const x = W * (narrow ? 0.66 : 0.58) + i * (narrow ? 52 : 110), y = H * 0.3;
        p.noFill(); p.stroke(now && now.target === i ? Chalk.yellow : Chalk.dim); p.strokeWeight(2); p.rect(x - 20, y, 40, 70, 5); p.ellipse(x, y, 40, 10);
        words(narrow ? `${i + 1}` : `Can ${i + 1}`, x, y + 92, 14, Chalk.chalk, p.CENTER);
      });
    },
  };
});
