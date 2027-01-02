// Volts, amps and ohms.
//
// Ohm's law for a resistor:   current = voltage / resistance        I = V / R
//
// An LED is different. In this simple model it takes a fixed "forward voltage" Vf
// while it is lit, and the resistor gets whatever is left:
//     I = (supply − Vf) / R        (and I = 0 if the supply is below Vf)
// Typical small LEDs are happy up to about 20 mA.

const W = 960;
const H = 560;
const SAFE = 20; // mA
const BURN = 30; // mA
const LEDS = [
  { name: "Red", vf: 2.0, get color() { return Chalk.pink; } },
  { name: "Green", vf: 2.2, color: "#7ee08a" },
  { name: "Blue", vf: 3.0, color: "#7fb6ff" },
];
const BANDS = ["#111111", "#7a4a21", "#d93a2b", "#f08a24", "#f2d21b", "#2f9e44", "#2b6cd9", "#8a4bc0", "#8b8b8b", "#ffffff"];

let ledMode = false;
let color = 0;
let volts, ohms, supply, series, readouts, tabs, ledBtns;
let flow = 0;
let burnt = false;
// A second resistor to add in the loop, and an LED that can be put in either way round
const EXTRA = 220;
let extra = false, turned = false, extraBtn, turnBtn;
const total = () => series.value() + (extra ? EXTRA : 0);

const resistorCurrent = () => volts.value() / ohms.value(); // amps

// LED current in mA. With no resistor at all, nothing limits it.
function ledCurrent() {
  const spare = supply.value() - LEDS[color].vf;
  if (turned || spare <= 0) return 0;
  if (total() === 0) return Infinity;
  return (spare / total()) * 1000;
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A water pipe beside an electric circuit, or an LED with a resistor, showing how much current flows.");

    const controls = document.getElementById("controls");
    volts = SimKit.slider(controls, { label: "Voltage (push)", min: 0, max: 9, step: 0.5, value: 3, unit: "V", onChange: update });
    ohms = SimKit.slider(controls, { label: "Resistance", min: 10, max: 500, step: 10, value: 100, unit: "Ω", digits: 0, onChange: update });
    supply = SimKit.slider(controls, { label: "Battery", min: 1.5, max: 9, step: 0.5, value: 6, unit: "V", onChange: update });
    series = SimKit.slider(controls, { label: "Resistor", min: 0, max: 1000, step: 10, value: 470, unit: "Ω", digits: 0, onChange: update });

    const buttons = document.getElementById("buttons");
    tabs = ["Water and wire", "Light an LED"].map((name, i) => SimKit.button(buttons, { label: name, onClick: () => { ledMode = i === 1; burnt = false; update(); } }));
    ledBtns = LEDS.map((led, i) => SimKit.button(buttons, { label: `${led.name} LED`, onClick: () => { color = i; burnt = false; update(); } }));
    ledBtns.push(SimKit.button(buttons, { label: "New LED", onClick: () => { burnt = false; update(); } }));
    extraBtn = SimKit.button(buttons, { label: `Add a ${EXTRA} Ω resistor`, onClick: () => { extra = !extra; update(); } });
    turnBtn = SimKit.button(buttons, { label: "Turn the LED round", onClick: () => { turned = !turned; update(); } });
    ledBtns.push(extraBtn, turnBtn);

    readouts = SimKit.readouts(document.getElementById("readouts"), { i: "Current", calc: "Sum", note: "Result" });
    update();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function update() {
    const show = (s, on) => (s.input.parentElement.style.display = on ? "" : "none");
    show(volts, !ledMode);
    show(ohms, !ledMode);
    show(supply, ledMode);
    show(series, ledMode);
    tabs.forEach((b, i) => { b.className = (i === 1) === ledMode ? "primary" : ""; b.setAttribute("aria-pressed", (i === 1) === ledMode); });
    ledBtns.forEach((b, i) => {
      b.hidden = !ledMode;
      if (i < 3) { b.className = i === color ? "primary" : ""; b.setAttribute("aria-pressed", i === color); }
    });

    if (!ledMode) {
      const mA = resistorCurrent() * 1000;
      readouts.set("i", `${mA.toFixed(1)} mA`);
      readouts.set("calc", `${volts.value().toFixed(1)} V ÷ ${ohms.value()} Ω`);
      readouts.set("note", mA === 0 ? "no push, no current" : "I = V ÷ R");
      return;
    }
    extraBtn.setAttribute("aria-pressed", String(extra));
    turnBtn.setAttribute("aria-pressed", String(turned));
    const mA = ledCurrent();
    if (mA > BURN) burnt = true;
    const vf = LEDS[color].vf;
    const spare = Math.max(supply.value() - vf, 0);
    readouts.set("i", burnt ? "0 mA" : `${mA.toFixed(1)} mA`);
    readouts.set("calc", total() ? `(${supply.value().toFixed(1)} − ${vf.toFixed(1)}) V ÷ ${extra && series.value() ? `(${series.value()} + ${EXTRA})` : total()} Ω` : "no resistor");
    readouts.set("note", burnt ? "burnt out: fix the circuit, then press New LED" : turned ? "in backwards: an LED lets current through one way only" : spare === 0 ? "not enough voltage to light it" : mA > SAFE ? "too bright: over 20 mA" : mA < 2 ? "very faint" : "lit and safe");
  }

  // Dots running left to right along y, spaced out, moved by `flow`
  function dots(x1, x2, y, color, size) {
    p.noStroke();
    p.fill(color);
    for (let x = x1 + (flow % 50); x < x2; x += 50) p.circle(x, y, size);
  }

  function bands(x, y, value) {
    p.noStroke();
    p.fill(Chalk.chalk);
    p.rect(x - 70, y - 28, 140, 56, 14);
    const digits = String(value);
    const parts = [Number(digits[0]), Number(digits[1]), digits.length - 2];
    parts.forEach((d, i) => {
      p.fill(BANDS[d]);
      p.rect(x - 48 + i * 28, y - 28, 14, 56);
    });
    p.fill(Chalk.yellow); // gold band: within 5 percent
    p.rect(x + 38, y - 28, 14, 56);
  }

  function drawWater() {
    const V = volts.value();
    const I = resistorCurrent();
    // The narrow part of the pipe: more resistance, thinner pipe
    const gap = 70 - 52 * ((ohms.value() - 10) / 490);

    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(30);
    p.text("Water: pump pressure and a narrow pipe", W / 2, 36);
    p.fill(Chalk.blue);
    p.rect(150, 90, 260, 80);
    p.rect(410, 130 - gap / 2, 180, gap);
    p.rect(590, 90, 260, 80);
    p.fill(Chalk.blue);
    p.rect(60, 80, 90, 100, 12);
    p.fill(Chalk.board);
    p.textSize(26);
    p.text("pump", 105, 130);
    dots(150, 850, 130, Chalk.blue, Math.min(16, gap - 2));

    p.fill(Chalk.chalk);
    p.textSize(30);
    p.text("Wire: voltage and a resistor", W / 2, 260);
    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    p.line(150, 390, 850, 390);
    dots(150, 850, 390, Chalk.yellow, 16);
    bands(500, 390, ohms.value());
    p.noStroke();
    p.fill(Chalk.green);
    p.rect(60, 340, 90, 100, 12);
    p.fill(Chalk.board);
    p.textSize(26);
    p.text(`${V.toFixed(1)} V`, 105, 390);
    p.fill(Chalk.yellow);
    p.textSize(36);
    p.text(`${V.toFixed(1)} V ÷ ${ohms.value()} Ω = ${(I * 1000).toFixed(1)} mA`, W / 2, 500);
  }

  function drawLed() {
    const led = LEDS[color];
    const mA = burnt ? 0 : ledCurrent();
    const R = series.value();

    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    p.noFill();
    p.rect(120, 150, 720, 240);
    // Charge goes all the way round: out of the battery's + end, along the top, down, and back along the bottom
    p.noStroke();
    p.fill(Chalk.yellow);
    const round = 2 * (720 + 240);
    for (let d = flow % 60; d < round; d += 60) {
      const at = d < 720 ? [120 + d, 150] : d < 960 ? [840, 150 + d - 720] : d < 1680 ? [840 - (d - 960), 390] : [120, 390 - (d - 1680)];
      p.circle(at[0], at[1], 16);
    }

    p.noStroke();
    p.fill(Chalk.green);
    p.rect(70, 220, 100, 100, 12);
    p.fill(Chalk.board);
    p.textSize(28);
    p.text(`${supply.value().toFixed(1)} V`, 120, 270);
    p.textSize(24);
    p.text("+", 120, 236);
    p.text("−", 120, 304);
    if (R) bands(380, 150, R);
    if (extra) {
      bands(380, 390, EXTRA);
      p.fill(Chalk.chalk);
      p.textSize(26);
      p.text(`${EXTRA} Ω`, 380, 440);
    }
    p.fill(Chalk.chalk);
    p.textSize(26);
    p.text(R ? `${R} Ω resistor` : "no resistor", 380, 210);

    // LED: a triangle and a bar. Current goes the way the triangle points.
    const glow = Math.min(mA / SAFE, 1);
    if (glow) {
      p.drawingContext.globalAlpha = 0.25 * Math.sqrt(glow);
      p.fill(led.color);
      p.circle(670, 150, 190);
      p.drawingContext.globalAlpha = 1;
    }
    p.fill(Chalk.board);
    p.rect(625, 115, 90, 70);
    p.fill(burnt ? Chalk.dim : glow ? led.color : Chalk.grid);
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    if (turned) {
      p.triangle(702, 115, 702, 185, 637, 150);
      p.line(635, 115, 635, 185);
    } else {
      p.triangle(635, 115, 635, 185, 700, 150);
      p.line(702, 115, 702, 185);
    }
    p.noStroke();
    p.fill(Chalk.chalk);
    p.text(`${led.name.toLowerCase()} LED, takes ${led.vf.toFixed(1)} V`, 670, 260);

    p.textSize(32);
    p.fill(burnt || mA > SAFE ? Chalk.pink : Chalk.yellow);
    p.text(burnt ? "Pop! Too much current burnt it out." : `current: ${mA.toFixed(1)} mA   (keep under ${SAFE} mA)`, W / 2, 480);
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 60);
    p.textAlign(p.CENTER, p.CENTER);
    const amps = ledMode ? (burnt ? 0 : Math.min(ledCurrent(), BURN) / 1000) : resistorCurrent();
    flow += Math.min(amps * 3000, 400) * Math.min(p.deltaTime / 1000, 0.05);
    if (ledMode) drawLed();
    else drawWater();
  };
});
