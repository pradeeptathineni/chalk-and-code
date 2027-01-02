// Wire resistance: one wire between the leads of an ohmmeter. The sums are in model.js.

const Wr = WireModel;
const set = { made: "copper", length: 5, area: 0.5 };
let readouts;
let book = [];
let wanted = null; // a resistance to build

const now = () => Wr.resistance(set.made, set.length, set.area);

function describe() {
  const each = Wr.materials[set.made].each;
  readouts.set("r", Wr.ohms(now()));
  readouts.set("l", `${set.length} m`);
  readouts.set("a", `${set.area.toFixed(1)} mm²`);
  readouts.set("e", Wr.ohms(each));
  document.getElementById("say").textContent = `${set.length} m of ${Wr.materials[set.made].name.toLowerCase()} wire, ${set.area.toFixed(1)} mm² across: ${Wr.ohms(now())}. Predict before you move a slider.`;
  const goal = document.getElementById("goal");
  if (wanted === null) goal.textContent = "";
  else {
    const off = now() / wanted - 1;
    goal.textContent = Math.abs(off) < 0.03 ? `Built: ${Wr.ohms(now())}, made of ${Wr.materials[set.made].name.toLowerCase()}. Can another metal do it too?` : `Build a wire of ${Wr.ohms(wanted)}. Yours is ${off > 0 ? "too high" : "too low"}.`;
  }
  goal.style.display = wanted === null ? "none" : "";
  const el = document.getElementById("book");
  el.innerHTML = "";
  if (!book.length) return;
  const t = document.createElement("table");
  const top = t.createTHead().insertRow();
  for (const h of ["Material", "Length (m)", "Area (mm²)", "Resistance"]) top.append(Object.assign(document.createElement("th"), { textContent: h, scope: "col" }));
  const b = t.createTBody();
  for (const r of book) {
    const row = b.insertRow();
    for (const cell of r) row.insertCell().textContent = cell;
  }
  el.append(t);
}

new p5((p) => {
  let stage;
  let W = 960;
  const H = 300;
  let narrow = false;

  const words = (text, x, y, color, size, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(size);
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
    SimKit.keepWords(p, 13);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A wire held between the two leads of a meter that reads ohms, and a picture of the wire cut across. The wire is drawn longer or thicker as the sliders change. The readings are below.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { r: "Resistance", l: "Length", a: "Cross-section area", e: "1 m of this, 1 mm² across" });
    const made = {};
    for (const [key, m] of Object.entries(Wr.materials)) {
      made[key] = SimKit.button(document.getElementById("made"), { label: m.name, onClick: () => {
        set.made = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        changed();
      } });
      made[key].setAttribute("aria-pressed", String(key === set.made));
    }
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Length", min: 1, max: 20, step: 1, value: set.length, unit: "m", digits: 0, onChange: (v) => { set.length = v; changed(); } });
    SimKit.slider(controls, { label: "Cross-section area", min: 0.1, max: 2, step: 0.1, value: set.area, unit: "mm²", digits: 1, onChange: (v) => { set.area = Math.round(v * 10) / 10; changed(); } });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Give me a resistance to build", onClick: () => {
      const names = Object.keys(Wr.materials);
      do wanted = Wr.resistance(names[Math.floor(Math.random() * names.length)], 1 + Math.floor(Math.random() * 20), (1 + Math.floor(Math.random() * 20)) / 10);
      while (Math.abs(now() / wanted - 1) < 0.2);
      describe();
    } });
    SimKit.button(go, { label: "Write this down", primary: true, onClick: () => {
      const row = [Wr.materials[set.made].name, String(set.length), set.area.toFixed(1), Wr.ohms(now())];
      if (!book.some((r) => r.join() === row.join())) book.push(row);
      if (book.length > 8) book.shift();
      describe();
    } });
    SimKit.button(go, { label: "Clear the table", onClick: () => { book = []; describe(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 18 : 15;
    const color = { copper: Chalk.yellow, aluminum: Chalk.chalk, iron: Chalk.dim, nichrome: Chalk.pink }[set.made];
    // The wire: its length on screen follows the meters, its thickness follows the width of a round wire
    const left = 40;
    const full = W - 80;
    const long = (set.length / 20) * full;
    const thick = 26 * Math.sqrt(set.area / 2);
    const y = 140;
    p.noStroke();
    p.fill(color);
    p.rect(left, y - thick / 2, long, thick, thick / 2);
    // The leads, from the meter to the two ends
    const mx = W / 2;
    p.noFill();
    p.stroke(Chalk.blue);
    p.strokeWeight(3);
    // Both leave the bottom of the meter and turn at different heights, so they never cross
    for (const [from, turn, to] of [[mx - 40, 96, left], [mx + 40, 112, left + long]]) {
      p.line(from, 74, from, turn);
      p.line(from, turn, to, turn);
      p.line(to, turn, to, y);
    }
    p.noStroke();
    p.fill(Chalk.blue);
    p.circle(left, y, 12);
    p.circle(left + long, y, 12);
    // The meter
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.board);
    p.rect(mx - 80, 16, 160, 58, 8);
    words("meter, ohms", mx, 32, Chalk.dim, size);
    words(Wr.ohms(now()), mx, 56, Chalk.yellow, size + 5);
    words(`length ${set.length} m`, left, y + 30, Chalk.chalk, size, p.LEFT);
    // The cut end, drawn large
    const round = 90 * Math.sqrt(set.area / 2);
    p.noStroke();
    p.fill(color);
    p.circle(100, 240, round);
    words("cut across", 165, 225, Chalk.dim, size, p.LEFT);
    words(`area ${set.area.toFixed(1)} mm²`, 165, 250, Chalk.chalk, size, p.LEFT);
  };
});
