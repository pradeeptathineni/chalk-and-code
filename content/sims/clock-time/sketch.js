// clock-time/sketch.js - Draws a clock face with two hands to read, and a line from one time of day to a later one,
// crossed in hops: up to the next whole hour, then whole hours, then the minutes that are left.
//
// Two views:
//   ?mode=read     set the two hands and read the time (default)
//   ?mode=between  how long from one time to a later one in the same day
// For pictures: ?mode=read&h=3&m=50&hide=1 and ?mode=between&from=940&to=1315
// Every number comes from model.js. Nothing needs dragging, and nothing is kept or sent anywhere.

const W = 540;
const H = 360;
const M = ClockTime;
const FACE = { x: 150, y: 168, r: 122 };
const LINE = { from: 50, to: 490, y: 200 };
const NOTE = 334;

let view = "read";
const clock = { ...M.START };
const span = { ...M.START_BETWEEN };
let hidden = false;
let wanted = null; // a time to set the clock to
const met = () => wanted && wanted.hour === clock.hour && wanted.minute === clock.minute;
let readouts, viewBtns;
const sliders = {};

function refresh() {
  if (!readouts) return;
  const reading = view === "read";
  viewBtns.forEach((b, i) => {
    b.setAttribute("aria-pressed", String((i === 0) === reading));
    b.className = (i === 0) === reading ? "primary" : "";
  });
  for (const key of ["hour", "minute"]) sliders[key].input.closest(".control").style.display = reading ? "" : "none";
  for (const key of ["fromHour", "fromMinute", "toHour", "toMinute"]) sliders[key].input.closest(".control").style.display = reading ? "none" : "";
  for (const key of ["short", "long", "time"]) readouts.row(key).style.display = reading ? "" : "none";
  for (const key of ["from", "to", "hops", "between"]) readouts.row(key).style.display = reading ? "none" : "";
  document.getElementById("hint").textContent = reading
    ? "The short hand shows the hour. The long hand shows the minutes: from one number to the next is 5 minutes, and each small mark is 1. Read the short hand first."
    : "Two times in one day. Hop to the next whole hour, then by whole hours, then the minutes that are left. An hour is 60 minutes, not 100.";
  const line = document.getElementById("goal");
  const words = !reading || !wanted ? "" : `Set the clock to ${M.spoken(wanted.hour, wanted.minute)}.${met() ? " Done." : ""}`;
  if (line && line.textContent !== words) line.textContent = words;
  const ask = document.getElementById("ask");
  if (ask) ask.hidden = !reading;
  if (reading) {
    const hidden = covered();
    readouts.set("short", hidden ? "hidden" : M.hourHand(clock.hour, clock.minute));
    readouts.set("long", hidden ? "hidden" : M.minuteHand(clock.minute));
    readouts.set("time", hidden ? "hidden" : `${M.digital(clock.hour, clock.minute)}, or ${M.spoken(clock.hour, clock.minute)}`);
  } else {
    const done = M.between(span);
    readouts.set("from", `${M.twelve(span.fromHour, span.fromMinute)}, or ${M.twentyFour(span.fromHour, span.fromMinute)} on a 24-hour clock`);
    readouts.set("to", `${M.twelve(span.toHour, span.toMinute)}, or ${M.twentyFour(span.toHour, span.toMinute)} on a 24-hour clock`);
    readouts.set("hops", !done ? "–" : hidden ? "hidden" : M.working(span));
    readouts.set("between", !done ? "the end is not later than the start" : hidden ? "hidden" : M.length(done.total));
  }
}

const covered = () => hidden || (wanted && !met());

function setView(next) {
  view = next === "between" ? "between" : "read";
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
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Read the clock", onClick: () => setView("read") }), SimKit.button(views, { label: "Time between", onClick: () => setView("between") })];
    const box = document.getElementById("readouts");
    const labels = { short: "Short hand", long: "Long hand", time: "The time", from: "From", to: "To", hops: "In hops", between: "Time between" };
    readouts = SimKit.readouts(box, labels);
    const rows = [...box.children];
    readouts.row = (key) => rows[Object.keys(labels).indexOf(key)];
    const controls = document.getElementById("controls");
    const change = (target, key) => (v) => {
      target[key] = Math.round(v);
      refresh();
    };
    const whole = (label, target, key, min, max, step = 1) => SimKit.slider(controls, { label, min, max, step, value: target[key], digits: 0, onChange: change(target, key) });
    sliders.hour = whole("The clock: hour", clock, "hour", 1, 12);
    sliders.minute = whole("The clock: minutes past", clock, "minute", 0, 59);
    sliders.fromHour = whole("Start: hour (0 to 23)", span, "fromHour", 0, 23);
    sliders.fromMinute = whole("Start: minutes", span, "fromMinute", 0, 55, 5);
    sliders.toHour = whole("End: hour (0 to 23)", span, "toHour", 0, 23);
    sliders.toMinute = whole("End: minutes", span, "toMinute", 0, 55, 5);
    sliders.hide = SimKit.checkbox(controls, {
      label: "Hide the answer",
      checked: false,
      onChange: (v) => {
        hidden = v;
        refresh();
      },
    });

    const asked = new URLSearchParams(window.location.search);
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (asked.get("mode")) views.style.display = "none";
    const within = (name, min, max) => (asked.has(name) ? Math.max(min, Math.min(max, Math.round(Number(asked.get(name))) || 0)) : null);
    const put = (target, key, value) => {
      if (value === null) return;
      target[key] = value;
      sliders[key].set(value);
    };
    put(clock, "hour", within("h", 1, 12));
    put(clock, "minute", within("m", 0, 59));
    // A time of day is asked for as hours then minutes in one number: 940 is 9:40 and 1315 is 13:15
    for (const [name, hourKey, minuteKey] of [["from", "fromHour", "fromMinute"], ["to", "toHour", "toMinute"]]) {
      const time = within(name, 0, 2359);
      if (time === null) continue;
      put(span, hourKey, Math.min(23, Math.floor(time / 100)));
      put(span, minuteKey, Math.min(55, Math.round((time % 100) / 5) * 5));
    }
    if (asked.get("hide")) {
      hidden = true;
      sliders.hide.input.checked = true;
    }
    const b = SimKit.button(document.getElementById("buttons"), { label: "Give me a time to set", onClick: () => {
      do { wanted = { hour: 1 + Math.floor(Math.random() * 12), minute: 5 * Math.floor(Math.random() * 12) }; } while (met());
      refresh();
    } });
    b.id = "ask";
    hands(stage.querySelector("canvas"));
    setView(asked.get("mode"));
    fit();
  };
  p.windowResized = fit;

  // Turn a hand with a finger. The long hand carries the hour round with it, as on a real clock
  function hands(canvas) {
    let holding = null;
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      const dx = ((e.clientX - box.left) * W) / box.width - FACE.x, dy = ((e.clientY - box.top) * H) / box.height - FACE.y;
      return { far: Math.hypot(dx, dy), turn: ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360 };
    };
    const takes = (e) => view === "read" && at(e).far < FACE.r + 12;
    const put = (key, value) => { clock[key] = value; sliders[key].set(value); };
    const move = (e) => {
      const { turn } = at(e);
      if (holding === "hour") put("hour", Math.floor(turn / 30) || 12);
      else {
        const minute = Math.round(turn / 6) % 60, was = clock.minute;
        if (was > 45 && minute < 15) put("hour", (clock.hour % 12) + 1);
        if (was < 15 && minute > 45) put("hour", ((clock.hour + 10) % 12) + 1);
        put("minute", minute);
      }
      refresh();
    };
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !takes(e)) return; holding = at(e).far < FACE.r * 0.5 ? "hour" : "minute"; canvas.setPointerCapture(e.pointerId); move(e); });
    canvas.addEventListener("pointermove", (e) => { if (holding) move(e); });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (holding = null));
  }

  const words = (text, x, y, size, tint, alignX = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, p.CENTER);
    p.text(text, x, y);
  };
  // A point on the clock face: a turn in degrees clockwise from the 12, and how far out from the middle
  const at = (turn, out) => [FACE.x + out * Math.sin((turn * Math.PI) / 180), FACE.y - out * Math.cos((turn * Math.PI) / 180)];

  function drawRead() {
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.circle(FACE.x, FACE.y, FACE.r * 2);
    for (let minute = 0; minute < 60; minute++) {
      const big = minute % 5 === 0;
      p.stroke(big ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(big ? 3 : 1.5);
      p.line(...at(minute * 6, FACE.r - (big ? 13 : 7)), ...at(minute * 6, FACE.r - 2));
    }
    for (let number = 1; number <= 12; number++) words(String(number), ...at(number * 30, FACE.r - 31), 22, Chalk.chalk);
    const turn = M.hands(clock.hour, clock.minute);
    // The short, thick hand for the hour, then the long, thin hand for the minutes on top of it
    p.stroke(Chalk.yellow);
    p.strokeWeight(8);
    p.line(FACE.x, FACE.y, ...at(turn.hourTurn, FACE.r * 0.42));
    p.stroke(Chalk.blue);
    p.strokeWeight(4);
    p.line(FACE.x, FACE.y, ...at(turn.minuteTurn, FACE.r - 46));
    p.noStroke();
    p.fill(Chalk.chalk);
    p.circle(FACE.x, FACE.y, 12);

    // A key by shape: a thick short stroke and a thin long one
    p.stroke(Chalk.yellow);
    p.strokeWeight(8);
    p.line(300, 70, 330, 70);
    words("Short hand", 342, 70, 21, Chalk.chalk, p.LEFT);
    words("shows the hour", 300, 100, 21, Chalk.dim, p.LEFT);
    p.stroke(Chalk.blue);
    p.strokeWeight(4);
    p.line(300, 150, 360, 150);
    words("Long hand", 372, 150, 21, Chalk.chalk, p.LEFT);
    words("shows the minutes", 300, 180, 21, Chalk.dim, p.LEFT);
    words(covered() ? "?" : M.digital(clock.hour, clock.minute), 400, 245, 44, covered() ? Chalk.yellow : Chalk.green);
    words(covered() ? (wanted && !hidden ? "Turn the hands with your finger" : "What time is it? Decide first") : M.spoken(clock.hour, clock.minute), W / 2, NOTE, 21, covered() ? Chalk.chalk : Chalk.green);
  }

  // A whole hour on the line: 10 a.m., 12 noon, 1 p.m.
  const hourName = (moment) => {
    const hour24 = Math.floor(moment / 60);
    if (hour24 === 12) return "12 noon";
    return `${hour24 % 12 === 0 ? 12 : hour24 % 12} ${hour24 < 12 ? "a.m." : "p.m."}`;
  };

  function drawBetween() {
    const done = M.between(span);
    const [start, end] = [M.twelve(span.fromHour, span.fromMinute), M.twelve(span.toHour, span.toMinute)];
    words(`From ${start} to ${end}`, W / 2, 30, 22, Chalk.chalk);
    if (!done) {
      words("The end is not later than the start", W / 2, LINE.y, 21, Chalk.pink);
      words("Both times are in one day", W / 2, NOTE, 21, Chalk.chalk);
      return;
    }
    const x = (moment) => LINE.from + ((LINE.to - LINE.from) * (moment - done.from)) / done.total;
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(LINE.from, LINE.y, LINE.to, LINE.y);
    for (const end of [LINE.from, LINE.to]) p.line(end, LINE.y - 14, end, LINE.y + 14);
    words(start, LINE.from - 20, LINE.y + 36, 21, Chalk.chalk, p.LEFT);
    words(end, LINE.to + 20, LINE.y + 36, 21, Chalk.chalk, p.RIGHT);
    // Whole hours where a hop lands, named under the start and end times so the names never meet
    const marks = done.hops.slice(0, -1).map((hop) => hop.to);
    marks.forEach((moment) => {
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.line(x(moment), LINE.y - 10, x(moment), LINE.y + 10);
      words(hourName(moment), Math.max(58, Math.min(W - 58, x(moment))), LINE.y + 70, 21, Chalk.dim);
    });
    // One arch for each hop, to scale along the line
    done.hops.forEach((hop, i) => {
      const [a, b] = [x(hop.from), x(hop.to)];
      p.noFill();
      p.stroke(hop.kind === "hours" ? Chalk.blue : Chalk.yellow);
      p.strokeWeight(3);
      p.arc((a + b) / 2, LINE.y, b - a, Math.min(90, Math.max(36, (b - a) * 0.6)), Math.PI, 2 * Math.PI);
      if (hidden) return;
      // The first hop's length sits at the left, the last at the right, and whole hours in the middle, one row up
      const only = done.hops.length === 1;
      if (only || hop.kind === "hours") words(M.length(hop.minutes), only ? W / 2 : Math.max(120, Math.min(W - 120, (a + b) / 2)), 82, 21, Chalk.chalk);
      else if (i === 0) words(M.length(hop.minutes), LINE.from - 20, 118, 21, Chalk.chalk, p.LEFT);
      else words(M.length(hop.minutes), LINE.to + 20, 118, 21, Chalk.chalk, p.RIGHT);
    });
    words(hidden ? "How long is it? Decide first" : M.length(done.total), W / 2, NOTE, 22, hidden ? Chalk.chalk : Chalk.green);
  }

  p.draw = () => {
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "read") drawRead();
    else drawBetween();
    p.pop();
  };
});
