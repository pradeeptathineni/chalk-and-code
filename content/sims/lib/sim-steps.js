// apps/web/public/sims/lib/sim-steps.js - A simulation built up piece by piece. A row of steps sits over the drawing:
// each step adds one control, "Everything" holds them all and is always one tap away, and each step has one task line and
// one line that names what just happened. Dragging on the drawing takes the finger only where there is something to
// take hold of, so the page still scrolls and pinches everywhere else. Loaded after sim-draw.js and sim-kit.js, into a
// <main class="sim steps"> that holds only a title.
//
//   SimSteps({
//     about: "what the drawing shows, for a screen reader", start: 0,  // the step it opens on
//     steps: [{ task }, { task }, { task, name: "Everything", all: true }, { task, name: "Real numbers", extra: true }],
//     view: (ui, cssWidth) => [width, height],  // the drawing's own units; it is scaled to the page's width
//     reset(ui), controls(ui), draw(ui, g, p), tick(ui, dt),
//     hit(ui, point) -> true to take hold, down/move/up(ui, point), key(ui, key) -> true if used
//   })

window.SimSteps = (sim) => {
  const main = document.querySelector("main.sim");
  const make = (tag, className, parent = main) => parent.appendChild(Object.assign(document.createElement(tag), { className }));
  const row = make("div", "buttons step-row");
  const task = make("p", "task");
  const stage = make("div", "stage");
  const said = make("p", "said");
  said.setAttribute("aria-live", "polite");
  const readouts = make("div", "readouts");
  const buttons = make("div", "buttons");
  const controls = make("div", "controls");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Steps");

  const everything = sim.steps.findIndex((s) => s.all);
  const ui = {
    step: 0, W: 360, H: 360, paused: false, slow: false, readouts, controls, buttons,
    calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
    // Is the piece a step brings in the picture now?
    has: (n) => ui.step >= n && ui.step <= everything,
    // For a sim whose drawing grows or shrinks with what the learner adds
    resize: () => p && size(),
    say: (text) => { if (said.textContent !== text) said.textContent = text; },
    // This step's task is met: the next step asks to be pressed
    done: () => { if (ui.step < everything) row.children[ui.step + 1]?.classList.add("ready"); },
    button(label, onClick, { on, key = label, parent = buttons } = {}) {
      const b = SimKit.button(parent, { label, onClick });
      b.dataset.key = key;
      if (on !== undefined) { b.setAttribute("aria-pressed", on); if (on) b.className = "primary"; }
      return b;
    },
    // Anything that moves can be paused, slowed, and started over
    time() {
      ui.button(ui.paused ? "Play" : "Pause", () => { ui.paused = !ui.paused; ui.rebuild(); }, { key: "pause" });
      ui.button("Slow", () => { ui.slow = !ui.slow; ui.rebuild(); }, { on: ui.slow });
      ui.button("Reset", () => open(ui.step));
    },
    // The controls again, as they stand now, keeping the keyboard where it was
    rebuild() {
      const held = document.activeElement?.dataset?.key;
      buttons.textContent = controls.textContent = "";
      sim.controls(ui);
      // A button that went away leaves the keyboard on the first one, not nowhere
      if (held) ([...buttons.children].find((b) => b.dataset.key === held) ?? buttons.firstElementChild)?.focus();
    },
  };

  let p, canvas;
  const size = () => {
    const css = Math.min(stage.clientWidth || 360, 960);
    [ui.W, ui.H] = sim.view(ui, css);
    const tall = Math.round((css * ui.H) / ui.W);
    if (p.width !== css || p.height !== tall) p.resizeCanvas(css, tall, true);
  };

  function open(n) {
    ui.step = n;
    ui.paused = false;
    [...row.children].forEach((b, i) => {
      b.setAttribute("aria-pressed", i === n);
      b.classList.toggle("primary", i === n);
      b.classList.remove("ready");
    });
    task.textContent = sim.steps[n].task;
    readouts.textContent = "";
    said.textContent = "";
    size();
    sim.reset(ui);
    ui.rebuild();
  }

  sim.steps.forEach((s, i) => {
    const b = SimKit.button(row, { label: s.name ?? String(i + 1), onClick: () => open(i) });
    if (!s.name) b.setAttribute("aria-label", `Step ${i + 1}`);
  });

  new p5((sketch) => {
    p = sketch;
    let last = performance.now();
    p.setup = () => {
      const made = p.createCanvas(360, 360);
      made.parent(stage);
      canvas = made.elt;
      p.textFont("Helvetica");
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "application");
      canvas.setAttribute("aria-label", sim.about);
      open(sim.start ?? 0);
      listen();
    };
    p.windowResized = () => { const was = `${ui.W} ${ui.H}`; size(); if (`${ui.W} ${ui.H}` !== was) sim.reset(ui); };
    p.draw = () => {
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!ui.paused) sim.tick(ui, ui.slow ? dt / 4 : dt);
      const g = p.drawingContext;
      g.save();
      g.scale(p.width / ui.W, p.width / ui.W);
      sim.draw(ui, g, p);
      g.restore();
    };
  });

  function listen() {
    let holding = null;
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      return { x: ((e.clientX - box.left) * ui.W) / box.width, y: ((e.clientY - box.top) * ui.H) / box.height, t: e.timeStamp / 1000 };
    };
    // One finger on something to drag keeps the page still; anywhere else it scrolls, and two fingers always pinch
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1 && sim.hit?.(ui, at(e.touches[0]))) e.preventDefault();
    }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (holding !== null || e.button > 0) return;
      const point = at(e);
      if (!sim.hit?.(ui, point)) return;
      holding = e.pointerId;
      canvas.setPointerCapture(holding);
      sim.down?.(ui, point);
    });
    canvas.addEventListener("pointermove", (e) => { if (e.pointerId === holding) sim.move?.(ui, at(e)); });
    const lift = (e) => { if (e.pointerId !== holding) return; holding = null; sim.up?.(ui, at(e)); };
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointercancel", lift);
    canvas.addEventListener("keydown", (e) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey && sim.key?.(ui, e.key)) e.preventDefault();
    });
    window.addEventListener("chalk-theme-change", () => p.redraw());
  }

  return ui;
};

// Shapes the stepped simulations share, on the canvas's own context
window.Draw = {
  dot(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
  text(g, words, x, y, color, size = 13, align = "center") {
    g.fillStyle = color;
    g.font = `600 ${size}px Helvetica`;
    g.textAlign = align;
    g.fillText(words, x, y);
  },
  arrow(g, x, y, x2, y2, color, width = 3) {
    const a = Math.atan2(y2 - y, x2 - x), long = Math.hypot(x2 - x, y2 - y);
    if (long < 2) return;
    const head = Math.min(9, long);
    g.strokeStyle = g.fillStyle = color;
    g.lineWidth = width;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6); g.stroke();
    g.beginPath(); g.moveTo(x2, y2);
    g.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
    g.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
    g.fill();
  },
};
