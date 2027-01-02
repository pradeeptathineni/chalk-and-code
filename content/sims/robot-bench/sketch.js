// Robot bench: a motor, two gears and a wheel on one side, and a battery, a switch, a motor and a meter on the
// other. The numbers are in model.js. ?mode=gears or ?mode=meter opens one bench alone.

const B = BenchModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const asked = new URLSearchParams(location.search).get("mode");
let mode = asked === "meter" ? "meter" : "gears";
const el = (id) => document.getElementById(id);
const say = (text) => (el("say").textContent = text);
const ABOUT = {
  gears: "A small gear on the motor turns a bigger gear on the wheel. Change the teeth, add some drag, hold the big gear with a finger, and watch what the wheel gains and what it gives up.",
  meter: "A pack of six AA batteries, a switch, a motor, and the wires between them. Put the meter's probes on any two points to read the volts between them, or to test whether they are joined.",
};

// ---- the gear bench
const gear = { driving: 12, driven: 36, drag: 0, motorAngle: 0, motorTurns: 0, owed: 0, running: false };
const ratio = () => B.ratio(gear.driving, gear.driven);
const tidy = (n, digits = 2) => String(Number(n.toFixed(digits)));

// ---- the meter bench
const bench = { on: true, broken: null, shown: true, battery: "fresh", load: 0, red: "M+", black: "M−", dial: "volts", probes: 0, taken: true, spin: 0, flow: 0 };
const state = () => ({ on: bench.on, broken: bench.broken, battery: bench.battery, load: bench.load });
const SPOT = { "B+": [0.04, 0.32], "1": [0.25, 0], "2": [0.47, 0], "3": [0.9, 0], "M+": [1, 0.32], "M−": [1, 0.68], "4": [0.78, 1], "5": [0.25, 1], "B−": [0.04, 0.68] };
const PATH = {
  "B+ to 1": [[0.04, 0.32], [0.04, 0], [0.25, 0]],
  "2 to 3": [[0.47, 0], [0.9, 0]],
  "3 to M+": [[0.9, 0], [1, 0], [1, 0.32]],
  "M− to 4": [[1, 0.68], [1, 1], [0.78, 1]],
  "4 to 5": [[0.78, 1], [0.25, 1]],
  "5 to B−": [[0.25, 1], [0.04, 1], [0.04, 0.68]],
};

// While a hidden break is being hunted, the meter shows nothing until a reading is taken, so each one can be counted
const hunting = () => Boolean(bench.broken) && !bench.shown;

function meterReading() {
  const s = state();
  if (hunting() && !bench.taken) return { text: "ready", note: "wait" };
  if (bench.dial === "amps") return { text: `${B.current(s).toFixed(2)} A`, note: "amps" };
  if (bench.dial === "continuity") {
    if (bench.on) return { text: "– – –", note: "live" };
    return B.continuity(bench.red, bench.black, s) ? { text: "beep", note: "joined" } : { text: "OL", note: "open" };
  }
  return { text: `${B.volts(bench.red, bench.black, s).toFixed(2)} V`, note: "volts" };
}

function meterWords() {
  const s = state();
  const reading = meterReading();
  if (reading.note === "wait") return "Set the dial and both probes, then press Take a reading. Each press counts as one reading.";
  const amps = B.current(s);
  const between = `${bench.red} and ${bench.black}`;
  if (bench.dial === "amps") {
    if (!bench.on) return "The switch is off, so no current flows: 0.00 A.";
    if (bench.broken) return "The switch is on and the meter still reads 0.00 A. Current needs a whole loop, so a wire is broken somewhere.";
    const how = bench.load >= 1 ? "The shaft is held still, which is called a stall. It draws the most current it ever will, and all of it turns to heat." : bench.load > 0 ? "The harder the motor has to push, the more current it draws." : "Running free, the motor draws only a trickle.";
    return `The meter sits in the loop beside the battery and reads ${reading.text}. ${how}`;
  }
  if (bench.dial === "continuity") {
    if (bench.on) return "Switch the power off first. The continuity setting sends its own small current, and it is only for a circuit with no power in it.";
    if (bench.red === bench.black) return "Both probes are on the same point, so the meter beeps. Move one of them.";
    return reading.note === "joined" ? `Beep: there is an unbroken path between ${between}.` : `OL, for open loop: nothing joins ${between} on this side. The switch is off, so the path through it does not count.`;
  }
  const volts = B.volts(bench.red, bench.black, s);
  if (bench.red === bench.black) return "Both probes are on the same point, so the meter reads 0. Voltage is always between two points.";
  if (Math.abs(volts) < 0.005) return B.whole(s) ? `0 V between ${between}: they are joined by wire, and a good wire takes almost no voltage.` : `0 V between ${between}. No current is flowing, and these two points still reach the same end of the battery.`;
  const sign = volts < 0 ? " The minus sign says the red probe is on the lower side: swap the probes and it reads plus." : "";
  if (B.whole(s)) return `${reading.text} between ${between}, with ${amps.toFixed(2)} A flowing. At rest this battery gives ${B.BATTERIES[bench.battery].volts.toFixed(2)} V: the more current it gives, the lower it reads.${sign}`;
  return `${reading.text} between ${between} with no current flowing. The whole battery voltage stands across a gap, and the gap is somewhere between the probes.${sign}`;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 460;
  let narrow = false;
  let readouts;
  const made = {};

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    // Never smaller than 12 pixels on the screen, however far the drawing is scaled down
    p.textSize(Math.max(narrow ? size * 1.4 : size, (12 * W) / p.width));
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  // ---------- gears
  function gearWords() {
    const r = ratio();
    const most = B.stallPush(r);
    const turns = `${gear.driven} ÷ ${gear.driving} = ${tidy(r)}, so the motor turns ${tidy(r)} times for each turn of the wheel.`;
    if (gear.drag >= most) return `${turns} The drag is ${gear.drag.toFixed(2)} N and the most this wheel can push is ${most.toFixed(2)} N, so it stalls. More teeth on the wheel's gear would get it moving.`;
    const speed = B.speedUnder(r, gear.drag);
    if (gear.drag === 0) return `${turns} With nothing to push, the wheel's rim moves at ${tidy(speed, 1)} cm/s and could push with up to ${most.toFixed(2)} N.`;
    return `${turns} Against ${gear.drag.toFixed(2)} N of drag it keeps ${Math.round(B.kept(r, gear.drag) * 100)} in 100 of its top speed: ${tidy(speed, 1)} cm/s.`;
  }

  function describeGears() {
    const r = ratio();
    readouts.set("ratio", `${tidy(r)} to 1`);
    readouts.set("top", `${tidy(B.freeSpeed(r), 1)} cm/s`);
    readouts.set("push", `${B.stallPush(r).toFixed(2)} N`);
    readouts.set("now", `${tidy(B.speedUnder(r, gear.drag), 1)} cm/s`);
    readouts.set("count", `motor ${tidy(gear.motorTurns)}, wheel ${tidy(gear.motorTurns / r)}`);
  }

  function toothed(cx, cy, teeth, radius, angle, color) {
    p.stroke(color);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, color, 40));
    p.beginShape();
    const depth = 5;
    for (let k = 0; k < teeth * 4; k++) {
      const a = angle + (k / (teeth * 4)) * p.TWO_PI;
      const out = k % 4 < 2 ? radius + depth : radius - depth;
      p.vertex(cx + out * Math.cos(a), cy + out * Math.sin(a));
    }
    p.endShape(p.CLOSE);
    p.noFill();
    p.circle(cx, cy, 8);
    // one marked tooth, to count turns by
    p.strokeWeight(4);
    p.line(cx + 8 * Math.cos(angle), cy + 8 * Math.sin(angle), cx + (radius - 9) * Math.cos(angle), cy + (radius - 9) * Math.sin(angle));
  }

  function drawGears() {
    const r = ratio();
    const pitch = narrow ? 2.05 : 2.8; // pixels of radius for each tooth, the same for both gears so the teeth mesh
    const r1 = gear.driving * pitch;
    const r2 = gear.driven * pitch;
    const cy = narrow ? 205 : 232;
    const x1 = (narrow ? 26 : 40) + 24 * pitch + 5;
    const x2 = x1 + r1 + r2;
    made.wheel = { x: x2, y: cy, r: r2 + 10 };
    // The wheel's gear turns the other way, and slower by the ratio. Half a tooth of offset lets the teeth sit in the gaps
    const wheelAngle = p.PI - gear.motorAngle / r + p.PI / gear.driven;
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.dim, 50));
    p.rect(x1 - 26, cy - 26, 52, 52, 6);
    toothed(x2, cy, gear.driven, r2, wheelAngle, Chalk.blue);
    toothed(x1, cy, gear.driving, r1, gear.motorAngle, Chalk.yellow);
    words(`motor's gear, ${gear.driving} teeth`, narrow ? 20 : 30, narrow ? 34 : 28, Chalk.yellow, 14, p.LEFT);
    words(`wheel's gear, ${gear.driven} teeth`, narrow ? 460 : 530, narrow ? 376 : 436, Chalk.blue, 14, p.RIGHT);

    // Two pairs of bars: what the wheel has, and what the drag takes
    const left = narrow ? 40 : 560;
    const top = narrow ? 420 : 70;
    const wide = narrow ? 400 : 340;
    const row = narrow ? 84 : 80;
    const bar = (n, label, value, most, text, color, mark) => {
      const y = top + n * row;
      words(label, left, y, Chalk.chalk, 14, p.LEFT);
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(1);
      p.rect(left, y + 16, wide, 22, 4);
      p.noStroke();
      p.fill(color);
      p.rect(left, y + 16, wide * Math.min(1, value / most), 22, 4);
      if (mark !== undefined) {
        p.stroke(Chalk.pink);
        p.strokeWeight(3);
        const x = left + wide * Math.min(1, mark / most);
        p.line(x, y + 10, x, y + 44);
      }
      words(text, left + wide, y, color, 14, p.RIGHT);
    };
    bar(0, "Top speed of the rim", B.freeSpeed(r), 120, `${tidy(B.freeSpeed(r), 1)} cm/s`, Chalk.dim);
    bar(1, "Speed now", B.speedUnder(r, gear.drag), 120, `${tidy(B.speedUnder(r, gear.drag), 1)} cm/s`, Chalk.green);
    bar(2, "Most push at the rim", B.stallPush(r), 1.5, `${B.stallPush(r).toFixed(2)} N`, Chalk.blue, gear.drag);
    words(gear.drag > 0 ? `pink line: the drag, ${gear.drag.toFixed(2)} N` : "no drag", left, top + 3 * row + 4, Chalk.pink, 13, p.LEFT);
    words(`top speed × most push = ${tidy(B.freeSpeed(r) * B.stallPush(r), 1)}, always`, left, top + 3 * row + (narrow ? 44 : 34), Chalk.dim, 13, p.LEFT);
  }

  function stepGears(dt) {
    const share = B.kept(ratio(), gear.drag);
    if (share === 0) {
      gear.owed = 0;
      return;
    }
    // Shown at a third of the real pace, so a marked tooth can be followed by eye
    let turn = 0;
    if (gear.running) turn = (B.MOTOR_TURNS / 3) * share * dt;
    else if (gear.owed > 0) turn = Math.min(gear.owed, 1.2 * share * dt);
    if (!gear.running) gear.owed -= turn;
    if (turn > 0) {
      gear.motorTurns += turn;
      gear.motorAngle = (gear.motorTurns % 1e6) * p.TWO_PI;
      describeGears();
    }
  }

  // ---------- meter
  const box = () => (narrow ? { x: 56, y: 50, w: 368, h: 380 } : { x: 60, y: 60, w: 520, h: 330 });
  const meterBox = () => (narrow ? { x: 70, y: 520, w: 340, h: 230 } : { x: 680, y: 100, w: 240, h: 250 });
  const at = ([u, v]) => {
    const b = box();
    return [b.x + u * b.w, b.y + v * b.h];
  };

  function describeMeter() {
    const s = state();
    const amps = B.current(s);
    readouts.set("meter", { live: "power is on", wait: "not taken yet" }[meterReading().note] ?? meterReading().text);
    readouts.set("amps", `${amps.toFixed(2)} A`);
    readouts.set("battery", `${B.terminal(B.BATTERIES[bench.battery], amps).toFixed(2)} V`);
    readouts.set("motor", !B.whole(s) ? "stopped, no current" : bench.load >= 1 ? "held still (stalled)" : bench.load > 0 ? "working" : "running free");
    readouts.set("probes", bench.broken ? String(bench.probes) : "–");
  }

  function drawMeter() {
    const s = state();
    const flowing = B.whole(s);
    const seen = bench.shown ? bench.broken : null;
    // wires
    for (const [name, path] of Object.entries(PATH)) {
      p.noFill();
      p.stroke(Chalk.chalk);
      p.strokeWeight(3);
      p.beginShape();
      for (const spot of path) p.vertex(...at(spot));
      p.endShape();
      if (name === seen) {
        const mid = path.length === 2 ? [(path[0][0] + path[1][0]) / 2, (path[0][1] + path[1][1]) / 2] : path[1];
        const [x, y] = at(mid);
        p.noStroke();
        p.fill(Chalk.board);
        p.circle(x, y, 26);
        words("✕", x, y, Chalk.pink, 18);
      }
    }
    // battery
    const [bx, by1] = at(SPOT["B+"]);
    const [, by2] = at(SPOT["B−"]);
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(bx, by1, bx, by1 + (by2 - by1) * 0.42);
    p.line(bx, by2, bx, by2 - (by2 - by1) * 0.42);
    p.line(bx - 22, by1 + (by2 - by1) * 0.42, bx + 22, by1 + (by2 - by1) * 0.42);
    p.strokeWeight(6);
    p.line(bx - 12, by2 - (by2 - by1) * 0.42, bx + 12, by2 - (by2 - by1) * 0.42);
    words(`9 V pack, ${bench.battery}`, bx + 30, (by1 + by2) / 2 - (narrow ? 12 : 11), Chalk.dim, 13, p.LEFT);
    words(`${B.BATTERIES[bench.battery].volts.toFixed(1)} V at rest`, bx + 30, (by1 + by2) / 2 + (narrow ? 12 : 11), Chalk.dim, 13, p.LEFT);
    // switch
    const [sx1, sy] = at(SPOT["1"]);
    const [sx2] = at(SPOT["2"]);
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    if (bench.on) p.line(sx1, sy, sx2, sy);
    else p.line(sx1, sy, sx2 - 8, sy - (sx2 - sx1) * 0.45);
    words(bench.on ? "switch, on" : "switch, off", (sx1 + sx2) / 2, sy + (narrow ? 26 : 22), Chalk.yellow, 13);
    // motor
    const [mx, my1] = at(SPOT["M+"]);
    const [, my2] = at(SPOT["M−"]);
    const mc = (my1 + my2) / 2;
    const mr = Math.min(34, (my2 - my1) / 2 - 4);
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(mx, my1, mx, mc - mr);
    p.line(mx, my2, mx, mc + mr);
    p.fill(Chalk.board);
    p.circle(mx, mc, mr * 2);
    p.stroke(Chalk.green);
    p.line(mx, mc, mx + (mr - 6) * Math.cos(bench.spin), mc + (mr - 6) * Math.sin(bench.spin));
    words("motor", mx - mr - 14, mc, Chalk.dim, 13, p.RIGHT);
    // moving dots for the current, from + around to −
    if (flowing && !still) {
      const loop = ["B+ to 1", null, "2 to 3", "3 to M+", null, "M− to 4", "4 to 5", "5 to B−"];
      p.noStroke();
      p.fill(Chalk.yellow);
      for (const name of loop) {
        if (!name) continue;
        const path = PATH[name];
        for (let k = 0; k < path.length - 1; k++) {
          const [x1, y1] = at(path[k]);
          const [x2, y2] = at(path[k + 1]);
          const long = Math.hypot(x2 - x1, y2 - y1);
          for (let d = bench.flow % 40; d < long; d += 40) p.circle(x1 + ((x2 - x1) * d) / long, y1 + ((y2 - y1) * d) / long, 6);
        }
      }
    }
    // points
    for (const [name, spot] of Object.entries(SPOT)) {
      const [x, y] = at(spot);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.fill(Chalk.board);
      p.circle(x, y, 16);
      const off = narrow ? 26 : 22;
      const [dx, dy] = spot[1] === 0 ? [0, -off] : spot[1] === 1 ? [0, off] : spot[0] > 0.5 ? [off + 8, 0] : [-off - 4, 0];
      words(name, x + dx, y + dy, Chalk.chalk, 14);
    }
    // the meter and its two leads
    const m = meterBox();
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.dim, 30));
    p.rect(m.x, m.y, m.w, m.h, 12);
    p.fill(Chalk.board);
    p.rect(m.x + 20, m.y + 20, m.w - 40, 80, 8);
    const reading = meterReading();
    words(reading.text, m.x + m.w / 2, m.y + 60, Chalk.green, 32);
    const dial = { volts: "V  volts", continuity: "continuity", amps: "A  amps, in the loop" }[bench.dial];
    words(`dial: ${dial}`, m.x + m.w / 2, m.y + 128, Chalk.chalk, 14);
    if (bench.dial === "amps") words("probes parked", m.x + m.w / 2, m.y + 160, Chalk.dim, 13);
    else {
      words(`red on ${bench.red}`, m.x + m.w / 2, m.y + 160, Chalk.pink, 14);
      words(`black on ${bench.black}`, m.x + m.w / 2, m.y + 186, Chalk.dim, 14);
      const lead = (point, color, jack, shift) => {
        const [x, y] = at(SPOT[point]);
        p.noFill();
        p.stroke(color);
        p.strokeWeight(2);
        const jx = m.x + m.w * jack;
        const jy = narrow ? m.y : m.y + m.h;
        if (narrow) p.bezier(x + shift, y, x + shift, y + 60, jx, jy - 80, jx, jy);
        else p.bezier(x + shift, y, x + shift + 60, y + 120, jx, jy + 90, jx, jy);
        p.fill(color);
        p.noStroke();
        p.circle(x + shift, y, 10);
      };
      lead(bench.red, Chalk.pink, 0.35, -3);
      lead(bench.black, Chalk.dim, 0.65, 3);
    }
  }

  function stepMeter(dt) {
    const s = state();
    if (!B.whole(s)) return;
    bench.spin += (1 - bench.load) * 9 * dt;
    bench.flow += (0.3 + B.current(s)) * 60 * dt;
  }

  // ---------- controls
  const picker = (label, choices, value, onChange) => {
    const wrap = document.createElement("label");
    const select = document.createElement("select");
    for (const [v, text] of choices) {
      const option = document.createElement("option");
      option.value = v;
      option.textContent = text;
      select.append(option);
    }
    select.value = value;
    select.addEventListener("change", () => onChange(select.value));
    wrap.append(label, select);
    el("picks").append(wrap);
    return select;
  };

  function changed() {
    if (mode === "gears") {
      describeGears();
      say(gearWords());
    } else {
      describeMeter();
      say(meterWords());
    }
    p.redraw();
  }

  // A probe or the dial has moved: in a hunt, the meter waits for the next reading to be taken
  const probed = () => {
    if (hunting()) bench.taken = false;
    changed();
  };

  function build() {
    for (const id of ["readouts", "parts", "picks", "controls"]) el(id).replaceChildren();
    el("title").textContent = mode === "gears" ? "Robot bench: gears" : "Robot bench: the meter";
    el("about").textContent = ABOUT[mode];
    el("foot").textContent = mode === "gears" ? "The gears are shown turning at a third of their real pace, so you can follow the marked teeth." : "Hold on the shaft: 0 % lets the motor run free, 100 % holds it still. Tap a point on the loop to move the red probe there.";
    const canvas = p.canvas;
    if (mode === "gears") {
      canvas.setAttribute("aria-label", "A motor with a small gear turning a bigger gear on a wheel, and bars for the wheel's top speed, its speed now, and its most push. The line and the numbers below say the same.");
      readouts = SimKit.readouts(el("readouts"), { ratio: "Gear ratio", top: "Top speed", push: "Most push", now: "Speed now", count: "Turns so far" });
      SimKit.button(el("parts"), { label: "Turn the motor once", primary: true, onClick: () => {
        if (B.kept(ratio(), gear.drag) === 0) return changed();
        if (still) {
          gear.motorTurns = Math.round(gear.motorTurns + 1);
          gear.motorAngle = gear.motorTurns * p.TWO_PI;
        } else gear.owed += 1;
        changed();
      } });
      if (!still) made.run = SimKit.button(el("parts"), { label: "Run the motor", onClick: () => {
        gear.running = !gear.running;
        made.run.textContent = gear.running ? "Stop the motor" : "Run the motor";
      } });
      // A finger on the big gear is a very heavy drag; letting go puts the drag back as it was
      let before = null;
      const onWheel = (e) => {
        const box = canvas.getBoundingClientRect(), k = W / box.width, w = made.wheel;
        return mode === "gears" && w && Math.hypot((e.clientX - box.left) * k - w.x, (e.clientY - box.top) * k - w.y) < w.r;
      };
      const hold = (value) => { gear.drag = value; made.drag.set(value); changed(); };
      canvas.addEventListener("pointerdown", (e) => { if (!onWheel(e)) return; before = gear.drag; canvas.setPointerCapture(e.pointerId); hold(1); });
      for (const name of ["pointerup", "pointercancel"]) canvas.addEventListener(name, () => { if (before !== null) hold(before); before = null; });
      canvas.addEventListener("touchstart", (e) => onWheel(e.touches[0]) && e.preventDefault(), { passive: false });
      canvas.addEventListener("contextmenu", (e) => e.preventDefault());
      SimKit.button(el("parts"), { label: "Reset the counts", onClick: () => {
        Object.assign(gear, { motorTurns: 0, motorAngle: 0, owed: 0 });
        changed();
      } });
      const setTeeth = (driving, driven) => {
        Object.assign(gear, { driving, driven, motorTurns: 0, motorAngle: 0, owed: 0 });
        made.driving.set(driving);
        made.driven.set(driven);
        changed();
      };
      picker("The rescue robot's gearings", [["", "Choose one"], ...Object.entries(B.GEARINGS).map(([name, [a, b]]) => [name, `${name[0].toUpperCase()}${name.slice(1)}: ${a} and ${b} teeth`])], "", (name) => name && setTeeth(...B.GEARINGS[name]));
      made.driving = SimKit.slider(el("controls"), { label: "Teeth on the motor's gear", min: 8, max: 24, step: 4, value: gear.driving, digits: 0, onChange: (v) => setTeeth(v, gear.driven) });
      made.driven = SimKit.slider(el("controls"), { label: "Teeth on the wheel's gear", min: 12, max: 60, step: 12, value: gear.driven, digits: 0, onChange: (v) => setTeeth(gear.driving, v) });
      made.drag = SimKit.slider(el("controls"), { label: "Drag on the wheel", min: 0, max: 1, step: 0.01, value: gear.drag, unit: "N", digits: 2, onChange: (v) => { gear.drag = v; changed(); } });
    } else {
      canvas.setAttribute("aria-label", "A loop of a battery, a switch, and a motor, with nine named points on its wires, and a meter with a red and a black probe. Tap a point to move the red probe. The line and the numbers below say the same.");
      readouts = SimKit.readouts(el("readouts"), { meter: "Meter reads", amps: "Current in the loop", battery: "Battery at its terminals", motor: "Motor", probes: "Readings taken" });
      made.power = SimKit.button(el("parts"), { label: "Switch the power off", primary: true, onClick: () => {
        bench.on = !bench.on;
        made.power.textContent = bench.on ? "Switch the power off" : "Switch the power on";
        changed();
      } });
      SimKit.button(el("parts"), { label: "Hide a broken wire", onClick: () => {
        // Only the wires past the switch, the stretch the lesson teaches how to search
        const past = B.WIRES.filter((wire) => wire !== "B+ to 1");
        bench.broken = past[Math.floor(Math.random() * past.length)];
        bench.shown = false;
        bench.probes = 0;
        bench.taken = false;
        made.take.disabled = false;
        made.guess.value = "";
        changed();
        say("One wire past the switch is broken inside its cover, where you cannot see it. The motor has stopped. Set the probes, press Take a reading for each test, then say which wire under My guess.");
      } });
      made.take = SimKit.button(el("parts"), { label: "Take a reading", onClick: () => {
        if (!hunting()) return;
        if (!bench.taken) bench.probes++;
        bench.taken = true;
        changed();
      } });
      made.take.disabled = !hunting();
      SimKit.button(el("parts"), { label: "Mend the wires", onClick: () => {
        bench.broken = null;
        bench.shown = true;
        bench.taken = true;
        made.take.disabled = true;
        made.guess.value = "";
        changed();
      } });
      made.dial = picker("Meter dial", [["volts", "V: volts between the probes"], ["continuity", "Continuity: are they joined?"], ["amps", "A: amps, meter in the loop"]], bench.dial, (v) => { bench.dial = v; probed(); });
      made.red = picker("Red probe on", B.POINTS.map((n) => [n, n]), bench.red, (v) => { bench.red = v; probed(); });
      made.black = picker("Black probe on", B.POINTS.map((n) => [n, n]), bench.black, (v) => { bench.black = v; probed(); });
      picker("Battery", [["fresh", "Fresh"], ["tired", "Tired"]], bench.battery, (v) => { bench.battery = v; changed(); });
      made.guess = picker("My guess: the broken wire is", [["", "Choose a wire"], ...B.WIRES.map((w) => [w, w])], "", (v) => {
        if (!v) return;
        if (!bench.broken) return say("No wire is broken just now. Press Hide a broken wire first.");
        if (v === bench.broken) {
          bench.shown = true;
          bench.taken = true;
          made.take.disabled = true;
          changed();
          say(`Yes, ${v} is the broken wire. You found it in ${bench.probes} reading${bench.probes === 1 ? "" : "s"}. Halving the stretch each time finds any of them in three.`);
        } else say(`${v} is whole. Put the probes on its two ends to check, then try again.`);
      });
      SimKit.slider(el("controls"), { label: "Hold on the motor's shaft", min: 0, max: 100, step: 10, value: bench.load * 100, unit: "%", digits: 0, onChange: (v) => { bench.load = v / 100; changed(); } });
    }
    changed();
  }

  p.setup = () => {
    stage = el("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    if (!asked) {
      for (const [name, label] of [["gears", "Gears"], ["meter", "The meter"]]) SimKit.button(el("modes"), { label, onClick: () => { mode = name; build(); } });
    }
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    build();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 460;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // Tap a point on the loop to move the red probe there
  p.mousePressed = () => {
    if (mode !== "meter" || bench.dial === "amps") return;
    for (const [name, spot] of Object.entries(SPOT)) {
      const [x, y] = at(spot);
      if (Math.hypot((p.mouseX * W) / p.width - x, (p.mouseY * W) / p.width - y) < (narrow ? 30 : 22)) {
        bench.red = name;
        made.red.value = name;
        probed();
        return;
      }
    }
  };

  p.draw = () => {
    const dt = Math.min(0.05, p.deltaTime / 1000);
    p.scale(p.width / W);
    p.background(Chalk.board);
    if (mode === "gears") {
      if (!still) stepGears(dt);
      drawGears();
    } else {
      if (!still) stepMeter(dt);
      drawMeter();
    }
  };
});
