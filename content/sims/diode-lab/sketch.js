// diode-lab/sketch.js - Draws a diode as two joined halves, its curve of current against voltage, and what it does to a swinging source.
//
// Two views, picked with the buttons or the page address:
//   ?mode=junction  set a battery across the diode and a 100 ohm resistor; watch the empty layer and the curve (default)
//   ?mode=swing     a source that swings both ways; only the upward halves reach the resistor
// For pictures: ?kind=si|ge|red|blue&v=3 and ?mode=swing&kind=ge&swing=1.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const H = 470;
const M = DiodeLab;
const VIEWS = ["junction", "swing"];
const HINTS = {
  junction: "A diode and a 100 Ω resistor in a row, across a battery you can set either way round. The left half of the diode has holes and the right half has free electrons. Drag along the curve to move the dot.",
  swing: "The battery is swapped for a source that swings both ways. The thick line is the voltage that reaches the resistor.",
};
const STRIP = { left: 50, right: 490, top: 62, bottom: 142 };
const CHART = { left: 60, right: 520, top: 216, bottom: 428, volts: [-6, 4], mA: [-4, 60] };

let view = "junction";
let set = { ...M.START };
let readouts, viewBtns, kindBtns;
const sliders = {};
const two = (n) => (Math.abs(n) < 0.005 ? "0.00" : n.toFixed(2));
const amps = (mA) => (Math.abs(mA) < 1e-7 ? "0 mA" : Math.abs(mA) >= 0.01 ? `${mA.toFixed(mA >= 10 ? 1 : 2)} mA` : `${(mA * 1000).toFixed(Math.abs(mA) * 1000 >= 0.1 ? 1 : 3)} µA`);

function refresh() {
  if (!kindBtns) return;
  document.getElementById("hint").textContent = HINTS[view];
  viewBtns.forEach((btn, k) => {
    const on = VIEWS[k] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  Object.keys(M.KINDS).forEach((kind, k) => {
    kindBtns[k].className = kind === set.kind ? "primary" : "";
    kindBtns[k].setAttribute("aria-pressed", kind === set.kind ? "true" : "false");
  });
  const junction = view === "junction";
  sliders.battery.input.closest(".control").style.display = junction ? "" : "none";
  sliders.swing.input.closest(".control").style.display = junction ? "none" : "";
  for (const k of ["across", "current", "resistor", "state"]) readouts.row(k).style.display = junction ? "" : "none";
  for (const k of ["source", "tops", "lost"]) readouts.row(k).style.display = junction ? "none" : "";
  if (junction) {
    const s = M.share(set.kind, set.battery);
    readouts.set("across", `${two(s.diode)} V`);
    readouts.set("current", amps(s.mA));
    readouts.set("resistor", `${two(s.resistor)} V`);
    // An LED wants enough current to light well and not so much that it burns: about 10 to 25 mA
    const goal = !M.KINDS[set.kind].led ? "" : s.mA < 10 ? ". Goal: light the LED with 10 to 25 mA" : s.mA <= 25 ? ". Well lit, and safe" : ". Too much: a small LED would burn out";
    readouts.set("state", M.state(set.kind, set.battery) + goal);
  } else {
    const top = M.peak(set.kind, set.swing);
    readouts.set("source", `${set.swing.toFixed(1)} V each way`);
    readouts.set("tops", `${two(top)} V`);
    readouts.set("lost", `${two(set.swing - top)} V`);
  }
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let tick = 0;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  // A finger can carry the dot along the curve: the battery is whatever puts that much across the diode
  function carry(e, canvas) {
    const box = canvas.getBoundingClientRect(), c = CHART;
    const x = ((e.clientX - box.left) * W) / box.width;
    const v = c.volts[0] + ((x - c.left) / (c.right - c.left)) * (c.volts[1] - c.volts[0]);
    const needed = v + (Math.min(M.current(set.kind, v), 100) * M.RESISTOR) / 1000;
    set.battery = Math.round(Math.max(-6, Math.min(6, needed)) * 10) / 10;
    sliders.battery.set(set.battery);
    refresh();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H).parent(stage).elt;
    // Only the chart takes hold; a swipe elsewhere still scrolls
    const onChart = (e) => {
      const box = canvas.getBoundingClientRect();
      return view === "junction" && ((e.clientY - box.top) * W) / box.width > CHART.top - 20;
    };
    let held = false;
    canvas.addEventListener("pointerdown", (e) => { if (onChart(e)) { held = true; canvas.setPointerCapture(e.pointerId); carry(e, canvas); } });
    canvas.addEventListener("pointermove", (e) => held && carry(e, canvas));
    for (const name of ["pointerup", "pointercancel"]) canvas.addEventListener(name, () => (held = false));
    canvas.addEventListener("touchstart", (e) => onChart(e.touches[0]) && e.preventDefault(), { passive: false });
    canvas.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    const setView = (v) => {
      view = VIEWS.includes(v) ? v : "junction";
      refresh();
    };
    viewBtns = VIEWS.map((v) => SimKit.button(views, { label: v === "junction" ? "Junction" : "Back and forth", onClick: () => setView(v) }));
    const box = document.getElementById("readouts");
    const labels = {
      across: "Across the diode",
      current: "Current",
      resistor: "Across the resistor",
      state: "The diode is",
      source: "The source swings",
      tops: "Tops across the resistor reach",
      lost: "Lost at the diode",
    };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      refresh();
    };
    sliders.battery = SimKit.slider(controls, { label: "Battery", min: -6, max: 6, step: 0.1, value: set.battery, digits: 1, unit: "V", onChange: change("battery") });
    sliders.swing = SimKit.slider(controls, { label: "Swing size", min: 0.2, max: 6, step: 0.1, value: set.swing, digits: 1, unit: "V", onChange: change("swing") });
    const buttons = document.getElementById("buttons");
    kindBtns = Object.entries(M.KINDS).map(([kind, { name }]) =>
      SimKit.button(buttons, {
        label: name,
        onClick: () => {
          set.kind = kind;
          refresh();
        },
      }),
    );

    SimKit.button(buttons, { label: "Turn the diode round", onClick: () => {
      // The same as swapping the battery's leads, which is what the drawing shows
      set.battery = -set.battery;
      sliders.battery.set(set.battery);
      refresh();
    } });

    const asked = new URLSearchParams(window.location.search);
    if (M.KINDS[asked.get("kind")]) set.kind = asked.get("kind");
    if (asked.has("v")) set.battery = Number(asked.get("v"));
    if (asked.has("swing")) set.swing = Number(asked.get("swing"));
    sliders.battery.set(set.battery);
    sliders.swing.set(set.swing);
    if (asked.has("mode")) views.style.display = "none";
    setView(asked.get("mode") || "junction");
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };

  function drawStrip() {
    const s = M.share(set.kind, set.battery);
    const state = M.state(set.kind, set.battery);
    const flowing = state === "conducting";
    const middle = (STRIP.left + STRIP.right) / 2;
    const half = Math.min(150, M.layer(set.kind, s.diode) * 30);
    const head = flowing ? `Current flows: ${amps(s.mA)}` : state === "blocking" ? "Blocked: almost no current" : `A trickle: ${amps(s.mA)}`;
    words(head, W / 2, 22, 20, flowing ? Chalk.green : state === "blocking" ? Chalk.pink : Chalk.yellow, p.CENTER);
    // The wires and the two halves
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(14, (STRIP.top + STRIP.bottom) / 2, STRIP.left, (STRIP.top + STRIP.bottom) / 2);
    p.line(STRIP.right, (STRIP.top + STRIP.bottom) / 2, W - 14, (STRIP.top + STRIP.bottom) / 2);
    p.stroke(Chalk.chalk);
    p.fill(Chalk.board);
    p.rect(STRIP.left, STRIP.top, STRIP.right - STRIP.left, STRIP.bottom - STRIP.top, 6);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    for (let y = STRIP.top + 4; y < STRIP.bottom; y += 8) p.line(middle, y, middle, y + 4);
    // The empty layer: no rings or dots are drawn inside it
    if (half > 1) {
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.dim, 40));
      p.rect(middle - half, STRIP.top + 1, half * 2, STRIP.bottom - STRIP.top - 2);
      if (half > 12) words("empty layer", middle, 46, 19, Chalk.dim, p.CENTER);
    }
    // Holes are rings and free electrons are dots. With current flowing they drift toward the middle and meet there.
    const drift = flowing ? (tick * Math.min(6, 1 + s.mA / 6)) % 24 : 0;
    for (let row = 0; row < 3; row++) {
      const y = STRIP.top + 18 + row * 22;
      for (let x = STRIP.left + 14 + drift + (row % 2) * 12; x < middle - half - 6; x += 24) {
        p.noFill();
        p.stroke(Chalk.pink);
        p.strokeWeight(2);
        p.circle(x, y, 10);
      }
      for (let x = STRIP.right - 14 - drift - (row % 2) * 12; x > middle + half + 6; x -= 24) {
        p.noStroke();
        p.fill(Chalk.blue);
        p.circle(x, y, 9);
      }
    }
    // An LED gives off light where they meet
    const glow = M.glow(set.kind, set.battery);
    if (glow > 0) {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      for (let k = -2; k <= 2; k++) p.line(middle + k * 9, STRIP.bottom + 4, middle + k * (9 + 8 * glow), STRIP.bottom + 8 + 14 * glow);
    }
    const [left, right] = set.battery > 0 ? ["to battery +", "to battery −"] : set.battery < 0 ? ["to battery −", "to battery +"] : ["battery at 0 V", ""];
    words(left, STRIP.left, 164, 19, Chalk.chalk);
    words(right, STRIP.right, 164, 19, Chalk.chalk, p.RIGHT);
    words("P side: holes (rings)", STRIP.left, 190, 19, Chalk.pink);
    words("N side: electrons (dots)", STRIP.right, 190, 19, Chalk.blue, p.RIGHT);
  }

  function drawCurve() {
    const c = CHART;
    const x = (v) => c.left + ((v - c.volts[0]) / (c.volts[1] - c.volts[0])) * (c.right - c.left);
    const y = (mA) => c.bottom - ((mA - c.mA[0]) / (c.mA[1] - c.mA[0])) * (c.bottom - c.top);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(c.left, y(0), c.right, y(0));
    p.line(x(0), c.top, x(0), c.bottom);
    for (const v of [-6, -4, -2, 2, 4]) {
      p.stroke(Chalk.dim);
      p.line(x(v), y(0) - 4, x(v), y(0) + 4);
      words(`${v}`, x(v), y(0) + 16, 17, Chalk.dim, p.CENTER);
    }
    for (const mA of [20, 40, 60]) {
      p.stroke(Chalk.dim);
      p.line(x(0) - 4, y(mA), x(0) + 4, y(mA));
      words(`${mA} mA`, x(0) - 10, y(mA), 17, Chalk.dim, p.RIGHT);
    }
    words("volts across the diode", c.right, c.bottom + 26, 19, Chalk.dim, p.RIGHT);
    // The curve for this kind of diode, up to the top of the chart
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.beginShape();
    for (let v = c.volts[0]; v <= c.volts[1]; v += 0.01) {
      const mA = M.current(set.kind, v);
      if (mA > c.mA[1]) break;
      p.vertex(x(v), y(mA));
    }
    p.endShape();
    const s = M.share(set.kind, set.battery);
    p.fill(Chalk.yellow);
    p.noStroke();
    p.circle(x(s.diode), y(s.mA), 13);
  }

  function drawSwing() {
    const top = M.peak(set.kind, set.swing);
    words(`Tops reach ${two(top)} V of the source's ${set.swing.toFixed(1)} V`, W / 2, 22, 20, top >= 0.05 ? Chalk.green : Chalk.pink, p.CENTER);
    // The chart's height stands for 1, 2, 4, or 6 volts each way, whichever is the least that holds the swing, so a small swing is still easy to see
    const full = [1, 2, 4, 6].find((v) => set.swing <= v);
    const [left, right, mid, scale] = [40, W - 20, 230, 168 / full];
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(left, mid, right, mid);
    for (const v of [-full, -full / 2, full / 2, full]) {
      p.stroke(Chalk.dim);
      p.line(left - 4, mid - v * scale, left + 4, mid - v * scale);
      words(`${v}`, left - 8, mid - v * scale, 17, Chalk.dim, p.RIGHT);
    }
    const points = M.wave(set.kind, set.swing);
    for (const [key, tint, weight] of [["source", Chalk.dim, 1.5], ["out", Chalk.yellow, 4]]) {
      p.noFill();
      p.stroke(tint);
      p.strokeWeight(weight);
      p.beginShape();
      for (let swing = 0; swing < 2; swing++) points.forEach((pt, k) => p.vertex(left + ((swing + k / (points.length - 1)) / 2) * (right - left), mid - pt[key] * scale));
      p.endShape();
    }
    words("thin line: the source, in volts", left, 426, 19, Chalk.dim);
    words("thick line: across the resistor", left, 452, 19, Chalk.yellow);
  }

  p.draw = () => {
    tick++;
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "junction") {
      drawStrip();
      drawCurve();
    } else drawSwing();
    p.pop();
  };
});
