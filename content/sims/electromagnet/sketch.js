// Electromagnets and generators: electricity and magnetism are two sides of one thing.
//
// Electromagnet: current flowing round a coil makes a magnetic field, just like a bar magnet.
//   strength ∝ turns of wire × current, and an iron core makes it many times stronger.
//
// The compass and the pile of paperclips can be carried anywhere around the coil. The field there is drawn from a pole at
// each end, falling off with the square of the distance, plus Earth's field for the compass.
//
// Generator: a magnet moving near a coil pushes current round the wire.
//   current ∝ turns of wire × how fast the field through the coil changes, so nothing at all flows if the magnet stops,
//   and it flows the other way once the magnet is past the middle.

const W = 960;
const H = 560;
const COIL = { x1: 300, x2: 540, y: 230, r: 46 }; // the coil, wound along the x axis
const CORE_BOOST = 40; // how many times stronger an iron core makes this coil (real cores: hundreds)

let mode = "electromagnet";
let turns, current, core, readouts;
let reversed = false;
let switchOn = true;

// Generator state
let magnetX = 120;
let lastMagnetX = 120;
let made = 0; // current made, smoothed for the meter
let dragging = null; // "magnet", "compass", or "clips"
const compass = { x: 800, y: 140 };
const pile = { x: 690, y: 380 };
let auto = false;
let autoT = 0;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let turnsCtl, currentCtl, coreCtl, switchBtn, reverseBtn, autoBtn, emBtn, genBtn;

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    stage.tabIndex = 0;
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "Coil. The arrow keys move the compass, or the magnet in Generator; Shift and the arrows move the paperclips.");
    stage.addEventListener("keydown", keys);
    p.textFont("Helvetica");
    // Bigger labels on a phone, where the whole board is drawn small
    const plain = p.textSize.bind(p);
    p.textSize = (n) => plain(p.width < 560 ? n * (n < 14 ? 2 : 1.5) : n);

    const controls = document.getElementById("controls");
    turns = SimKit.slider(controls, { label: "Turns of wire", min: 5, max: 50, step: 1, value: 20, digits: 0 });
    current = SimKit.slider(controls, { label: "Current", min: 0, max: 3, step: 0.1, value: 1.5, unit: "A" });
    core = SimKit.checkbox(controls, { label: "Iron nail inside the coil", checked: true });
    turnsCtl = turns.input.parentElement;
    currentCtl = current.input.parentElement;
    coreCtl = core.input.parentElement;

    const buttons = document.getElementById("buttons");
    emBtn = SimKit.button(buttons, { label: "Electromagnet", primary: true, onClick: () => setMode("electromagnet") });
    genBtn = SimKit.button(buttons, { label: "Generator", onClick: () => setMode("generator") });
    switchBtn = SimKit.button(buttons, { label: "Switch off", onClick: () => { switchOn = !switchOn; switchBtn.textContent = switchOn ? "Switch off" : "Switch on"; } });
    reverseBtn = SimKit.button(buttons, { label: "Reverse the battery", onClick: () => (reversed = !reversed) });
    autoBtn = SimKit.button(buttons, { label: "Move it for me", onClick: () => { auto = !auto; autoBtn.textContent = auto ? "Stop moving" : "Move it for me"; } });

    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Strength", b: "Paperclips lifted", c: "Compass turned" });
    setMode("electromagnet");
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function setMode(m) {
    mode = m;
    const em = m === "electromagnet";
    currentCtl.style.display = em ? "" : "none";
    coreCtl.style.display = em ? "" : "none";
    switchBtn.style.display = em ? "" : "none";
    reverseBtn.style.display = em ? "" : "none";
    autoBtn.style.display = em ? "none" : "";
    turnsCtl.style.display = "";
    emBtn.className = em ? "primary" : "";
    genBtn.className = em ? "" : "primary";
    readouts.relabel(em);
  }

  const mx = () => (p.mouseX * W) / p.width;
  const my = () => (p.mouseY * W) / p.width;
  const within = (v, low, high) => Math.min(high, Math.max(low, v));
  function carry(what, x, y) {
    if (what === "magnet") magnetX = within(x, 70, W - 70);
    else Object.assign(what === "compass" ? compass : pile, { x: within(x, 60, W - 60), y: within(y, 60, H - 80) });
  }
  function take(what) {
    dragging = what;
    if (what === "magnet") {
      auto = false;
      autoBtn.textContent = "Move it for me";
    }
  }
  p.mousePressed = () => {
    if (mode === "generator") {
      if (Math.abs(mx() - magnetX) > 90 || Math.abs(my() - COIL.y) > 60) return;
      take("magnet");
    } else if (Math.hypot(mx() - compass.x, my() - compass.y) < 80) take("compass");
    else if (Math.hypot(mx() - pile.x, my() - pile.y) < 80) take("clips");
    else return;
    return false;
  };
  p.mouseDragged = () => {
    if (!dragging) return;
    carry(dragging, mx(), my());
    return false;
  };
  p.mouseReleased = () => {
    dragging = null;
  };
  // The arrow keys carry the compass or the magnet, and with Shift the paperclips
  function keys(event) {
    const step = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[event.key];
    if (!step) return;
    event.preventDefault();
    const what = mode === "generator" ? "magnet" : event.shiftKey ? "clips" : "compass";
    take(what);
    const at = what === "magnet" ? { x: magnetX, y: COIL.y } : what === "compass" ? compass : pile;
    carry(what, at.x + step[0], at.y + step[1]);
    dragging = null;
  }
  const poles = () => {
    const dir = reversed ? -1 : 1;
    return { north: { x: dir > 0 ? COIL.x2 + 20 : COIL.x1 - 20, y: COIL.y }, south: { x: dir > 0 ? COIL.x1 - 20 : COIL.x2 + 20, y: COIL.y } };
  };

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    if (mode === "electromagnet") drawElectromagnet();
    else drawGenerator();
  };

  // ---------- Electromagnet ----------

  function strength() {
    if (!switchOn) return 0;
    return turns.value() * current.value() * (core.value() ? CORE_BOOST : 1);
  }

  function drawElectromagnet() {
    const B = strength();
    const dir = reversed ? -1 : 1; // +1: north pole on the right
    const n = turns.value();

    // Field lines: the coil acts like a bar magnet with poles at its ends.
    if (B > 0) {
      const alpha = Math.min(160, 25 + B / 12);
      const { north, south } = poles();
      p.noFill();
      p.stroke(SimKit.fade(p, Chalk.chalk, alpha));
      for (let k = 1; k <= 5; k++) {
        const h = 40 + k * 34;
        p.bezier(north.x, north.y, north.x + dir * h, north.y - h * 1.6, south.x - dir * h, south.y - h * 1.6, south.x, south.y);
        p.bezier(north.x, north.y, north.x + dir * h, north.y + h * 1.6, south.x - dir * h, south.y + h * 1.6, south.x, south.y);
      }
    }

    // Iron nail
    if (core.value()) {
      p.noStroke();
      p.fill(Chalk.dim);
      p.rect(COIL.x1 - 30, COIL.y - 12, COIL.x2 - COIL.x1 + 60, 24, 3);
      p.triangle(COIL.x2 + 30, COIL.y - 12, COIL.x2 + 30, COIL.y + 12, COIL.x2 + 60, COIL.y);
      p.rect(COIL.x1 - 40, COIL.y - 20, 12, 40, 2);
    }

    // Coil: one loop drawn for each turn
    p.noFill();
    p.strokeWeight(3);
    p.stroke(Chalk.yellow);
    for (let i = 0; i < n; i++) {
      const x = COIL.x1 + ((i + 0.5) * (COIL.x2 - COIL.x1)) / n;
      p.ellipse(x, COIL.y, 12, COIL.r * 2);
    }
    p.strokeWeight(1);

    // Pole labels
    if (B > 0) {
      p.noStroke();
      p.textSize(22);
      p.textAlign(p.CENTER, p.CENTER);
      p.fill(Chalk.pink);
      p.text("N", dir > 0 ? COIL.x2 + 40 : COIL.x1 - 60, COIL.y - 50);
      p.fill(Chalk.blue);
      p.text("S", dir > 0 ? COIL.x1 - 60 : COIL.x2 + 40, COIL.y - 50);
    }

    // Wires and battery
    const by = 470;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.noFill();
    p.line(COIL.x1, COIL.y + COIL.r, COIL.x1, by);
    p.line(COIL.x2, COIL.y + COIL.r, COIL.x2, by);
    p.line(COIL.x1, by, 390, by);
    p.line(450, by, COIL.x2, by);
    p.strokeWeight(1);
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(390, by - 22, 60, 44, 4);
    p.fill(Chalk.yellow);
    p.rect(390 + (reversed ? 0 : 52), by - 22, 8, 44);
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(reversed ? "+   −" : "−   +", 420, by);
    p.textSize(13);
    p.text(switchOn ? `battery: ${current.value().toFixed(1)} A` : "switched off", 420, by + 36);

    // Moving dots show the current flowing (faster dots = more current)
    if (B > 0) {
      const speed = current.value() * (reversed ? -1 : 1);
      const path = [[COIL.x2, by], [COIL.x2, COIL.y + COIL.r], [COIL.x1, COIL.y + COIL.r], [COIL.x1, by], [390, by]];
      const total = path.reduce((s, pt, i) => (i ? s + Math.hypot(pt[0] - path[i - 1][0], pt[1] - path[i - 1][1]) : 0), 0);
      p.fill(Chalk.yellow);
      for (let k = 0; k < 12; k++) {
        let d = (((p.frameCount * speed * 2 + (k * total) / 12) % total) + total) % total;
        for (let i = 1; i < path.length; i++) {
          const seg = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          if (d <= seg) {
            const t = d / seg;
            p.circle(path[i - 1][0] + t * (path[i][0] - path[i - 1][0]), path[i - 1][1] + t * (path[i][1] - path[i - 1][1]), 6);
            break;
          }
          d -= seg;
        }
      }
    }

    // Paperclips: a pile on the table, and a chain hanging from the right end
    // The pile answers to whichever end is nearer, and less the further off it is
    const ends = [COIL.x1 - 60, COIL.x2 + 60].map((x) => ({ x, away: Math.hypot(pile.x - x, pile.y - COIL.y - 40) }));
    const near = ends[0].away < ends[1].away ? ends[0] : ends[1];
    const lifted = Math.min(12, Math.floor((B / 120) * Math.min(1, (200 / near.away) ** 3)));
    const tipX = near.x;
    for (let i = 0; i < lifted; i++) clip(tipX + (i % 2 ? 6 : -6), COIL.y + 22 + i * 18, i % 2 ? 0.3 : -0.3);
    for (let i = 0; i < 12 - lifted; i++) clip(pile.x - 33 + (i % 4) * 22, pile.y + 10 - Math.floor(i / 4) * 10, (i * 1.7) % 3);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.CENTER, p.TOP);
    p.text("drag the clips", pile.x, pile.y + 26);

    // Compass: lines up with Earth's field (pointing up the screen) plus the coil's field.
    const { x: cx, y: cy } = compass;
    // Out of the north pole and into the south one
    const { north, south } = poles();
    const pull = (pole) => {
      const dx = cx - pole.x, dy = cy - pole.y, away = Math.max(60, Math.hypot(dx, dy));
      return [(50 * B * dx) / away ** 3, (50 * B * dy) / away ** 3];
    };
    const [nx, ny] = pull(north), [sx, sy] = pull(south);
    const angle = Math.atan2(nx - sx, 1 - (ny - sy)); // 0 = pointing north (up)
    p.noStroke();
    p.fill(255, 255, 255, 30);
    p.circle(cx, cy, 110);
    p.stroke(Chalk.dim);
    p.noFill();
    p.circle(cx, cy, 110);
    p.push();
    p.translate(cx, cy);
    p.rotate(angle);
    p.noStroke();
    p.fill(Chalk.pink);
    p.triangle(-8, 0, 8, 0, 0, -44);
    p.fill(Chalk.chalk);
    p.triangle(-8, 0, 8, 0, 0, 44);
    p.pop();
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.CENTER, p.TOP);
    p.text("drag the compass", cx, cy + 62);

    readouts.set("a", B ? `${Math.round(B)} = ${n} turns × ${current.value().toFixed(1)} A${core.value() ? " × 40 for the iron core" : ""}` : "0: no current, no magnet");
    readouts.set("b", `${lifted}`);
    readouts.set("c", `${Math.round((Math.abs(angle) * 180) / Math.PI)}° ${angle > 0.01 ? "to the right" : angle < -0.01 ? "to the left" : ""}`.trim());
  }

  function clip(x, y, rot) {
    p.push();
    p.translate(x, y);
    p.rotate(rot);
    p.noFill();
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.rect(-4, -8, 8, 16, 4);
    p.strokeWeight(1);
    p.pop();
  }

  // ---------- Generator ----------

  function drawGenerator() {
    if (auto) {
      autoT += 0.04;
      magnetX = 420 + 330 * Math.sin(autoT * 0.6);
    }
    // Faraday's discovery: only a *changing* field makes current.
    const v = magnetX - lastMagnetX; // pixels moved this frame
    lastMagnetX = magnetX;
    // The field through the coil is most when the magnet is in the middle; what makes current is how fast it changes
    const off = (magnetX - (COIL.x1 + COIL.x2) / 2) / 160;
    const slope = -2 * off * Math.exp(-off * off) * 1.17; // 1 at its steepest
    const target = turns.value() * v * slope * 0.05;
    made += (target - made) * 0.25;

    // Coil (no core)
    const n = turns.value();
    p.noFill();
    p.strokeWeight(3);
    p.stroke(Chalk.yellow);
    for (let i = 0; i < n; i++) {
      const x = COIL.x1 + ((i + 0.5) * (COIL.x2 - COIL.x1)) / n;
      p.ellipse(x, COIL.y, 12, COIL.r * 2);
    }
    p.strokeWeight(1);

    // Bar magnet (draggable)
    p.noStroke();
    p.fill(Chalk.blue);
    p.rect(magnetX - 60, COIL.y - 16, 60, 32, 6, 0, 0, 6);
    p.fill(Chalk.pink);
    p.rect(magnetX, COIL.y - 16, 60, 32, 0, 6, 6, 0);
    p.fill(Chalk.board);
    p.textSize(18);
    p.textAlign(p.CENTER, p.CENTER);
    p.text("S", magnetX - 30, COIL.y + 1);
    p.text("N", magnetX + 30, COIL.y + 1);
    p.fill(Chalk.dim);
    p.textSize(13);
    p.text("drag me ↔", magnetX, COIL.y - 32);

    // Wires: coil → meter → back to the coil, with a bulb in the right-hand wire
    const by = 450;
    const bulbY = 360;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(COIL.x1, COIL.y + COIL.r, COIL.x1, by);
    p.line(COIL.x2, COIL.y + COIL.r, COIL.x2, bulbY - 16);
    p.line(COIL.x2, bulbY + 16, COIL.x2, by);
    p.line(COIL.x1, by, 360, by);
    p.line(480, by, COIL.x2, by);
    p.strokeWeight(1);

    // Meter: needle swings one way as the magnet goes in, the other way as it comes out.
    const mcx = 420;
    p.noStroke();
    p.fill(Chalk.grid);
    p.arc(mcx, by + 10, 120, 120, Math.PI, 2 * Math.PI);
    p.stroke(Chalk.dim);
    p.noFill();
    p.arc(mcx, by + 10, 120, 120, Math.PI, 2 * Math.PI);
    const needle = Math.max(-1.3, Math.min(1.3, made * 0.5));
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.line(mcx, by + 10, mcx + 52 * Math.sin(needle), by + 10 - 52 * Math.cos(needle));
    p.strokeWeight(1);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(13);
    p.textAlign(p.CENTER, p.TOP);
    p.text("current meter", mcx, by + 18);

    // Bulb glows with the size of the current, whichever way it flows.
    const glow = Math.min(1, Math.abs(made) / 2);
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.yellow, 30 + 160 * glow));
    p.circle(COIL.x2, bulbY, 32 + 50 * glow);
    p.fill(SimKit.fade(p, Chalk.yellow, 90 + 165 * glow));
    p.circle(COIL.x2, bulbY, 30);
    p.fill(Chalk.dim);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("bulb", COIL.x2 + 50, bulbY);

    readouts.set("a", `${made > -0.005 ? "" : "−"}${Math.abs(made).toFixed(2)} (relative)`);
    readouts.set("b", Math.abs(made) < 0.05 ? "none: the magnet isn't moving" : made > 0 ? "flowing one way" : "flowing the other way");
    readouts.set("c", glow > 0.6 ? "bright" : glow > 0.15 ? "glowing" : "off");
  }
});

// Readout labels change with the mode, so add a small helper to the readouts object.
const _readouts = SimKit.readouts;
SimKit.readouts = function (parent, labels) {
  const r = _readouts(parent, labels);
  const spans = [...parent.children];
  r.relabel = (em) => {
    const names = em ? ["Strength", "Paperclips lifted", "Compass turned"] : ["Current made", "Direction", "Bulb"];
    spans.forEach((s, i) => (s.firstChild.textContent = `${names[i]}: `));
  };
  return r;
};
