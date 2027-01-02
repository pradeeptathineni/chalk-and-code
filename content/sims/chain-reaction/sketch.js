// Chain reaction: the lump with its flashes, and a bar for the splits in each generation. The sums are in model.js.

const R = ChainReactionModel;
const $ = (id) => document.getElementById(id);
const set = { width: 12, rods: 0 };
const limit = 100000, most = 120, beat = 8; // generations before the run stops, and frames between them
let list = [], going = false, clock = 0, sparks = [], readouts;
let steady = 0; // generations in a row between 10 and 200 splits

function tell() {
  const k = R.each(set.width, set.rods), last = list[list.length - 1];
  readouts.set("each", `${k.toFixed(2)} more`);
  readouts.set("last", list.length ? last.toLocaleString("en-US") : "–");
  readouts.set("gens", list.length ? String(list.length - 1) : "–");
  readouts.set("all", list.length ? list.reduce((a, b) => a + b, 0).toLocaleString("en-US") : "–");
  $("say").textContent = !list.length
    ? `With these settings each split leads to ${k.toFixed(2)} more, on average. Predict what 20 splits will turn into, then fire.`
    : last >= limit ? "Past 100,000 splits in one generation and still multiplying, so the counter stopped. In a real lump each generation takes less than a millionth of a second. This is a bomb, not a power station."
    : last === 0 ? (k > 0.97 ? `It died out after ${list.length - 1} generations, though each split leads to about one more. With only 20 to start, luck can end it. A real reactor has so many splits at once that the luck evens out.` : `It died out after ${list.length - 1} generations. Too many neutrons escaped or were soaked up before they could split another atom.`)
    : going ? (k > 1.03 ? "Each generation is bigger than the last. Growth like this starts gently and then runs away." : k < 0.97 ? "Each generation is smaller than the last. It is fading." : "Each generation is about the size of the last. Held here, the lump gives out heat at a steady rate: this is how a reactor runs.")
    : k > 1.03 ? `After ${most} generations it is still growing: ${last.toLocaleString("en-US")} splits in the last one, from 20 at the start. Growth this slow still runs away if nothing pushes the rods back in.`
    : k < 0.97 ? `After ${most} generations it is still fading. It will die out.`
    : `${most} generations and still going at about the same rate. Held here, the lump gives out heat steadily: this is how a reactor runs.`;
  if (list.length) $("say").textContent += steady >= 30 ? ` You have held it between 10 and 200 splits for ${steady} generations.` : going ? ` Steady so far: ${steady} of 30 generations.` : "";
}

function fire() { steady = 0; list = [20]; going = true; clock = 0; sparks = []; burst(20); tell(); }
function reset() { steady = 0; list = []; going = false; sparks = []; tell(); }
function burst(count) {
  for (let n = 0; n < Math.min(count, 140); n += 1) { const far = Math.sqrt(Math.random()), turn = 2 * Math.PI * Math.random(); sparks.push({ x: far * Math.cos(turn), y: far * Math.sin(turn), age: 0, way: 2 * Math.PI * Math.random() }); }
}

new p5((p) => {
  let stage, W = 960, H = 400, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A ball of uranium that flashes where atoms split, beside a chart with one bar for the number of splits in each generation. The numbers are in the readings below.");
    readouts = SimKit.readouts($("readouts"), { each: "Each split leads to", last: "Splits in the last generation", gens: "Generations so far", all: "Splits in all" });
    const controls = $("controls");
    SimKit.slider(controls, { label: "Width of the lump", min: 6, max: 30, step: 1, value: set.width, unit: "cm", digits: 0, onChange: (v) => { set.width = v; reset(); } });
    SimKit.slider(controls, { label: "Neutrons soaked up by control rods", min: 0, max: 80, step: 5, value: 0, unit: "%", digits: 0, onChange: (v) => { set.rods = v / 100; if (going) tell(); else reset(); } });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    SimKit.button(buttons, { label: "Fire 20 neutrons", primary: true, onClick: fire });
    SimKit.button(buttons, { label: "Clear", onClick: reset });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    tell();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 560 : 400;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    if (going) {
      clock += 1;
      if (clock % beat === 0) {
        const last = list[list.length - 1];
        if (last === 0 || last >= limit || list.length > most) going = false;
        else { const made = R.next(last, set.width, set.rods); list.push(made); burst(made); steady = made >= 10 && made <= 200 ? steady + 1 : 0; }
        tell();
      }
    }
    for (const s of sparks) s.age += 1;
    sparks = sparks.filter((s) => s.age < 26);
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 17 : 14;
    // The lump: drawn to scale against a 30 cm ruler
    const cx = narrow ? W / 2 : 210, cy = narrow ? 150 : H / 2 - 10, S = narrow ? 8 : 10, rad = (set.width / 2) * S;
    p.stroke(Chalk.dim); p.strokeWeight(2); p.fill(SimKit.fade(p, Chalk.green, 70)); p.circle(cx, cy, 2 * rad);
    if (set.rods > 0) { p.stroke(Chalk.chalk); p.strokeWeight(4); for (let n = -2; n <= 2; n += 1) { const x = cx + n * rad * 0.36, reach = Math.sqrt(Math.max(0, rad * rad - (x - cx) ** 2)); p.line(x, cy - reach - 12, x, cy - reach + 2 * reach * (set.rods / 0.8) * 0.9); } }
    for (const s of sparks) {
      const fade = 1 - s.age / 26, x = cx + s.x * rad * 0.95, y = cy + s.y * rad * 0.95;
      p.noStroke(); p.fill(SimKit.fade(p, Chalk.yellow, 255 * fade)); p.circle(x, y, 7);
      p.stroke(SimKit.fade(p, Chalk.chalk, 200 * fade)); p.strokeWeight(1.5); p.line(x, y, x + s.age * 2.2 * Math.cos(s.way), y + s.age * 2.2 * Math.sin(s.way));
    }
    words(`${set.width} cm across`, cx, cy + 15 * S + size + (narrow ? -6 : 8), size, Chalk.chalk, p.CENTER);
    // The chart: one bar for each generation
    const gx = narrow ? 88 : 470, gy = narrow ? 320 : 40, gw = W - gx - 24, gh = narrow ? H - 320 - 44 : H - 100;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(gx, gy, gx, gy + gh); p.line(gx, gy + gh, gx + gw, gy + gh);
    const top = Math.max(40, ...list), bar = gw / (most + 1);
    list.forEach((n, i) => { p.noStroke(); p.fill(i === list.length - 1 ? Chalk.yellow : Chalk.blue); const tall = (Math.min(n, top) / top) * gh; p.rect(gx + i * bar + 1, gy + gh - tall, Math.max(1.5, bar - 1), tall); });
    words("splits in each generation", gx + 8, gy + size, size, Chalk.dim);
    words(top.toLocaleString("en-US"), gx - 6, gy + size * 0.8, size, Chalk.dim, p.RIGHT); words("0", gx - 6, gy + gh, size, Chalk.dim, p.RIGHT);
    words("first", gx, gy + gh + size + 6, size, Chalk.dim); words(`${most}th`, gx + gw, gy + gh + size + 6, size, Chalk.dim, p.RIGHT);
  };
});
