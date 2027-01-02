// Frame by frame: mark a strobe picture, get a table of time and position, and read speed off the slope.
// The motion and the sums are in model.js.

const F = FrameModel;
const ask = new URLSearchParams(location.search);
const kinds = {
  steady: { name: "A rolling ball", told: "A ball rolling along a level track. Mark each image, from the left." },
  pulled: { name: "A cart being pulled", told: "A cart on a level track, pulled by a string that runs over a pulley to a falling weight. Mark each image." },
  sliding: { name: "A sliding block", told: "A block given a shove and left to slide on a rough board. Mark each image." },
  mine: { name: "Your own push", told: "Drag the block along the track, any way you like, then let go. The camera flashes while you move it and while it slides on." },
};
const set = { scene: ask.get("scene") in kinds ? ask.get("scene") : "steady", sensor: false, speeds: false, lines: false };
let marks = {}; // flash number -> marked position in meters
let readouts;
let restored = false;
let touched = false;
const boxes = {};

const say = (text) => (document.getElementById("say").textContent = text);
let own = []; // the flashes caught from the learner's own push
let push = null; // the push being made
const shots = () => (set.scene === "mine" ? own : F.flashes(set.scene));
// The table: one row for each marked image, in time order
const rows = () => shots().filter((s) => s.n in marks).map((s) => ({ n: s.n, t: s.t, x: marks[s.n] }));
// Speeds only between images that are neighbors in the picture, so a skipped image leaves a gap rather than a wrong number
function speedRows() {
  const all = rows();
  const out = [];
  for (let i = 1; i < all.length; i++) if (all[i].n === all[i - 1].n + 1) out.push({ ...F.speeds([all[i - 1], all[i]])[0], n: all[i].n });
  return out;
}

function table() {
  const all = rows();
  const speed = Object.fromEntries(speedRows().map((s) => [s.n, s.v]));
  const head = ["Flash", "Time (s)", ...(set.sensor ? ["Echo came back after (ms)"] : []), "Position (m)", ...(set.speeds ? ["Speed since the mark before (m/s)"] : [])];
  const body = all.map((r) => [r.n + 1, r.t.toFixed(2), ...(set.sensor ? [(F.echoTime(r.x) * 1000).toFixed(2)] : []), r.x.toFixed(3), ...(set.speeds ? [r.n in speed ? speed[r.n].toFixed(2) : ""] : [])]);
  return { head, body };
}

function describe() {
  const { head, body } = table();
  const book = document.getElementById("book");
  book.innerHTML = "";
  if (body.length) {
    const t = document.createElement("table");
    const top = t.createTHead().insertRow();
    for (const h of head) top.append(Object.assign(document.createElement("th"), { textContent: h, scope: "col" }));
    const b = t.createTBody();
    for (const r of body) {
      const row = b.insertRow();
      for (const cell of r) row.insertCell().textContent = cell;
    }
    book.append(t);
  }
  readouts.set("n", `${body.length} of ${shots().length}`);
  const line = set.lines ? F.bestLine(rows().map((r) => [r.t, r.x])) : null;
  const vline = set.lines ? F.bestLine(speedRows().map((s) => [s.t, s.v])) : null;
  readouts.set("s", line ? `${line.slope.toFixed(2)} m/s` : "–");
  readouts.set("a", vline ? `${vline.slope.toFixed(2)} m/s per second` : "–");
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 560;
  let narrow = false;
  let strip; // { x0, per, rail }

  const words = (text, x, y, color, size = 13, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.4 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed(note) {
    describe();
    if (note) say(note);
    p.redraw();
  }

  function clear() {
    marks = {};
    if (set.sensor) for (const s of shots()) marks[s.n] = Math.round((s.x + 0.001 * F.wobble(s.n + 77)) * 1000) / 1000;
  }

  function mark(n, x) {
    marks[n] = Math.round(x * 1000) / 1000;
    touched = true;
    const left = shots().length - Object.keys(marks).length;
    changed(`Flash ${n + 1} marked at ${marks[n].toFixed(3)} m. ${left ? `${left} to go.` : "All marked. Look at how the points sit on the graphs."}`);
  }

  // A press on the picture marks the nearest image, at the spot pressed. A careless press gives a careless number
  p.mousePressed = () => {
    if (set.sensor || push || (set.scene === "mine" && !own.length)) return;
    const k = p.width / W;
    const mx = p.mouseX / k;
    const my = p.mouseY / k;
    if (my < 0 || my > strip.rail + 60 || mx < 0 || mx > W) return;
    const x = (mx - strip.x0) / strip.per;
    let best = null;
    for (const s of shots()) if (!best || Math.abs(s.x - x) < Math.abs(best.x - x)) best = s;
    if (!best || Math.abs(best.x - x) > 0.06) return say("Tap closer to the middle of an image.");
    mark(best.n, x);
  };

  // The strobe picture of a push: where the block was at every quarter second, by hand and then sliding on its own
  function develop(path) {
    const end = path[path.length - 1];
    const before = [...path].reverse().find((s) => end.t - s.t > 0.1) ?? path[0];
    const v = Math.max(-1.4, Math.min(1.4, (end.x - before.x) / Math.max(end.t - before.t, 0.02)));
    const slide = Math.abs(v) / 0.4;
    const out = [];
    for (let n = 0; n * F.FLASH <= Math.min(3.25, end.t + slide) + 1e-9; n++) {
      const t = n * F.FLASH;
      let x;
      if (t <= end.t) {
        const i = path.findIndex((s) => s.t >= t), b = path[i], a = path[Math.max(0, i - 1)];
        x = b.t > a.t ? a.x + ((b.x - a.x) * (t - a.t)) / (b.t - a.t) : b.x;
      } else x = end.x + v * (t - end.t) - 0.2 * Math.sign(v) * (t - end.t) ** 2;
      if (x < 0.02 || x > F.TRACK - 0.05) break;
      out.push({ n, t, x });
    }
    return out;
  }

  // Take hold of the block and push it
  function hands(canvas) {
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * W) / box.width, y: ((e.clientY - box.top) * H) / box.height }; };
    const takes = (e) => set.scene === "mine" && !own.length && Math.abs(at(e).x - (strip.x0 + 0.1 * strip.per)) < 60 && Math.abs(at(e).y - strip.rail) < 70;
    const where = (e) => Math.max(0.02, Math.min(F.TRACK - 0.05, (at(e).x - strip.x0) / strip.per));
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !takes(e)) return;
      push = { start: e.timeStamp, path: [{ t: 0, x: 0.1 }] };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!push) return;
      push.path.push({ t: (e.timeStamp - push.start) / 1000, x: where(e) });
      p.redraw();
    });
    canvas.addEventListener("pointercancel", () => { push = null; p.redraw(); });
    canvas.addEventListener("pointerup", (e) => {
      if (!push) return;
      push.path.push({ t: Math.max((e.timeStamp - push.start) / 1000, 0.01), x: where(e) });
      const made = develop(push.path);
      // The click that follows the lift must not mark an image
      setTimeout(() => { push = null; });
      own = made.length >= 3 ? made : [];
      clear();
      changed(own.length ? `The camera caught ${own.length} flashes. Now mark them and see what your push did.` : "Too quick for the camera. Push it more slowly, over a second or two.");
    });
  }

  function keeping() {
    if (window.parent === window) return;
    const b = SimKit.button(document.getElementById("go"), { label: "Keep this table", onClick: () => {
      if (!restored) return say("One moment: still opening your notebook.");
      const { head, body } = table();
      if (!body.length) return say("Mark some images first, so there is a table to keep.");
      const text = [head.join(","), ...body.map((r) => r.join(","))].join("\n");
      window.parent.postMessage({ sim: "keep", name: `frame-by-frame-${set.scene}.csv`, text, download: true, state: { scene: set.scene, sensor: set.sensor, marks: Object.entries(marks).map(([n, x]) => `${n}:${x}`).join(" ") } }, location.origin);
    } });
    b.id = "keep";
    window.addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
      if (e.data.sim === "restore") {
        restored = true;
        const st = e.data.state;
        if (touched || !e.data.found || !st || typeof st !== "object" || st.scene === "mine") return;
        if (typeof st.scene === "string" && st.scene in kinds) set.scene = st.scene;
        set.sensor = st.sensor === true;
        marks = {};
        const ok = new Set(shots().map((s) => s.n));
        for (const part of String(st.marks || "").slice(0, 200).split(" ")) {
          const [n, x] = part.split(":").map(Number);
          if (ok.has(n) && x >= 0 && x <= F.TRACK) marks[n] = x;
        }
        for (const [k, b2] of Object.entries(boxes.scene)) b2.setAttribute("aria-pressed", String(k === set.scene));
        boxes.sensor.input.checked = set.sensor;
        changed("Your kept table is back.");
      }
      if (e.data.sim === "kept") say(!e.data.ok ? "That didn't keep. Try again in a moment." : e.data.saved ? "Kept in your notebook, and handed to you as a file a spreadsheet can open." : e.data.why === "look" ? "This is someone's kept work, so nothing was saved." : "Sign in to keep your table in your notebook.");
    });
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A strobe photograph of something moving along a ruler, with one image for each flash. Below it, a graph of position against time and a graph of speed against time. The table under the picture gives the same numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { n: "Marked", s: "Slope of position against time", a: "Slope of speed against time" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Mark the next image", primary: true, onClick: () => {
      if (set.sensor) return say("The motion sensor has already measured every flash. Untick it to mark by hand.");
      const next = shots().find((s) => !(s.n in marks));
      if (!next) return say("Every image is marked.");
      // A steady hand still misses by a few millimeters
      mark(next.n, next.x + 0.004 * F.wobble(next.n + 11 * set.scene.length));
    } });
    SimKit.button(go, { label: "Clear the marks", onClick: () => { clear(); touched = true; changed(set.sensor ? "The sensor measured again." : "Marks cleared."); } });
    const scene = document.getElementById("scene");
    boxes.scene = {};
    for (const [key, kind] of Object.entries(kinds)) {
      boxes.scene[key] = SimKit.button(scene, { label: kind.name, onClick: () => {
        set.scene = key;
        own = [];
        touched = true;
        for (const [k, b] of Object.entries(boxes.scene)) b.setAttribute("aria-pressed", String(k === key));
        clear();
        changed(kind.told);
      } });
      boxes.scene[key].setAttribute("aria-pressed", String(key === set.scene));
    }
    SimKit.button(go, { label: "Push it again", onClick: () => {
      if (set.scene !== "mine") return say("Choose Your own push first.");
      own = [];
      clear();
      changed(kinds.mine.told);
    } });
    hands(canvas.elt);
    const controls = document.getElementById("controls");
    boxes.speeds = SimKit.checkbox(controls, { label: "Speeds between marks", onChange: (on) => { set.speeds = on; changed(on ? "Each speed is the distance between two neighboring marks divided by the time between flashes, 0.25 s. It is drawn halfway between them." : ""); } });
    boxes.lines = SimKit.checkbox(controls, { label: "Best straight lines", onChange: (on) => { set.lines = on; changed(on ? "A straight line is drawn as close to the points as it can go. Its slope is under the picture. Does a straight line suit the points?" : ""); } });
    boxes.sensor = SimKit.checkbox(controls, { label: "Motion sensor", onChange: (on) => { set.sensor = on; touched = true; clear(); changed(on ? "The sensor at the left end sends out a click of sound at every flash and times the echo. Half the echo time, times the speed of sound, is the distance." : "Sensor off. Mark by hand."); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    keeping();
    p.noLoop();
    say(kinds[set.scene].told);
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 860 : 560;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // A graph with points and, when asked, the best line through them
  function graph(x, y, w, h, title, yName, yMax, yStep, points, color, line) {
    const tMax = 3.25;
    const px = (t) => x + (t / tMax) * w;
    const py = (v) => y + h - (v / yMax) * h;
    p.stroke(Chalk.grid);
    p.strokeWeight(1);
    for (let t = 0; t <= tMax; t += 0.5) p.line(px(t), y, px(t), y + h);
    for (let v = 0; v <= yMax + 1e-9; v += yStep) p.line(x, py(v), x + w, py(v));
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(x, y, x, y + h);
    p.line(x, y + h, x + w, y + h);
    for (let t = 0; t <= 3; t += 1) words(`${t} s`, px(t), y + h + (narrow ? 18 : 14), Chalk.dim, 11);
    for (let v = yStep; v <= yMax + 1e-9; v += yStep) words(v.toFixed(1), x - 6, py(v), Chalk.dim, 11, p.RIGHT);
    words(title, x + w / 2, y - (narrow ? 20 : 14), Chalk.chalk, 13);
    words(yName, x + 6, y + (narrow ? 12 : 9), Chalk.dim, 11, p.LEFT);
    if (line) {
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      // Only the stretch of the line that is inside the graph: cutting its ends off by height would tilt it
      const at = (t) => line.start + line.slope * t;
      const cross = line.slope ? [(0 - line.start) / line.slope, (yMax - line.start) / line.slope] : [-Infinity, Infinity];
      const t0 = Math.max(0, Math.min(...cross)), t1 = Math.min(tMax, Math.max(...cross));
      if (t1 > t0 && at(t0) > -1e-9 && at(t0) < yMax + 1e-9) p.line(px(t0), py(at(t0)), px(t1), py(at(t1)));
    }
    p.noStroke();
    p.fill(color);
    for (const [t, v] of points) if (v >= -0.05 && v <= yMax * 1.05) p.circle(px(t), py(v), narrow ? 10 : 8);
    if (!points.length) words("no points yet", x + w / 2, y + h / 2, Chalk.dim, 12);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const x0 = narrow ? 24 : 50;
    const per = (W - 2 * x0) / F.TRACK;
    const rail = narrow ? 120 : 110;
    strip = { x0, per, rail };
    const r = narrow ? 13 : 14;

    // The ruler under the track
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(x0, rail, x0 + F.TRACK * per, rail);
    for (let cm = 0; cm <= 200; cm += narrow ? 5 : 1) {
      const long = cm % 10 === 0;
      p.stroke(long ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(long ? 1.5 : 1);
      p.line(x0 + (cm / 100) * per, rail, x0 + (cm / 100) * per, rail + (long ? 12 : cm % 5 === 0 ? 8 : 5));
      if (cm % 20 === 0) words(`${(cm / 100).toFixed(1)}`, x0 + (cm / 100) * per, rail + (narrow ? 30 : 24), Chalk.dim, 11);
    }
    words("meters", x0 + F.TRACK * per, rail + (narrow ? 52 : 42), Chalk.dim, 11, p.RIGHT);

    if (set.sensor) {
      // The sensor box and its click of sound
      p.noFill();
      p.stroke(Chalk.green);
      p.strokeWeight(2);
      p.rect(x0 - 18, rail - 40, 16, 30, 3);
      for (let i = 1; i <= 3; i++) p.arc(x0 - 2, rail - 25, i * 22, i * 22, -0.6, 0.6);
      words("sensor", x0 + 2, rail - 3 * r - (narrow ? 38 : 34), Chalk.green, 11, p.LEFT);
    }

    // One image for each flash, later ones drawn on top, as in a real strobe picture
    const all = shots();
    all.forEach((s, i) => {
      const cx = x0 + s.x * per;
      p.stroke(Chalk.blue);
      p.strokeWeight(1.5);
      p.fill(SimKit.fade(p, Chalk.blue, 70 + (110 * i) / all.length));
      if (set.scene === "steady") p.circle(cx, rail - r - 1, 2 * r);
      else p.rect(cx - r, rail - (set.scene === "sliding" ? 1.2 * r : 1.6 * r) - 1, 2 * r, set.scene === "sliding" ? 1.2 * r : 1.6 * r, 2);
    });
    // A number goes over a mark only where it clears the number before it: images bunch up where the thing is slow
    let numbered = -Infinity;
    for (const s of all) {
      if (!(s.n in marks)) continue;
      const mx = x0 + marks[s.n] * per;
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.line(mx, rail - 3 * r - 6, mx, rail + 14);
      if (Math.abs(mx - numbered) < 18) continue;
      numbered = mx;
      words(String(s.n + 1), mx, rail - 3 * r - (narrow ? 20 : 16), Chalk.yellow, 11);
    }
    if (set.scene === "mine" && !all.length) {
      const cx = x0 + (push ? push.path[push.path.length - 1].x : 0.1) * per;
      p.stroke(Chalk.yellow);
      p.strokeWeight(2);
      p.fill(SimKit.fade(p, Chalk.blue, 180));
      p.rect(cx - r, rail - 1.4 * r - 1, 2 * r, 1.4 * r, 2);
    }
    words(set.scene === "mine" && !all.length ? "drag the block, then let go" : set.sensor ? "measured by echo" : "tap the middle of each image", W / 2, narrow ? 22 : 18, Chalk.dim, 12);

    const top = rail + (narrow ? 110 : 100);
    const pos = rows().map((q) => [q.t, q.x]);
    const spd = speedRows().map((q) => [q.t, q.v]);
    const lineX = set.lines ? F.bestLine(pos) : null;
    const lineV = set.lines ? F.bestLine(spd) : null;
    if (narrow) {
      graph(46, top, W - 70, 240, "Position against time", "m", 2, 0.5, pos, Chalk.blue, lineX);
      graph(46, top + 320, W - 70, 240, "Speed against time", "m/s", 1.4, 0.2, set.speeds ? spd : [], Chalk.pink, set.speeds ? lineV : null);
    } else {
      graph(60, top, 380, 300, "Position against time", "m", 2, 0.5, pos, Chalk.blue, lineX);
      graph(540, top, 380, 300, "Speed against time", "m/s", 1.4, 0.2, set.speeds ? spd : [], Chalk.pink, set.speeds ? lineV : null);
    }
    if (!set.speeds) words("tick Speeds between marks", narrow ? W / 2 : 730, narrow ? top + 320 + 150 : top + 180, Chalk.dim, 12);
  };
});
