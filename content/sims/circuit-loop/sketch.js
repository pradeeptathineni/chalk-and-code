// Complete the loop: current needs an unbroken path from one end of the battery to the other.
//
// Model:
//   push (volts)  = 1.5 × cells in a row; a cell turned backwards subtracts 1.5
//   current flows only if the switch is closed AND the wire is whole AND the bulb is screwed in
//   the charges move faster, and the bulb glows brighter, when the push is bigger
// The dots show the current direction: from the + end, round the loop, to the − end.

const W = 960;
const H = 560;
// Corners of the rectangular loop
const L = 150;
const R = 810;
const T = 120;
const B = 450;
const AROUND = 2 * (R - L + B - T);

let closed = false;
let broken = false;
let unscrewed = false;
let offset = 0;
let guess = null; // what the learner thinks the bulb will do
let cells, flip, readouts, switchBtn, breakBtn, bulbBtn;

// Net battery voltage. The last cell is the one that can be turned around.
function voltage() {
  const n = cells.value();
  if (!flip.value()) return 1.5 * n;
  return 1.5 * (n - 2);
}

const complete = () => closed && !broken && !unscrewed;
const flowing = () => complete() && voltage() !== 0;

// Point at distance d round the loop, starting at the top left and going clockwise
function pointAt(d) {
  d = ((d % AROUND) + AROUND) % AROUND;
  if (d < R - L) return [L + d, T];
  d -= R - L;
  if (d < B - T) return [R, T + d];
  d -= B - T;
  if (d < R - L) return [R - d, B];
  d -= R - L;
  return [L, B - d];
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A rectangle of wire with a battery, a switch, a bulb and a place where the wire can be cut.");
    canvas.elt.addEventListener("click", (e) => {
      const box = canvas.elt.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W;
      const y = ((e.clientY - box.top) / box.height) * H;
      if (Math.hypot(x - W / 2, y - T) < 90) toggle("switch");
      else if (Math.hypot(x - R, y - (T + B) / 2) < 80) toggle("bulb");
      else if (Math.hypot(x - W / 2, y - B) < 80) toggle("wire");
    });

    const controls = document.getElementById("controls");
    cells = SimKit.slider(controls, { label: "Cells in the battery (1.5 V each)", min: 1, max: 2, step: 1, value: 1, unit: "", digits: 0, onChange: update });
    flip = SimKit.checkbox(controls, { label: "Turn one cell around", onChange: update });

    const buttons = document.getElementById("buttons");
    switchBtn = SimKit.button(buttons, { label: "Close the switch", primary: true, onClick: () => toggle("switch") });
    breakBtn = SimKit.button(buttons, { label: "Cut the wire", onClick: () => toggle("wire") });
    bulbBtn = SimKit.button(buttons, { label: "Unscrew the bulb", onClick: () => toggle("bulb") });

    const ask = document.createElement("div");
    ask.className = "buttons";
    ask.setAttribute("role", "group");
    ask.setAttribute("aria-label", "Guess before closing the switch");
    ask.append("Before you close it, the bulb will be:");
    for (const word of ["dark", "dim", "bright"]) SimKit.button(ask, { label: word, onClick: () => { guess = word; update(); } }).dataset.guess = word;
    buttons.before(ask);
    readouts = SimKit.readouts(document.getElementById("readouts"), { push: "Push", loop: "Loop", bulb: "Bulb" });
    update();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function toggle(what) {
    if (what === "switch") closed = !closed;
    if (what === "wire") broken = !broken;
    if (what === "bulb") unscrewed = !unscrewed;
    update();
  }

  function update() {
    switchBtn.textContent = closed ? "Open the switch" : "Close the switch";
    breakBtn.textContent = broken ? "Mend the wire" : "Cut the wire";
    bulbBtn.textContent = unscrewed ? "Screw the bulb in" : "Unscrew the bulb";
    const v = Math.abs(voltage());
    readouts.set("push", `${v.toFixed(1)} V`);
    readouts.set("loop", complete() ? "complete" : "broken");
    const now = !flowing() ? "dark" : v > 2 ? "bright" : "dim";
    readouts.set("bulb", !guess || !closed ? now : `${now}, ${guess === now ? "as you said" : `and you said ${guess}`}`);
    for (const b of document.querySelectorAll("[data-guess]")) b.setAttribute("aria-pressed", String(b.dataset.guess === guess));
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 60);
    const v = voltage();
    if (flowing()) offset += v * 40 * Math.min(p.deltaTime / 1000, 0.05);

    // Wire
    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    p.noFill();
    p.rect(L, T, R - L, B - T);

    // Charges, drawn on the wire
    p.noStroke();
    p.fill(Chalk.yellow);
    for (let i = 0; i < 40; i++) {
      const [x, y] = pointAt((i * AROUND) / 40 + offset);
      p.circle(x, y, 14);
    }

    // Gaps: cover the wire with board color, then draw the part that fills them
    p.fill(Chalk.board);
    p.rect(W / 2 - 60, T - 20, 120, 40); // switch
    p.rect(L - 45, 220, 90, 130); // battery
    if (broken) p.rect(W / 2 - 35, B - 20, 70, 40);

    // Switch
    p.stroke(Chalk.blue);
    p.strokeWeight(8);
    if (closed) p.line(W / 2 - 60, T, W / 2 + 60, T);
    else p.line(W / 2 - 60, T, W / 2 + 40, T - 70);
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(W / 2 - 60, T, 20);
    p.circle(W / 2 + 60, T, 20);

    // Battery: one box per cell, long plate is +
    const n = cells.value();
    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    p.line(L, 220, L, 350);
    for (let i = 0; i < n; i++) {
      const back = flip.value() && i === n - 1;
      const y = 285 - (n * 60) / 2 + i * 60;
      p.noStroke();
      p.fill(back ? Chalk.pink : Chalk.green);
      p.rect(L - 30, y + 5, 60, 50, 6);
      p.fill(Chalk.board);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(28);
      // + on top, unless this cell has been turned around
      p.text(back ? "−" : "+", L, y + 18);
      p.text(back ? "+" : "−", L, y + 42);
    }
    p.fill(Chalk.chalk);
    p.textSize(26);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("battery", L + 50, 285);

    // Bulb
    const cy = (T + B) / 2;
    const glow = flowing() ? Math.min(Math.abs(v) / 3, 1) : 0;
    p.noStroke();
    if (glow) {
      p.fill(SimKit.fade(p, Chalk.yellow, 60 * glow));
      p.circle(R, cy, 100 + 110 * glow);
    }
    if (!unscrewed) {
      p.stroke(Chalk.chalk);
      p.strokeWeight(4);
      p.fill(glow ? p.lerpColor(p.color(Chalk.dim), p.color(Chalk.yellow), glow) : p.color(Chalk.grid));
      p.circle(R, cy, 100);
      p.line(R - 28, cy - 28, R + 28, cy + 28);
      p.line(R - 28, cy + 28, R + 28, cy - 28);
    } else {
      p.fill(Chalk.board);
      p.rect(R - 20, cy - 50, 40, 100);
    }

    p.noStroke();
    p.fill(Chalk.chalk);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(26);
    p.text("switch", W / 2, T + 40);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("bulb", R - 70, cy);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(broken ? "cut wire" : "wire", W / 2, B + 45);

    let message = "Complete loop: charges go all the way round.";
    if (!closed) message = "The switch is open. The loop has a gap.";
    else if (broken) message = "The wire is cut. The loop has a gap.";
    else if (unscrewed) message = "No bulb in its holder. The loop has a gap.";
    else if (voltage() === 0) message = "The two cells push against each other.";
    p.textSize(30);
    p.text(message, W / 2, 30);
  };
});
