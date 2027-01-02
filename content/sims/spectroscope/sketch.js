// The spectroscope: two strips of spread-out light, one over the other, and a marker to read wavelengths.
// What each light holds and how a pick is judged are in model.js.

const S = SpectroscopeModel;
const ask = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const say = (text) => ($("say").textContent = text);
const set = { look: Object.keys(S.lights).includes(ask.get("look")) ? ask.get("look") : "bulb", lamp: "hydrogen", marker: 550, inside: S.mystery(), picked: [] };
const upper = () => (set.look === "mystery" ? { ...S.lights.mystery, bright: S.lamp(set.inside) } : S.lights[set.look]);
const lower = () => ({ name: S.gases[set.lamp].name, glow: false, bright: S.gases[set.lamp].lines, dark: [] });
const seen = { bright: "a bright line", dark: "a dark line", glow: "color, no line", nothing: "darkness" };
let readouts, sketch, slider;
let overlay = false; // the lamp's lines drawn across the light being studied

const about = {
  bulb: "A hot wire glows in every color at once: an unbroken rainbow, with no lines. It tells you the wire is hot and nothing about what it is made of.",
  sun: "Sunlight looks like the bulb's rainbow until you look closely: thin dark lines cross it. Each is a color taken out by a gas in the Sun's outer layers. Put a lamp below and see whose lines they match.",
  edge: "In an eclipse the Moon covers the Sun's glare and only the glowing gas at its edge shows: bright lines. Four are hydrogen's, all of them. The strong yellow one, and the fainter ones left over, belonged to nothing anyone had in a lamp in 1868. Find the lamp that has every one of them.",
  tube: "A fluorescent tube looks white, but the spectroscope shows a few bright lines on a faint glow. Find the lamp whose lines match and you know what gas is inside the tube.",
  mystery: "A lamp holding one gas, or two mixed. Try each known lamp below it. A gas is in there only if every one of its lines is.",
};

function describe() {
  const a = upper(), b = lower();
  readouts.set("marker", `${set.marker} nm`);
  readouts.set("top", seen[S.at(a, set.marker)]);
  readouts.set("bottom", seen[S.at(b, set.marker)]);
  say(about[set.look]);
  if (sketch) sketch.redraw();
}

function group(id, entries, current, onPick) {
  const made = {};
  for (const [key, name] of entries) {
    made[key] = SimKit.button($(id), { label: name, onClick: () => { for (const [k, button] of Object.entries(made)) button.setAttribute("aria-pressed", String(k === key)); onPick(key); describe(); } });
    made[key].setAttribute("aria-pressed", String(key === current));
  }
}

function jump(way) {
  set.marker = S.step([upper().bright, upper().dark, lower().bright], set.marker, way);
  slider.set(set.marker);
  describe();
}

new p5((p) => {
  sketch = p;
  let stage, W = 960, H = 300, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two strips of light spread from violet at 400 nanometers on the left to red at 700 on the right. The top strip is the light being studied and the bottom strip is a lamp of one known gas. What stands at the marker in each strip is in the readings below.");
    group("look", Object.entries(S.lights).map(([key, light]) => [key, light.name]), set.look, (key) => (set.look = key));
    group("lamp", Object.entries(S.gases).map(([key, gas]) => [key, gas.name]), set.lamp, (key) => (set.lamp = key));
    readouts = SimKit.readouts($("readouts"), { marker: "Marker at", top: "Top strip there", bottom: "Bottom strip there" });
    slider = SimKit.slider($("controls"), { label: "Marker", min: 400, max: 710, step: 1, value: set.marker, unit: "nm", digits: 0, onChange: (v) => { set.marker = v; describe(); } });
    const jumps = document.createElement("div");
    jumps.className = "buttons";
    $("controls").append(jumps);
    SimKit.button(jumps, { label: "Previous line", onClick: () => jump(-1) });
    SimKit.button(jumps, { label: "Next line", onClick: () => jump(1) });
    SimKit.checkbox($("controls"), { label: "Lay the lamp's lines over the light", onChange: (on) => { overlay = on; p.redraw(); } });
    // A finger can carry the marker along the strips
    let held = false;
    const carry = (e) => {
      const box = canvas.elt.getBoundingClientRect(), x0 = narrow ? 14 : 30;
      const x = ((e.clientX - box.left) * W) / box.width;
      set.marker = Math.min(710, Math.max(400, Math.round(S.range.from + ((x - x0) / (W - 2 * x0)) * (S.range.to - S.range.from))));
      slider.set(set.marker);
      describe();
    };
    canvas.elt.style.touchAction = "pan-y pinch-zoom";
    // A finger that lands by the marker keeps it, whichever way it then moves; elsewhere up and down still scrolls
    canvas.elt.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      const box = canvas.elt.getBoundingClientRect(), x0 = narrow ? 14 : 30;
      const at = x0 + ((set.marker - S.range.from) / (S.range.to - S.range.from)) * (W - 2 * x0);
      if (Math.abs(((e.touches[0].clientX - box.left) * W) / box.width - at) < 30) e.preventDefault();
    }, { passive: false });
    canvas.elt.addEventListener("pointerdown", (e) => { held = true; canvas.elt.setPointerCapture(e.pointerId); carry(e); });
    canvas.elt.addEventListener("pointermove", (e) => held && carry(e));
    for (const name of ["pointerup", "pointercancel"]) canvas.elt.addEventListener(name, () => (held = false));
    for (const [key, gas] of Object.entries(S.gases)) SimKit.checkbox($("gases"), { label: gas.name, onChange: (on) => { set.picked = on ? [...set.picked, key] : set.picked.filter((k) => k !== key); } });
    SimKit.button($("judge"), { label: "Check my answer", primary: true, onClick: () => {
      const verdict = S.judge(set.inside, set.picked);
      $("verdict").textContent = set.look === "mystery" ? verdict.why : "Choose Mystery lamp at the top first, so you are looking at it.";
    } });
    SimKit.button($("judge"), { label: "New mystery lamp", onClick: () => {
      set.inside = S.mystery();
      $("verdict").textContent = "A new lamp is in the holder.";
      describe();
    } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    p.windowResized();
    describe();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 330 : 300;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // One strip: darkness, a glow, bright lines, and dark lines, from left edge x0 across `wide` pixels
  function strip(light, x0, y, wide, tall) {
    const ctx = p.drawingContext, span = S.range.to - S.range.from;
    ctx.fillStyle = "#050505";
    ctx.fillRect(x0, y, wide, tall);
    if (light.glow || light.dim) {
      ctx.globalAlpha = light.glow ? 1 : 0.22;
      for (let px = 0; px < wide; px += 1) {
        const [r, g, b] = S.color(S.range.from + (px / wide) * span);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x0 + px, y, 1.5, tall);
      }
      ctx.globalAlpha = 1;
    }
    const line = narrow ? 3 : 4;
    light.bright.forEach((nm, rank) => {
      const [r, g, b] = S.color(nm);
      ctx.globalAlpha = Math.max(0.55, 1 - rank * 0.07);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x0 + ((nm - S.range.from) / span) * wide - line / 2, y, line, tall);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#050505";
    for (const nm of light.dark) ctx.fillRect(x0 + ((nm - S.range.from) / span) * wide - 1.25, y, 2.5, tall);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 17 : 14, x0 = narrow ? 14 : 30, wide = W - 2 * x0, tall = narrow ? 74 : 78, y1 = narrow ? 50 : 44, gap = narrow ? 62 : 52, y2 = y1 + tall + gap;
    const X = (nm) => x0 + ((nm - S.range.from) / (S.range.to - S.range.from)) * wide;
    const a = upper(), b = lower();
    words(`Looking at: ${a.name}`, x0, y1 - 10, size, Chalk.chalk);
    strip(a, x0, y1, wide, tall);
    words(`Lamp: ${b.name}`, x0, y2 + tall + size + 6, size, Chalk.chalk);
    strip(b, x0, y2, wide, tall);
    if (overlay) {
      p.stroke(Chalk.chalk); p.strokeWeight(1.5);
      p.drawingContext.setLineDash([5, 5]);
      for (const nm of b.bright) p.line(X(nm), y1, X(nm), y1 + tall);
      p.drawingContext.setLineDash([]);
    }
    // The scale between the strips
    const mid = y1 + tall + gap / 2;
    for (let nm = 400; nm <= 700; nm += 10) {
      const big = nm % 50 === 0;
      p.stroke(Chalk.dim); p.strokeWeight(1);
      p.line(X(nm), y1 + tall + 2, X(nm), y1 + tall + (big ? 10 : 5));
      p.line(X(nm), y2 - 2, X(nm), y2 - (big ? 10 : 5));
      if (big && !(narrow && nm % 100)) words(String(nm), X(nm), mid + size * 0.36, size, Chalk.dim, nm === 400 ? p.LEFT : nm === 700 ? p.RIGHT : p.CENTER);
    }
    words("violet", x0, H - 8, size, Chalk.dim); words("red", x0 + wide, H - 8, size, Chalk.dim, p.RIGHT);
    // The marker crosses both strips
    p.stroke(Chalk.chalk); p.strokeWeight(1.5);
    p.line(X(set.marker), y1 - 6, X(set.marker), mid - size * 0.7); p.line(X(set.marker), mid + size * 0.6, X(set.marker), y2 + tall + 6);
    p.noStroke(); p.fill(Chalk.chalk); p.triangle(X(set.marker) - 6, y1 - 12, X(set.marker) + 6, y1 - 12, X(set.marker), y1 - 3);
  };
});
