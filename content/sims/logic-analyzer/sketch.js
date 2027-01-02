// logic-analyzer/sketch.js - Draws a capture of the small computer as rows against time, and lets you hunt a fault in it.
//
// rules.js makes the captures and judges the answer. This file draws them and handles buttons, taps and keys.
// The page address picks the machine a lesson opens:
//   ?case=healthy|byte|wire|fight|late
//
// Reading the picture:
//   each column is one tick of the clock, numbered along the top
//   a line drawn high and yellow is a control line that was 1 at that tick
//   the bus row shows the byte the eight bus wires carried, as a number; "--" is an empty bus, "??" two senders at once
//   the lit column is the marker; a faded column is one the analyzer did not look at

const asked = new URLSearchParams(location.search);
const keys = Object.keys(Analyzer.CASES);
let key = keys.includes(asked.get("case")) ? asked.get("case") : "healthy";
let marker = 1; // the tick the marker is on, from 1
let every = 1; // the analyzer looks at every tick, or every 2nd or 4th
let verdict = "";
let found = {};
let readouts, caseButtons, redraw = () => {};

const W = 540;
const WIDEST = 620;
const LEFT = 128;
const COL = 40;
const SHOWN = 10;
const TOP = 30;
const CLOCK = 34;
const BUS = 38;
const ROW = 25;
const H = TOP + CLOCK + BUS + Analyzer.LINES.length * ROW + 12;

const real = () => Analyzer.record(key).ticks;
const seen = () => Analyzer.sampled(key, every);
const first = () => Math.max(0, Math.min(marker - 1 - Math.floor(SHOWN / 2), real().length - SHOWN));

function refresh() {
  if (!readouts) return;
  const look = seen();
  const tick = look.ticks[marker - 1];
  readouts.set("marker", tick.held ? `Tick ${marker}: the analyzer did not look here. The picture repeats what it saw at tick ${marker - ((marker - 1) % every)}.` : Analyzer.sayTick(real()[marker - 1]));
  readouts.set("looks", every === 1 ? `${real().length} ticks recorded, nothing missed` : `Looking at every ${every === 2 ? "2nd" : "4th"} tick, the analyzer missed ${look.missed} of the ${look.pulses} times a line was on`);
  readouts.set("answer", verdict || (Analyzer.firstWrong(key) ? "Not answered yet" : "Nothing to find in a healthy machine"));
  redraw();
}
function move(to) {
  marker = Math.max(1, Math.min(real().length, to));
  refresh();
}
function open(next) {
  key = next;
  marker = 1;
  verdict = found[key] || "";
  const c = Analyzer.CASES[key];
  document.getElementById("story").textContent = c.story;
  document.getElementById("listing").textContent = Analyzer.listing(key).map((line) => `${String(line.address).padStart(2, " ")}  ${line.bits}  ${line.reads}`).join("\n");
  caseButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(keys[i] === key)));
  refresh();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p); // bright keeps words readable in its own frame
    const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * H) / W));
    p.redraw();
  };
  redraw = () => p.redraw();
  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    p.textFont("Helvetica");
    p.noLoop();
    caseButtons = keys.map((k) => SimKit.button(document.getElementById("cases"), { label: Analyzer.CASES[k].title, onClick: () => open(k) }));
    const breaker = document.getElementById("cut");
    breaker.append(new Option("none", ""));
    for (const name of Analyzer.LINES) breaker.append(new Option(Machine.SIGNALS[name].name, name));
    breaker.addEventListener("change", () => {
      if (!breaker.value) return open("healthy");
      Analyzer.cut(breaker.value);
      delete found.yours;
      open("yours");
    });
    const moves = document.getElementById("moves");
    SimKit.button(moves, { label: "First tick", onClick: () => move(1) });
    SimKit.button(moves, { label: "Previous tick", onClick: () => move(marker - 1) });
    SimKit.button(moves, { label: "Next tick", onClick: () => move(marker + 1) });
    SimKit.button(moves, { label: "Last tick", onClick: () => move(real().length) });
    const line = document.getElementById("line");
    for (const name of Analyzer.LINES) line.append(new Option(Machine.SIGNALS[name].name, name));
    line.value = "outIn";
    const hop = (back) => {
      const to = Analyzer.nextOn(key, line.value, marker, back);
      if (to) return move(to);
      verdict = `"${Machine.SIGNALS[line.value].name}" is not on again ${back ? "before" : "after"} tick ${marker}.`;
      refresh();
      verdict = found[key] || "";
    };
    const trigger = document.getElementById("trigger");
    SimKit.button(trigger, { label: "Go to the next time it is on", onClick: () => hop(false) });
    SimKit.button(trigger, { label: "Go to the time before", onClick: () => hop(true) });
    document.getElementById("every").addEventListener("change", (event) => { every = Number(event.target.value); refresh(); });
    SimKit.button(document.getElementById("answer"), { label: "The fault starts at this tick", primary: true, onClick: () => {
      const result = Analyzer.judge(key, marker);
      verdict = result.words;
      if (result.right) found[key] = result.words;
      refresh();
    } });
    readouts = SimKit.readouts(document.getElementById("readouts"), { marker: "At the marker", answer: "Your answer", looks: "This capture" });
    // A tap on a column moves the marker there
    stage.addEventListener("pointerdown", (event) => {
      const box = stage.querySelector("canvas").getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * W;
      if (x >= LEFT) move(first() + Math.floor((x - LEFT) / COL) + 1);
    });
    document.addEventListener("keydown", (event) => {
      if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight") move(marker + 1);
      else if (event.key === "ArrowLeft") move(marker - 1);
      else return;
      event.preventDefault();
    });
    fit();
    open(key);
  };
  p.windowResized = fit;

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const ticks = seen().ticks;
    const from = first();
    const cols = ticks.slice(from, from + SHOWN);
    const xOf = (i) => LEFT + i * COL;
    // The marker's column
    const at = marker - 1 - from;
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.yellow, 38));
    p.rect(xOf(at), 4, COL, H - 8, 6);
    // Tick numbers
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(16);
    cols.forEach((tick, i) => { p.fill(i === at ? Chalk.chalk : Chalk.dim); p.text(tick.n, xOf(i) + COL / 2, TOP / 2 + 2); });
    p.textAlign(p.RIGHT, p.CENTER);
    p.fill(Chalk.dim);
    p.text("tick", LEFT - 12, TOP / 2 + 2);
    // The clock: one rise per tick
    const clockBase = TOP + CLOCK - 8;
    p.fill(Chalk.chalk);
    p.textSize(17);
    p.text("clock", LEFT - 12, clockBase - 9);
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    cols.forEach((tick, i) => {
      const x = xOf(i);
      p.line(x, clockBase, x, clockBase - 18);
      p.line(x, clockBase - 18, x + COL / 2, clockBase - 18);
      p.line(x + COL / 2, clockBase - 18, x + COL / 2, clockBase);
      p.line(x + COL / 2, clockBase, x + COL, clockBase);
    });
    // The bus: eight wires read together as one number
    const busMid = TOP + CLOCK + BUS / 2;
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("bus", LEFT - 12, busMid);
    cols.forEach((tick, i) => {
      const x = xOf(i);
      p.stroke(tick.fight ? Chalk.pink : tick.bus === null ? Chalk.grid : Chalk.blue);
      p.strokeWeight(tick.fight ? 3 : 2);
      p.fill(SimKit.fade(p, tick.fight ? Chalk.pink : Chalk.blue, tick.bus === null && !tick.fight ? 0 : tick.held ? 20 : 45));
      p.rect(x + 2, busMid - 13, COL - 4, 26, 5);
      p.noStroke();
      p.fill(tick.held ? Chalk.dim : Chalk.chalk);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(16);
      p.text(tick.fight ? "??" : tick.bus === null ? "--" : tick.bus, x + COL / 2, busMid + 1);
    });
    // The sixteen control lines
    Analyzer.LINES.forEach((name, r) => {
      const base = TOP + CLOCK + BUS + r * ROW + ROW - 5;
      p.noStroke();
      p.fill(Chalk.chalk);
      p.textAlign(p.RIGHT, p.CENTER);
      p.textSize(16);
      p.text(Machine.SIGNALS[name].name, LEFT - 12, base - 7);
      let before = from > 0 && ticks[from - 1].on.includes(name);
      cols.forEach((tick, i) => {
        const x = xOf(i);
        const on = tick.on.includes(name);
        const y = on ? base - 15 : base;
        p.stroke(on ? Chalk.yellow : tick.held ? Chalk.grid : Chalk.dim);
        p.strokeWeight(on ? 3 : 1.5);
        p.line(x, y, x + COL, y);
        if (on !== before) { p.stroke(Chalk.yellow); p.strokeWeight(3); p.line(x, base, x, base - 15); }
        before = on;
      });
    });
    p.pop();
  };
});
