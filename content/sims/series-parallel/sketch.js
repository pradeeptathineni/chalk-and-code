// Series and parallel: the same bulbs, wired two ways.
//
// Ideal model: a 3 V battery, and bulbs that each behave like a 6 ohm resistor.
// (A real filament's resistance rises as it heats, so real numbers differ a little.)
//   series   : one path. Resistances add, so current = V / (n × R), the same everywhere.
//              One bulb out breaks the only path.
//   parallel : one path per bulb. Each bulb gets the full V, so each carries V / R.
//              The battery supplies the sum of the branch currents.

const W = 960;
const H = 560;
const VOLTS = 3;
const OHMS = 6;
const TOP = 130;
const BOT = 450;
const LEFT = 90;

let parallel = false;
let count, readouts, modeBtns, bulbBtns;
let out = [false, false, false];
let offsets = [];

// Current in each bulb, in amps
function currents() {
  const n = count.value();
  const list = [];
  const anyOut = out.slice(0, n).some(Boolean);
  for (let i = 0; i < n; i++) {
    if (parallel) list.push(out[i] ? 0 : VOLTS / OHMS);
    else list.push(anyOut ? 0 : VOLTS / (n * OHMS));
  }
  return list;
}

// Total current drawn from the battery
function total() {
  const list = currents();
  return parallel ? list.reduce((a, b) => a + b, 0) : list[0];
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A battery and up to three bulbs wired in series or in parallel, with moving dots showing the current.");

    const controls = document.getElementById("controls");
    count = SimKit.slider(controls, { label: "Number of bulbs", min: 1, max: 3, step: 1, value: 2, digits: 0, onChange: update });

    const buttons = document.getElementById("buttons");
    modeBtns = ["Series", "Parallel"].map((name, i) => SimKit.button(buttons, { label: name, onClick: () => { parallel = i === 1; out = [false, false, false]; update(); } }));
    bulbBtns = [0, 1, 2].map((i) => SimKit.button(buttons, { label: `Unscrew bulb ${i + 1}`, onClick: () => { out[i] = !out[i]; update(); } }));

    readouts = SimKit.readouts(document.getElementById("readouts"), { total: "Battery current", each: "Current in each bulb", volts: "Voltage on each bulb" });
    update();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function update() {
    const n = count.value();
    modeBtns.forEach((b, i) => { b.className = (i === 1) === parallel ? "primary" : ""; b.setAttribute("aria-pressed", (i === 1) === parallel); });
    bulbBtns.forEach((b, i) => {
      b.hidden = i >= n;
      b.textContent = out[i] ? `Screw bulb ${i + 1} back` : `Unscrew bulb ${i + 1}`;
    });
    const list = currents();
    readouts.set("total", `${total().toFixed(2)} A`);
    readouts.set("each", list.map((a) => `${a.toFixed(2)} A`).join(", "));
    readouts.set("volts", list.map((a, i) => (out[i] ? "–" : `${(parallel ? VOLTS : a * OHMS).toFixed(1)} V`)).join(", "));
  }

  // A stretch of wire carrying `amps`, with dots that move from (x1,y1) to (x2,y2)
  function wire(id, x1, y1, x2, y2, amps) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(5);
    p.line(x1, y1, x2, y2);
    const len = Math.hypot(x2 - x1, y2 - y1);
    offsets[id] = ((offsets[id] || 0) + amps * 200 * Math.min(p.deltaTime / 1000, 0.05)) % 45;
    p.noStroke();
    p.fill(Chalk.yellow);
    for (let d = offsets[id]; d < len; d += 45) p.circle(x1 + ((x2 - x1) * d) / len, y1 + ((y2 - y1) * d) / len, 13);
  }

  function bulb(x, y, i, amps) {
    // Brightness follows power (current² × resistance), compared with one bulb alone.
    // The square root keeps a faint glow visible on screen.
    const glow = Math.sqrt((amps * amps * OHMS) / ((VOLTS * VOLTS) / OHMS));
    p.noStroke();
    p.fill(Chalk.board);
    p.circle(x, y, 90);
    if (glow) {
      p.fill(SimKit.fade(p, Chalk.yellow, 70 * glow));
      p.circle(x, y, 100 + 80 * glow);
    }
    if (out[i]) {
      p.noFill();
      p.stroke(Chalk.pink);
      p.strokeWeight(4);
      p.circle(x, y, 84);
      p.noStroke();
      p.fill(Chalk.pink);
      p.textSize(24);
      p.text("out", x, y);
    } else {
      p.stroke(Chalk.chalk);
      p.strokeWeight(4);
      p.fill(p.lerpColor(p.color(Chalk.grid), p.color(Chalk.yellow), glow));
      p.circle(x, y, 84);
      p.line(x - 26, y - 26, x + 26, y + 26);
      p.line(x - 26, y + 26, x + 26, y - 26);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(26);
    p.text(`bulb ${i + 1}`, x + (parallel ? 90 : 0), y + (parallel ? 0 : 90));
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 60);
    p.textAlign(p.CENTER, p.CENTER);
    const n = count.value();
    const list = currents();

    if (!parallel) {
      // One loop: up the left, across the top, down the right, back along the bottom
      const I = list[0];
      wire("l", LEFT, BOT, LEFT, TOP, I);
      wire("t", LEFT, TOP, 840, TOP, I);
      wire("r", 840, TOP, 840, BOT, I);
      wire("b", 840, BOT, LEFT, BOT, I);
      for (let i = 0; i < n; i++) bulb(LEFT + ((840 - LEFT) * (i + 1)) / (n + 1), TOP, i, I);
    } else {
      // A ladder: each rail segment carries the current of all the branches beyond it
      const xs = [320, 540, 760];
      let from = LEFT;
      wire("l", LEFT, BOT, LEFT, TOP, total());
      for (let i = 0; i < n; i++) {
        const beyond = list.slice(i).reduce((a, b) => a + b, 0);
        wire("t" + i, from, TOP, xs[i], TOP, beyond);
        wire("b" + i, xs[i], BOT, from, BOT, beyond);
        from = xs[i];
      }
      for (let i = 0; i < n; i++) {
        wire("v" + i, xs[i], TOP, xs[i], BOT, list[i]);
        bulb(xs[i], (TOP + BOT) / 2, i, list[i]);
      }
    }

    // Battery
    p.noStroke();
    p.fill(Chalk.green);
    p.rect(LEFT - 40, 240, 80, 100, 8);
    p.fill(Chalk.board);
    p.textSize(28);
    p.text("+", LEFT, 258);
    p.text("3 V", LEFT, 290);
    p.text("−", LEFT, 322);

    p.fill(Chalk.chalk);
    p.textSize(30);
    let message = parallel ? "Parallel: each bulb has its own path." : "Series: one path through every bulb.";
    if (!parallel && out.slice(0, n).some(Boolean)) message = "Series: one gap stops the whole loop.";
    p.text(message, W / 2, 40);
  };
});
