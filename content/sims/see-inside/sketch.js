// Seeing inside: X-ray shadows that add up to a slice, a picture made from echoes, and water that answers a radio by pitch.
// The page shows one of the three, chosen by ?mode=xray, ?mode=echo, or ?mode=radio. The sums are in model.js.

const S = SeeInsideModel;
const $ = (id) => document.getElementById(id);
const ask = new URLSearchParams(location.search);
const mode = ["xray", "echo", "radio"].includes(ask.get("mode")) ? ask.get("mode") : "xray";
const titles = { xray: "X-ray shadows", echo: "A picture from echoes", radio: "Listening to water" };
const hints = {
  xray: "A slice through a body, seen from above. X-rays go in on one side and a strip of film sits on the other. Thick or dense parts stop more of the rays and leave a paler shadow. Drag around the slice to turn the tube, take shadows from many sides, and watch them add up to a picture of the slice.",
  echo: "A probe on the skin sends a short pulse of ultrasound straight down. Each surface it meets sends a little back. The later an echo returns, the deeper the surface. Times are in millionths of a second, written µs. Drag the probe across and the echoes draw a picture.",
  radio: "A row of things lies in a strong magnet. Water in the row answers a radio pulse, but only at one pitch, and that pitch is set by the strength of the magnetic field where the water is. Drag along the chart to tune the radio and listen for an answer.",
};
const set = {
  xray: { kind: "leg", degrees: 0, show: true, shadows: [], seed: 1 + Math.floor(Math.random() * 9000) },
  echo: { kind: "layers", at: 6, mhz: 3, split: false, seen: new Set(), sweeping: false, seed: 1 + Math.floor(Math.random() * 9000) },
  radio: { kind: "tubes", khz: 0, tesla: 1.5, sloped: true, show: true, heard: new Map(), sweeping: false, seed: 1 + Math.floor(Math.random() * 9000) },
}[mode];
let readouts, redo = true, grid, sums, scene, water;

const say = (text) => { $("say").textContent = text; };
// Echoes with a depth to draw them at: two that are closer than the drawing can show are nudged apart
const drawn = (list) => { let last = -1; return list.map((e) => { last = Math.max(e.depth, last + 0.3); return { ...e, show: last }; }); };
const side = (x) => (Math.abs(x) < 0.05 ? "in the middle" : `${Math.abs(x).toFixed(1)} cm ${x < 0 ? "left" : "right"} of the middle`);

function fresh() {
  if (mode === "xray") { grid = S.slice(set.kind, set.seed); set.shadows = []; }
  if (mode === "echo") { scene = S.under(set.kind, set.seed); set.seen = new Set(); set.sweeping = false; }
  if (mode === "radio") { water = S.row(set.kind, set.seed); set.heard = new Map(); set.sweeping = false; }
  describe();
}

function describe() {
  redo = true;
  if (mode === "xray") {
    sums = S.shadow(grid, set.degrees);
    const most = Math.max(...sums), taken = set.shadows.length;
    readouts.set("angle", `${set.degrees}°`);
    readouts.set("least", `${(100 * S.through(most)).toFixed(most > 5 ? 2 : 0)}% of the rays`);
    readouts.set("taken", String(taken));
    say(taken === 0 ? "One shadow shows how much stood in the way of each ray, but not where along the ray it was. Take this shadow, then turn the tube and take another."
      : taken === 1 ? "One shadow, smeared back along its rays, gives only stripes. Everything along a ray looks the same. Turn the tube and take a shadow from another side."
      : taken < 8 ? `${taken} shadows. Where the stripes from different sides cross, something is there. The picture is still rough.`
      : taken < 30 ? `${taken} shadows. The slice is taking shape. More shadows, evenly spread, make it sharper.`
      : `${taken} shadows from all the way around. This is what a CT scanner does: hundreds of shadows and a computer to add them up. It also means many times the X-rays of a single picture.`);
  } else if (mode === "echo") {
    const column = scene.columns[Math.min(S.columns - 1, Math.floor((set.at / S.wide) * S.columns))], heard = S.echoes(column, set.mhz);
    readouts.set("first", heard.length ? `${heard[0].time.toFixed(0)} µs` : "no echo");
    readouts.set("deep", heard.length ? `${S.depthFrom(heard[0].time).toFixed(1)} cm down` : "–");
    readouts.set("count", String(heard.length));
    readouts.set("reach", `about ${S.reach(set.mhz).toFixed(0)} cm`);
    readouts.set("split", `${(10 * S.apart(set.mhz)).toFixed(2)} mm apart`);
    const last = heard[heard.length - 1];
    say(set.sweeping ? "Sweeping. Each spot adds one line of echoes to the picture."
      : !heard.length ? "Nothing came back from here at this pitch."
      : last && last.share === 1 ? "The last echo here is very strong. Something hard sent much of the pulse back and soaked up the rest, so nothing below it can be heard: it casts a shadow in the picture."
      : heard.some((e, n) => n && e.depth - heard[n - 1].depth < 0.1) ? ((set.split = true), "At this pitch the thin wall shows as two echoes, one from its front and one from its back, 0.3 mm apart. They are drawn farther apart than they really are so that you can see both.")
      : heard.some((e) => e.merged) && set.split ? "Two surfaces here are closer together than this pitch can split, so they come back as one echo. A higher pitch has shorter waves and can tell them apart."
      : `${heard.length} echo${heard.length > 1 ? "es" : ""} from this spot. The pulse goes down and back, so the depth is half of the speed times the time.`);
  } else {
    const loud = S.answer(water, set.khz, set.sloped), base = S.pitch(set.tesla);
    readouts.set("base", `${base.toFixed(2)} MHz`);
    readouts.set("tuned", `${(base + set.khz / 1000).toFixed(3)} MHz`);
    readouts.set("place", set.sloped ? side(S.placeOf(set.khz)) : set.khz === 0 ? "every place at once" : "no place at all");
    readouts.set("loud", loud < 0.05 ? "silence" : loud.toFixed(2));
    say(set.sweeping ? "Listening at every pitch in turn. Each bar is how strongly the water answered at that pitch."
      : !set.sloped ? "The field is the same all along the row, so all the water answers at one pitch. You can tell how much water there is, but not where it is."
      : loud < 0.05 ? `No answer. There is no water ${side(S.placeOf(set.khz))}, the only place where the field matches this pitch.`
      : `An answer. The field matches this pitch only ${side(S.placeOf(set.khz))}, so the water must be there. A stronger answer means more water.`);
  }
}

new p5((p) => {
  let stage, W = 960, H = 400, narrow = false, pictures = {};
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };
  const rgb = (name) => { const c = p.color(name); return [p.red(c), p.green(c), p.blue(c)]; };

  // A grid of numbers as a small image: the board's color for nothing, chalk for the most
  function image(values, most) {
    const img = p.createImage(S.N, S.N), dark = rgb(Chalk.board), light = rgb(Chalk.chalk);
    img.loadPixels();
    for (let n = 0; n < S.N * S.N; n += 1) {
      const share = Math.max(0, Math.min(1, values[n] / most)) ** 0.7;
      for (let k = 0; k < 3; k += 1) img.pixels[4 * n + k] = dark[k] + (light[k] - dark[k]) * share;
      img.pixels[4 * n + 3] = 255;
    }
    img.updatePixels();
    return img;
  }

  function select(parent, label, options, value, onChange) {
    const wrap = document.createElement("label"), box = document.createElement("select"), name = document.createElement("span");
    wrap.className = "pick"; name.textContent = label;
    for (const [key, text] of options) { const o = document.createElement("option"); o.value = key; o.textContent = text; box.append(o); }
    box.value = value;
    box.addEventListener("change", () => onChange(box.value));
    wrap.append(name, box); parent.append(wrap);
    return box;
  }

  p.setup = () => {
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.noSmooth();
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", mode === "xray" ? "A slice through a body with an X-ray tube on one side and film on the other, a chart of how much light gets through at each place on the film, and the picture built from the shadows taken so far. The numbers are in the readings below."
      : mode === "echo" ? "A probe on the skin, the picture drawn so far from echoes, and a chart of the echoes that came back from the spot under the probe. The numbers are in the readings below."
      : "A row of fifteen places in a magnet, and a chart of how strongly water answered at each radio pitch tried so far. The numbers are in the readings below.");
    document.title = titles[mode]; $("title").textContent = titles[mode]; $("hint").textContent = hints[mode];
    // Each view has one thing a finger can move, by dragging across its picture
    let holding = null, turned;
    const where = (e) => {
      const box = canvas.elt.getBoundingClientRect(), k = W / box.width;
      return { x: (e.clientX - box.left) * k, y: (e.clientY - box.top) * k };
    };
    const takes = (q) => {
      if (mode === "xray") { const side = narrow ? 210 : 280, ax = narrow ? 20 : 30, ay = narrow ? 44 : 70; return q.x >= ax && q.x <= ax + side && q.y >= ay && q.y <= ay + side; }
      if (mode === "echo") return q.y < (narrow ? 290 : 350) && q.x < (narrow ? W : 480);
      return q.y > (narrow ? 250 : 200);
    };
    const carry = (e) => {
      const q = where(e);
      if (mode === "xray") {
        const side = narrow ? 210 : 280, cx = (narrow ? 20 : 30) + side / 2, cy = (narrow ? 44 : 70) + side / 2;
        // The tube follows the finger round the slice; half a turn shows every shadow there is
        const deg = (Math.atan2(q.x - cx, cy - q.y) * 180) / Math.PI;
        turned.set((Math.round(((deg + 360) % 180) / 5) * 5) % 180);
        set.degrees = turned.value();
      } else if (mode === "echo") {
        const ax = narrow ? 50 : 60, aw = narrow ? W - 80 : 400;
        turned.set(Math.max(0.25, Math.min(11.75, Math.round(((q.x - ax) / aw) * S.wide * 4) / 4)));
        set.at = turned.value(); set.sweeping = false; set.seen.add(Math.floor((set.at / S.wide) * S.columns));
      } else {
        const gx = narrow ? 24 : 60;
        turned.set(Math.max(-70, Math.min(70, Math.round((((q.x - gx) / (W - 2 * gx)) * 140 - 70) / 2) * 2)));
        set.khz = turned.value(); set.sweeping = false;
      }
      describe();
    };
    canvas.elt.addEventListener("pointerdown", (e) => { if (!takes(where(e))) return; holding = true; canvas.elt.setPointerCapture(e.pointerId); carry(e); });
    canvas.elt.addEventListener("pointermove", (e) => holding && carry(e));
    for (const name of ["pointerup", "pointercancel"]) canvas.elt.addEventListener(name, () => (holding = null));
    canvas.elt.addEventListener("touchstart", (e) => takes(where(e.touches[0])) && e.preventDefault(), { passive: false });
    canvas.elt.addEventListener("touchmove", (e) => holding && e.preventDefault(), { passive: false });
    const controls = $("controls"), buttons = document.createElement("div");
    buttons.className = "buttons";
    if (mode === "xray") {
      readouts = SimKit.readouts($("readouts"), { angle: "Tube turned to", least: "Through the thickest part", taken: "Shadows taken" });
      let tick;
      select(controls, "Look inside", [["leg", "A lower leg"], ["chest", "A chest"], ["parcel", "A sealed parcel"]], set.kind, (v) => { set.kind = v; set.show = v !== "parcel"; tick.input.checked = set.show; fresh(); });
      turned = SimKit.slider(controls, { label: "Turn the X-ray tube", min: 0, max: 175, step: 5, value: 0, unit: "°", digits: 0, onChange: (v) => { set.degrees = v; describe(); } });
      tick = SimKit.checkbox(controls, { label: "Show what is inside", checked: true, onChange: (on) => { set.show = on; redo = true; } });
      controls.append(buttons);
      SimKit.button(buttons, { label: "Take this shadow", primary: true, onClick: () => { if (!set.shadows.some((s) => s.degrees === set.degrees)) set.shadows.push({ degrees: set.degrees, sums }); describe(); } });
      SimKit.button(buttons, { label: "Take 36 shadows all the way around", onClick: () => { set.shadows = Array.from({ length: 36 }, (_, n) => ({ degrees: n * 5, sums: S.shadow(grid, n * 5) })); describe(); } });
      SimKit.button(buttons, { label: "Clear the shadows", onClick: () => { set.shadows = []; describe(); } });
    } else if (mode === "echo") {
      readouts = SimKit.readouts($("readouts"), { first: "First echo back after", deep: "So that surface is", count: "Echoes from this spot", reach: "This pitch reaches", split: "It can split surfaces" });
      select(controls, "Under the skin", [["layers", "Flat layers"], ["organ", "An organ with a stone in it"], ["mystery", "A hidden lump"]], set.kind, (v) => { set.kind = v; fresh(); });
      turned = SimKit.slider(controls, { label: "Probe is", min: 0.25, max: 11.75, step: 0.25, value: set.at, unit: "cm along", digits: 2, onChange: (v) => { set.at = v; set.sweeping = false; set.seen.add(Math.floor((v / S.wide) * S.columns)); describe(); } });
      SimKit.slider(controls, { label: "Pitch of the pulse", min: 2, max: 12, step: 1, value: set.mhz, unit: "MHz", digits: 0, onChange: (v) => { set.mhz = v; set.seen = new Set(); set.sweeping = false; describe(); } });
      controls.append(buttons);
      SimKit.button(buttons, { label: "Sweep the probe across", primary: true, onClick: () => { set.seen = new Set(); set.sweeping = 0; describe(); } });
      SimKit.button(buttons, { label: "Wipe the picture", onClick: () => { set.seen = new Set(); set.sweeping = false; describe(); } });
    } else {
      readouts = SimKit.readouts($("readouts"), { base: "Water in the middle answers at", tuned: "Radio tuned to", place: "The field matches that pitch", loud: "Strength of the answer" });
      let tick;
      select(controls, "In the scanner", [["tubes", "Three tubes of water"], ["head", "A line through a head"], ["mystery", "A hidden row"]], set.kind, (v) => { set.kind = v; set.show = v !== "mystery"; tick.input.checked = set.show; fresh(); });
      turned = SimKit.slider(controls, { label: "Radio pitch, from the middle pitch", min: -70, max: 70, step: 2, value: 0, unit: "kHz", digits: 0, onChange: (v) => { set.khz = v; set.sweeping = false; describe(); } });
      SimKit.slider(controls, { label: "Strength of the main magnet", min: 0.5, max: 3, step: 0.5, value: 1.5, unit: "tesla", digits: 1, onChange: (v) => { set.tesla = v; describe(); } });
      SimKit.checkbox(controls, { label: "Field grows from left to right", checked: true, onChange: (on) => { set.sloped = on; set.heard = new Map(); set.sweeping = false; describe(); } });
      tick = SimKit.checkbox(controls, { label: "Show the water", checked: true, onChange: (on) => { set.show = on; } });
      controls.append(buttons);
      SimKit.button(buttons, { label: "Listen", primary: true, onClick: () => { set.heard.set(set.khz, S.answer(water, set.khz, set.sloped)); describe(); } });
      SimKit.button(buttons, { label: "Listen at every pitch", onClick: () => { set.heard = new Map(); set.sweeping = -70; describe(); } });
      SimKit.button(buttons, { label: "Clear the chart", onClick: () => { set.heard = new Map(); set.sweeping = false; describe(); } });
    }
    window.addEventListener("chalk-theme-change", () => { redo = true; });
    fresh();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 600 : 400;
    SimKit.fit(p, stage, W / H);
  };

  function xray(size) {
    if (redo) { pictures = { slice: image(grid, 0.55), built: image(S.rebuild(set.shadows), 0.55) }; redo = false; }
    const box = narrow ? 210 : 280, ax = narrow ? 20 : 30, ay = narrow ? 44 : 70, bx = narrow ? 250 : W - 30 - box, by = ay;
    const cx = ax + box / 2, cy = ay + box / 2, scale = box / S.across;
    const turn = (set.degrees * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn), far = box / 2 - 6;
    // The slice, or a cover over it
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.fill(Chalk.board); p.rect(ax, ay, box, box);
    if (set.show) p.image(pictures.slice, ax, ay, box, box);
    else words("covered", cx, cy + 5, size, Chalk.dim, p.CENTER);
    // Rays from the tube side to the film side
    p.stroke(SimKit.fade(p, Chalk.yellow, 90)); p.strokeWeight(1);
    for (let n = -5; n <= 5; n += 1) { const s = (n / 5.6) * far; p.line(cx + s * cos + far * sin, cy + s * sin - far * cos, cx + s * cos - far * sin, cy + s * sin + far * cos); }
    p.stroke(Chalk.yellow); p.strokeWeight(5); p.line(cx - far * cos + far * sin, cy - far * sin - far * cos, cx + far * cos + far * sin, cy + far * sin - far * cos);
    // The film on the far side: paler where more was stopped
    p.stroke(Chalk.dim); p.strokeWeight(9); p.line(cx - far * cos - far * sin, cy - far * sin + far * cos, cx + far * cos - far * sin, cy + far * sin + far * cos);
    const dark = rgb(Chalk.board), light = rgb(Chalk.chalk);
    p.noStroke();
    for (let n = 0; n < S.N; n += 1) {
      const s = ((n + 0.5) * S.cell - S.across / 2) * scale * (far / (box / 2)), stopped = 1 - S.through(sums[n]);
      p.fill(dark[0] + (light[0] - dark[0]) * stopped, dark[1] + (light[1] - dark[1]) * stopped, dark[2] + (light[2] - dark[2]) * stopped);
      p.circle(cx + s * cos - far * sin, cy + s * sin + far * cos, 7);
    }
    words(narrow ? "the slice" : "the slice, with the tube (yellow) and the film", ax, ay - 10, size, Chalk.dim);
    // The picture built so far
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.noFill(); p.image(pictures.built, bx, by, box, box); p.rect(bx, by, box, box);
    words(narrow ? "built from shadows" : `built from ${set.shadows.length} shadow${set.shadows.length === 1 ? "" : "s"}`, bx, by - 10, size, Chalk.dim);
    // The shadow as a chart: the share of the rays that reach each place on the film
    const gx = narrow ? 56 : ax + box + 62, gy = narrow ? ay + box + 60 : ay + 10, gw = narrow ? W - 80 : bx - gx - 30, gh = narrow ? H - gy - 44 : box - 50;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(gx, gy, gx, gy + gh); p.line(gx, gy + gh, gx + gw, gy + gh);
    p.noStroke(); p.fill(Chalk.blue);
    for (let n = 0; n < S.N; n += 1) { const tall = S.through(sums[n]) * gh; p.rect(gx + (n / S.N) * gw, gy + gh - tall, gw / S.N - 0.5, tall); }
    words("rays reaching the film", gx, gy - 12, size, Chalk.chalk);
    words("all", gx - 6, gy + size * 0.8, size, Chalk.dim, p.RIGHT); words("none", gx - 6, gy + gh, size, Chalk.dim, p.RIGHT);
    words("along the film", gx + gw / 2, gy + gh + size + 6, size, Chalk.dim, p.CENTER);
  }

  function echo(size) {
    if (set.sweeping !== false) {
      if (p.frameCount % 2 === 0) { set.seen.add(set.sweeping); set.sweeping += 1; if (set.sweeping >= S.columns) { set.sweeping = false; describe(); } }
    }
    const deep = 15, ax = narrow ? 50 : 60, ay = narrow ? 60 : 70, aw = narrow ? W - 80 : 400, ah = narrow ? 230 : 280;
    const here = set.sweeping !== false ? Math.min(S.columns - 1, set.sweeping) : Math.min(S.columns - 1, Math.floor((set.at / S.wide) * S.columns));
    // The picture: one line of echoes for each spot the probe has visited
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.fill(Chalk.board); p.rect(ax, ay, aw, ah);
    const light = rgb(Chalk.chalk), wide = aw / S.columns;
    p.noStroke();
    for (const c of set.seen) for (const e of drawn(S.echoes(scene.columns[c], set.mhz))) {
      p.fill(light[0], light[1], light[2], 255 * Math.min(1, 0.35 + e.share));
      p.rect(ax + c * wide, ay + (e.show / deep) * ah - 1.5, wide + 0.5, 3);
    }
    // The probe and its beam
    const px = ax + (here + 0.5) * wide;
    p.stroke(SimKit.fade(p, Chalk.yellow, 110)); p.strokeWeight(1.5); p.line(px, ay, px, ay + ah);
    p.noStroke(); p.fill(Chalk.yellow); p.rect(px - 13, ay - 18, 26, 16, 3);
    words("the picture so far (skin at the top)", ax, ay - 26, size, Chalk.dim);
    for (const d of [0, 5, 10, 15]) words(`${d} cm`, ax - 6, ay + (d / deep) * ah + (d ? 5 : size * 0.8), size, Chalk.dim, p.RIGHT);
    // The echoes from under the probe, against time
    const gx = narrow ? 50 : 540, gy = narrow ? ay + ah + 70 : ay + 20, gw = narrow ? W - 80 : W - gx - 30, gh = narrow ? H - gy - 44 : 200, longest = (2 * deep) / S.speed;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(gx, gy + gh, gx + gw, gy + gh);
    for (const e of drawn(S.echoes(scene.columns[here], set.mhz))) {
      const x = gx + (e.show / deep) * gw, tall = gh * Math.max(0.08, 1 + Math.log10(e.loud) / 3);
      p.stroke(Chalk.pink); p.strokeWeight(3); p.line(x, gy + gh, x, gy + gh - tall);
    }
    words("echoes from under the probe", gx, gy - 12, size, Chalk.chalk);
    words("sent", gx, gy + gh + size + 6, size, Chalk.dim);
    words(`${longest.toFixed(0)} µs later`, gx + gw, gy + gh + size + 6, size, Chalk.dim, p.RIGHT);
  }

  function radio(size) {
    if (set.sweeping !== false) {
      set.heard.set(set.sweeping, S.answer(water, set.sweeping, set.sloped));
      set.sweeping += 2;
      if (set.sweeping > 70) { set.sweeping = false; describe(); }
    }
    const ax = narrow ? 24 : 60, aw = W - 2 * ax, piece = aw / S.slots, ay = narrow ? 120 : 96, tall = narrow ? 56 : 50;
    // The field: an arrow over each piece, longer where the field is stronger
    for (let n = 0; n < S.slots; n += 1) {
      const x = ax + (n + 0.5) * piece, long = 30 + (set.sloped ? S.middle(n) * 1.4 : 0);
      p.stroke(Chalk.green); p.strokeWeight(2.5); p.line(x, ay - 12, x, ay - 12 - long); p.line(x, ay - 12 - long, x - 4, ay - 6 - long); p.line(x, ay - 12 - long, x + 4, ay - 6 - long);
    }
    words(set.sloped ? "the magnetic field: a little stronger at each step to the right" : "the magnetic field: the same all along", ax, ay - 12 - 30 - 28 - (narrow ? 10 : 0), size, Chalk.dim);
    // The row
    for (let n = 0; n < S.slots; n += 1) {
      p.stroke(Chalk.dim); p.strokeWeight(1.5);
      p.fill(set.show ? SimKit.fade(p, Chalk.blue, 30 + 225 * water[n]) : Chalk.board); if (set.show && !water[n]) p.noFill();
      p.rect(ax + n * piece + 1, ay, piece - 2, tall, 3);
    }
    if (!set.show) words("covered", ax + aw / 2, ay + tall / 2 + 5, size, Chalk.dim, p.CENTER);
    const tuned = set.sweeping !== false ? set.sweeping : set.khz;
    if (set.sloped) { const x = ax + aw / 2 + (S.placeOf(tuned) / (S.slots * S.slot)) * aw; if (x >= ax && x <= ax + aw) { p.noStroke(); p.fill(Chalk.yellow); p.triangle(x, ay + tall + 4, x - 8, ay + tall + 18, x + 8, ay + tall + 18); } }
    words("15 cm left", ax, ay + tall + 20 + size, size, Chalk.dim); words("15 cm right", ax + aw, ay + tall + 20 + size, size, Chalk.dim, p.RIGHT);
    // The chart of answers
    const gy = ay + tall + (narrow ? 110 : 70), gh = H - gy - 40, gx = ax, gw = aw;
    p.stroke(Chalk.dim); p.strokeWeight(1.5); p.line(gx, gy + gh, gx + gw, gy + gh);
    const most = Math.max(1.05, ...set.heard.values());
    p.noStroke();
    for (const [khz, loud] of set.heard) { p.fill(khz === tuned ? Chalk.yellow : Chalk.pink); const h = (loud / most) * gh; p.rect(gx + ((khz + 70) / 140) * gw - gw / 160, gy + gh - h, gw / 80, Math.max(1.5, h)); }
    const tx = gx + ((tuned + 70) / 140) * gw;
    p.stroke(Chalk.yellow); p.strokeWeight(1.5); p.line(tx, gy, tx, gy + gh);
    words("how strongly the water answered at each pitch", gx, gy - 10, size, Chalk.chalk);
    words("70 kHz lower", gx, gy + gh + size + 6, size, Chalk.dim); words("70 kHz higher", gx + gw, gy + gh + size + 6, size, Chalk.dim, p.RIGHT);
    if (!narrow) words("middle pitch", gx + gw / 2, gy + gh + size + 6, size, Chalk.dim, p.CENTER);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const size = narrow ? 17 : 14;
    (mode === "xray" ? xray : mode === "echo" ? echo : radio)(size);
  };
});
