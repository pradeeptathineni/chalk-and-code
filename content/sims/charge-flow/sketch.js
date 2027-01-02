// Charges in a wire: a loop with a battery and a bulb, and the charges that are in it before anything is connected.
//
// Model (a cartoon, not to scale):
//   metal      : some electrons are free. They jiggle all the time, and a battery adds a slow drift toward the + end.
//   plastic    : every electron is held by its own atom. It jiggles but never drifts.
//   salt water : positive and negative ions drift in opposite directions.
// Drift speed grows with the number of cells. The counters count the charges that pass them in 5 seconds.

(() => {
  const { dot, text, arrow } = Draw;
  const STEP = 0.022; // of the way round the loop each second, for one cell
  // One atom for each electron: the wire as a whole has no charge
  const COUNT = 36, SECONDS = 5;
  const NOTES = ["Metal: some electrons are free to travel.", "Plastic: every electron is held by its own atom. No drift, no light.", "Salt water: two kinds of ions drift opposite ways."];
  let cells = 0, material = 0, backward = false, cut = false, charges = [], passed = [0, 0], left = 0, t = 0, waited = 0;

  const box = (ui) => ({ l: 28, t: 46, r: ui.W - 28, b: ui.H - 58 });
  // The place a fraction s of the way round the loop, clockwise from the top left
  function place(ui, s) {
    const { l, t: top, r, b } = box(ui), wide = r - l, tall = b - top;
    let d = (((s % 1) + 1) % 1) * 2 * (wide + tall);
    if (d < wide) return [l + d, top];
    d -= wide;
    if (d < tall) return [r, top + d];
    d -= tall;
    if (d < wide) return [r - d, b];
    return [l, b - (d - wide)];
  }
  // The counters sit on either side of the bulb, as fractions of the way round
  function gates(ui) {
    const { l, t: top, r, b } = box(ui), wide = r - l, tall = b - top, all = 2 * (wide + tall);
    return [(wide + tall + wide * 0.22) / all, (wide + tall + wide * 0.78) / all];
  }
  // Toward the + end: electrons go round one way, and the other way with the battery turned
  const drift = () => (cut || material === 1 ? 0 : cells * STEP * (backward ? -1 : 1));

  function fresh() {
    charges = Array.from({ length: COUNT }, (_, i) => ({ s: i / COUNT, phase: i * 1.7, off: ((i % 3) - 1) * 7 }));
    passed = [0, 0];
    left = waited = 0;
    cut = false;
  }
  function toggle(ui) {
    cut = !cut;
    ui.say(cut ? "The drift stops everywhere at once, not just at the gap." : "Joined. Everything starts together.");
    if (ui.step === 3) ui.done();
    ui.rebuild();
  }

  SimSteps({
    about: "A loop of wire with a battery on the left and a bulb at the bottom, with charges jiggling inside. With the keyboard, Enter cuts or joins the wire once that is handed over.",
    steps: [
      { task: "No battery yet. Watch one electron. Is it still?" },
      { task: "Add battery cells. What changes in how they move?" },
      { task: "Two counters, one on each side of the bulb. Guess which counts more, then count." },
      { task: "Tap the right side of the wire to cut it. Who stops first?" },
      { task: "Everything together. Try plastic, salt water, and Reverse, which turns the battery around.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 300] : [760, 400]),
    reset(ui) {
      // Nobody asked for the movement yet, so it waits to be asked
      if (ui.calm) ui.paused = true;
      if (ui.step < 1) cells = 0;
      else if (ui.step > 1) cells = Math.max(1, cells);
      material = 0;
      backward = false;
      fresh();
      ui.say(ui.calm ? "Press Play to see it move." : ui.step ? "Change anything while it runs." : "It jiggles hard, but it goes nowhere.");
    },
    controls(ui) {
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Battery", min: 0, max: 4, step: 1, value: cells, unit: "cells", digits: 0, onChange: (n) => {
        cells = n;
        passed = [0, 0];
        left = 0;
        ui.say(n ? "Same jiggle, plus a slow drift one way. More cells, faster drift." : "No push, no drift.");
        if (ui.step === 1 && n > 1) ui.done();
      } });
      if (ui.has(2)) ui.button(`Count ${SECONDS} s`, () => {
        passed = [0, 0];
        left = SECONDS;
        ui.paused = false;
        ui.rebuild();
        ui.say("Counting...");
      }, { key: "count" });
      if (ui.has(3)) ui.button(cut ? "Join wire" : "Cut wire", () => toggle(ui), { key: "cut" });
      if (ui.has(4)) {
        ["Metal", "Plastic", "Salt water"].forEach((name, i) => ui.button(name, () => {
          material = i;
          passed = [0, 0];
          left = 0;
          ui.rebuild();
          ui.say(NOTES[i]);
        }, { on: material === i }));
        ui.button("Reverse", () => {
          backward = !backward;
          ui.rebuild();
          ui.say("The drift turns around. The bulb does not care which way.");
        }, { on: backward });
      }
      // The first step has nothing else to set, but movement can always be stopped
      ui.time();
    },
    tick(ui, dt) {
      t += dt;
      if (ui.step === 0 && waited < 3 && (waited += dt) >= 3) ui.done();
      const speed = drift(), marks = gates(ui);
      charges.forEach((c, i) => {
        const old = c.s, way = material === 2 && i % 2 ? -1 : 1;
        c.s += speed * way * dt;
        if (left > 0) marks.forEach((mark, k) => { if (Math.floor(old - mark) !== Math.floor(c.s - mark)) passed[k]++; });
      });
      if (left > 0 && (left -= dt) <= 0) {
        left = 0;
        ui.say(passed[0] || passed[1] ? `One side counted ${passed[0]}, the other ${passed[1]}. The bulb uses up energy, not charge.` : "Nothing passed. No drift, so nothing to count.");
        if (ui.step === 2) ui.done();
      }
    },
    hit(ui, at) {
      const { t: top, r, b } = box(ui);
      return ui.has(3) && Math.abs(at.x - r) < 36 && at.y > top && at.y < b;
    },
    down: (ui) => toggle(ui),
    key(ui, key) {
      if (!ui.has(3) || (key !== "Enter" && key !== " ")) return false;
      toggle(ui);
      return true;
    },
    draw(ui, g) {
      const { W, H } = ui, { l, t: top, r, b } = box(ui), mid = (l + r) / 2, half = (top + b) / 2;
      g.fillStyle = "#131b26";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = ["#6a5340", "#3d5c4a", "#2d4a72"][material];
      g.lineWidth = 30;
      g.strokeRect(l, top, r - l, b - top);
      // What never travels: the positive atoms of a metal or a plastic
      if (material !== 2) {
        g.strokeStyle = "#f29fb5aa";
        g.lineWidth = 2;
        for (let i = 0; i < COUNT; i++) {
          const [x, y] = place(ui, (i + 0.5) / COUNT);
          g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y - 5); g.lineTo(x, y + 5); g.stroke();
        }
      }
      charges.forEach((c, i) => {
        let x, y;
        if (material === 1) {
          // Each electron circles its own atom
          [x, y] = place(ui, (i + 0.5) / COUNT);
          x += 10 * Math.cos(t * 6 + c.phase);
          y += 10 * Math.sin(t * 6 + c.phase);
        } else {
          [x, y] = place(ui, c.s);
          const flat = y === top || y === b;
          x += Math.cos(t * 11 + c.phase) * 3.2 + (flat ? 0 : c.off);
          y += Math.sin((t * 11 + c.phase) * 1.3) * 3.2 + (flat ? c.off : 0);
        }
        const positive = material === 2 && i % 2, one = i === 5 && ui.step === 0;
        dot(g, x, y, one ? 7 : 4, positive ? "#f29fb5" : one ? "#fff" : "#8fc9f2");
      });
      // The bulb, in the middle of the bottom wire
      const lit = Math.abs(drift()) / (4 * STEP);
      if (lit) {
        const glow = g.createRadialGradient(mid, b, 4, mid, b, 30 + 50 * lit);
        glow.addColorStop(0, `rgba(255,220,110,${0.35 + 0.6 * lit})`);
        glow.addColorStop(1, "rgba(255,220,110,0)");
        dot(g, mid, b, 30 + 50 * lit, glow);
      }
      dot(g, mid, b, 19, lit ? `rgba(255,226,120,${0.4 + 0.6 * lit})` : "#2b3442");
      g.strokeStyle = "#fff";
      g.lineWidth = 2;
      g.beginPath(); g.arc(mid, b, 19, 0, 7); g.stroke();
      text(g, "bulb", mid, b + 38, "#dfe6ee");
      // The battery, on the left-hand wire
      g.fillStyle = cells ? "#9fe0a8" : "#39434f";
      g.fillRect(l - 18, half - 36, 36, 72);
      const ink = cells ? "#10201a" : "#dfe6ee";
      if (cells) {
        text(g, backward ? "−" : "+", l, half - 18, ink, 18);
        text(g, backward ? "+" : "−", l, half + 30, ink, 18);
      }
      text(g, `${cells}×`, l, half + 5, ink);
      if (cut) {
        g.fillStyle = "#131b26";
        g.fillRect(r - 20, half - 18, 40, 36);
        text(g, "cut", r - 26, half + 4, "#ff9d8a", 13, "right");
      } else if (ui.has(3)) text(g, "tap to cut", r - 22, half + 4, "#9fb0c8", 12, "right");
      if (ui.has(2)) {
        gates(ui).forEach((mark, k) => {
          const [x] = place(ui, mark);
          g.strokeStyle = "#f2d46b";
          g.lineWidth = 3;
          g.beginPath(); g.moveTo(x, b - 20); g.lineTo(x, b + 20); g.stroke();
          text(g, `count: ${passed[k]}`, x, b - 27, "#f2d46b");
        });
      }
      if (left > 0) text(g, `${left.toFixed(1)} s`, W / 2, half, "#fff", 24);
      // The way current is said to go: from + to −, outside the battery, against the electrons
      if (ui.has(4) && drift()) {
        const way = backward ? 1 : -1;
        arrow(g, W / 2 - 40 * way, top + 40, W / 2 + 40 * way, top + 40, "#f2d46b");
        text(g, "current, + to −", W / 2, top + 62, "#f2d46b", 12);
      }
      text(g, "Not to scale: real drift is far slower.", W / 2, H - 6, "#7f90a8", 11);
    },
  });
})();
