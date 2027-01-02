// Charges in a wire: a loop with a battery and a bulb, and the charges that are in it before anything is connected.
//
// Model (a cartoon, not to scale):
//   metal      : some electrons are free. They jiggle all the time, and a battery adds a slow drift toward the + end.
//   plastic    : every electron is held by its own atom. It jiggles but never drifts.
//   salt water : positive and negative ions drift in opposite directions.
// Drift speed grows with the number of cells. The counters count the charges that pass them in 5 seconds.
// A finger dragged along the wire pushes all the charges at once, and each count goes on a graph against the cells.

(() => {
  const { dot, text, arrow } = Draw;
  const STEP = 0.022; // of the way round the loop each second, for one cell
  // One atom for each electron: the wire as a whole has no charge
  const COUNT = 36, SECONDS = 5;
  const NOTES = ["Metal: some electrons are free to travel.", "Plastic: every electron is held by its own atom. No drift, no light.", "Salt water: two kinds of ions drift opposite ways."];
  let held = null, pushed = 0, coast = 0, hand = false, points = {};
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
    held = null;
    pushed = coast = 0;
    hand = false;
  }
  // Where on the loop a point is nearest to, and how far off the wire it is
  function onWire(ui, at) {
    const { l, t: top, r, b } = box(ui), wide = r - l, tall = b - top;
    const x = Math.min(r, Math.max(l, at.x)), y = Math.min(b, Math.max(top, at.y));
    const sides = [[x - l, top, x, Math.abs(at.y - top)], [wide + y - top, r, y, Math.abs(at.x - r)], [wide + tall + r - x, x, b, Math.abs(at.y - b)], [2 * wide + tall + b - y, l, y, Math.abs(at.x - l)]];
    let best = { away: Infinity, s: 0 };
    sides.forEach(([d, px, py, side], k) => {
      const away = k % 2 ? Math.hypot(at.x - px, at.y - py) : Math.hypot(at.x - (k ? px : x), at.y - py);
      if (away < best.away && side < 40) best = { away, s: d / (2 * (wide + tall)) };
    });
    return best;
  }
  const atGap = (ui, at) => {
    const { t: top, r, b } = box(ui);
    return ui.has(3) && Math.abs(at.x - r) < 36 && at.y > top && at.y < b;
  };
  // What the finger has done to the charges: nothing gets round a cut wire, and plastic holds on to its electrons
  function shove(ui, by) {
    if (cut) return ui.say("The wire is cut: there is no way round to push them.");
    if (material === 1) return ui.say("Plastic holds its electrons. Pushing moves none of them round.");
    ui.paused = false;
    pushed += by;
    hand = true;
  }
  function toggle(ui) {
    cut = !cut;
    ui.say(cut ? "The drift stops everywhere at once, not just at the gap." : "Joined. Everything starts together.");
    if (ui.step === 3) ui.done();
    ui.rebuild();
  }

  SimSteps({
    about: "A loop of wire with a battery on the left and a bulb at the bottom, with charges jiggling inside. With the keyboard, the left and right arrows push the charges once the battery is handed over, and Enter cuts or joins the wire once that is.",
    steps: [
      { task: "No battery yet. Watch one electron. Is it still?" },
      { task: "Add battery cells, or drag along the wire to push the charges yourself. What does the bulb do?" },
      { task: "Two counters, one on each side of the bulb. Guess which counts more, then count with 1, 2, and 3 cells." },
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
        hand = Math.abs(coast) > 0;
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
      let push = pushed;
      pushed = 0;
      if (held) coast = coast * 0.5 + (push / dt) * 0.5;
      else {
        push += coast * dt;
        coast = Math.abs(coast) < 0.002 ? 0 : coast * Math.exp(-2 * dt);
      }
      if (cut || material === 1) push = coast = 0;
      const speed = drift(), marks = gates(ui);
      charges.forEach((c, i) => {
        const old = c.s, way = material === 2 && i % 2 ? -1 : 1;
        c.s += (speed * dt + push) * way;
        if (left > 0) marks.forEach((mark, k) => { if (Math.floor(old - mark) !== Math.floor(c.s - mark)) passed[k]++; });
      });
      if (left > 0 && (left -= dt) <= 0) {
        left = 0;
        // Only the battery's own counts go on the graph, so that the points can be compared
        if (material === 0 && !cut && !hand) points[cells] = passed[0];
        const line = Object.keys(points).filter(Number).length >= 3;
        ui.say(line ? "The points make a straight line: twice the cells, twice as many charges each second." : passed[0] || passed[1] ? `One side counted ${passed[0]}, the other ${passed[1]}. The bulb uses up energy, not charge.` : "Nothing passed. No drift, so nothing to count.");
        if (ui.step === 2) ui.done();
      }
    },
    hit: (ui, at) => atGap(ui, at) || (ui.has(1) && onWire(ui, at).away < 30),
    down(ui, at) {
      held = { s: onWire(ui, at).s, x: at.x, y: at.y, far: 0 };
      coast = 0;
    },
    move(ui, at) {
      if (!held || !ui.has(1)) return;
      held.far = Math.max(held.far, Math.hypot(at.x - held.x, at.y - held.y));
      const { s: here, away } = onWire(ui, at);
      if (away === Infinity) return;
      const by = ((here - held.s + 1.5) % 1) - 0.5;
      held.s = here;
      if (held.far > 8) shove(ui, by);
    },
    up(ui) {
      if (!held) return;
      // A tap on the right side cuts or joins; a drag is a push
      if (held.far <= 8 && atGap(ui, held)) toggle(ui);
      else if (held.far > 8) {
        if (!cut && material === 0 && !cells) ui.say("Push a few and they all move at once, so the bulb lights with no battery at all.");
        if (ui.step === 1) ui.done();
      }
      held = null;
    },
    key(ui, key) {
      const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key];
      if (way && ui.has(1)) {
        shove(ui, 0);
        if (!cut && material !== 1) coast += way * 0.06;
        return true;
      }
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
      const lit = Math.min(1, Math.abs(drift() + coast) / (4 * STEP));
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
      else if (ui.has(2) && Object.keys(points).length) {
        const low = b - 52, high = top + (ui.has(4) ? 88 : 60), x = (n) => mid - 70 + n * 35, y = (count) => low - (Math.min(18, count) / 18) * (low - high);
        g.strokeStyle = "#7f90a8";
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x(0), high); g.lineTo(x(0), low); g.lineTo(x(4), low); g.stroke();
        for (let n = 0; n <= 4; n++) text(g, String(n), x(n), low + 13, "#7f90a8", 11);
        text(g, "cells", x(4) + 22, low + 4, "#7f90a8", 11);
        text(g, `counted in ${SECONDS} s`, mid, high - 6, "#9fb0c8", 11);
        for (const [n, count] of Object.entries(points)) {
          dot(g, x(+n), y(count), 5, "#f2d46b");
          text(g, String(count), x(+n) - 7, y(count) - 6, "#f2d46b", 11, "right");
        }
      }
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
