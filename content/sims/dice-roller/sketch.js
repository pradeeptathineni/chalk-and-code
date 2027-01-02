// Thousands of dice: chance in the short run and the long run.
//
// Theory counts equally likely results:
//     probability = ways to get it ÷ all possible ways
// A coin has 2 ways, a die has 6, and two dice have 6 × 6 = 36.
// Experiment counts what really happened:
//     share = times it happened ÷ number of throws
// With more throws the share usually gets closer to the probability.

const EXPERIMENTS = {
  coin: { name: "One coin", outcomes: ["heads", "tails"], ways: [1, 1], throwOnce: () => die(2) },
  die: { name: "One die", outcomes: [1, 2, 3, 4, 5, 6], ways: [1, 1, 1, 1, 1, 1], throwOnce: () => die(6) },
  loaded: { name: "A loaded die", outcomes: [1, 2, 3, 4, 5, 6], ways: [1, 1, 1, 1, 1, 3], throwOnce: () => Math.min(5, die(8)) },
  twenty: { name: "A 20-sided die", outcomes: Array.from({ length: 20 }, (_, i) => i + 1), ways: Array(20).fill(1), throwOnce: () => die(20) },
  two: { name: "Two dice, added", outcomes: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ways: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], throwOnce: () => die(6) + die(6) },
};

// A whole number from 0 to sides - 1, each equally likely
function die(sides) {
  return Math.floor(Math.random() * sides);
}

let W = 960;
let H = 460;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, readouts, showTheory;
  let kind = "die";
  let counts = [];
  let total = 0;
  let waiting = 0; // throws still to make
  let last = null;
  let bet = []; // the share the learner expects for each bar, drawn before throwing
  const kindButtons = {};

  function fit() {
    const narrow = stage.clientWidth < 560;
    W = narrow ? 420 : 960;
    H = narrow ? 360 : 460;
    SimKit.fit(p, stage, W / H);
  }

  function reset(next = kind) {
    kind = next;
    counts = EXPERIMENTS[kind].outcomes.map(() => 0);
    total = waiting = 0;
    last = null;
    bet = counts.map(() => null);
    for (const [key, b] of Object.entries(kindButtons)) b.className = key === kind ? "primary" : "";
  }

  function throwSome(n) {
    const e = EXPERIMENTS[kind];
    for (let i = 0; i < n; i++) {
      const index = e.throwOnce();
      counts[index]++;
      last = e.outcomes[index];
    }
    total += n;
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(960, 460).parent(stage);
    p.textFont("Helvetica");

    const controls = document.getElementById("controls");
    showTheory = SimKit.checkbox(controls, { label: "Show what theory expects" });

    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Throw 1", onClick: () => (waiting += 1) });
    SimKit.button(buttons, { label: "Throw 100", onClick: () => (waiting += 100) });
    SimKit.button(buttons, { label: "Throw 10,000", onClick: () => (waiting += 10000) });
    SimKit.button(buttons, { label: "Start again", onClick: () => reset() });
    const row = document.createElement("div");
    row.className = "buttons";
    buttons.after(row);
    for (const [key, e] of Object.entries(EXPERIMENTS)) kindButtons[key] = SimKit.button(row, { label: e.name, onClick: () => reset(key) });

    readouts = SimKit.readouts(document.getElementById("readouts"), { n: "Throws", last: "Last", gap: "Furthest bar from theory" });

    // Before the first throw, drag across the chart to draw the shape you expect
    const el = stage.querySelector("canvas");
    let held = null;
    const at_ = (e) => { const box = el.getBoundingClientRect(); return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * W) / box.width]; };
    const grabbed = (e) => {
      const [, y] = at_(e);
      return !total && !waiting && y > 30 && y < H - 40 ? "bet" : null;
    };
    const move = (e) => {
      const [x, y] = at_(e), n = counts.length, i = Math.floor((x - 10) / ((W - 20) / n));
      if (i < 0 || i >= n) return;
      bet[i] = Math.max(0, Math.min(1, (H - 56 - y) / (H - 96))) * 0.6;
    };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held === null) return; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => { held = null; });
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    const wanted = new URLSearchParams(location.search).get("mode");
    reset(EXPERIMENTS[wanted] ? wanted : "die");
    fit();
  };

  p.windowResized = fit;

  p.draw = () => {
    if (waiting > 0) {
      const n = Math.min(waiting, 200); // a little at a time, so the bars can be watched
      throwSome(n);
      waiting -= n;
    }
    p.scale(p.width / W);
    p.background(Chalk.board);

    const e = EXPERIMENTS[kind];
    const narrow = W < 560;
    const ways = e.ways.reduce((a, b) => a + b, 0);
    const shares = counts.map((c) => (total ? c / total : 0));
    // The top of the chart: room for the tallest bar and the tallest expected line
    const drawing = !total && !waiting;
    const top = drawing ? 0.6 : Math.max(...shares, ...bet.map((b) => b ?? 0), ...e.ways.map((w) => w / ways)) * 1.15;
    const floor = H - 56;
    const tall = floor - 40;
    const slot = (W - 20) / e.outcomes.length;
    const bar = Math.min(slot * 0.7, 120);

    let gap = 0;
    e.outcomes.forEach((name, i) => {
      const x = 10 + slot * (i + 0.5);
      const h = (shares[i] / top) * tall;
      p.noStroke();
      p.fill(Chalk.blue);
      p.rect(x - bar / 2, floor - h, bar, h, 4, 4, 0, 0);
      if (showTheory.value()) {
        const y = floor - (e.ways[i] / ways / top) * tall;
        p.stroke(Chalk.chalk);
        p.strokeWeight(3);
        p.line(x - bar / 2 - 2, y, x + bar / 2 + 2, y);
      }
      if (bet[i] !== null) {
        p.noFill();
        p.stroke(Chalk.green);
        p.strokeWeight(2);
        p.rect(x - bar / 2, floor - (bet[i] / top) * tall, bar, (bet[i] / top) * tall);
      }
      p.noStroke();
      p.textAlign(p.CENTER, p.CENTER);
      p.fill(Chalk.chalk);
      p.textSize(narrow && kind === "twenty" ? 11 : 16);
      p.text(name, x, floor + 16);
      p.fill(Chalk.yellow);
      p.textSize(narrow && (kind === "two" || kind === "twenty") ? 10 : 14);
      p.text(counts[i], x, floor + 38);
      gap = Math.max(gap, Math.abs(shares[i] - e.ways[i] / ways));
    });

    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.line(10, floor, W - 10, floor);
    p.noStroke();
    p.fill(Chalk.dim);
    p.textAlign(p.LEFT, p.TOP);
    p.textSize(14);
    p.text(drawing ? "Drag across here to draw your bet, then throw." : "Bar: share of throws. Green outline: your bet.", 10, 10);

    readouts.set("n", total.toLocaleString("en-US"));
    readouts.set("last", last === null ? "–" : String(last));
    readouts.set("gap", total ? `${(gap * 100).toFixed(1)} points out of 100` : "–");
  };
});
