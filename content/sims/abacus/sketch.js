// content/sims/abacus/sketch.js - an abacus to set numbers on and add with, bead by bead.
//
// Show   Set a given number on the rods.
// Add    Start from one number and add a second, one rod at a time, trading when a rod runs out of beads.
// One bead above the beam counts 5; four below count 1 each. A bead counts only when it touches the beam.
// Open with ?mode=add to start there.

const MODES = { show: "Show a number", add: "Add" };
const PLACES = ["ten thousands", "thousands", "hundreds", "tens", "ones"];
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "show";
let rods = AbacusModel.empty(), target = 273, start = 27, plus = 48, picked = 4, seed = 7, readouts, rodSlider;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};
  const say = (text) => { document.getElementById("say").textContent = text; };
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const goal = () => (mode === "show" ? target : start + plus);

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(600, 340).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; fresh(false); } });
    }
    rodSlider = SimKit.slider(document.getElementById("controls"), { label: "Rod to move with the buttons (1 is the ones rod)", min: 1, max: 5, step: 1, value: 1, digits: 0, onChange: () => { picked = 5 - rodSlider.value(); refresh(); } });
    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "One bead up", onClick: () => move((rod) => (rod.ones < 4 ? { five: rod.five, ones: rod.ones + 1 } : null), "All four one beads are already up. Trade: use the five bead, or the next rod.") });
    SimKit.button(buttons, { label: "One bead down", onClick: () => move((rod) => (rod.ones > 0 ? { five: rod.five, ones: rod.ones - 1 } : null), "No one beads are up on this rod.") });
    SimKit.button(buttons, { label: "Move the five bead", onClick: () => move(AbacusModel.tapFive) });
    SimKit.button(buttons, { label: "How do I add on this rod?", onClick: help });
    SimKit.button(buttons, { label: "Clear", onClick: () => fresh(false) });
    SimKit.button(buttons, { label: "New numbers", onClick: () => fresh(true) });
    const own = document.getElementById("own"), ask = () => {
      const found = /^\s*(\d{1,5})\s*(?:\+\s*(\d{1,5})\s*)?$/.exec(own.value);
      const total = found ? Number(found[1]) + Number(found[2] ?? 0) : NaN;
      if (!(total <= 99999)) return say("Type a number, or two with a plus between them, that come to 99,999 or less.");
      if (found[2] === undefined) { mode = "show"; target = Number(found[1]); }
      else { mode = "add"; start = Number(found[1]); plus = Number(found[2]); }
      fresh(false);
    };
    SimKit.button(document.getElementById("own-go"), { label: "Set it up", onClick: ask });
    own.addEventListener("keydown", (e) => e.key === "Enter" && ask());
    readouts = SimKit.readouts(document.getElementById("readouts"), { shows: "The abacus shows", rod: "Chosen rod", goal: "Goal" });
    canvas.elt.addEventListener("pointerdown", (e) => {
      const rect = canvas.elt.getBoundingClientRect(), k = p.width / rect.width;
      tap((e.clientX - rect.left) * k, (e.clientY - rect.top) * k);
    });
    fresh(false);
  };

  function fresh(renew) {
    if (renew) {
      if (mode === "show") target = 11 + Math.floor(random() * 9980);
      else { start = 12 + Math.floor(random() * 80); plus = 12 + Math.floor(random() * 80); }
    }
    rods = mode === "show" ? AbacusModel.empty() : AbacusModel.fromNumber(start);
    say(mode === "show" ? "Tap beads to push them to the beam, or use the buttons." : `The abacus shows ${start}. Add ${plus} to it, starting with whichever rod you like.`);
    refresh();
  }

  function move(change, refuse) {
    const next = change(rods[picked]);
    if (!next) { say(refuse); return; }
    rods[picked] = next;
    after();
  }

  function after() {
    const now = AbacusModel.value(rods);
    say(now === goal() ? (mode === "show" ? `That's ${target.toLocaleString("en-US")}. Read each rod: it's one digit.` : `${start} + ${plus} = ${now}. You added without writing anything down.`) : "");
    refresh();
  }

  function help() {
    if (mode === "show") {
      const want = AbacusModel.fromNumber(target)[picked], d = AbacusModel.digit(want);
      say(`The ${PLACES[picked]} digit of ${target.toLocaleString("en-US")} is ${d}: ${d >= 5 ? "the five bead" + (d > 5 ? ` and ${d - 5} one bead${d - 5 > 1 ? "s" : ""}` : "") : d === 0 ? "no beads" : `${d} one bead${d > 1 ? "s" : ""}`} at the beam.`);
      return;
    }
    // What is still to be added, whatever has been moved so far; take the rightmost rod of it first
    const left = goal() - AbacusModel.value(rods);
    if (left === 0) return say("It's all there.");
    if (left < 0) return say(`There is ${(-left).toLocaleString("en-US")} too much on the rods. Take it off, or press Clear.`);
    const parts = AbacusModel.fromNumber(left).map(AbacusModel.digit);
    picked = parts.findLastIndex((digit) => digit > 0);
    rodSlider.input.value = 5 - picked;
    const d = parts[picked];
    refresh();
    say(`Still to add: ${left.toLocaleString("en-US")}. To add ${d} on the ${PLACES[picked]} rod, which shows ${AbacusModel.digit(rods[picked])}: ${AbacusModel.plan(AbacusModel.digit(rods[picked]), d).say}`);
  }

  // Where things are drawn, in canvas units
  const geo = () => {
    const w = p.width, h = p.height, gap = w / 6, bead = Math.min(gap * 0.36, h * 0.052);
    return { w, h, gap, bead, beam: h * 0.3, x: (i) => gap * (i + 1), fiveY: (on) => h * 0.3 - bead * (on ? 1.25 : 3.4), oneY: (slot) => h * 0.3 + bead * (1.25 + slot * 2.15) };
  };

  function tap(x, y) {
    const g = geo();
    const i = Math.round(x / g.gap) - 1;
    if (i < 0 || i > 4 || y > g.oneY(4) + g.bead * 1.4) return;
    picked = i; rodSlider.input.value = 5 - i; rodSlider.input.dispatchEvent(new Event("input"));
    if (y < g.beam) rods[i] = AbacusModel.tapFive(rods[i]);
    else {
      // Which bead was hit: counting beads sit in slots 0.., resting beads one slot lower
      let hit = -1;
      for (let b = 0; b < 4; b++) { const at = g.oneY(b < rods[i].ones ? b : b + 1); if (Math.abs(y - at) <= g.bead * 1.1) hit = b; }
      if (hit < 0) { refresh(); return; }
      rods[i] = AbacusModel.tapOne(rods[i], hit);
    }
    after();
  }

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = mode === "show"
      ? `Set ${target.toLocaleString("en-US")} on the abacus. The bead above the beam counts 5; each bead below counts 1. A bead counts only when it touches the beam.`
      : `Add ${plus} to ${start}. When a rod runs out of beads, trade: 5 for five ones, or 1 on the next rod for ten.`;
    readouts.set("shows", AbacusModel.value(rods).toLocaleString("en-US"));
    readouts.set("rod", `${PLACES[picked]}, showing ${AbacusModel.digit(rods[picked])}`);
    readouts.set("goal", mode === "show" ? target.toLocaleString("en-US") : `${start} + ${plus}`);
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.25 : 2);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const g = geo(), top = g.fiveY(false) - g.bead * 1.5, bottom = g.oneY(4) + g.bead * 1.5;
    // Frame and beam
    p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(3);
    p.rect(g.gap * 0.45, top, g.w - g.gap * 0.9, bottom - top, 8);
    p.stroke(Chalk.chalk); p.strokeWeight(5); p.line(g.gap * 0.45, g.beam, g.w - g.gap * 0.45, g.beam);
    for (let i = 0; i < 5; i++) {
      const x = g.x(i), rod = rods[i], chosen = i === picked;
      p.stroke(chosen ? Chalk.yellow : Chalk.dim); p.strokeWeight(chosen ? 3 : 2); p.line(x, top, x, bottom);
      const bead = (y, on, color) => {
        p.stroke(Chalk.board); p.strokeWeight(2); p.fill(on ? color : Chalk.dim);
        p.ellipse(x, y, g.bead * 3, g.bead * 2);
      };
      bead(g.fiveY(rod.five), rod.five, Chalk.pink);
      for (let b = 0; b < 4; b++) bead(g.oneY(b < rod.ones ? b : b + 1), b < rod.ones, Chalk.blue);
      p.noStroke(); p.fill(chosen ? Chalk.yellow : Chalk.chalk); p.textAlign(p.CENTER, p.TOP); p.textSize(Math.max(13, g.bead * 1.3));
      p.text(AbacusModel.digit(rod), x, bottom + 6);
      p.fill(Chalk.dim); p.textSize(11);
      if (p.width >= 520) p.text(PLACES[i], x, bottom + 8 + Math.max(13, g.bead * 1.3));
    }
  };
}, document.body);
