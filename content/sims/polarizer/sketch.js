// polarizer/sketch.js - Draws a lamp, two or three polarizing filters, and the light left after each.
//
// Turn the last filter, and add a middle one. A line between the filters shows which way the light shakes there.
// For pictures: ?last=90&middle=45&with=1.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const H = 270;
const M = Polarizer;
const Y = 140;
const AT = { lamp: 40, first: 140, middle: 270, last: 400, screen: 505 };

let set = { ...M.START };
let readouts, middleBox;
const sliders = {};
const percent = (share) => `${Math.round(share * 1000) / 10}%`;

function refresh() {
  if (!readouts) return;
  sliders.middle.input.closest(".control").style.display = set.withMiddle ? "" : "none";
  const steps = M.steps(set);
  readouts.set("first", percent(steps[0].share));
  readouts.row("middle").style.display = set.withMiddle ? "" : "none";
  if (set.withMiddle) readouts.set("middle", percent(steps[1].share));
  readouts.set("last", percent(M.through(set)));
  const back = set.withMiddle && M.through({ ...set, withMiddle: false }) === 0 && M.through(set) > 0;
  const why = document.getElementById("why");
  const text = back ? "Light came back. The middle filter passes part of the light and leaves it shaking the middle filter's way, so some of it can now get through the last one." : "";
  if (why.textContent !== text) why.textContent = text;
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
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(30);
    const el = stage.querySelector("canvas");
    let held = null;
    const at = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (Math.abs(y - Y) > 50) return null;
      if (Math.abs(x - AT.last) < 44) return "last";
      return set.withMiddle && Math.abs(x - AT.middle) < 44 ? "middle" : null;
    };
    // The finger's direction from the filter's middle, as a turn from straight up
    const move = (e) => {
      const [x, y] = at(e), dx = x - AT[held], dy = Y - y;
      if (Math.hypot(dx, dy) < 12) return;
      const angle = (Math.round((((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 180) / 5) * 5) % 180;
      if (angle === set[held]) return;
      set[held] = angle;
      sliders[held].set(angle);
      refresh();
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    document.getElementById("hint").textContent = "A lamp shines through polarizing filters onto a screen. The lines on each filter show the one direction of shaking it lets through. Drag the edge of the last filter to turn it until the screen goes dark, then add one in the middle.";
    const box = document.getElementById("readouts");
    const labels = { first: "Left after the first filter", middle: "Left after the middle filter", last: "Reaching the screen" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      refresh();
    };
    sliders.last = SimKit.slider(controls, { label: "Last filter turned", min: 0, max: 180, step: 5, value: set.last, digits: 0, unit: "°", onChange: change("last") });
    middleBox = SimKit.checkbox(controls, { label: "Add a middle filter", checked: false, onChange: change("withMiddle") });
    sliders.middle = SimKit.slider(controls, { label: "Middle filter turned", min: 0, max: 180, step: 5, value: set.middle, digits: 0, unit: "°", onChange: change("middle") });
    const asked = new URLSearchParams(window.location.search);
    if (asked.has("last")) set.last = Number(asked.get("last"));
    if (asked.has("middle")) set.middle = Number(asked.get("middle"));
    if (asked.get("with")) {
      set.withMiddle = true;
      const input = middleBox && (middleBox.input || middleBox);
      if (input && "checked" in input) input.checked = true;
    }
    sliders.last.set(set.last);
    sliders.middle.set(set.middle);
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };
  // A line through (x, Y) leaning by an angle from straight up
  const lean = (x, angle, half) => {
    const a = (angle * Math.PI) / 180;
    p.line(x - Math.sin(a) * half, Y + Math.cos(a) * half, x + Math.sin(a) * half, Y - Math.cos(a) * half);
  };

  function filter(x, angle, name) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.board);
    p.circle(x, Y, 64);
    p.stroke(Chalk.blue);
    p.strokeWeight(1.5);
    const a = (angle * Math.PI) / 180;
    for (let k = -2; k <= 2; k++) {
      const [ox, oy] = [Math.cos(a) * k * 10, Math.sin(a) * k * 10];
      const half = Math.sqrt(30 * 30 - (k * 10) ** 2);
      p.line(x + ox - Math.sin(a) * half, Y + oy + Math.cos(a) * half, x + ox + Math.sin(a) * half, Y + oy - Math.cos(a) * half);
    }
    words(name, x, Y - 52, 19, Chalk.chalk);
    words(`${angle}°`, x, Y + 52, 19, Chalk.blue);
  }

  // The light between two places: a band that fades as less is left, a line for the way it shakes, and the share
  function beam(from, to, share, angle) {
    const mid = (from + to) / 2;
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.yellow, 30 + 225 * share));
    if (share > 0) p.rect(from, Y - 5, to - from, 10);
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    if (angle === null) for (const a of [0, 45, 90, 135]) lean(mid, a, 20);
    else if (share > 0) lean(mid, angle, 22);
    words(percent(share), mid, Y + 84, 19, share > 0 ? Chalk.yellow : Chalk.pink);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const steps = M.steps(set);
    const through = M.through(set);
    words(through > 0 ? `${percent(through)} of the lamp's light reaches the screen` : "No light reaches the screen", W / 2, 22, 20, through > 0 ? Chalk.green : Chalk.pink);
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.yellow, 120));
    p.circle(AT.lamp, Y, 36);
    words("lamp", AT.lamp, Y - 52, 19, Chalk.dim);
    beam(AT.lamp + 22, AT.first - 36, 1, null);
    if (set.withMiddle) {
      beam(AT.first + 36, AT.middle - 36, steps[0].share, steps[0].angle);
      beam(AT.middle + 36, AT.last - 36, steps[1].share, steps[1].angle);
      filter(AT.middle, set.middle, "middle");
    } else beam(AT.first + 36, AT.last - 36, steps[0].share, steps[0].angle);
    beam(AT.last + 36, AT.screen - 14, through, set.last);
    filter(AT.first, 0, "first");
    filter(AT.last, set.last, "last");
    // The screen, lit by what is left
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.yellow, 255 * Math.min(1, through * 2)));
    p.rect(AT.screen - 10, Y - 40, 20, 80, 3);
    words("screen", AT.screen + 12, Y - 52, 19, Chalk.dim, p.RIGHT);
    p.pop();
  };
});
