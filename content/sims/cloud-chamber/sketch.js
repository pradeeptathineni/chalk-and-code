// The cloud chamber: tracks of mist that appear and fade, and a tally of each kind. The tracks come from model.js.

const C = CloudChamberModel;
const $ = (id) => document.getElementById(id);
const ask = new URLSearchParams(location.search);
const set = { source: Object.keys(C.sources).includes(ask.get("in")) ? ask.get("in") : "none", magnet: ask.get("magnet") === "on", running: true };
const lasts = 2.6; // seconds a track stays before the mist falls
let tracks = [], tally, watched, readouts, pauseButton;
let cover = "nothing"; // what is wrapped round the source
// What each wrapping lets through from the source itself. Gamma passes through both
const passes = { nothing: () => true, paper: (kind) => kind !== "alpha", aluminum: () => false };
const wraps = { nothing: "", paper: " The paper round the source stops its alpha particles and lets beta through.", aluminum: " The aluminum round the source stops both alpha and beta. Gamma goes straight through it." };
const about = {
  none: "Nothing is in the chamber, and still tracks come. Most are long and straight: particles from space, passing through the box, the room, and you, all the time.",
  alpha: "Short, fat tracks burst from the source, all about the same length. Alpha particles are heavy and tear through the air, so they leave a thick trail and are spent within a few centimeters.",
  beta: "Thin tracks wander out from the source and change direction as they go. A beta particle is a single fast electron, light enough to be knocked off course by the atoms it passes.",
  gamma: "Almost nothing comes from the source itself. A gamma ray has no charge and leaves no trail. Now and then one knocks an electron out of an atom, and that electron leaves a short thin track where it happened.",
};

function fresh() { tally = { alpha: 0, beta: 0, muon: 0 }; watched = 0; tracks = []; tell(); }
function tell() {
  readouts.set("alpha", String(tally.alpha)); readouts.set("beta", String(tally.beta)); readouts.set("muon", String(tally.muon));
  readouts.set("time", `${Math.floor(watched)} s`);
  $("say").textContent = (set.magnet ? `${about[set.source]} With the magnet on, the thin tracks curl one way. The fat ones hardly bend, and what little they do is the other way: the opposite charge, and far more weight.` : about[set.source]) + (set.source !== "none" ? wraps[cover] : "");
}

new p5((p) => {
  let stage, W = 960, H = 576, narrow = false;
  const words = (text, x, y, size, color = Chalk.dim, align = p.LEFT) => { p.noStroke(); p.fill(color); p.textSize(size); p.textAlign(align, p.BASELINE); p.text(text, x, y); };

  p.setup = () => {

    SimKit.calm(p);
    stage = $("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A dark misty box seen from above. Lines of mist appear and fade: short fat ones, thin wandering ones, and long straight ones. How many of each have appeared is in the readings below.");
    const wrap = document.createElement("label"), select = document.createElement("select");
    wrap.append("In the chamber", select);
    for (const [value, thing] of Object.entries(C.sources)) { const option = document.createElement("option"); option.value = value; option.textContent = thing.name; option.selected = value === set.source; select.append(option); }
    select.addEventListener("change", () => { set.source = select.value; fresh(); });
    $("pick").append(wrap);
    readouts = SimKit.readouts($("readouts"), { alpha: "Short, fat tracks", beta: "Thin, wandering tracks", muon: "Long, straight tracks", time: "Watching for" });
    const controls = $("controls");
    SimKit.checkbox(controls, { label: "Magnet under the chamber", checked: set.magnet, onChange: (on) => { set.magnet = on; fresh(); } });
    const around = document.createElement("label"), pick = document.createElement("select");
    around.append("Wrapped round the source", pick);
    for (const name of Object.keys(passes)) { const option = document.createElement("option"); option.value = name; option.textContent = name[0].toUpperCase() + name.slice(1); pick.append(option); }
    pick.addEventListener("change", () => { cover = pick.value; fresh(); });
    $("pick").append(around);
    // The source can be carried round the chamber
    const el = canvas.elt;
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => {
      const [x, y] = at_(e), S = W / C.box.wide;
      return set.source !== "none" && Math.hypot(x - C.holder.x * S, y - C.holder.y * S) < (narrow ? 60 : 40) ? "source" : null;
    };
    const move = (e) => {
      const [x, y] = at_(e), S = W / C.box.wide;
      C.holder.x = Math.max(1, Math.min(C.box.wide - 1, x / S));
      C.holder.y = Math.max(1, Math.min(C.box.tall - 2, y / S));
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const buttons = document.createElement("div");
    buttons.className = "buttons";
    controls.append(buttons);
    pauseButton = SimKit.button(buttons, { label: "Pause", primary: true, onClick: () => { set.running = !set.running; pauseButton.textContent = set.running ? "Pause" : "Carry on"; } });
    SimKit.button(buttons, { label: "Start the count again", onClick: fresh });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    fresh();
    p.windowResized();
  };

  p.windowResized = () => { narrow = (stage.clientWidth || 800) < 560; SimKit.fit(p, stage, W / H); };

  p.draw = () => {
    const dt = 1 / 60;
    if (set.running) {
      watched += dt;
      for (const t of C.arrivals(set.source, dt, Math.random, set.magnet)) {
        const fromSource = t.points[0][0] === C.holder.x && t.points[0][1] === C.holder.y;
        if (fromSource && !passes[cover](t.kind)) continue; tracks.push({ ...t, age: 0 }); tally[t.kind] += 1; }
      for (const t of tracks) t.age += dt;
      tracks = tracks.filter((t) => t.age < lasts);
      if (p.frameCount % 10 === 0) tell();
    }
    const S = W / C.box.wide, size = narrow ? 30 : 15;
    p.scale(p.width / W);
    // The chamber is black whatever the board's color: mist shows against darkness
    p.background("#0b1110");
    p.noFill(); p.stroke(Chalk.dim); p.strokeWeight(3); p.rect(1.5, 1.5, W - 3, H - 3, 10);
    if (set.source !== "none") { p.stroke("#f4f1e8"); p.strokeWeight(2); p.fill("#9fe0a8"); p.rect(C.holder.x * S - 9, C.holder.y * S - 9, 18, 18, 4); p.noStroke(); p.fill("#aab8b0"); p.textSize(size); p.textAlign(p.CENTER, p.BASELINE); p.text("source", C.holder.x * S, C.holder.y * S + 14 + size); }
    for (const t of tracks) {
      const fade = Math.max(0, 1 - t.age / lasts), born = Math.min(1, t.age / 0.15), upto = Math.max(2, Math.ceil(t.points.length * born));
      const thick = (t.kind === "alpha" ? 7 : 2.2) * (narrow ? 1.6 : 1);
      p.noFill();
      // A soft halo, then the bright line of droplets
      p.stroke(244, 241, 232, 40 * fade); p.strokeWeight(thick * 2.4); p.beginShape(); for (const [x, y] of t.points.slice(0, upto)) p.vertex(x * S, y * S + t.age * 6); p.endShape();
      p.stroke(244, 241, 232, 235 * fade); p.strokeWeight(thick); p.beginShape(); for (const [x, y] of t.points.slice(0, upto)) p.vertex(x * S, y * S + t.age * 6); p.endShape();
    }
    // A scale bar: 5 centimeters
    const bar = 5 * S, bx = W - bar - 20, by = H - 22;
    p.stroke("#aab8b0"); p.strokeWeight(2); p.line(bx, by, bx + bar, by); p.line(bx, by - 6, bx, by + 6); p.line(bx + bar, by - 6, bx + bar, by + 6);
    p.noStroke(); p.fill("#aab8b0"); p.textSize(size); p.textAlign(p.CENTER, p.BASELINE); p.text("5 cm", bx + bar / 2, by - 10);
  };
});
