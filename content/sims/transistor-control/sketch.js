// A small current controls a big one (an NPN transistor as a switch).
//
// Simple model:
//   base current       Ib = (Vin − 0.7) / Rb        (zero below 0.7 V)
//   collector current  Ic = gain × Ib, but never more than the lamp allows:
//                      Ic max = (supply − 0.2) / R lamp
// When Ic reaches that limit the transistor is fully on ("saturated").
// Night light: a 47 kilohm resistor on top of a light sensor feeds the base.
// The base sees that pair as a voltage Vth behind a resistance Rth.

const W = 960;
const H = 560;
const SUPPLY = 6;
const LAMP = 500; // ohms, about as much as an LED and its resistor let through
const GAIN = 100;
const VBE = 0.7;
const VCE = 0.2;
const TOP = 47000; // the fixed resistor in the night light
const ICMAX = (SUPPLY - VCE) / LAMP; // amps

let night = new URLSearchParams(location.search).get("mode") === "night";
let simple = !night; // the first stage hands over only the input voltage
let unplugged, burnt = false;
let vin, rb, light, readouts, tabs;
let bDot = 0;
let cDot = 0;

const sensorOhms = (level) => 100000 * Math.pow(0.01, level / 100);

function solve() {
  let source, ohms;
  if (night) {
    const s = sensorOhms(light.value());
    source = (SUPPLY * s) / (TOP + s);
    ohms = (TOP * s) / (TOP + s);
  } else {
    source = vin.value();
    ohms = simple ? 100000 : Math.max(rb.value() * 1000, 10);
  }
  if (burnt || unplugged?.checked) return { source, ib: 0, ic: 0, full: false };
  const ib = Math.max(source - VBE, 0) / ohms;
  const ic = Math.min(GAIN * ib, ICMAX);
  return { source, ib, ic, full: GAIN * ib >= ICMAX };
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A transistor with a lamp in its collector path. A small current into the base controls the lamp.");

    const controls = document.getElementById("controls");
    vin = SimKit.slider(controls, { label: "Input voltage", min: 0, max: 5, step: 0.1, value: 0, unit: "V", onChange: update });
    rb = SimKit.slider(controls, { label: "Base resistor", min: 0, max: 100, step: 1, value: 100, unit: "kΩ", digits: 0, onChange: update });
    light = SimKit.slider(controls, { label: "Light on the sensor", min: 0, max: 100, step: 5, value: 80, unit: "%", digits: 0, onChange: update });

    const buttons = document.getElementById("buttons");
    tabs = ["Just the voltage", "You control it", "Night light"].map((name, i) => SimKit.button(buttons, { label: name, onClick: () => { simple = i === 0; night = i === 2; update(); } }));
    SimKit.checkbox(controls, { label: "Pull the base wire out", onChange: update });
    unplugged = controls.querySelector("input[type=checkbox]");
    const fix = SimKit.button(buttons, { label: "Fit a new transistor", onClick: () => { burnt = false; rb.set(100); vin.set(0); update(); } });
    fix.id = "fix";

    readouts = SimKit.readouts(document.getElementById("readouts"), { ib: "Base current", ic: "Lamp current", times: "Times bigger", s: "Transistor" });
    update();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function update() {
    const show = (s, on) => (s.input.parentElement.style.display = on ? "" : "none");
    show(vin, !night);
    show(rb, !night && !simple);
    show(light, night);
    const stageNow = night ? 2 : simple ? 0 : 1;
    tabs.forEach((b, i) => { b.className = i === stageNow ? "primary" : ""; b.setAttribute("aria-pressed", i === stageNow); });
    let s = solve();
    const amps = s.ib;
    if (!burnt && amps > 0.02) { burnt = true; s = solve(); }
    document.getElementById("fix").hidden = !burnt;
    const say = document.getElementById("say");
    say.textContent = burnt
      ? "Burnt out. With next to no resistor, far more current rushed into the base than the transistor can stand. The resistor is what protects it."
      : unplugged.checked
        ? "With the base wire out, no current can get into the base, so the lamp stays off whatever you do. The big path is whole, but the transistor holds it open."
        : s.full && amps > 0.0005 ? `The lamp cannot get brighter. The base is now getting ${(amps * 1000).toFixed(1)} mA, far more than the 0.12 mA needed to turn it fully on.`
          : simple ? "Raise the input. Nothing happens at first. Where does the lamp start?" : "";
    readouts.set("ib", `${(s.ib * 1000).toFixed(2)} mA`);
    readouts.set("ic", `${(s.ic * 1000).toFixed(1)} mA`);
    readouts.set("times", s.ib > 0 ? `${(s.ic / s.ib).toFixed(0)}` : "–");
    readouts.set("s", burnt ? "burnt out" : s.ib === 0 ? "off" : s.full ? "fully on" : "partly on");
  }

  // A path of straight segments with dots spaced along it, moved by `offset`
  function path(points, offset, color, size, thick) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(thick);
    p.noFill();
    p.beginShape();
    points.forEach(([x, y]) => p.vertex(x, y));
    p.endShape();
    p.noStroke();
    p.fill(color);
    let gone = 0;
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1];
      const [x2, y2] = points[i];
      const len = Math.hypot(x2 - x1, y2 - y1);
      for (let d = (((offset - gone) % 44) + 44) % 44; d < len; d += 44) p.circle(x1 + ((x2 - x1) * d) / len, y1 + ((y2 - y1) * d) / len, size);
      gone += len;
    }
  }

  function box(x, y, label) {
    p.noStroke();
    p.fill(Chalk.chalk);
    p.rect(x - 75, y - 28, 150, 56, 12);
    p.fill(Chalk.board);
    p.textSize(26);
    p.text(label, x, y);
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 60);
    p.textAlign(p.CENTER, p.CENTER);
    const s = solve();
    const dt = Math.min(p.deltaTime / 1000, 0.05);
    bDot += Math.min(s.ib * 120000, 60) * dt;
    cDot += s.ic * 12000 * dt;

    // Big path: supply → lamp → collector → emitter → ground
    path([[80, 90], [640, 90], [640, 260]], cDot, Chalk.yellow, 18, 7);
    path([[640, 360], [640, 490], [80, 490]], cDot, Chalk.yellow, 18, 7);
    // Small path: input (or the sensor pair) → base
    if (night) {
      p.stroke(Chalk.chalk);
      p.strokeWeight(4);
      p.line(250, 90, 250, 490);
      path([[250, 310], [590, 310]], bDot, Chalk.blue, 10, 3);
      box(250, 200, "47 kΩ");
      box(250, 400, "sensor");
      p.fill(SimKit.fade(p, Chalk.yellow, 40 + light.value() * 2));
      p.noStroke();
      p.circle(130, 400, 20 + light.value() * 0.7);
    } else {
      path([[200, 310], [590, 310]], bDot, Chalk.blue, 10, 3);
      box(390, 310, `${simple ? 100 : rb.value()} kΩ`);
      if (unplugged.checked) { p.noStroke(); p.fill(Chalk.board); p.rect(490, 296, 60, 28); p.fill(Chalk.pink); p.textSize(28); p.text("wire out", 520, 268); }
      p.noStroke();
      p.fill(Chalk.blue);
      p.textSize(28);
      p.text(`input ${vin.value().toFixed(1)} V`, 200, 265);
      p.circle(200, 310, 22);
    }

    // The transistor
    p.stroke(Chalk.blue);
    p.strokeWeight(4);
    p.fill(burnt ? Chalk.pink : s.ib === 0 ? Chalk.grid : Chalk.green);
    p.circle(640, 310, 110);
    p.stroke(Chalk.chalk);
    p.strokeWeight(7);
    p.line(612, 275, 612, 345);
    p.line(612, 292, 640, 260);
    p.line(612, 328, 640, 360);
    p.line(590, 310, 612, 310);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(26);
    p.text("B", 570, 340);
    p.text("C", 675, 245);
    p.text("E", 675, 380);

    // Lamp
    const glow = s.ic / ICMAX;
    if (glow > 0) {
      p.fill(SimKit.fade(p, Chalk.yellow, 80 * glow));
      p.circle(640, 165, 120 + 90 * glow);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(4);
    p.fill(p.lerpColor(p.color(Chalk.grid), p.color(Chalk.yellow), Math.sqrt(glow)));
    p.circle(640, 165, 90);
    p.line(610, 135, 670, 195);
    p.line(610, 195, 670, 135);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(28);
    p.text("lamp", 745, 165);
    p.text(`+${SUPPLY} V`, 130, 55);
    p.text("−", 130, 525);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("blue: small current", 700, 450);
    p.text("yellow: big current", 700, 490);
  };
});
