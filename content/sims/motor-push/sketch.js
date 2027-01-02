// The push on a wire: a wire, then a loop, between the poles of a magnet. The physics is in model.js.

const M = MotorModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { teslas: 0.2, amps: 2, loop: false, commutator: false, hand: 0, fields: false };
let spin = { angle: 0, speed: 0 };
let grab = null; // the loop held by a finger
let readouts;

const milli = (n, unit) => `${(n * 1000).toFixed(Math.abs(n) < 0.01 ? 1 : 0)} m${unit}`;

function describe() {
  const angle = still ? (set.hand * Math.PI) / 180 : spin.angle;
  const force = M.push(set.teslas, set.amps);
  readouts.set("f", force === 0 ? "none" : `${milli(Math.abs(force), "N")}${set.loop ? "" : force > 0 ? ", up" : ", down"}`);
  readouts.set("t", set.loop ? `${(Math.abs(M.turning(set.teslas, set.amps, angle, set.commutator)) * 1000).toFixed(2)} mN·m` : "bend the wire into a loop");
  readouts.set("s", set.loop && !still ? `${Math.abs(spin.speed / (2 * Math.PI)).toFixed(1)} turns a second${Math.abs(spin.speed) < 0.3 ? "" : spin.speed > 0 ? ", counterclockwise" : ", clockwise"}` : set.loop ? "turn it by hand below" : "–");
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 440;
  let narrow = false;
  let handRow;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // Why the loop at this angle would turn one way, the other, or not at all
  function why() {
    const angle = still ? (set.hand * Math.PI) / 180 : spin.angle;
    const turn = M.turning(set.teslas, set.amps, angle, set.commutator);
    if (set.amps === 0) return "No current, so no push at any angle.";
    const degrees = Math.round((((angle * 180) / Math.PI) % 360 + 360) % 360);
    if (Math.abs(turn) < 0.0002) return `At ${degrees}° the two pushes pull straight apart along the arm. Nothing turns it: a stall, unless it is already spinning.`;
    return `At ${degrees}° the pushes turn it ${turn > 0 ? "counterclockwise" : "clockwise"}.${set.commutator ? " The swapped current keeps the push the same way round after half a turn." : " Half a turn on, the push is the other way, so it rocks back."}`;
  }

  // Take hold of the loop and turn it to any angle; let go with a flick to spin it
  function hands(canvas) {
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width - W / 2, y = ((e.clientY - box.top) * H) / box.height - (H / 2 - (narrow ? 30 : 12));
      return { far: Math.hypot(x, y), angle: Math.atan2(-y, x) };
    };
    const takes = (e) => set.loop && at(e).far < 140;
    const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !takes(e)) return;
      grab = { offset: spin.angle - at(e).angle, last: e.timeStamp, speed: 0 };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!grab) return;
      const to = at(e).angle + grab.offset, dt = Math.max((e.timeStamp - grab.last) / 1000, 0.008);
      grab.speed = near(to, spin.angle) / dt;
      grab.last = e.timeStamp;
      spin = { angle: spin.angle + near(to, spin.angle), speed: 0 };
      if (still) { set.hand = Math.round((((spin.angle * 180) / Math.PI) % 360 + 360) % 360); handRow.set(set.hand); }
      document.getElementById("say").textContent = why();
      changed();
    });
    const let_go = (e) => {
      if (!grab) return;
      if (e.timeStamp - grab.last < 100) spin = { angle: spin.angle, speed: Math.max(-20, Math.min(20, grab.speed)) };
      grab = null;
      document.getElementById("say").textContent = why();
    };
    canvas.addEventListener("pointerup", let_go);
    canvas.addEventListener("pointercancel", let_go);
  }

  function changed() {
    describe();
    if (still) p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A view along a wire between the north and south poles of a magnet, with an arrow for the push on the wire. With the loop, two wire ends on a turning arm. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Push on each wire", t: "Turning effect", s: "Speed" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Current", min: -3, max: 3, step: 0.5, value: set.amps, unit: "A", digits: 1, onChange: (v) => { set.amps = v; changed(); } });
    SimKit.slider(controls, { label: "Magnet", min: 0.05, max: 0.5, step: 0.05, value: set.teslas, unit: "T", digits: 2, onChange: (v) => { set.teslas = v; changed(); } });
    if (still) {
      handRow = SimKit.slider(controls, { label: "Turn the loop by hand", min: 0, max: 360, step: 15, value: 0, unit: "°", digits: 0, onChange: (v) => { set.hand = v; changed(); } });
      handRow.input.disabled = true;
    }
    const parts = document.getElementById("parts");
    SimKit.checkbox(parts, { label: "Show the two fields adding", checked: false, onChange: (on) => {
      set.fields = on;
      document.getElementById("say").textContent = on ? "Each arrow is the magnet's field plus the wire's own, added. Long arrows: a strong field. Short arrows: a weak one. The wire's field is drawn far stronger than in life, so you can see it." : "One wire. The magnet's field points from N to S.";
      changed();
    } });
    SimKit.checkbox(parts, { label: "Bend the wire into a loop", checked: false, onChange: (on) => {
      set.loop = on;
      spin = { angle: 0, speed: 0 };
      if (handRow) handRow.input.disabled = !on;
      document.getElementById("say").textContent = on ? (still ? "A loop on an axle. Motion is reduced, so turn it with the slider and read the turning effect." : "A loop on an axle. One side is pushed up and the other down.") : "One wire. The magnet's field points from N to S.";
      changed();
    } });
    SimKit.checkbox(parts, { label: "Swap the current every half turn", checked: false, onChange: (on) => {
      set.commutator = on;
      // A loop resting upright gets no push. Flick it just past, as a real motor coasts through
      if (on && set.loop && !still && set.amps !== 0 && Math.abs(spin.speed) < 0.3 && Math.abs(Math.cos(spin.angle)) < 0.1) spin = { angle: spin.angle + 0.3 * Math.sign(set.amps), speed: 0 };
      changed();
    } });
    hands(canvas.elt);
    window.addEventListener("chalk-theme-change", () => p.redraw());
    document.getElementById("say").textContent = "One wire. The magnet's field points from N to S.";
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 540 : 440;
    SimKit.fit(p, stage, W / H);
    changed();
    p.redraw();
  };

  // A wire seen end on: a dot for current coming toward you, a cross for current going away
  function wireEnd(x, y, toward, live) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.circle(x, y, 30);
    if (!live) return;
    if (toward) {
      p.noStroke();
      p.fill(Chalk.chalk);
      p.circle(x, y, 9);
    } else {
      p.line(x - 7, y - 7, x + 7, y + 7);
      p.line(x - 7, y + 7, x + 7, y - 7);
    }
  }

  // An arrow for a push, up the screen when the force is positive
  function pushArrow(x, y, force) {
    if (force === 0) return;
    const long = Math.sign(force) * (22 + (Math.abs(force) / 0.075) * (narrow ? 90 : 100));
    const start = Math.sign(force) * 20;
    p.push();
    p.strokeWeight(3.5);
    SimKit.arrow(p, x, y - start, 0, -long - Math.sign(force) * 6, Chalk.yellow);
    p.pop();
  }

  p.draw = () => {
    if (!still && set.loop && !grab) {
      spin = M.step(spin, set.teslas, set.amps, set.commutator, Math.min(p.deltaTime, 100) / 1000);
      if (p.frameCount % 6 === 0) describe();
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const cx = W / 2;
    const cy = H / 2 - (narrow ? 30 : 12);
    const pole = narrow ? 64 : 110;
    const gap = narrow ? 320 : 520;
    const tall = narrow ? 300 : 280;
    const left = cx - gap / 2;
    const right = cx + gap / 2;

    // The magnet's poles
    p.noStroke();
    p.fill(Chalk.pink);
    p.rect(left - pole, cy - tall / 2, pole, tall, 6);
    p.fill(Chalk.blue);
    p.rect(right, cy - tall / 2, pole, tall, 6);
    words("N", left - pole / 2, cy, Chalk.board, 26);
    words("S", right + pole / 2, cy, Chalk.board, 26);

    // The field across the gap: more lines for a stronger magnet
    const adding = set.fields && !set.loop;
    const lines = adding ? 0 : 2 + Math.round(set.teslas / 0.05);
    for (let i = 0; i < lines; i++) {
      const y = cy - tall / 2 + ((i + 0.5) / lines) * tall;
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.line(left + 6, y, right - 6, y);
      for (const part of [0.14, 0.86]) {
        const x = left + part * gap;
        p.line(x, y, x - 8, y - 5);
        p.line(x, y, x - 8, y + 5);
      }
    }

    // The two fields added at each spot: an arrow as long as the magnet's own fills half its place
    if (adding) {
      const cell = narrow ? 40 : 46;
      for (let x = left + cell * 0.7; x < right - cell * 0.4; x += cell) for (let y = cy - tall / 2 + cell * 0.5; y < cy + tall / 2; y += cell) {
        if (Math.hypot(x - cx, y - cy) < 20) continue;
        const own = M.wireField(set.amps, (x - cx) / 20, (cy - y) / 20), across = set.teslas + own.right;
        const size = Math.hypot(across, own.up), long = Math.min(cell * 0.9, (size / set.teslas) * cell * 0.45);
        if (long < 4) continue;
        p.push();
        p.strokeWeight(2);
        SimKit.arrow(p, x - ((across / size) * long) / 2, y + ((own.up / size) * long) / 2, (across / size) * long, (-own.up / size) * long, size > set.teslas * 1.15 ? Chalk.green : Chalk.dim);
        p.pop();
      }
    }

    const force = M.push(set.teslas, set.amps);
    if (!set.loop) {
      pushArrow(cx, cy, force);
      wireEnd(cx, cy, set.amps > 0, set.amps !== 0);
      if (force !== 0) words(`push ${milli(Math.abs(force), "N")}`, cx + (narrow ? 22 : 26), cy - Math.sign(force) * (narrow ? 70 : 60), Chalk.yellow, 14, p.LEFT);
    } else {
      const angle = still ? (set.hand * Math.PI) / 180 : spin.angle;
      const reach = narrow ? 92 : 100;
      const ax = Math.cos(angle) * reach;
      const ay = -Math.sin(angle) * reach;
      const first = M.sideCurrent(set.amps, angle, set.commutator);
      const each = M.push(set.teslas, first);
      // The arm joining the two sides, and the axle
      p.stroke(Chalk.chalk);
      p.strokeWeight(5);
      p.line(cx - ax, cy - ay, cx + ax, cy + ay);
      pushArrow(cx + ax, cy + ay, each);
      pushArrow(cx - ax, cy - ay, -each);
      wireEnd(cx + ax, cy + ay, first > 0, first !== 0);
      wireEnd(cx - ax, cy - ay, first < 0, first !== 0);
      p.noStroke();
      p.fill(Chalk.chalk);
      p.circle(cx, cy, 10);
    }
    words("field", left + gap * 0.5, cy - tall / 2 - (narrow ? 18 : 14), Chalk.dim, 13);
    if (narrow) {
      words("dot: current toward you", cx, H - 46, Chalk.dim, 13);
      words("cross: current away from you", cx, H - 20, Chalk.dim, 13);
    } else words("dot: current toward you    cross: current away from you", cx, H - 16, Chalk.dim, 13);
  };
});
