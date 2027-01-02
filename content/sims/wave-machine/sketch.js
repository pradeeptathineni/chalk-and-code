// Wave machine: a wave carries energy along, but each bit of the rope only moves up and down.
// Shake the end by hand, let a machine shake it, change the speed, and send single pulses into a wall or a ring.
// The rope is in model.js. For a steady wave, speed = wavelength × frequency.

(() => {
  const M = WaveModel;
  const { dot, text } = Draw;
  const RED = 60; // the marked point
  const set = { amp: 50, freq: 1, speed: 2, slinky: false, far: "open" };
  let rope = M.rope(), spare = 0, phase = 0, steady = false, hand = null, held = 0, easing = 0, far = 0;
  const sentTo = new Set();

  const length = () => M.GAPS * M.GAP;
  const wavelength = () => set.speed / set.freq;

  function still() {
    rope = M.rope();
    spare = phase = held = easing = far = 0;
    hand = null;
  }

  function words(ui) {
    if (!ui.out) return;
    ui.out.set("l", steady ? `${wavelength().toFixed(2)} m` : "–");
    ui.out.set("f", steady ? `${set.freq.toFixed(1)} Hz` : "–");
    ui.out.set("v", `${set.speed.toFixed(1)} m/s`);
  }

  function send(ui, way, sign) {
    // A single pulse is clearest on a rope that nothing is shaking
    if (steady) { steady = false; still(); ui.rebuild(); words(ui); }
    ui.paused = false;
    M.pulse(rope, way > 0 ? 14 : M.GAPS - 14, way, sign * set.amp);
    ui.say(set.far === "wall" ? "Watch it at the wall: which way up does it come back?" : set.far === "ring" ? "Watch the ring: which way up does it come back, and how high?" : "One pulse. It carries energy along, and the rope stays where it was.");
    if (set.far !== "open") sentTo.add(set.far);
    if (ui.step === 3 && sentTo.size === 2) ui.done();
  }

  const FAR = { open: "Runs off the end", wall: "Tied to a wall", ring: "Free to slide on a pole" };

  function advance() {
    let left = null;
    // The end follows the finger over a few steps: a jump from one step to the next would ripple the whole rope
    if (hand !== null) left = held += (hand - held) * 0.2;
    else if (steady) {
      phase += 2 * Math.PI * set.freq * M.stepTime(set.speed);
      left = set.amp * Math.sin(phase);
    } else if (easing) {
      // A hand that lets go brings the end back to rest, and then is out of the way
      easing = Math.abs(easing) < 1 ? 0 : easing * 0.85;
      left = easing;
    }
    M.step(rope, left, set.far);
  }

  // Where point i is drawn: between the last two steps, so a slow wave still moves smoothly
  const at = (i, part) => rope.before[i] + (rope.now[i] - rope.before[i]) * part;
  const place = (ui) => ({ x0: 20, wide: ui.W - 40, mid: ui.H * 0.45, unit: Math.min(1.15, ui.H / 260) * 0.9 });

  SimSteps({
    about: "A rope seen from the side, with one bead marked red. Drag the left end up and down to shake it. With the keyboard, the up and down arrows send a pulse.",
    steps: [
      { task: "Shake the left end up and down. Does the red bead ever move along the rope?" },
      { task: "Let the machine shake it. Change how fast and how far. What happens to the wavelength?" },
      { task: "Now change the wave speed, and leave the shaking alone. What happens to the wavelength?" },
      { task: "Send one pulse into a wall, then into a sliding ring. Which way up does each come back?" },
      { task: "Everything together. Make two pulses meet, or find a shaking that stands still against a wall.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 250] : [760, 320]),
    reset(ui) {
      steady = ui.step === 1 || ui.step === 2 || ui.step === 4;
      Object.assign(set, { far: "open", slinky: false });
      if (ui.step < 2) set.speed = 2;
      if (ui.step < 1) Object.assign(set, { amp: 50, freq: 1 });
      sentTo.clear();
      still();
      ui.out = ui.step >= 1 ? SimKit.readouts(ui.readouts, { l: "Wavelength", f: "Frequency", v: "Speed" }) : null;
      words(ui);
      // A shaking machine is movement nobody asked for
      if (ui.calm && steady) ui.paused = true;
      ui.say(ui.paused ? "Press Play to see it move." : steady ? "Watch the red bead: it only goes up and down." : "The rope is at rest.");
    },
    controls(ui) {
      if (ui.has(1)) ui.button("Steady wave", () => {
        steady = !steady;
        still();
        ui.rebuild();
        words(ui);
        ui.say(steady ? "The machine is shaking the end." : "The machine is off. The rope is at rest.");
      }, { on: steady, key: "steady" });
      if (ui.has(3)) ui.button("Pulse from the left", () => send(ui, 1, 1));
      if (ui.has(4)) {
        ui.button("Pulse from the right", () => send(ui, -1, 1));
        ui.button("Upside-down pulse from the right", () => send(ui, -1, -1));
      }
      if (ui.has(3)) for (const [key, label] of Object.entries(FAR)) ui.button(label, () => {
        // The wave on the rope stays: only what the far end is tied to changes
        set.far = key;
        ui.rebuild();
        words(ui);
        ui.say(key === "wall" ? "The far end is tied to a wall and can't move. Send a pulse." : key === "ring" ? "The far end is a ring, free to slide up and down a pole. Send a pulse." : "A wave runs off the far end.");
      }, { on: set.far === key });
      ui.time();
      const slider = (key, label, min, max, step, unit, digits) => SimKit.slider(ui.controls, { label, min, max, step, value: set[key], unit, digits, onChange: (n) => {
        set[key] = n;
        words(ui);
        if (steady) ui.say(`One wavelength is now ${wavelength().toFixed(2)} m, and ${wavelength().toFixed(2)} × ${set.freq.toFixed(1)} = ${set.speed.toFixed(1)} m/s, the speed.`);
        if ((ui.step === 1 && key === "freq") || (ui.step === 2 && key === "speed")) ui.done();
      } });
      if (ui.has(1)) {
        slider("amp", "Amplitude", 10, 90, 1, "cm", 0);
        slider("freq", "Frequency", 0.2, 3, 0.1, "Hz", 1);
      }
      if (ui.has(2)) slider("speed", "Wave speed", 0.5, 4, 0.1, "m/s", 1);
      if (ui.has(4)) SimKit.checkbox(ui.controls, { label: "Slinky (push and pull) instead of rope", checked: set.slinky, onChange: (on) => {
        set.slinky = on;
        ui.say(on ? "Each coil goes back and forth. Find where they bunch up and where they spread out." : "Each bead goes up and down.");
      } });
    },
    tick(ui, dt) {
      const one = M.stepTime(set.speed);
      for (spare += dt; spare >= one; spare -= one) advance();
      // How far the red bead has travelled up and down, in all
      far = Math.max(far, Math.abs(rope.now[RED]));
      if (ui.step === 0 && far > 20 && Math.abs(rope.now[RED]) < 3) {
        ui.say("The wave went past. The red bead moved up and down, and stayed where it was.");
        ui.done();
      }
    },
    hit(ui, p) {
      const { x0 } = place(ui);
      return p.x < x0 + 70;
    },
    down(ui, p) {
      steady = false;
      ui.paused = false;
      ui.rebuild();
      words(ui);
      this.move(ui, p);
    },
    move(ui, p) {
      const { mid, unit } = place(ui);
      hand = Math.max(-90, Math.min(90, (mid - p.y) / unit));
    },
    up() {
      easing = held;
      held = 0;
      hand = null;
    },
    key(ui, key) {
      if (key !== "ArrowUp" && key !== "ArrowDown") return false;
      send(ui, 1, key === "ArrowUp" ? 1 : -1);
      return true;
    },
    draw(ui, g) {
      const { x0, wide, mid, unit } = place(ui);
      const part = Math.min(1, spare / M.stepTime(set.speed));
      const x = (i) => x0 + (i / M.GAPS) * wide;
      const line = (x1, y1, x2, y2, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.setLineDash([4, 6]);
      line(x0, mid, x0 + wide, mid, Chalk.dim, 1);
      g.setLineDash([]);
      if (set.slinky) {
        for (let i = 0; i <= M.GAPS; i += 3) {
          const side = x(i) + (0.35 * at(i, part) * wide) / 880;
          line(side, mid - 45, side, mid + 45, i === RED ? Chalk.pink : Chalk.blue, i === RED ? 4 : 1.5);
        }
      } else {
        g.strokeStyle = Chalk.chalk;
        g.lineWidth = 3;
        g.beginPath();
        for (let i = 0; i <= M.GAPS; i++) g[i ? "lineTo" : "moveTo"](x(i), mid - at(i, part) * unit);
        g.stroke();
        for (let i = 0; i <= M.GAPS; i += 6) dot(g, x(i), mid - at(i, part) * unit, i === RED ? 6 : 3, i === RED ? Chalk.pink : Chalk.blue);
        // What the far end is tied to
        if (set.far === "wall") line(x(M.GAPS) + 5, mid - 95, x(M.GAPS) + 5, mid + 95, Chalk.chalk, 5);
        if (set.far === "ring") {
          line(x(M.GAPS), mid - 100, x(M.GAPS), mid + 100, Chalk.chalk, 3);
          g.strokeStyle = Chalk.yellow;
          g.lineWidth = 3;
          g.beginPath(); g.arc(x(M.GAPS), mid - at(M.GAPS, part) * unit, 8, 0, 7); g.stroke();
        }
      }
      // The hand on the near end
      const end = set.slinky ? 0 : at(0, part);
      dot(g, x0, mid - end * unit, 12, Chalk.chalk);
      if (ui.step === 0) text(g, "shake here", x0 - 6, mid + 40, Chalk.dim, 12, "left");
      // One wavelength, measured under the rope
      const span = (wavelength() / length()) * wide;
      const ruler = ui.H - 38;
      if (steady && span < wide - 40) {
        const from = x0 + 40;
        line(from, ruler, from + span, ruler, Chalk.yellow, 2);
        line(from, ruler - 6, from, ruler + 6, Chalk.yellow, 2);
        line(from + span, ruler - 6, from + span, ruler + 6, Chalk.yellow, 2);
        text(g, "one wavelength", Math.max(from + 50, from + span / 2), ruler - 10, Chalk.yellow, 12);
      }
      for (let m = 0; m <= 8; m += 2) text(g, `${m} m`, x0 + (m / length()) * wide, ui.H - 8, Chalk.dim, 11);
    },
  });
})();
