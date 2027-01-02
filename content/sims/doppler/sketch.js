// doppler/sketch.js - Draws a source of sound crossing the canvas, the rings it sends out, and a listener beside its path.
//
// Sliders set the source's speed and the pitch it sends. The readouts give the pitch heard straight ahead, straight
// behind, and by the listener at this moment. A checkbox plays what the listener hears.
// The source sets off as the page opens. For pictures: ?speed=170&pitch=400&at=3.4 (the moment to show, in seconds; time then stands still).
// Every number comes from model.js. The source and the listener can be dragged.

const W = 540;
const H = 330;
const M = Doppler;
const SCALE = 0.5; // pixels for each meter
const PATH_Y = 120;
const AIR = 256; // the rings are drawn above this line, and the words below it

let set = { ...M.START };
let clock = 0;
let going = true; // the source sets off as the page opens; the sound stays off until it is asked for
let frozen = false;
let readouts, goBtn, soundBox;
let audio, tone, volume;
let legs = null; // the run so far, once the source has been steered in flight
const heardAt = () => (legs ? M.legHeard(set, legs, clock) : M.heard(set, clock));
const placeAt = () => (legs ? M.legAt(legs, clock).x : M.sourceAt(set, clock));
// From this moment the source is at x and moving at v
function steer(x, v) {
  if (!legs) legs = [{ t: 0, x: set.speed ? M.PATH.from : M.PATH.parked, v: set.speed }];
  legs = legs.filter((l) => l.t < clock);
  legs.push({ t: clock, x, v });
}
const sliders = {};
const hz = (n) => `${Math.round(n)} Hz`;

// What the listener hears now, in words
function heardNow() {
  const pitches = heardAt();
  if (pitches.length === 2) return `two sounds at once: ${hz(pitches[0])} and ${hz(pitches[1])}`;
  if (pitches.length === 1) return hz(pitches[0]);
  if (set.speed >= M.SOUND && clock > 0 && M.sourceAt(set, clock) < M.PATH.to) return "nothing yet: the source is ahead of its own sound";
  return clock > 0 ? "nothing" : "nothing yet";
}
// The tone follows what the listener hears, and falls silent when nothing arrives
function sing() {
  if (!tone) return;
  const [pitch] = heardAt();
  const on = going && soundBox.value() && pitch;
  if (pitch) tone.frequency.setTargetAtTime(Math.min(pitch, 4000), audio.currentTime, 0.02);
  volume.gain.setTargetAtTime(on ? 0.06 : 0, audio.currentTime, 0.03);
}
function hush() {
  if (volume) volume.gain.setTargetAtTime(0, audio.currentTime, 0.03);
}
function voice() {
  if (tone) return;
  const Maker = window.AudioContext || window.webkitAudioContext;
  if (!Maker) return;
  audio = new Maker();
  tone = audio.createOscillator();
  volume = audio.createGain();
  volume.gain.value = 0;
  tone.connect(volume).connect(audio.destination);
  tone.start();
}

function refresh() {
  if (!goBtn) return;
  const ahead = M.ahead(set);
  readouts.set("sent", hz(set.pitch));
  readouts.set("ahead", ahead === null ? "no sound gets ahead of the source" : hz(ahead));
  readouts.set("behind", hz(M.behind(set)));
  readouts.set("listener", heardNow());
  goBtn.textContent = going ? "Pause" : clock > 0 ? "Go on" : "Start";
}
function again() {
  clock = 0;
  legs = null;
  refresh();
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(30);
    document.getElementById("hint").textContent =
      "A source of sound crosses from left to right, sending out waves. A listener stands beside its path. Each ring drawn stands for 80 waves. What does the listener hear as it passes? Drag the dot or the square, or change the speed while it flies.";
    document.getElementById("title").textContent = "A moving source of sound";

    readouts = SimKit.readouts(document.getElementById("readouts"), {
      sent: "Pitch sent",
      ahead: "Heard straight ahead",
      behind: "Heard straight behind",
      listener: "The listener hears now",
    });
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      again();
    };
    sliders.speed = SimKit.slider(controls, { label: "Source speed", min: 0, max: 400, step: 10, value: set.speed, digits: 0, unit: "m/s", onChange: (v) => {
      // In flight the source carries on from where it is, at the new speed
      if (clock > 0) steer(placeAt(), v);
      set.speed = v;
      refresh();
    } });
    sliders.pitch = SimKit.slider(controls, { label: "Pitch sent", min: 200, max: 800, step: 10, value: set.pitch, digits: 0, unit: "Hz", onChange: change("pitch") });
    soundBox = SimKit.checkbox(controls, {
      label: "Play what the listener hears",
      onChange: (on) => {
        if (on) voice();
        sing();
      },
    });
    const buttons = document.getElementById("buttons");
    goBtn = SimKit.button(buttons, {
      label: "Start",
      primary: true,
      onClick: () => {
        going = !going;
        if (going && audio && audio.state === "suspended") audio.resume();
        if (!going) hush();
        refresh();
      },
    });
    SimKit.button(buttons, { label: "From the start", onClick: again });

    // Take hold of the source or the listener
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    let last = null;
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (Math.hypot(x - M.LISTENER.x * SCALE, y - PATH_Y - M.LISTENER.off * SCALE) < 30) return "listener";
      return Math.hypot(x - placeAt() * SCALE, y - PATH_Y) < 30 ? "source" : null;
    };
    const move = (e) => {
      const [x, y] = at(e);
      if (held === "listener") {
        M.LISTENER.x = Math.round(Math.max(20, Math.min(W * 2 - 20, x / SCALE)));
        M.LISTENER.off = Math.round(Math.max(20, Math.min((AIR - PATH_Y - 14) / SCALE, (y - PATH_Y) / SCALE)));
      } else {
        const to = Math.max(M.PATH.from, Math.min(M.PATH.to - 1, x / SCALE)), now = performance.now();
        const v = last ? Math.max(-300, Math.min(300, (to - last.x) / Math.max(0.03, (now - last.now) / 1000))) : 0;
        steer(to, v);
        last = { x: to, now };
      }
      refresh();
    };
    // Let go, and the source carries on at the slider's speed
    const release = () => { if (last) steer(last.x, set.speed); last = null; };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { if (held === null) return; held = null; release(); });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const asked = new URLSearchParams(window.location.search);
    for (const k of ["speed", "pitch"]) {
      if (asked.has(k)) set[k] = Number(asked.get(k));
      sliders[k].set(set[k]);
    }
    if (asked.has("at")) [clock, frozen] = [Number(asked.get("at")) || 0, true];
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.LEFT) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };

  p.draw = () => {
    fit();
    if (going && !frozen) {
      clock += Math.min(p.deltaTime / 1000, 0.1);
      // Once the source has stopped and its last ring has left the picture, it sets off again
      if (clock > (legs ? M.legEnd(legs) : M.crossing(set)) + 2.5) [clock, legs] = [0, null];
      sing();
      refresh();
    }
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    // The path
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.drawingContext.setLineDash([6, 6]);
    p.line(0, PATH_Y, W, PATH_Y);
    p.drawingContext.setLineDash([]);
    // The rings, each centered on where the source was when it sent them
    p.noFill();
    p.strokeWeight(1.5);
    p.stroke(SimKit.fade(p, Chalk.chalk, 170));
    for (const ring of legs ? M.legRings(set, legs, clock) : M.rings(set, clock)) {
      if (ring.reach * SCALE > 900 || ring.reach <= 0) continue;
      p.circle(ring.x * SCALE, PATH_Y, ring.reach * SCALE * 2);
    }
    // The listener: a square. It lights while sound is arriving
    const hears = heardAt().length > 0;
    const [lx, ly] = [M.LISTENER.x * SCALE, PATH_Y + M.LISTENER.off * SCALE];
    p.stroke(Chalk.blue);
    p.strokeWeight(2.5);
    p.fill(hears ? Chalk.blue : Chalk.board);
    p.rect(lx - 9, ly - 9, 18, 18, 2);
    // The source: a dot, with an arrowhead the way it is going
    const sx = placeAt() * SCALE;
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(sx, PATH_Y, 16);
    if (set.speed && clock < (legs ? M.legEnd(legs) : M.crossing(set))) p.triangle(sx + 24, PATH_Y, sx + 13, PATH_Y - 7, sx + 13, PATH_Y + 7);
    // The words sit under the air, where no ring covers them
    p.noStroke();
    p.fill(Chalk.board);
    p.rect(0, AIR, W, H - AIR);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(0, AIR, W, AIR);
    words("dot: the source", 14, AIR + 24, 19, Chalk.yellow);
    words("square: the listener", W - 14, AIR + 24, 19, Chalk.blue, p.RIGHT);
    words(`${set.speed} m/s`, 14, AIR + 54, 19, Chalk.chalk);
    words("sound travels at 340 m/s", W - 14, AIR + 54, 19, Chalk.dim, p.RIGHT);
    p.pop();
  };
});
