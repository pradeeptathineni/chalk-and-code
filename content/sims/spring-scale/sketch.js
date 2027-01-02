// Spring scale: hang known masses, find the spring's constant, then let the spring weigh something unknown.
// The spring's rule is in model.js.

const S = SpringModel;
const ask = new URLSearchParams(location.search);
const loads = { brass: "Brass masses", stone: "A stone", apple: "An apple", mug: "A mug" };
const set = { spring: ask.get("spring") === "b" ? "b" : "a", load: "brass", grams: 100, moon: false, energy: false, reveal: false };
let points = []; // { spring, cm, newtons } put on the graph by the learner
let readouts;
let slider;

const say = (text) => (document.getElementById("say").textContent = text);
const world = () => (set.moon ? "moon" : "earth");
const mass = () => (set.load === "brass" ? set.grams / 1000 : S.things[set.load]);
const force = () => S.weight(mass(), world());
const meters = () => S.stretch(set.spring, force());

function describe() {
  const known = set.load === "brass" || set.reveal;
  readouts.set("x", `${(meters() * 100).toFixed(1)} cm`);
  readouts.set("w", known ? `${force().toFixed(2)} N` : "work it out");
  readouts.set("m", known ? `${Math.round(mass() * 1000)} g` : "work it out");
  readouts.set("e", set.energy ? (S.pastLimit(set.spring, force()) ? "past the limit" : `${S.stored(S.springs[set.spring].k, meters()).toFixed(3)} J`) : "–");
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 520;
  let narrow = false;
  let shown = 0; // the stretch drawn, easing toward the real one

  const words = (text, x, y, color, size = 13, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.4 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function changed(note) {
    describe();
    slider.input.disabled = set.load !== "brass";
    if (S.pastLimit(set.spring, force())) say("Too much: this spring is past its limit. The rule no longer holds, and a real spring would stay stretched. Take some mass off.");
    else if (note) say(note);
    if (still) shown = meters();
    p.loop();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A spring hanging from a stand beside a ruler, with a load on its hook and a pointer showing the stretch. Beside it, a graph of force against stretch. The readings under the picture give the same numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { x: "Stretch", w: "Weight on the hook", m: "Mass on the hook", e: "Energy stored" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Put this reading on the graph", primary: true, onClick: () => {
      if (set.load !== "brass") return say("Only readings with a known weight can go on the graph. Hang the brass masses.");
      if (set.grams === 0) return say("Nothing is hanging. Add some mass first.");
      const cm = Math.round(meters() * 1000) / 10;
      const newtons = Math.round(force() * 100) / 100;
      if (!points.some((q) => q.spring === set.spring && q.cm === cm && q.newtons === newtons)) points.push({ spring: set.spring, cm, newtons });
      changed(`On the graph: ${newtons.toFixed(2)} N stretched spring ${set.spring.toUpperCase()} by ${cm.toFixed(1)} cm.`);
    } });
    SimKit.button(go, { label: "Clear the graph", onClick: () => { points = []; changed("Graph cleared."); } });
    const made = {};
    for (const key of ["a", "b"]) {
      made[key] = SimKit.button(document.getElementById("spring"), { label: `Spring ${key.toUpperCase()}`, onClick: () => {
        set.spring = key;
        for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
        changed(`Spring ${key.toUpperCase()} is on the stand.`);
      } });
      made[key].setAttribute("aria-pressed", String(key === set.spring));
    }
    const hung = {};
    for (const [key, label] of Object.entries(loads)) {
      hung[key] = SimKit.button(document.getElementById("load"), { label, onClick: () => {
        set.load = key;
        for (const [k, b] of Object.entries(hung)) b.setAttribute("aria-pressed", String(k === key));
        changed(key === "brass" ? "Brass masses, each stamped with its mass." : `${label} is on the hook. Nobody has told you its mass. Read the stretch and use what you know about this spring.`);
      } });
      hung[key].setAttribute("aria-pressed", String(key === set.load));
    }
    const controls = document.getElementById("controls");
    slider = SimKit.slider(controls, { label: "Brass on the hook", min: 0, max: 500, step: 50, value: set.grams, unit: "g", digits: 0, onChange: (n) => { set.grams = n; changed(`${n} g of brass on the hook.`); } });
    SimKit.checkbox(controls, { label: "On the Moon", onChange: (on) => { set.moon = on; changed(on ? "The stand is on the Moon, where each kilogram weighs 1.6 N instead of 9.8 N. The brass is the same brass." : "Back on Earth."); } });
    SimKit.checkbox(controls, { label: "Stored energy", onChange: (on) => { set.energy = on; changed(on ? "The shaded triangle under the line, from no stretch to this stretch, is the energy stored in the spring." : ""); } });
    SimKit.checkbox(controls, { label: "Show the object's weight", onChange: (on) => { set.reveal = on; changed(on ? "The weight and mass of whatever hangs are shown." : "Hidden again. Work it out from the stretch."); } });
    // Pull the hook down and let go: brass is added or taken off to match where you left the pointer
    const el = canvas.elt;
    let held = false;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const zero = () => (narrow ? 150 : 110), per = () => (narrow ? 5.6 : 6.6);
    const onHook = (e) => { const [x, y] = at(e); const tip = zero() + Math.min(shown * 100, 56) * per(); return set.load === "brass" && Math.abs(x - (narrow ? 170 : 190)) < 50 && y > tip - 24 && y < tip + 96; };
    const move = (e, from) => {
      // The centimeters the hook has moved, turned into the brass that would stretch this spring that far
      const cm = from.cm + (at(e)[1] - from.y) / per();
      const grams = Math.max(0, Math.min(500, Math.round((cm / 100) * (S.springs[set.spring].k / S.weight(1, world())) * 20) * 50));
      if (grams === set.grams) return;
      set.grams = grams;
      slider.set(grams);
      changed(`${grams} g of brass on the hook.`);
    };
    el.addEventListener("pointerdown", (e) => { if (!onHook(e)) return; held = { y: at(e)[1], cm: meters() * 100 }; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => held && move(e, held));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = false));
    el.addEventListener("touchstart", (e) => onHook(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    say("100 g of brass hangs on spring A. Read the stretch, then add more, or drag the hook down.");
    describe();
    shown = meters();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 980 : 520;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  function graph(x, y, w, h) {
    const px = (cm) => x + (cm / 50) * w;
    const py = (n) => y + h - (n / 5) * h;
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let cm = 0; cm <= 50; cm += 10) p.line(px(cm), y, px(cm), y + h);
    for (let n = 0; n <= 5; n++) p.line(x, py(n), x + w, py(n));
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(x, y, x, y + h);
    p.line(x, y + h, x + w, y + h);
    for (let cm = 0; cm <= 50; cm += 10) words(`${cm}`, px(cm), y + h + (narrow ? 18 : 14), Chalk.dim, 11);
    for (let n = 1; n <= 5; n++) words(`${n}`, x - 8, py(n), Chalk.dim, 11, p.RIGHT);
    words("Force against stretch", x + w / 2, y - (narrow ? 22 : 16), Chalk.chalk, 13);
    words("force, N", x + 6, y + (narrow ? 12 : 9), Chalk.dim, 11, p.LEFT);
    words("stretch, cm", x + w, y + h + (narrow ? 42 : 32), Chalk.dim, 11, p.RIGHT);
    if (set.energy && !S.pastLimit(set.spring, force()) && meters() > 0) {
      p.noStroke();
      p.fill(SimKit.fade(p, Chalk.green, 70));
      p.triangle(px(0), py(0), px(meters() * 100), py(0), px(meters() * 100), py(Math.min(force(), 5)));
    }
    for (const q of points) {
      p.noStroke();
      p.fill(q.spring === "a" ? Chalk.blue : Chalk.pink);
      p.circle(px(q.cm), py(q.newtons), narrow ? 11 : 9);
    }
    // Where the spring is now, as a ring, so the next point can be predicted before it is added
    if (set.load === "brass" && set.grams > 0) {
      p.noFill();
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.circle(px(Math.min(meters() * 100, 50)), py(Math.min(force(), 5)), narrow ? 17 : 14);
    }
    if (!points.length) words("no readings yet", x + w * 0.6, y + h * 0.75, Chalk.dim, 12);
    words("A", x + w - 46, y + 12, Chalk.blue, 12);
    words("B", x + w - 22, y + 12, Chalk.pink, 12);
  }

  p.draw = () => {
    const target = meters();
    shown += (target - shown) * (still ? 1 : 0.2);
    if (Math.abs(target - shown) < 0.0005) { shown = target; p.noLoop(); }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const cx = narrow ? 170 : 190; // the spring's center line
    const zero = narrow ? 150 : 110; // where the pointer sits with nothing hanging
    const per = narrow ? 5.6 : 6.6; // pixels for each centimeter
    const tip = zero + Math.min(shown * 100, 56) * per;

    // The stand
    p.stroke(Chalk.dim);
    p.strokeWeight(4);
    p.line(cx - 110, 24, cx + 60, 24);
    p.line(cx - 100, 24, cx - 100, zero + 52 * per + 60);
    p.line(cx - 140, zero + 52 * per + 60, cx - 40, zero + 52 * per + 60);

    // The spring: the same number of coils, pulled longer
    p.noFill();
    p.stroke(set.spring === "a" ? Chalk.blue : Chalk.pink);
    p.strokeWeight(set.spring === "a" ? 2 : 3.5);
    p.beginShape();
    p.vertex(cx, 24);
    p.vertex(cx, 36);
    const coils = 14;
    for (let i = 0; i <= coils * 2; i++) p.vertex(cx + (i % 2 ? 14 : -14), 36 + ((tip - 16 - 36) * i) / (coils * 2));
    p.vertex(cx, tip - 16);
    p.vertex(cx, tip + 14);
    p.endShape();

    // The pointer and the ruler
    p.stroke(Chalk.yellow);
    p.strokeWeight(2.5);
    p.line(cx, tip, cx + 62, tip);
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    const rx = cx + 66;
    p.line(rx, zero - 8, rx, zero + 50 * per + 8);
    for (let cm = 0; cm <= 50; cm++) {
      const long = cm % 5 === 0;
      p.stroke(long ? Chalk.chalk : Chalk.dim);
      p.line(rx, zero + cm * per, rx + (long ? 12 : 6), zero + cm * per);
      if (cm % 10 === 0) words(`${cm}`, rx + 18, zero + cm * per, Chalk.chalk, 11, p.LEFT);
    }
    words("cm", rx + 18, zero - (narrow ? 24 : 20), Chalk.dim, 11, p.LEFT);

    // What hangs on the hook
    const top = tip + 14;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.chalk, 40));
    if (set.load === "brass") {
      const disks = set.grams / 50;
      for (let i = 0; i < disks; i++) p.rect(cx - 20, top + i * 7, 40, 6, 2);
      if (!disks) words("empty hook", cx - 30, top + 10, Chalk.dim, 11, p.RIGHT);
    } else if (set.load === "stone") p.ellipse(cx, top + 16, 46, 30);
    else if (set.load === "apple") p.circle(cx, top + 18, 34);
    else p.rect(cx - 17, top, 34, 36, 3);
    if (set.load !== "brass") words(loads[set.load].replace(/^An? /, ""), cx - 34, top + 16, Chalk.dim, 11, p.RIGHT);
    words(set.moon ? "on the Moon" : "on Earth", cx + 40, narrow ? 60 : 50, Chalk.dim, 11, p.LEFT);

    if (narrow) graph(52, zero + 52 * per + 130, W - 80, 300);
    else graph(520, 70, 390, 380);
  };
});
