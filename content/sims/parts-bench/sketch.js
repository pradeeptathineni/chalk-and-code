// Parts with personality: each part has its own needs. The numbers are typical of
// small hobby parts; a real part's data sheet or label is the thing to trust.
//
//   LED           one way only, about 2 V, with a 330 ohm resistor: I = (V − 2) / 330
//   Motor         made for about 3 V: turns faster with more volts, backwards if swapped
//   Buzzer        one way only, made for 3 to 5 V
//   Light sensor  its resistance falls in bright light. In a divider with a fixed
//                 10 kilohm resistor:   out = V × 10000 / (10000 + sensor)

const W = 960;
const H = 560;
const PARTS = ["LED", "Motor", "Buzzer", "Light sensor"];

let part = 0;
let volts, light, flip, readouts, tabs;
let angle = 0;
let time = 0;

// Sensor resistance in ohms: 100 kilohm in the dark down to 1 kilohm in bright light
const sensorOhms = (level) => 100000 * Math.pow(0.01, level / 100);
const dividerOut = (v, level) => (v * 10000) / (10000 + sensorOhms(level));

// What the chosen part is doing: {out: 0..1, say: text, current: text}
function state() {
  const v = volts.value();
  const back = flip.value();
  if (part === 0) {
    const mA = back ? 0 : (Math.max(v - 2, 0) / 330) * 1000;
    const say = back ? "dark: an LED passes current one way only" : mA === 0 ? "dark: under about 2 V" : mA > 20 ? "over 20 mA: too much for it" : "lit";
    return { out: Math.min(mA / 15, 1), say, current: `${mA.toFixed(1)} mA` };
  }
  if (part === 1) {
    const turning = v >= 1;
    const say = !turning ? "not enough push to get it turning" : v > 4.5 ? "far above 3 V: it will overheat and wear out" : back ? "turning the other way" : "turning";
    return { out: turning ? (back ? -v : v) / 3 : 0, say, current: "depends on the load" };
  }
  if (part === 2) {
    const say = back ? "silent: connected backwards" : v < 3 ? "too little voltage to sound properly" : v > 5 ? "above its 5 V rating" : "beeping";
    return { out: !back && v >= 3 ? 1 : 0, say, current: v >= 3 && !back ? "a few tens of mA" : "none" };
  }
  const out = dividerOut(v, light.value());
  return { out, say: `output ${out.toFixed(1)} V of ${v.toFixed(1)} V`, current: `${((v / (10000 + sensorOhms(light.value()))) * 1000).toFixed(2)} mA` };
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    SimKit.fit(p, stage, W / H);
    p.textFont("Helvetica");
    p.describe("A battery connected to one part at a time: an LED, a motor, a buzzer or a light sensor.");

    const controls = document.getElementById("controls");
    volts = SimKit.slider(controls, { label: "Battery voltage", min: 0, max: 9, step: 0.5, value: 3, unit: "V", onChange: update });
    light = SimKit.slider(controls, { label: "Light on the sensor", min: 0, max: 100, step: 5, value: 50, unit: "%", digits: 0, onChange: update });
    flip = SimKit.checkbox(controls, { label: "Swap the part's two leads", onChange: update });

    const buttons = document.getElementById("buttons");
    tabs = PARTS.map((name, i) => SimKit.button(buttons, { label: name, onClick: () => { part = i; update(); } }));

    readouts = SimKit.readouts(document.getElementById("readouts"), { v: "Battery", i: "Current", s: "What it does" });
    update();
  };

  p.windowResized = () => SimKit.fit(p, stage, W / H);

  function update() {
    tabs.forEach((b, i) => { b.className = i === part ? "primary" : ""; b.setAttribute("aria-pressed", i === part); });
    light.input.parentElement.style.display = part === 3 ? "" : "none";
    flip.input.parentElement.style.display = part === 3 ? "none" : "";
    const s = state();
    readouts.set("v", `${volts.value().toFixed(1)} V`);
    readouts.set("i", s.current);
    readouts.set("s", s.say);
  }

  function battery(x, y) {
    p.noStroke();
    p.fill(Chalk.green);
    p.rect(x - 55, y - 75, 110, 150, 12);
    p.fill(Chalk.board);
    p.textSize(34);
    p.text("+", x, y - 48);
    p.text(`${volts.value().toFixed(1)} V`, x, y);
    p.text("−", x, y + 48);
  }

  function wires(x2) {
    const swapped = part !== 3 && flip.value();
    p.stroke(Chalk.pink); // red lead from +
    p.strokeWeight(6);
    p.noFill();
    p.line(180, 205, 180, 130);
    p.line(180, 130, x2, 130);
    p.line(x2, 130, x2, 200);
    p.stroke(Chalk.dim); // black lead from −
    p.line(180, 355, 180, 440);
    p.line(180, 440, x2 + 90, 440);
    p.line(x2 + 90, 440, x2 + 90, 360);
    // The part's own "+" leg: at the top by the red wire, or at the bottom once the part is turned around
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(30);
    p.text("+ leg", x2 - 55, swapped ? 390 : 170);
  }

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 60);
    p.textAlign(p.CENTER, p.CENTER);
    const dt = Math.min(p.deltaTime / 1000, 0.05);
    time += dt;
    const s = state();

    if (part === 3) {
      // Divider: + → sensor → output point → 10 kΩ → −
      p.stroke(Chalk.chalk);
      p.strokeWeight(6);
      p.noFill();
      p.line(180, 205, 180, 90);
      p.line(180, 90, 520, 90);
      p.line(520, 90, 520, 470);
      p.line(520, 470, 180, 470);
      p.line(180, 470, 180, 355);
      p.line(520, 280, 700, 280);
      p.noStroke();
      p.fill(Chalk.chalk);
      p.rect(470, 140, 100, 100, 14);
      p.rect(470, 320, 100, 100, 14);
      p.fill(Chalk.board);
      p.textSize(28);
      p.text("sensor", 520, 190);
      p.text("10 kΩ", 520, 370);
      // Light falling on the sensor
      p.fill(SimKit.fade(p, Chalk.yellow, 40 + light.value() * 2));
      p.circle(360, 150, 40 + light.value() * 0.6);
      SimKit.arrow(p, 395, 165, 60, 20, Chalk.yellow);
      // Output meter
      p.noStroke();
      p.fill(Chalk.board);
      p.rect(700, 120, 90, 320);
      p.fill(Chalk.blue);
      const h = (320 * s.out) / 9;
      p.rect(700, 440 - h, 90, h);
      p.noFill();
      p.stroke(Chalk.chalk);
      p.strokeWeight(3);
      p.rect(700, 120, 90, 320);
      p.noStroke();
      p.fill(Chalk.chalk);
      p.textSize(30);
      p.text(`out ${s.out.toFixed(1)} V`, 745, 480);
    } else {
      const x = 560;
      wires(x);
      const cx = x + 45;
      // Turned around, the part is drawn upside down between the same two wires
      p.push();
      // The motor shows it by spinning the other way, so it is not mirrored: that would cancel the change
      if (flip.value() && part !== 1) { p.translate(0, 550); p.scale(1, -1); }
      if (part === 0) {
        if (s.out > 0) {
          p.noStroke();
          p.fill(255, 107, 94, 90 * s.out);
          p.circle(cx, 280, 260);
        }
        p.stroke(Chalk.chalk);
        p.strokeWeight(5);
        p.fill(s.out > 0 ? Chalk.pink : Chalk.board);
        p.arc(cx, 270, 140, 160, Math.PI, 2 * Math.PI);
        p.rect(cx - 70, 270, 140, 80);
      } else if (part === 1) {
        angle += s.out * 6 * dt;
        p.stroke(Chalk.chalk);
        p.strokeWeight(5);
        p.fill(Chalk.dim);
        p.circle(cx, 280, 170);
        p.stroke(Chalk.yellow);
        p.strokeWeight(16);
        for (let k = 0; k < 3; k++) {
          const a = angle + (k * 2 * Math.PI) / 3;
          p.line(cx, 280, cx + 110 * Math.cos(a), 280 + 110 * Math.sin(a));
        }
      } else {
        p.stroke(Chalk.chalk);
        p.strokeWeight(5);
        p.fill(Chalk.board);
        p.circle(cx, 280, 160);
        p.fill(Chalk.chalk);
        p.circle(cx, 280, 30);
        if (s.out) {
          p.noFill();
          p.stroke(Chalk.yellow);
          for (let k = 0; k < 3; k++) {
            const r = 190 + ((time * 80 + k * 40) % 120);
            p.arc(cx, 280, r, r, -0.6, 0.6);
          }
        }
      }
      p.pop();
    }

    battery(180, 280);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(30);
    let title = PARTS[part];
    if (part === 0) title = "LED with a 330 Ω resistor";
    if (part === 3) title = "Light sensor and resistor sharing the voltage";
    p.text(title, W / 2, 34);
  };
});
