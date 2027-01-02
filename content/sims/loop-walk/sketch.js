// Two loops, two rules: a circuit of two batteries and three resistors, with the currents
// at the junction and a walk around one loop drawn as steps up and down. Physics in model.js.
// Nothing moves by itself: the picture is redrawn when a setting changes.

const M = LoopModel;
const set = { v1: 12, v2: 6, r1: 100, r2: 200, r3: 100 };
let loop = "left";
const NAMES = { left: "The left loop", right: "The right loop", outer: "The outer loop" };
let readouts;
let walked = 0; // how many parts of the walk have been taken

function describe() {
  const { into, out } = M.junction(set);
  const steps = M.walk(set, loop);
  readouts.set("i", M.tidy(into, "A"));
  readouts.set("o", M.tidy(out, "A"));
  readouts.set("s", steps.map((step) => `${step.change < 0 ? "−" : "+"}${M.tidy(step.change, "V")}`).join("  ") + "  = 0");
  const say = document.getElementById("say");
  const at = walked ? steps[walked - 1] : null;
  const text = !at ? M.say(set, loop) : `Step ${walked} of ${steps.length}: across ${at.part} you go ${at.change < 0 ? "down" : "up"} ${M.tidy(at.change, "V")}, and you are now ${M.tidy(at.height, "V")} ${at.height < -0.005 ? "below" : "above"} where you started.${walked === steps.length ? " Back at the start, and back to zero." : ""}`;
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 520;
  let narrow = false;
  const buttons = [];

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    buttons.forEach(([name, button]) => { button.className = loop === name ? "primary" : ""; button.setAttribute("aria-pressed", loop === name); });
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A circuit with three branches between a top junction and a bottom one: battery 1 and resistor 1 on the left, resistor 2 in the middle, battery 2 and resistor 3 on the right. Arrows show each branch's current. A chart of steps shows the voltage rising and falling around the chosen loop and ending where it began. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { i: "Into the top junction", o: "Out of it", s: "Around the loop" });
    for (const name of M.LOOPS) buttons.push([name, SimKit.button(document.getElementById("loops"), { label: NAMES[name], onClick: () => { loop = name; walked = 0; changed(); } })]);
    SimKit.button(document.getElementById("loops"), { label: "Walk it one step at a time", onClick: () => { walked = (walked % M.walk(set, loop).length) + 1; changed(); } });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Battery 1", min: 1, max: 12, step: 0.5, value: set.v1, unit: "V", digits: 1, onChange: (v) => { set.v1 = v; changed(); } });
    SimKit.slider(controls, { label: "Battery 2", min: 0, max: 12, step: 0.5, value: set.v2, unit: "V", digits: 1, onChange: (v) => { set.v2 = v; changed(); } });
    SimKit.slider(controls, { label: "Resistor 1", min: 50, max: 1000, step: 50, value: set.r1, unit: "Ω", digits: 0, onChange: (v) => { set.r1 = v; changed(); } });
    SimKit.slider(controls, { label: "Resistor 2", min: 50, max: 1000, step: 50, value: set.r2, unit: "Ω", digits: 0, onChange: (v) => { set.r2 = v; changed(); } });
    SimKit.slider(controls, { label: "Resistor 3", min: 50, max: 1000, step: 50, value: set.r3, unit: "Ω", digits: 0, onChange: (v) => { set.r3 = v; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 520;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // A label on a plate of the board's color, so it stays readable over a wire
  function plate(text, x, y, color, size = 13) {
    p.textSize(narrow ? size * 1.5 : size);
    const w = p.textWidth(text) + 10;
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(x - w / 2, y - (narrow ? 14 : 10), w, narrow ? 28 : 20);
    words(text, x, y, color, size);
  }

  p.draw = () => {
    const { i1, i2, i3 } = M.solve(set);
    p.scale(p.width / W);
    p.background(Chalk.board);

    // The circuit
    const cx0 = narrow ? 80 : 60;
    const cx1 = narrow ? W - 80 : 440;
    const top = narrow ? 70 : 90;
    const bottom = narrow ? 370 : 430;
    const xs = { left: cx0, mid: (cx0 + cx1) / 2, right: cx1 };
    const half = (top + bottom) / 2;
    const lit = { left: ["left", "mid"], right: ["right", "mid"], outer: ["left", "right"] }[loop];
    const ink = (branch) => (lit.includes(branch) ? Chalk.yellow : Chalk.chalk);
    p.strokeWeight(2.5);
    p.stroke(ink("left"));
    CircuitParts.battery(p, xs.left, half, xs.left, bottom); // the long line, the positive end, is on top
    CircuitParts.resistor(p, xs.left, half, xs.left, top, 70);
    p.stroke(ink("mid"));
    CircuitParts.resistor(p, xs.mid, top, xs.mid, bottom, 90);
    p.stroke(ink("right"));
    CircuitParts.battery(p, xs.right, half, xs.right, bottom);
    CircuitParts.resistor(p, xs.right, half, xs.right, top, 70);
    for (const y of [top, bottom]) {
      p.stroke(lit.includes("left") ? Chalk.yellow : Chalk.chalk);
      p.line(xs.left, y, xs.mid, y);
      p.stroke(lit.includes("right") ? Chalk.yellow : Chalk.chalk);
      p.line(xs.mid, y, xs.right, y);
    }
    p.stroke(Chalk.chalk);
    CircuitParts.dot(p, xs.mid, top, 5);
    CircuitParts.dot(p, xs.mid, bottom, 5);
    words("top junction", xs.mid, top - (narrow ? 30 : 22), Chalk.dim, 12);
    words("start and end of every walk", xs.mid, bottom + (narrow ? 30 : 22), Chalk.dim, 12);

    // Each branch's current: an arrow beside it and the size
    const side = narrow ? 34 : 30;
    const flow = (x, up, amps, name, where) => {
      const going = Math.abs(amps) >= 0.00005;
      const dir = (amps >= 0) === up ? -1 : 1; // -1 draws upward on the page
      const y = where;
      if (going) SimKit.arrow(p, x, y - dir * 22, 0, dir * 44, Chalk.pink);
      plate(going ? M.tidy(amps, "A") : "no current", x, y + (narrow ? 44 : 38), Chalk.pink, 12);
      plate(name, x, y - (narrow ? 44 : 38), Chalk.chalk, 12);
    };
    const quarter = (top + half) / 2;
    flow(xs.left + side + (narrow ? 22 : 26), true, i1, `${set.r1} Ω`, quarter);
    flow(xs.mid + side + (narrow ? 22 : 26), false, i2, `${set.r2} Ω`, narrow ? half + 78 : half);
    flow(xs.right - side - (narrow ? 22 : 26), true, i3, `${set.r3} Ω`, quarter);
    plate(`${set.v1} V`, narrow ? xs.left - 44 : xs.left + side + 12, (half + bottom) / 2, Chalk.chalk, 12);
    plate(`${set.v2} V`, narrow ? xs.right + 44 : xs.right - side - 12, (half + bottom) / 2, Chalk.chalk, 12);

    // The walk: steps up and down, starting and ending on the ground line
    const steps = M.walk(set, loop);
    const gx0 = narrow ? 50 : 540;
    const gx1 = W - (narrow ? 30 : 40);
    const gTop = narrow ? 480 : 110;
    const gBottom = narrow ? 720 : 400;
    const heights = [0, ...steps.map((step) => step.height)];
    const high = Math.max(...heights, 1);
    const low = Math.min(...heights, 0);
    const yOf = (volts) => gBottom - ((volts - low) / (high - low)) * (gBottom - gTop);
    const wide = (gx1 - gx0) / steps.length;
    words(`${NAMES[loop]}, one part at a time`, (gx0 + gx1) / 2, gTop - (narrow ? 44 : 50), Chalk.yellow, 14);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([4, 5]);
    p.line(gx0, yOf(0), gx1, yOf(0));
    p.drawingContext.setLineDash([]);
    words("0 V", gx0 - (narrow ? 24 : 20), yOf(0), Chalk.dim, 12);
    let height = 0;
    steps.forEach((step, n) => {
      const x = gx0 + n * wide;
      const rise = step.change > 0;
      p.stroke(rise ? Chalk.green || Chalk.blue : Chalk.pink);
      p.strokeWeight(3);
      p.line(x + wide * 0.5, yOf(height), x + wide * 0.5, yOf(step.height)); // the step itself
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.line(x, yOf(height), x + wide * 0.5, yOf(height)); // the flat before it
      p.line(x + wide * 0.5, yOf(step.height), x + wide, yOf(step.height)); // and after
      const flat = Math.abs(step.change) < 0.005;
      words(step.part, x + wide * 0.5, gBottom + (narrow ? 30 : 24), Chalk.chalk, 11);
      words(flat ? "no change" : `${rise ? "+" : "−"}${M.tidy(step.change, "V")}`, x + wide * 0.5, gBottom + (narrow ? 58 : 44), flat ? Chalk.dim : rise ? Chalk.green || Chalk.blue : Chalk.pink, 12);
      height = step.height;
    });
  };
});
