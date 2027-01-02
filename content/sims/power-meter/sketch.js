// Power meter: a battery, a heater, and how fast energy leaves. The physics is in model.js.

const P = PowerModel;
const CENTS = 17; // an example price for one kilowatt-hour, in US cents
const set = { volts: 6, ohms: 12, hours: 1 };
// Typical powers of things at home, in watts
const THINGS = [["Phone charger", 5], ["LED bulb", 9], ["Laptop", 50], ["Television", 100], ["Fridge, averaged", 40], ["Space heater", 1500], ["Kettle", 2000]];
const plugged = new Set();
let readouts;

// A bar for each thing plugged in, and one for the heater on the board, all left on for the same time
function race() {
  const box = document.getElementById("race");
  const rows = [["Your circuit", P.power(set.volts, set.ohms)], ...THINGS.filter(([name]) => plugged.has(name))];
  const most = Math.max(...rows.map(([, watts]) => watts));
  box.replaceChildren(...(plugged.size ? rows.sort((a, b) => b[1] - a[1]).map(([name, watts]) => {
    const row = document.createElement("div"), label = document.createElement("span"), bar = document.createElement("i");
    label.textContent = `${name}, ${P.say(watts, "W")}: ${P.kilowattHours(watts, set.hours).toFixed(3)} kWh, ${P.cost(watts, set.hours, CENTS).toFixed(2)}¢`;
    bar.style.width = `${Math.max(1, (100 * watts) / most)}%`;
    row.append(label, bar);
    return row;
  }) : []));
}

function describe() {
  race();
  const watts = P.power(set.volts, set.ohms);
  readouts.set("i", P.say(P.current(set.volts, set.ohms), "A"));
  readouts.set("p", P.say(watts, "W"));
  readouts.set("j", P.say(P.joules(watts, set.hours), "J"));
  readouts.set("k", `${P.kilowattHours(watts, set.hours).toFixed(3)} kWh`);
  readouts.set("c", `${P.cost(watts, set.hours, CENTS).toFixed(2)}¢`);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 460;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    // The page's own typeface. p5 puts quotes around a name with spaces, and a quoted list is not a font the
    // canvas accepts, so this takes the first plain name in the page's list (system-ui)
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A battery joined to a heater, with arrows for the current and a glow for the heat. Beside it, a ladder of everyday powers with a marker for this circuit. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { i: "Current", p: "Power", j: "Energy in that time", k: "The same in kilowatt-hours", c: `Cost at ${CENTS}¢ a kilowatt-hour` });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Battery", min: 1, max: 12, step: 0.5, value: set.volts, unit: "V", digits: 1, onChange: (v) => { set.volts = v; changed(); } });
    SimKit.slider(controls, { label: "Heater's resistance", min: 2, max: 100, step: 1, value: set.ohms, unit: "Ω", digits: 0, onChange: (v) => { set.ohms = v; changed(); } });
    SimKit.slider(controls, { label: "Left on for", min: 0.5, max: 24, step: 0.5, value: set.hours, unit: "h", digits: 1, onChange: (v) => { set.hours = v; changed(); } });
    const parts = document.getElementById("parts");
    for (const [name] of THINGS) {
      const button = SimKit.button(parts, { label: name, onClick: () => {
        if (!plugged.delete(name)) plugged.add(name);
        button.setAttribute("aria-pressed", String(plugged.has(name)));
        race();
      } });
      button.setAttribute("aria-pressed", "false");
    }
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 860 : 460;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // The circuit: battery on the left, heater on the right, in a box x..x+w, y..y+h
  function circuit(x, y, w, h) {
    const amps = P.current(set.volts, set.ohms);
    const watts = P.power(set.volts, set.ohms);
    const left = x + 70;
    const right = x + w - 90;
    const top = y + 50;
    const bottom = y + h - 60;
    const mid = (top + bottom) / 2;

    // Heat: a glow around the heater that grows with each tenfold rise in power
    const warmth = Math.max(0, Math.min(1, Math.log10(watts / 0.01) / Math.log10(7200)));
    const glow = p.color(Chalk.pink);
    p.noStroke();
    for (let ring = 5; ring >= 1; ring--) {
      glow.setAlpha(14 + 22 * warmth);
      p.fill(glow);
      p.circle(right, mid, 30 + ring * (8 + 22 * warmth));
    }

    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.noFill();
    p.line(left, top, right, top);
    p.line(left, bottom, right, bottom);
    p.line(left, top, left, mid - 6);
    p.line(left, bottom, left, mid + 6);
    CircuitParts.battery(p, left, mid - 24, left, mid + 24);
    p.line(right, top, right, mid - 34);
    p.line(right, bottom, right, mid + 34);
    CircuitParts.resistor(p, right, mid - 34, right, mid + 34, 56);

    // Current: more arrows along the top wire for more amps, from 1 to 9
    const count = Math.max(1, Math.min(9, Math.round(1 + amps * 1.4)));
    for (let i = 0; i < count; i++) {
      const ax = left + 20 + ((i + 0.5) / count) * (right - left - 60);
      p.push();
      p.strokeWeight(2);
      SimKit.arrow(p, ax, top - 14, 22, 0, Chalk.yellow);
      p.pop();
    }

    words(`${set.volts} V`, left - (narrow ? 44 : 38), mid, Chalk.yellow, 15);
    words(`${set.ohms} Ω`, right + (narrow ? 62 : 56), mid - 10, Chalk.chalk, 15);
    words("heater", right + (narrow ? 62 : 56), mid + 12, Chalk.dim, 13);
    words(`current ${P.say(amps, "A")}`, (left + right) / 2, top - 36, Chalk.yellow, 14);
    words(`${P.say(watts, "W")} leaving as heat`, (left + right) / 2, bottom + 30, Chalk.pink, 15);
  }

  // The ladder: each rung up is ten times the power
  function ladder(x, y, w, h) {
    const watts = P.power(set.volts, set.ohms);
    const rail = x + (narrow ? 92 : 84);
    const at = (amount) => y + h - P.rung(amount) * h;
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.line(rail, y, rail, y + h);
    const my = at(watts);
    for (let power = -9; power <= 4; power++) {
      const ty = at(10 ** power);
      p.stroke(Chalk.dim);
      p.strokeWeight(power % 3 === 0 ? 2 : 1);
      p.line(rail - (power % 3 === 0 ? 9 : 5), ty, rail, ty);
      // A mark's name steps aside when this circuit's marker is on it
      if (power % 3 === 0 && Math.abs(ty - my) > (narrow ? 30 : 20)) words(P.say(10 ** power, "W"), rail - 14, ty, Chalk.dim, 13, p.RIGHT);
    }
    for (const item of P.LADDER) {
      const ty = at(item.watts);
      p.noStroke();
      p.fill(Chalk.blue);
      p.circle(rail, ty, 9);
      words(item.name, rail + 14, ty, Chalk.chalk, 13, p.LEFT);
    }
    // This circuit, marked on the left of the rail so it never lands on an everyday name
    p.push();
    p.strokeWeight(3);
    SimKit.arrow(p, rail - 44, my, 34, 0, Chalk.pink);
    p.pop();
    words("yours", rail - 48, my, Chalk.pink, 13, p.RIGHT);
    words("Each mark up is ten times the power", x + w / 2, y - 24, Chalk.dim, 13);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (narrow) {
      circuit(0, 0, W, 330);
      ladder(30, 390, W - 60, 440);
    } else {
      circuit(0, 20, 500, H - 40);
      ladder(520, 60, 420, H - 90);
    }
  };
});
