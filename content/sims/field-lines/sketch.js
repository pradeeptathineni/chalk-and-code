// Pushes without touching: magnetic and electric fields.
//
// Every pole (north or south) or charge (+ or −) makes a field around it.
// The field from one pole points away from a north pole (or + charge) and
// towards a south pole (or − charge), and gets weaker with distance:
//
//     field = strength / distance²   (pointing straight away from the pole)
//
// Add up the field from every pole and you get the field anywhere on the board.
// A compass needle lines up with it. Like poles push apart; unlike poles pull together.
//
// A finger carries anything by its middle, turns a magnet by either end, and a tap on a charge changes its sign. The
// arrow shows the push or pull on the one last touched, from everything else together.

const W = 960;
const H = 560;
const MAGNET_L = 140; // length of a bar magnet on screen
const MAGNET_T = 34; // thickness

let things = []; // magnets: {kind:"magnet", x, y, angle}; charges: {kind:"charge", x, y, q}
let dragging = null;
let picked = null;
const MOST = 6;
const SPOTS = [[480, 120], [480, 440], [150, 130], [810, 430], [810, 130], [150, 430]];
let showLines, showCompass, readouts;

function setup2Magnets() {
  things = [
    { kind: "magnet", x: 300, y: 280, angle: 0 },
    { kind: "magnet", x: 640, y: 280, angle: 0 },
  ];
}
function setup1Magnet() {
  things = [{ kind: "magnet", x: 480, y: 280, angle: 0 }];
}
function setupCharges() {
  things = [
    { kind: "charge", x: 340, y: 280, q: 1 },
    { kind: "charge", x: 620, y: 280, q: -1 },
  ];
}

// The poles of everything on the board, as {x, y, q}. A magnet's north pole counts as +1, south as −1.
function poles() {
  const list = [];
  for (const t of things) {
    if (t.kind === "charge") list.push({ x: t.x, y: t.y, q: t.q, owner: t });
    else {
      const d = MAGNET_L / 2 - 12;
      const cx = Math.cos(t.angle);
      const cy = Math.sin(t.angle);
      list.push({ x: t.x + d * cx, y: t.y + d * cy, q: 1, owner: t }); // north end
      list.push({ x: t.x - d * cx, y: t.y - d * cy, q: -1, owner: t }); // south end
    }
  }
  return list;
}

// Field at (x, y): add up strength / distance² from every pole, pointing away from + and towards −.
function fieldAt(x, y, list, skipOwner) {
  let fx = 0;
  let fy = 0;
  for (const p of list) {
    if (p.owner === skipOwner) continue;
    const dx = x - p.x;
    const dy = y - p.y;
    const r2 = Math.max(dx * dx + dy * dy, 100);
    const r = Math.sqrt(r2);
    fx += (p.q * dx) / (r2 * r);
    fy += (p.q * dy) / (r2 * r);
  }
  return { fx, fy };
}

// Push or pull on the second object from the first: force on each pole = its q × the field there.
function forceOnSecond() {
  if (things.length < 2) return null;
  const list = poles();
  const b = things.includes(picked) ? picked : things[1];
  let fx = 0;
  let fy = 0;
  for (const p of list.filter((p) => p.owner === b)) {
    const f = fieldAt(p.x, p.y, list, b);
    fx += p.q * f.fx;
    fy += p.q * f.fy;
  }
  // Positive "towards" means it is pulled towards its nearest neighbor.
  const others = things.filter((t) => t !== b);
  const a = others.reduce((best, t) => (Math.hypot(t.x - b.x, t.y - b.y) < Math.hypot(best.x - b.x, best.y - b.y) ? t : best), others[0]);
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const d = Math.hypot(dx, dy) || 1;
  return { fx, fy, on: b, towards: (fx * dx + fy * dy) / d, size: Math.hypot(fx, fy) };
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    // Bigger letters on a phone, where the whole board is drawn small
    const plain = p.textSize.bind(p);
    p.textSize = (n) => plain(p.width < 560 ? n * 1.5 : n);

    const controls = document.getElementById("controls");
    showCompass = SimKit.checkbox(controls, { label: "Show compass needles", checked: true });
    showLines = SimKit.checkbox(controls, { label: "Show field lines", checked: true });

    const buttons = document.getElementById("buttons");
    const presets = [["Two magnets", setup2Magnets], ["One magnet", setup1Magnet], ["Two charges", setupCharges]].map(([label, setup], i) =>
      SimKit.button(buttons, { label, onClick: () => { setup(); pick(i); } }));
    const pick = (on) => presets.forEach((b, i) => { b.className = i === on ? "primary" : ""; b.setAttribute("aria-pressed", i === on); });
    const asked = new URLSearchParams(location.search).get("mode") === "charges" ? 2 : 0;
    pick(asked);
    SimKit.button(buttons, { label: "Flip the picked one", onClick: () => flip(things.includes(picked) ? picked : things[things.length - 1]) });
    SimKit.button(buttons, { label: "Add a magnet", onClick: () => add({ kind: "magnet", angle: 0 }) });
    SimKit.button(buttons, { label: "Add a charge", onClick: () => add({ kind: "charge", q: 1 }) });
    SimKit.button(buttons, { label: "Take one away", onClick: () => {
      things = things.filter((t) => t !== (things.includes(picked) ? picked : things[things.length - 1]));
      picked = null;
    } });
    stage.tabIndex = 0;
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "Magnets and charges. The arrow keys move the picked one, the letter T turns a magnet, F flips it, and N picks the next.");
    stage.addEventListener("keydown", (event) => {
      if (!things.length) return;
      const one = things.includes(picked) ? picked : (picked = things[0]);
      const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
      const key = event.key.toLowerCase();
      if (step) move(one, one.x + step[0], one.y + step[1]);
      else if (key === "t" && one.kind === "magnet") one.angle += Math.PI / 8;
      else if (key === "f") flip(one);
      else if (key === "n") picked = things[(things.indexOf(one) + 1) % things.length];
      else return;
      event.preventDefault();
    });

    readouts = SimKit.readouts(document.getElementById("readouts"), { what: "The two are", how: "How strongly" });
    (asked === 2 ? setupCharges : setup2Magnets)();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function add(thing) {
    if (things.length >= MOST) return;
    const [x, y] = SPOTS.find(([sx, sy]) => things.every((t) => Math.hypot(t.x - sx, t.y - sy) > 120)) ?? SPOTS[0];
    picked = Object.assign(thing, { x, y });
    things.push(picked);
  }
  const move = (thing, x, y) => {
    thing.x = Math.min(W - 40, Math.max(40, x));
    thing.y = Math.min(H - 40, Math.max(40, y));
  };
  function flip(t) {
    if (!t) return;
    if (t.kind === "magnet") t.angle += Math.PI;
    else t.q = -t.q;
  }

  const mx = () => (p.mouseX * W) / p.width;
  const my = () => (p.mouseY * W) / p.width;

  p.mousePressed = () => {
    let best = null;
    let bestD = 80;
    for (const t of things) {
      const d = Math.hypot(mx() - t.x, my() - t.y);
      if (d < bestD) {
        best = t;
        bestD = d;
      }
    }
    // An end of a magnet is further from its middle than the finger's reach to the middle
    for (const t of things) {
      if (t.kind !== "magnet") continue;
      const along = (mx() - t.x) * Math.cos(t.angle) + (my() - t.y) * Math.sin(t.angle);
      const aside = Math.abs((my() - t.y) * Math.cos(t.angle) - (mx() - t.x) * Math.sin(t.angle));
      if (Math.abs(along) > MAGNET_L / 4 && Math.abs(along) < MAGNET_L / 2 + 40 && aside < 40) {
        dragging = picked = t;
        turning = along > 0 ? 0 : Math.PI;
        return false;
      }
    }
    dragging = best;
    turning = null;
    if (!best) return;
    picked = best;
    pressed = { x: mx(), y: my() };
    return false;
  };
  let turning = null, pressed = null;
  p.mouseDragged = () => {
    if (!dragging) return;
    if (turning !== null) dragging.angle = Math.atan2(my() - dragging.y, mx() - dragging.x) + turning;
    else move(dragging, mx(), my());
    return false;
  };
  p.mouseReleased = () => {
    if (dragging?.kind === "charge" && pressed && Math.hypot(mx() - pressed.x, my() - pressed.y) < 10) flip(dragging);
    dragging = pressed = null;
  };

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    const list = poles();
    if (showLines.value()) drawLines(list);
    if (showCompass.value()) drawCompasses(list);
    for (const t of things) (t.kind === "magnet" ? drawMagnet : drawCharge)(t);
    drawForce();
  };

  function drawCompasses(list) {
    for (let x = 30; x < W; x += 40) {
      for (let y = 30; y < H; y += 40) {
        if (things.some((t) => Math.hypot(x - t.x, y - t.y) < (t.kind === "magnet" ? 70 : 30))) continue;
        const f = fieldAt(x, y, list);
        const len = Math.hypot(f.fx, f.fy);
        if (len === 0) continue;
        const ux = f.fx / len;
        const uy = f.fy / len;
        // Brighter needles where the field is stronger.
        const bright = Math.min(255, 70 + 4e6 * len);
        p.strokeWeight(2);
        p.stroke(SimKit.fade(p, Chalk.pink, bright)); // the end pointing along the field (where a compass's north end points)
        p.line(x, y, x + 11 * ux, y + 11 * uy);
        p.stroke(SimKit.fade(p, Chalk.blue, bright));
        p.line(x, y, x - 11 * ux, y - 11 * uy);
      }
    }
    p.strokeWeight(1);
  }

  // Follow the field step by step from each + pole: that traces a field line.
  function drawLines(list) {
    const starts = list.filter((q) => q.q > 0);
    const dir = starts.length ? 1 : -1;
    const from = starts.length ? starts : list;
    p.noFill();
    p.stroke(SimKit.fade(p, Chalk.chalk, 90));
    p.strokeWeight(1.2);
    for (const s of from) {
      const n = s.owner.kind === "charge" ? 16 : 14;
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n;
        let x = s.x + 8 * Math.cos(a);
        let y = s.y + 8 * Math.sin(a);
        p.beginShape();
        for (let i = 0; i < 700; i++) {
          p.vertex(x, y);
          const f = fieldAt(x, y, list);
          const len = Math.hypot(f.fx, f.fy);
          if (len === 0) break;
          x += (dir * 4 * f.fx) / len;
          y += (dir * 4 * f.fy) / len;
          if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
          if (list.some((q) => q.q === -s.q * dir * dir && q !== s && Math.hypot(x - q.x, y - q.y) < 6)) break;
        }
        p.endShape();
      }
    }
    p.strokeWeight(1);
  }

  function drawMagnet(t) {
    p.push();
    p.translate(t.x, t.y);
    p.rotate(t.angle);
    p.noStroke();
    p.fill(Chalk.pink);
    p.rect(0, -MAGNET_T / 2, MAGNET_L / 2, MAGNET_T, 0, 6, 6, 0);
    p.fill(Chalk.blue);
    p.rect(-MAGNET_L / 2, -MAGNET_T / 2, MAGNET_L / 2, MAGNET_T, 6, 0, 0, 6);
    p.fill(Chalk.board);
    p.textSize(20);
    p.textAlign(p.CENTER, p.CENTER);
    p.text("N", MAGNET_L / 4, 1);
    p.text("S", -MAGNET_L / 4, 1);
    p.pop();
  }

  function drawCharge(t) {
    p.noStroke();
    p.fill(t.q > 0 ? Chalk.pink : Chalk.blue);
    p.circle(t.x, t.y, 44);
    p.fill(Chalk.board);
    p.textSize(30);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(t.q > 0 ? "+" : "−", t.x, t.y + 1);
  }

  function drawForce() {
    const f = forceOnSecond();
    if (!f) {
      readouts.set("what", "on its own (add another to see a push or pull)");
      readouts.set("how", "–");
      return;
    }
    const pulling = f.towards > 0;
    readouts.set("what", things.length > 2 ? `the arrowed one is ${pulling ? "pulled towards" : "pushed from"} its nearest neighbor` : pulling ? "pulling together (attracting)" : "pushing apart (repelling)");
    const s = f.size * 1e7;
    readouts.set("how", s > 150 ? "very strongly" : s > 40 ? "strongly" : s > 10 ? "a little" : "hardly at all");
    // Arrow on the second object showing the push or pull it feels.
    const b = f.on;
    const scale = Math.min(110, 15 + 6 * Math.sqrt(s));
    SimKit.arrow(p, b.x, b.y - 40, (scale * f.fx) / f.size, (scale * f.fy) / f.size, Chalk.yellow);
    // A rim of the board's color keeps the word clear of the needles behind it
    p.stroke(Chalk.board);
    p.strokeWeight(5);
    p.fill(Chalk.chalk);
    p.textSize(16);
    p.textAlign(p.CENTER, p.BASELINE);
    p.text(pulling ? "pull" : "push", b.x, b.y - 52);
    p.noStroke();
  }
});
