// The Geiger counter: a source, a shield, and a tube on a bench, a running count, and a table of counts taken.
// What to expect and the luck in each count are in model.js.

const G = GeigerModel;
const $ = (id) => document.getElementById(id);
const set = { source: "none", shield: "none", cm: 5, seconds: 30, sound: false, hidden: G.mystery(), picked: [] };
const source = () => (set.source === "mystery" ? set.hidden : G.sources[set.source]);
// A count in progress: the clicks still to come, each at its moment between 0 and 1
let run = null, flashes = [], readouts, rows = [], audio;
let listening = false; // clicks at the present rate, without counting them

function click() {
  if (!set.sound) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const tone = audio.createOscillator(), gain = audio.createGain();
  tone.frequency.value = 1800; gain.gain.setValueAtTime(0.08, audio.currentTime); gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.03);
  tone.connect(gain).connect(audio.destination); tone.start(); tone.stop(audio.currentTime + 0.03);
}

function table() {
  const body = $("rows");
  body.textContent = "";
  for (const row of rows.slice(-7)) {
    const tr = document.createElement("tr");
    for (const [text, cls] of [[row.source, ""], [row.cm, "n"], [row.shield, ""], [row.seconds, "n wide"], [row.counts, "n"], [Math.round((row.counts / row.seconds) * 60), "n"]]) { const td = document.createElement("td"); td.textContent = text; td.className = cls; tr.append(td); }
    body.append(tr);
  }
}

function tell(text) {
  const last = rows[rows.length - 1];
  readouts.set("count", run ? String(run.shown) : last ? String(last.counts) : "–");
  readouts.set("minute", !run && last ? `${Math.round((last.counts / last.seconds) * 60)} a minute` : "–");
  readouts.set("luck", !run && last ? `about ${Math.round(G.scatter(last.counts))} either way` : "–");
  if (text) $("say").textContent = text;
}

function start() {
  if (run) return;
  const total = G.count(source(), set.cm, set.shield, set.seconds);
  run = { total, row: { key: set.source, source: G.sources[set.source].name, cm: set.cm, shield: G.shields[set.shield].name, seconds: set.seconds }, shown: 0, began: performance.now(), lasts: Math.min(4000, 1200 + set.seconds * 40), moments: Array.from({ length: total }, Math.random).sort((x, y) => x - y) };
  tell(`Counting for ${set.seconds} seconds, played fast. The count belongs to the settings as they were when you pressed Count.`);
}

function finish() {
  const { key, ...row0 } = run.row;
  rows.push({ ...row0, counts: run.total });
  run = null;
  table();
  const same = rows.filter((row) => row.source === "Nothing" && row.seconds === row0.seconds);
  tell(key === "none"
    ? `That is the room alone. Count it again: it will not come out the same. ${same.length >= 2 ? `Your ${same.length} counts of the empty room for ${row0.seconds} s run from ${Math.min(...same.map((r) => r.counts))} to ${Math.max(...same.map((r) => r.counts))}.` : ""}`
    : same.length ? `The empty room gave about ${Math.round(same.reduce((sum, r) => sum + r.counts, 0) / same.length)} in the same time. Only what stands clear of that came from the source.` : "You have no count of the empty room for this length of time yet, so you can't say how much of this came from the source.");
}

new p5((p) => {
  let stage, W = 960, H = 250, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A bench seen from the side: a source on the left, a ruler, a sheet that can stand in the way, and the counter's tube on the right. Each click shows as a flash on the tube. The counts are in the readings and the table below.");
    const choose = (label, options, key, after) => {
      const wrap = document.createElement("label"), select = document.createElement("select");
      wrap.append(label, select);
      for (const [value, thing] of Object.entries(options)) { const option = document.createElement("option"); option.value = value; option.textContent = thing.name; option.selected = value === set[key]; select.append(option); }
      select.addEventListener("change", () => { set[key] = select.value; if (after) after(); });
      $("pick").append(wrap);
    };
    choose("Source", G.sources, "source", () => tell(set.source === "mystery" ? "A sealed box. Use distance and shields to find out which kinds of radiation it gives out." : set.source === "banana" ? "Bananas hold potassium, and a tiny part of all potassium is radioactive. See whether the counter can tell." : ""));
    choose("In the way", G.shields, "shield");
    readouts = SimKit.readouts($("readouts"), { count: "Count", minute: "That is", luck: "Luck in a count this size" });
    const controls = $("controls");
    const distance = SimKit.slider(controls, { label: "Distance to the tube", min: 2, max: 40, step: 1, value: set.cm, unit: "cm", digits: 0, onChange: (v) => (set.cm = v) });
    SimKit.slider(controls, { label: "Count for", min: 10, max: 100, step: 10, value: set.seconds, unit: "s", digits: 0, onChange: (v) => (set.seconds = v) });
    SimKit.checkbox(controls, { label: "Clicks you can hear", onChange: (on) => (set.sound = on) });
    SimKit.checkbox(controls, { label: "Keep listening as things move", onChange: (on) => (listening = on) });
    // Carry the tube along the bench
    const el = canvas.elt;
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const bench = () => { const base = H - (narrow ? 58 : 62), left = narrow ? 44 : 90; return { base, left, S: (W - left - (narrow ? 130 : 220)) / 40 }; };
    const grabbed = (e) => {
      const [x, y] = at_(e), b = bench(), tube = b.left + set.cm * b.S;
      return x > tube - 12 && x < tube + (narrow ? 96 : 132) && y > b.base - 70 && y < b.base + 20 ? x - tube : null;
    };
    const move = (e) => {
      const b = bench(), cm = Math.max(2, Math.min(40, Math.round((at_(e)[0] - held - b.left) / b.S)));
      distance.set(cm);
      set.cm = cm;
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });

    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    SimKit.button(buttons, { label: "Count", primary: true, onClick: start });
    SimKit.button(buttons, { label: "Clear the table", onClick: () => { rows = []; table(); tell("The table is empty."); } });
    for (const kind of ["alpha", "beta", "gamma"]) SimKit.checkbox($("kinds"), { label: kind[0].toUpperCase() + kind.slice(1), onChange: (on) => { set.picked = on ? [...set.picked, kind] : set.picked.filter((k) => k !== kind); } });
    SimKit.button($("judge"), { label: "Check my answer", primary: true, onClick: () => { $("verdict").textContent = G.judge(set.hidden, set.picked).why; } });
    SimKit.button($("judge"), { label: "New mystery source", onClick: () => { set.hidden = G.mystery(); $("verdict").textContent = "A new sealed box is on the bench."; } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    tell("Nothing on the bench yet. Press Count to hear what the room alone gives.");
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 230 : 250;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    if (run) {
      const done = Math.min(1, (performance.now() - run.began) / run.lasts);
      let fresh = 0;
      while (run.shown < run.total && run.moments[run.shown] <= done) { run.shown += 1; fresh += 1; }
      if (fresh) { flashes.push({ born: p.frameCount, y: Math.random() }); if (flashes.length > 40) flashes.shift(); click(); }
      if (done >= 1) finish(); else tell();
    } else if (listening) {
      // One frame's share of a second's counts, with the luck left in
      if (Math.random() < G.count(source(), set.cm, set.shield, 10) / 600) { flashes.push({ born: p.frameCount, y: Math.random() }); if (flashes.length > 40) flashes.shift(); click(); }
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 17 : 14, base = H - (narrow ? 58 : 62), left = narrow ? 44 : 90, S = (W - left - (narrow ? 130 : 220)) / 40, X = (cm) => left + cm * S;
    // The bench and its ruler, with the tube's window at the distance chosen
    p.stroke(Chalk.dim); p.strokeWeight(2); p.line(10, base, W - 10, base);
    for (let cm = 0; cm <= 40; cm += 5) { p.strokeWeight(1); p.line(X(cm), base, X(cm), base + (cm % 10 ? 5 : 9)); if (cm % 10 === 0) words(`${cm}`, X(cm), base + 12 + size, size, Chalk.dim, p.CENTER); }
    words("cm", X(40) + 16, base + 12 + size, size, Chalk.dim);
    // The source
    const s = source(), any = s.alpha + s.beta + s.gamma > 0;
    if (set.source !== "none") { p.stroke(Chalk.chalk); p.strokeWeight(2); p.fill(set.source === "banana" ? Chalk.yellow : set.source === "mystery" ? Chalk.dim : Chalk.green); p.rect(X(0) - 26, base - 42, 26, 40, 5); words(G.sources[set.source].name, X(0) - 30, base - 52, size, Chalk.chalk); }
    // Radiation on its way while counting: faint dashes, stopped where the shield or the air stops them
    if (run && any) {
      const sh = G.shields[set.shield], at = X(set.cm / 2);
      p.drawingContext.setLineDash([3, 9]); p.drawingContext.lineDashOffset = -p.frameCount * 2;
      // The mystery source gets one plain dash as far as the shield, so the drawing doesn't give its answer away
      if (set.source === "mystery") { p.stroke(Chalk.dim); p.strokeWeight(2); p.line(X(0), base - 22, set.shield === "none" ? X(set.cm) : at, base - 22); }
      else for (const [kind, color, y] of [["alpha", Chalk.pink, base - 32], ["beta", Chalk.blue, base - 22], ["gamma", Chalk.yellow, base - 12]]) {
        if (!s[kind]) continue;
        const end = sh[kind] === 0 ? at : kind === "alpha" && set.cm > G.alphaReach ? X(G.alphaReach) : X(set.cm);
        p.stroke(color); p.strokeWeight(2); p.line(X(0), y, Math.min(end, X(set.cm)), y);
      }
      p.drawingContext.setLineDash([]);
    }
    // The shield, halfway along
    if (set.shield !== "none") { const thick = { paper: 2, aluminum: 5, lead1: 9, lead2: 15, lead4: 26 }[set.shield]; p.noStroke(); p.fill(set.shield === "paper" ? Chalk.chalk : Chalk.dim); p.rect(X(set.cm / 2) - thick / 2, base - 70, thick, 70); words(G.shields[set.shield].name, X(set.cm / 2), base - 78, size, Chalk.chalk, p.CENTER); }
    // The tube
    p.stroke(Chalk.chalk); p.strokeWeight(2); p.fill(SimKit.fade(p, Chalk.blue, 60)); p.rect(X(set.cm), base - 44, narrow ? 84 : 120, 40, 8);
    words("tube", X(set.cm) + (narrow ? 42 : 60), base - 18, size, Chalk.chalk, p.CENTER);
    for (const f of flashes) { const age = p.frameCount - f.born; if (age < 14) { p.noStroke(); p.fill(SimKit.fade(p, Chalk.yellow, 255 - age * 18)); p.circle(X(set.cm) + 14 + f.y * (narrow ? 56 : 92), base - 24, 12); } }
    words(run ? `${run.shown}` : rows.length ? `${rows[rows.length - 1].counts}` : "0", W - 16, 40, narrow ? 34 : 38, Chalk.yellow, p.RIGHT);
    words(run ? "counting" : "last count", W - 16, 40 + size + 6, size, Chalk.dim, p.RIGHT);
  };
});
