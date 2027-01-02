// Heat flow: two blocks, the arrow of heat between them, and a graph of both temperatures.
// The sums are in model.js.

const F = HeatFlowModel;
const $ = (id) => document.getElementById(id);
const a = { made: "iron", kg: 1, temp: 80 }, b = { made: "water", kg: 1, temp: 20 };
const view = { together: false, time: 0 };
let readouts, button, guess;
const sliders = {};
// The stretch of time the graph covers: at least five paces, and long enough for the gap to fall under 0.05 °C
const span = () => Math.max(5, Math.log(Math.abs(a.temp - b.temp) / 0.04)) * F.pace(a, b);
const clock = (s) => (s < 120 ? `${s.toFixed(s < 10 ? 1 : 0)} s` : s < 7200 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} hours`);
const joules = (j) => (Math.abs(j) >= 1000 ? `${(j / 1000).toFixed(1)} kJ` : `${Math.round(j)} J`);
const short = (block) => F.materials[block.made].name.split(" (")[0].toLowerCase();

function tell() {
  guess.sync();
  const now = F.after(a, b, view.together ? view.time : 0);
  readouts.set("a", `${now.a.toFixed(1)} °C`);
  readouts.set("b", `${now.b.toFixed(1)} °C`);
  readouts.set("crossing", view.together ? `${Math.abs(now.crossing) < 10 ? Math.abs(now.crossing).toFixed(1) : Math.round(Math.abs(now.crossing))} joules a second` : "not touching");
  readouts.set("moved", view.together ? joules(Math.abs(now.moved)) : "–");
  readouts.set("time", view.together ? clock(view.time) : "–");
  const gap = Math.abs(now.a - now.b), hot = a.temp >= b.temp ? "A" : "B", cold = hot === "A" ? "B" : "A";
  $("say").textContent = !view.together
    ? guess.covered() ? "Apart, nothing crosses. Type the temperature you think both will end at, check it, then put them together." : `Apart, nothing crosses. If they touch, they will end at ${F.settle(a, b).toFixed(1)} °C. Is that halfway between them?`
    : a.temp === b.temp ? "Both blocks are at the same temperature, so no heat moves, whatever they are made of."
    : gap < 0.05 ? `Both are at ${F.settle(a, b).toFixed(1)} °C and nothing more crosses. Block ${hot} gave up ${joules(Math.abs(now.moved))} and block ${cold} took in exactly that much.`
    : `Heat is crossing from ${hot}, the hotter block, to ${cold}. Nothing goes the other way. The flow shrinks as the temperatures close in on each other.`;
}

function reset(together) {
  view.together = together; view.time = 0;
  button.textContent = together ? "Pull them apart" : "Put them together";
  tell();
}

new p5((p) => {
  let stage, W = 960, H = 470, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  // A block's color: blue when cold, through gray, to pink when hot
  const tint = (temp) => p.lerpColor(p.color(Chalk.blue), p.color(Chalk.pink), Math.max(0, Math.min(1, temp / 100)));

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two blocks, A and B, with their temperatures written on them, an arrow showing which way heat crosses when they touch, and a graph of both temperatures closing in on one value. The readings are below.");
    for (const [block, letter] of [[a, "A"], [b, "B"]]) {
      const label = document.createElement("label"), select = document.createElement("select");
      label.append(`Block ${letter} is`, select);
      for (const [key, m] of Object.entries(F.materials)) { const option = document.createElement("option"); option.value = key; option.textContent = m.name; option.selected = key === block.made; select.append(option); }
      select.addEventListener("change", () => { block.made = select.value; reset(false); });
      $("pick").append(label);
    }
    readouts = SimKit.readouts($("readouts"), { a: "Block A", b: "Block B", crossing: "Heat crossing", moved: "Crossed so far", time: "Time" });
    const controls = $("controls");
    const slide = (block, key, label, min, max, step, unit, digits) => (sliders[key === "temp" ? (block === a ? "a" : "b") : `${block === a ? "a" : "b"}kg`] = SimKit.slider(controls, { label, min, max, step, value: block[key], unit, digits, onChange: (v) => { block[key] = v; reset(false); } }));
    slide(a, "temp", "Block A starts at", 0, 100, 1, "°C", 0);
    slide(b, "temp", "Block B starts at", 0, 100, 1, "°C", 0);
    slide(a, "kg", "Mass of block A", 0.5, 5, 0.5, "kg", 1);
    slide(b, "kg", "Mass of block B", 0.5, 5, 0.5, "kg", 1);
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    button = SimKit.button(buttons, { label: "Put them together", primary: true, onClick: () => {
      // Pulled apart, each block keeps the temperature it had got to
      if (view.together) {
        const now = F.after(a, b, view.time);
        for (const [key, block] of [["a", a], ["b", b]]) { block.temp = Math.round(now[key]); sliders[key].set(block.temp); }
      }
      reset(!view.together);
    } });
    guess = SimGuess({
      parent: $("say"),
      near: 2,
      truth: () => F.settle(a, b),
      answer: () => `${F.settle(a, b).toFixed(1)} °C`,
      question: () => `${a.made} ${a.kg} ${a.temp} ${b.made} ${b.kg} ${b.temp}`,
      change: () => tell(),
    });
    tell();
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 620 : 470;
    SimKit.fit(p, stage, W / H);
  };

  p.draw = () => {
    // The graph's whole stretch plays in about 12 seconds, however slow the real thing is
    if (view.together && view.time < span()) { view.time = Math.min(span(), view.time + span() / (12 * 60)); if (p.frameCount % 4 === 0 || view.time === span()) tell(); }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 18 : 15, now = F.after(a, b, view.together ? view.time : 0);
    // The blocks: side grows a little with mass
    const top = narrow ? 30 : 40, tall = narrow ? 150 : 170, mid = narrow ? W / 2 : 250, gap = view.together ? 0 : narrow ? 36 : 50;
    const side = (block) => (narrow ? 96 : 110) + 14 * Math.sqrt(block.kg);
    for (const [block, temp, letter, way] of [[a, now.a, "A", -1], [b, now.b, "B", 1]]) {
      const wide = side(block), x = way < 0 ? mid - gap / 2 - wide : mid + gap / 2, high = Math.min(tall, wide), y = top + tall - high;
      p.stroke(Chalk.chalk); p.strokeWeight(2); p.fill(tint(temp)); p.rect(x, y, wide, high, 6);
      words(`${letter}: ${short(block)}`, x + wide / 2, y + high + size + 6, size, Chalk.chalk, p.CENTER);
      words(`${temp.toFixed(1)} °C`, x + wide / 2, y + high / 2 + 7, size + 5, "#16221c", p.CENTER);
    }
    // The arrow of heat, thicker for a faster flow
    if (view.together && Math.abs(now.a - now.b) >= 0.05) {
      const way = now.a > now.b ? 1 : -1, thick = Math.max(3, Math.min(16, 3 + 4 * Math.log10(1 + Math.abs(now.crossing)))), y = top + tall + size * 2 + 26, reach = narrow ? 60 : 70;
      p.stroke(Chalk.yellow); p.strokeWeight(thick); p.line(mid - way * reach, y, mid + way * (reach - thick), y);
      p.noStroke(); p.fill(Chalk.yellow); p.triangle(mid + way * (reach + 10), y, mid + way * (reach - thick - 4), y - thick - 3, mid + way * (reach - thick - 4), y + thick + 3);
      words("heat", mid, y - thick - 8, size, Chalk.yellow, p.CENTER);
    }
    // The graph of both temperatures
    const gx = narrow ? 56 : 540, gy = narrow ? 330 : 40, gw = narrow ? W - 76 : W - 570, gh = narrow ? H - 330 - 40 : H - 100;
    const X = (t) => gx + (t / span()) * gw, Y = (temp) => gy + gh - (temp / 100) * gh;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(gx, gy, gx, gy + gh); p.line(gx, gy + gh, gx + gw, gy + gh);
    for (const t of [0, 50, 100]) words(`${t}`, gx - 8, Y(t) + size * 0.35, size, Chalk.dim, p.RIGHT);
    words("°C", gx + 6, gy + size, size, Chalk.dim);
    words(`time, up to ${clock(span())}`, gx + gw, gy + gh + size + 8, size, Chalk.dim, p.RIGHT);
    if (guess && !guess.covered()) { p.drawingContext.setLineDash([5, 6]); p.stroke(Chalk.dim); p.strokeWeight(1); p.line(gx, Y(F.settle(a, b)), gx + gw, Y(F.settle(a, b))); p.drawingContext.setLineDash([]); }
    if (view.together) {
      for (const [key, color] of [["a", Chalk.pink], ["b", Chalk.blue]]) {
        p.noFill(); p.stroke(color); p.strokeWeight(narrow ? 4 : 3); p.beginShape();
        for (let n = 0; n <= 80; n += 1) { const t = (view.time * n) / 80; p.vertex(X(t), Y(F.after(a, b, t)[key])); }
        p.endShape();
        words(key.toUpperCase(), X(view.time) + 8, Y(now[key]) + (now[key] >= (key === "a" ? now.b : now.a) ? -8 : size + 4), size, color);
      }
    } else {
      p.noStroke(); p.fill(Chalk.pink); p.circle(X(0), Y(a.temp), 12); p.fill(Chalk.blue); p.circle(X(0), Y(b.temp), 12);
      words("A", X(0) + 12, Y(a.temp) + (a.temp >= b.temp ? -8 : size + 4), size, Chalk.pink); words("B", X(0) + 12, Y(b.temp) + (b.temp > a.temp ? -8 : size + 4), size, Chalk.blue);
    }
  };
});
