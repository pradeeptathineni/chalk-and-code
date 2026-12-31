// A magnet dropped down a pipe, with its twin dropped beside the pipe. Physics in model.js.
// With reduced motion nothing moves: both magnets are drawn a moment after letting go, and the chart shows the whole fall.

const M = PipeModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { pipe: "copper", magnet: "strong" };
const free = { pipe: "plastic", magnet: "strong" };
let readouts;
let clock = 0;
let falling = true;

function describe() {
  const metal = M.rate(set) > 0;
  readouts.set("t", `${M.fallTime(set).toFixed(metal ? 1 : 2)} seconds`);
  readouts.set("s", metal ? `${(M.steady(set) * 100).toFixed(0)} cm each second` : "none: it keeps speeding up");
  readouts.set("f", `${M.fallTime(free).toFixed(2)} seconds`);
  const say = document.getElementById("say");
  const text = M.say(set);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 520;
  let narrow = false;
  const groups = { pipe: [], magnet: [] };

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed(restart = true) {
    if (restart) { clock = 0; falling = true; if (!still) p.loop(); }
    describe();
    for (const [key, list] of Object.entries(groups)) list.forEach(([value, button]) => { const on = set[key] === value; button.className = on ? "primary" : ""; button.setAttribute("aria-pressed", on); });
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Two magnets let go at the same moment: one falls freely beside a pipe, the other falls inside it. In a metal pipe, rings of current are drawn in the wall above and below the magnet, with an arrow for the upward push they give it. A chart shows each magnet's speed against time. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { t: "Time through the pipe", s: "Steady speed in the pipe", f: "Dropped beside the pipe" });
    for (const [value, label] of [["plastic", "Plastic"], ["aluminum", "Aluminum"], ["copper", "Copper"]]) groups.pipe.push([value, SimKit.button(document.getElementById("pipes"), { label, onClick: () => { set.pipe = value; changed(); } })]);
    for (const [value, label] of [["weak", "Weak"], ["strong", "Strong (twice the pull)"]]) groups.magnet.push([value, SimKit.button(document.getElementById("magnets"), { label, onClick: () => { set.magnet = value; changed(); } })]);
    if (!still) SimKit.button(document.getElementById("magnets"), { label: "Drop again", onClick: () => changed() });
    document.getElementById("controls").style.display = "none";
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 800 : 520;
    SimKit.fit(p, stage, W / H);
    changed(false);
  };

  // A bar magnet standing on end: north half pink, south half blue
  function magnet(x, y, w = 26, h = 30) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    p.fill(Chalk.blue);
    p.rect(x - w / 2, y - h / 2, w, h / 2);
    p.fill(Chalk.pink);
    p.rect(x - w / 2, y, w, h / 2);
    words("S", x, y - h / 4, Chalk.board, 10);
    words("N", x, y + h / 4, Chalk.board, 10);
  }

  // A ring of current in the pipe's wall, seen at a slant, with a head showing which way it runs
  function ring(x, y, w, color, way) {
    p.noFill();
    p.stroke(color);
    p.strokeWeight(2.5);
    p.ellipse(x, y, w, 12);
    p.noStroke();
    p.fill(color);
    p.push();
    p.translate(x, y + 6);
    p.rotate(way > 0 ? 0 : Math.PI);
    p.triangle(7, 0, -5, -5, -5, 5);
    p.pop();
  }

  p.draw = () => {
    const metal = M.rate(set) > 0;
    const whole = M.fallTime(set);
    if (still) clock = 0.3;
    else if (falling) {
      clock += Math.min(p.deltaTime, 100) / 1000;
      if (clock >= whole + 0.6) { clock = whole + 0.6; falling = false; p.noLoop(); }
    }
    p.scale(p.width / W);
    p.background(Chalk.board);

    // The pipe and the two magnets
    const top = narrow ? 60 : 60;
    const tall = narrow ? 340 : 400; // pixels for the pipe's meter
    const pipeX = narrow ? 320 : 250;
    const freeX = narrow ? 130 : 100;
    const wide = 44;
    p.stroke(metal ? (set.pipe === "copper" ? Chalk.yellow : Chalk.chalk) : Chalk.dim);
    p.strokeWeight(metal ? 6 : 3);
    p.line(pipeX - wide / 2, top, pipeX - wide / 2, top + tall);
    p.line(pipeX + wide / 2, top, pipeX + wide / 2, top + tall);
    words(narrow ? `${set.pipe}, 1 m` : `${set.pipe} pipe, 1 meter`, pipeX, top - (narrow ? 30 : 26), Chalk.chalk, 13);
    words("beside the pipe", freeX, top - (narrow ? 30 : 26), Chalk.dim, 13);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([4, 5]);
    p.line(freeX - 60, top + tall, pipeX + 60, top + tall);
    p.drawingContext.setLineDash([]);
    const inPipe = M.at(set, Math.min(clock, whole));
    const beside = M.at(free, Math.min(clock, M.fallTime(free)));
    const yPipe = top + Math.min(1, inPipe.depth) * tall;
    const yFree = top + Math.min(1, beside.depth) * tall;
    if (metal && clock < whole) {
      ring(pipeX, yPipe + 30, wide + 6, Chalk.pink, +1); // below: currents that push the coming pole away
      ring(pipeX, yPipe - 30, wide + 6, Chalk.blue, -1); // above: currents the other way round, that pull the leaving pole back
      const { weight, brake } = M.pushes(set, inPipe.speed);
      const reach = 44 * Math.min(1, brake / weight);
      if (reach > 3) SimKit.arrow(p, pipeX + wide / 2 + 22, yPipe + reach / 2, 0, -reach, Chalk.pink);
      SimKit.arrow(p, pipeX - wide / 2 - 22, yPipe - 22, 0, 44, Chalk.chalk);
    }
    magnet(pipeX, yPipe);
    magnet(freeX, yFree);
    if (metal) {
      words("weight", pipeX - wide / 2 - (narrow ? 62 : 56), top + tall + (narrow ? 30 : 24), Chalk.chalk, 11);
      words("push from the currents", pipeX + (narrow ? 56 : 70), top + tall + (narrow ? 30 : 24), Chalk.pink, 11);
    }

    // The chart: speed against time for both magnets
    const gx0 = narrow ? 70 : 470;
    const gx1 = W - (narrow ? 30 : 50);
    const gTop = narrow ? 500 : 90;
    const gBottom = narrow ? 730 : 430;
    const span = Math.max(whole, 0.6) * 1.05;
    const most = 4.6; // meters each second, just above the free magnet's speed at the bottom
    const gx = (t) => gx0 + (t / span) * (gx1 - gx0);
    const gy = (v) => gBottom - (v / most) * (gBottom - gTop);
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.line(gx0, gTop, gx0, gBottom);
    p.line(gx0, gBottom, gx1, gBottom);
    words("speed", gx0, gTop - (narrow ? 22 : 18), Chalk.dim, 12);
    words("4 m/s", gx0 - (narrow ? 34 : 28), gy(4), Chalk.dim, 11);
    words("2 m/s", gx0 - (narrow ? 34 : 28), gy(2), Chalk.dim, 11);
    words(`time, up to ${span < 1 ? span.toFixed(1) : span.toFixed(0)} seconds`, (gx0 + gx1) / 2, gBottom + (narrow ? 30 : 24), Chalk.dim, 12);
    const curve = (which, until, color, weight) => {
      p.noFill();
      p.stroke(color);
      p.strokeWeight(weight);
      p.beginShape();
      for (let k = 0; k <= 120; k++) { const t = (k / 120) * until; p.vertex(gx(t), gy(M.at(which, t).speed)); }
      p.endShape();
    };
    curve(free, M.fallTime(free), Chalk.dim, 2);
    curve(set, whole, Chalk.yellow, 3);
    const endFree = M.fallTime(free);
    if (metal) words("beside the pipe", Math.min(gx(endFree) + (narrow ? 70 : 60), gx1 - 50), gy(M.at(free, endFree).speed), Chalk.dim, 11);
    else words("both magnets fall the same way", gx0 + (gx1 - gx0) * 0.62, gy(0.9), Chalk.yellow, 11);
    if (metal) words("in the pipe", gx(whole * 0.6), gy(M.steady(set)) - (narrow ? 22 : 16), Chalk.yellow, 11);
    // Where each is now
    p.noStroke();
    p.fill(Chalk.dim);
    if (clock <= endFree) p.circle(gx(clock), gy(beside.speed), 9);
    p.fill(Chalk.yellow);
    if (clock <= whole) p.circle(gx(clock), gy(inPipe.speed), 10);
    words(`${Math.min(clock, whole).toFixed(1)} s`, narrow ? W - 50 : pipeX + 130, narrow ? top + 30 : top + 20, Chalk.yellow, 14);
  };
});
