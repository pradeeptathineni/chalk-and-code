// Power down a long line: a station, a transformer, a long wire, another transformer, and a town.
// Physics in model.js. Nothing moves by itself: the picture is redrawn when a setting changes.

const M = PowerLineModel;
const set = { watts: 1e6, turns: 100, km: 100, steady: false };
let readouts;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let best = 0; // the fewest turns that have met the goal

function describe() {
  const t = M.trip(set);
  readouts.set("c", set.steady ? "none" : M.tidy(t.amps, "A"));
  readouts.set("l", set.steady ? "nothing is sent" : `${M.tidy(t.lost, "W")} (${(1 - t.share) * 100 < 0.1 ? "less than 0.1" : ((1 - t.share) * 100).toFixed(1)}%)`);
  readouts.set("r", set.steady ? "nothing" : `${M.tidy(t.reach, "W")} at ${M.tidy(t.townVolts, "V")}`);
  const share = (1 - t.share) * 100;
  const met = !set.steady && share < 1;
  if (met && (!best || set.turns < best)) best = set.turns;
  const line = `Goal: lose under 1% in the line with as few turns as you can.${met ? ` Met with ${set.turns} turns.` : ""}${best ? ` Your fewest so far: ${best}.` : ""}`;
  const goal = document.getElementById("goal");
  if (goal.textContent !== line) goal.textContent = line;
  const say = document.getElementById("say");
  const text = M.say(set);
  if (say.textContent !== text) say.textContent = text;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 460;
  let narrow = false;

  const words = (text, x, y, color, size = 14, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.5 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "From left to right: a power station, a transformer that raises the voltage, a long line on pylons, a transformer that lowers the voltage again, and a town. Each stretch is labeled with its voltage and current. A bar underneath shows how much of the power sent is lost as heat in the line and how much reaches the town. The numbers below say the same.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { c: "Current in the line", l: "Lost as heat in the line", r: "Reaching the town" });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Line-side turns, for each 100", min: 100, max: 4000, step: 100, value: set.turns, unit: "", digits: 0, onChange: (v) => { set.turns = v; changed(); } });
    SimKit.slider(controls, { label: "Power sent", min: 0.5, max: 2, step: 0.25, value: set.watts / 1e6, unit: "MW", digits: 2, onChange: (v) => { set.watts = v * 1e6; changed(); } });
    SimKit.slider(controls, { label: "Length of the line", min: 50, max: 300, step: 50, value: set.km, unit: "km", digits: 0, onChange: (v) => { set.km = v; changed(); } });
    SimKit.checkbox(controls, { label: "The station makes steady current (DC) instead of alternating", checked: false, onChange: (on) => { set.steady = on; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 630 : 440;
    SimKit.fit(p, stage, W / H);
    changed();
  };

  // A transformer: two coils facing each other across an iron core, with more bumps on the side with more turns
  function transformer(x, y, leftTurns, rightTurns) {
    const bumps = (turns) => Math.max(3, Math.min(9, Math.round(2 + Math.log10(turns / 100) * 4 + 1)));
    const tall = narrow ? 84 : 96;
    p.noFill();
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    CircuitParts.coil(p, x - 14, y + tall / 2, x - 14, y - tall / 2, { bumps: bumps(leftTurns), size: tall }); // drawn upward, so its bumps face away from the core
    CircuitParts.coil(p, x + 14, y - tall / 2, x + 14, y + tall / 2, { bumps: bumps(rightTurns), size: tall });
    p.stroke(Chalk.dim);
    p.strokeWeight(3);
    p.line(x - 4, y - tall / 2, x - 4, y + tall / 2);
    p.line(x + 4, y - tall / 2, x + 4, y + tall / 2);
  }

  p.draw = () => {
    const t = M.trip(set);
    p.scale(p.width / W);
    p.background(Chalk.board);
    const y = narrow ? 150 : 150;
    const xs = narrow ? { station: 46, a: 128, b: 352, town: 434 } : { station: 80, a: 250, b: 710, town: 880 };
    const live = !set.steady;

    // The station and the town
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(Chalk.board);
    p.rect(xs.station - 30, y - 30, 60, 60, 6);
    p.noFill();
    if (live) { p.beginShape(); for (let k = 0; k <= 24; k++) p.vertex(xs.station - 18 + (k / 24) * 36, y - Math.sin((k / 24) * 2 * Math.PI) * 12); p.endShape(); } else p.line(xs.station - 18, y, xs.station + 18, y);
    for (const dx of [-20, 6]) { p.rect(xs.town + dx, y - 6, 20, 30); p.triangle(xs.town + dx - 3, y - 6, xs.town + dx + 10, y - 22, xs.town + dx + 23, y - 6); }
    words("station", xs.station, y + (narrow ? 56 : 50), Chalk.chalk, 12);
    words("town", xs.town + 3, y + (narrow ? 56 : 50), Chalk.chalk, 12);

    // The two transformers
    transformer(xs.a, y, 100, set.turns);
    transformer(xs.b, y, set.turns, 100);
    words("100", xs.a - (narrow ? 34 : 40), y + (narrow ? 70 : 68), Chalk.dim, 11);
    words(String(set.turns), xs.a + (narrow ? 34 : 40), y + (narrow ? 70 : 68), Chalk.dim, 11);
    words(String(set.turns), xs.b - (narrow ? 34 : 40), y + (narrow ? 70 : 68), Chalk.dim, 11);
    words("100", xs.b + (narrow ? 34 : 40), y + (narrow ? 70 : 68), Chalk.dim, 11);
    words("turns", xs.a, y + (narrow ? 98 : 88), Chalk.dim, 11);
    words("turns", xs.b, y + (narrow ? 98 : 88), Chalk.dim, 11);

    // Wires: station to transformer, the long line on pylons, transformer to town
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.line(xs.station + 30, y - 16, xs.a - 22, y - 16);
    p.line(xs.b + 22, y - 16, xs.town - 26, y - 16);
    const hot = live ? Math.min(1, (1 - t.share) * 2.5) : 0; // how much the line glows with wasted heat
    const from = xs.a + 22;
    const to = xs.b - 22;
    if (hot > 0.004) { p.stroke(SimKit.fade(p, Chalk.pink, 60 + 190 * hot)); p.strokeWeight(3 + 9 * hot); p.line(from, y - 46, to, y - 46); }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.line(from, y - 46, to, y - 46);
    p.line(from, y - 16, from, y - 46);
    p.line(to, y - 16, to, y - 46);
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    const pylons = narrow ? 2 : 4;
    for (let k = 1; k <= pylons; k++) { const x = from + (k / (pylons + 1)) * (to - from); p.line(x, y - 46, x - 9, y + 30); p.line(x, y - 46, x + 9, y + 30); p.line(x - 6, y + 2, x + 6, y + 2); }
    // Power on its way: dots move along the line, faster for more current, and wasted heat rises off it
    if (live && !still) {
      const time = p.millis() / 1000;
      p.noStroke();
      p.fill(Chalk.yellow);
      const speed = 20 + Math.min(160, t.amps);
      for (let d = (time * speed) % 40; d < to - from; d += 40) p.circle(from + d, y - 46, 6);
      p.noFill();
      p.strokeWeight(2);
      for (let i = 0; i < Math.round(hot * 14); i++) {
        const x = from + ((i + 0.5) / Math.max(1, Math.round(hot * 14))) * (to - from), rise = (time * 22 + i * 17) % 34;
        p.stroke(SimKit.fade(p, Chalk.pink, 200 - rise * 5));
        p.beginShape();
        for (let k = 0; k <= 6; k++) p.vertex(x + Math.sin(k + time * 6 + i) * 3, y - 56 - rise - k * 3);
        p.endShape();
      }
    }
    words(`${set.km} km of line`, (from + to) / 2, y - (narrow ? 76 : 70), Chalk.chalk, 12);

    // What each stretch carries
    const rows = live
      ? [["Station to transformer", `${M.tidy(M.STATION, "V")}, ${M.tidy(set.watts / M.STATION, "A")}`], ["On the long line", `${M.tidy(t.lineVolts, "V")}, ${M.tidy(t.amps, "A")}`], ["Transformer to town", `${M.tidy(t.townVolts, "V")}, ${M.tidy(t.reach / t.townVolts, "A")}`]]
      : [["Station to transformer", `${M.tidy(M.STATION, "V")}, steady`], ["On the long line", "nothing"], ["Transformer to town", "nothing"]];
    const ty = narrow ? 300 : 262;
    rows.forEach(([name, value], n) => {
      if (narrow) { words(name, 24, ty + n * 44, Chalk.dim, 12, p.LEFT); words(value, W - 24, ty + n * 44, Chalk.yellow, 12, p.RIGHT); }
      else { const x = [xs.station + 85, (from + to) / 2, xs.town - 85][n]; words(name, x, ty, Chalk.dim, 12); words(value, x, ty + 24, Chalk.yellow, 14); }
    });

    // The power bar: what was sent, split into heat in the line and what arrives
    const bx0 = narrow ? 24 : 80;
    const bx1 = W - bx0;
    const by = narrow ? 480 : 350;
    const bh = narrow ? 44 : 36;
    words("Of the power sent", bx0, by - (narrow ? 26 : 22), Chalk.chalk, 12, p.LEFT);
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    p.fill(Chalk.board);
    p.rect(bx0, by, bx1 - bx0, bh);
    if (live) {
      const cut = bx0 + (1 - t.share) * (bx1 - bx0);
      p.noStroke();
      p.fill(Chalk.pink);
      p.rect(bx0, by, Math.max(cut - bx0, 1.5), bh);
      p.fill(Chalk.green);
      p.rect(cut, by, bx1 - cut, bh);
      p.noFill();
      p.stroke(Chalk.chalk);
      p.rect(bx0, by, bx1 - bx0, bh);
      words("pink: lost as heat in the line", bx0, by + bh + (narrow ? 28 : 22), Chalk.pink, 12, p.LEFT);
      words("green: reaches the town", narrow ? bx0 : bx1, by + bh + (narrow ? 62 : 22), Chalk.green, 12, narrow ? p.LEFT : p.RIGHT);
    } else words("nothing is sent: a transformer passes only changing current", (bx0 + bx1) / 2, by + bh / 2, Chalk.dim, 12);
  };
});
