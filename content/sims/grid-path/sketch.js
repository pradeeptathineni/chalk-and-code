// grid-path/sketch.js - Draws a map of squares, the wave of numbers that spreads from the goal, and the ways across.
//
// For pictures: ?map=2&spread=all&walk=1&wall=1 picks the map, spreads the wave (a number of steps, or all), and
// shows the ways. Every count comes from model.js. Nothing needs dragging: tap, or use the keys the hint names.

const W = 540;
const M = GridPath;
const NAMES = Object.keys(M.MAPS);
const CELL = 64;
const LEFT = (W - M.COLS * CELL) / 2;
const TOP = 46;
const H = TOP + M.ROWS * CELL + 44;

let name = NAMES[0];
let map = M.read(name);
let spread = 0; // how many steps of the wave are drawn
let walk = false; // the downhill way is drawn
let hand = false; // the wall rule's way is drawn
let focus = [0, 0];
let readouts, mapBtns, btns, guess;

function pick(n) {
  name = n;
  map = M.read(n);
  wipe();
}
function wipe() {
  spread = 0;
  walk = false;
  hand = false;
  refresh();
}
function flip(x, y) {
  if (M.toggle(map, x, y)) wipe();
}
const full = () => M.rounds(map);

function refresh() {
  if (!btns) return;
  mapBtns.forEach((btn, k) => {
    const on = NAMES[k] === name;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const w = M.wave(map, spread);
  const all = spread >= full();
  const mine = w.steps.get(M.key(...map.start));
  btns.step.disabled = all;
  btns.all.disabled = all;
  btns.walk.textContent = walk ? "Hide the downhill walk" : "Walk downhill";
  btns.hand.textContent = hand ? "Hide the wall rule" : "Wall rule";
  readouts.set("wave", spread === 0 ? "not started" : `step ${Math.min(spread, full())}${all ? ", finished" : ""}`);
  readouts.set("count", String(w.steps.size));
  guess.sync();
  const found = M.wave(map, full()).steps.get(M.key(...map.start));
  readouts.set("robot", guess.covered() && found !== undefined ? "guess it first" : mine !== undefined ? String(mine) : all ? "none: the wave can't reach it" : "none yet");
  const best = M.shortest(map);
  readouts.set("best", !walk || guess.covered() ? "press Walk downhill" : best === null ? "no way through" : `${best} steps`);
  const rule = M.handOnWall(map);
  readouts.set("hand", !hand ? "press Wall rule" : rule ? `${rule.length - 1} steps` : "never arrives");
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    p.resizeCanvas(w, Math.round((w * H) / W));
  };

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    mapBtns = NAMES.map((n) => SimKit.button(document.getElementById("maps"), { label: n, onClick: () => pick(n) }));
    readouts = SimKit.readouts(document.getElementById("readouts"), { wave: "Wave", count: "Squares numbered", robot: "The robot's number", best: "Shortest way", hand: "Wall rule" });
    const buttons = document.getElementById("buttons");
    btns = {
      step: SimKit.button(buttons, {
        label: "Spread one step",
        primary: true,
        onClick: () => {
          spread = Math.min(full(), spread + 1);
          refresh();
        },
      }),
      all: SimKit.button(buttons, {
        label: "Spread all the way",
        onClick: () => {
          spread = full();
          refresh();
        },
      }),
      walk: SimKit.button(buttons, {
        label: "Walk downhill",
        onClick: () => {
          walk = !walk;
          if (walk) spread = full();
          refresh();
        },
      }),
      hand: SimKit.button(buttons, {
        label: "Wall rule",
        onClick: () => {
          hand = !hand;
          refresh();
        },
      }),
      wipe: SimKit.button(buttons, { label: "Wipe the numbers", onClick: wipe }),
      reset: SimKit.button(buttons, { label: "Put the walls back", onClick: () => pick(name) }),
    };

    guess = SimGuess({
      parent: document.getElementById("readouts"),
      truth: () => M.wave(map, full()).steps.get(M.key(...map.start)) ?? 0,
      answer: () => { const n = M.wave(map, full()).steps.get(M.key(...map.start)); return n === undefined ? "no way through" : `${n} steps`; },
      question: () => `${map.start} ${map.goal} ${[...map.walls].sort((a, b) => a - b)}`,
      change: () => {
        if (!guess.covered()) spread = full();
        refresh();
      },
      near: 2,
    });
    // Take hold of the robot or the goal and put it on another open square
    const el = stage.querySelector("canvas");
    let held = null;
    const cellAt = (e) => {
      const box = el.getBoundingClientRect(), k = W / box.width;
      return [Math.floor(((e.clientX - box.left) * k - LEFT) / CELL), Math.floor(((e.clientY - box.top) * k - TOP) / CELL)];
    };
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const grabbed = (e) => { const c = cellAt(e); return same(c, map.start) ? "start" : same(c, map.goal) ? "goal" : null; };
    el.addEventListener("pointerdown", (e) => { held = grabbed(e); if (held) el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!held) return;
      const [x, y] = cellAt(e);
      if (x < 0 || y < 0 || x >= M.COLS || y >= M.ROWS || map.walls.has(M.key(x, y)) || same([x, y], map.start) || same([x, y], map.goal)) return;
      map[held] = [x, y];
      wipe();
    });
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => (held = null));
    el.addEventListener("touchstart", (e) => grabbed(e.touches[0]) && e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => held && e.preventDefault(), { passive: false });
    const asked = new URLSearchParams(window.location.search);
    if (asked.has("map")) pick(NAMES[Number(asked.get("map")) - 1] || NAMES[0]);
    if (asked.has("spread")) spread = asked.get("spread") === "all" ? full() : Math.min(full(), Number(asked.get("spread")));
    if (asked.get("walk")) [walk, spread] = [true, full()];
    if (asked.get("wall")) hand = true;
    refresh();
    fit();

    stage.addEventListener("keydown", (event) => {
      const moves = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
      if (moves[event.key]) {
        focus = [Math.max(0, Math.min(M.COLS - 1, focus[0] + moves[event.key][0])), Math.max(0, Math.min(M.ROWS - 1, focus[1] + moves[event.key][1]))];
        event.preventDefault();
      } else if (event.key === "Enter" || event.key === " ") {
        flip(...focus);
        event.preventDefault();
      }
    });
  };
  p.windowResized = fit;
  p.mousePressed = () => {
    const k = W / p.width;
    const [x, y] = [Math.floor((p.mouseX * k - LEFT) / CELL), Math.floor((p.mouseY * k - TOP) / CELL)];
    if (x >= 0 && y >= 0 && x < M.COLS && y < M.ROWS) flip(x, y);
  };

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };
  const mid = ([x, y]) => [LEFT + x * CELL + CELL / 2, TOP + y * CELL + CELL / 2];
  // A dash starts half a dash in, so a way that doubles back on itself keeps its gaps
  function trail(way, tint, shift, dashed) {
    p.push();
    p.noFill();
    p.stroke(tint);
    p.strokeWeight(4);
    p.strokeJoin(p.ROUND);
    if (dashed) {
      p.strokeCap(p.SQUARE);
      p.drawingContext.setLineDash([9, 7]);
      p.drawingContext.lineDashOffset = 4.5;
    }
    p.beginShape();
    for (const q of way) p.vertex(mid(q)[0] + shift, mid(q)[1] + shift);
    p.endShape();
    p.pop();
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const w = M.wave(map, spread);
    const all = spread >= full();
    const reached = w.steps.has(M.key(...map.start));
    const best = M.path(map);
    const say =
      spread === 0
        ? "The goal is 0. Spread the wave."
        : !all
          ? `Each empty square beside a ${spread - 1} is now ${spread}.`
          : reached
            ? `The robot stands on ${w.steps.get(M.key(...map.start))}: the least steps there are.`
            : "The wave stopped short of the robot: no way.";
    words(say, W / 2, 22, 19, all && !reached ? Chalk.pink : Chalk.chalk, p.CENTER);

    for (let y = 0; y < M.ROWS; y++) {
      for (let x = 0; x < M.COLS; x++) {
        const [cx, cy] = mid([x, y]);
        const n = w.steps.get(M.key(x, y));
        const wall = map.walls.has(M.key(x, y));
        p.stroke(Chalk.grid);
        p.strokeWeight(1.5);
        p.fill(wall ? Chalk.dim : n === spread && spread > 0 && !all ? SimKit.fade(p, Chalk.yellow, 60) : Chalk.board);
        p.rect(cx - CELL / 2, cy - CELL / 2, CELL, CELL);
      }
    }
    if (hand) {
      const rule = M.handOnWall(map);
      if (rule) trail(rule, SimKit.fade(p, Chalk.pink, 200), 9, true);
    }
    if (walk && best) trail(best, SimKit.fade(p, Chalk.yellow, 170), -9);
    // The numbers go on last, so a trail never hides one
    for (const [k, n] of w.steps) {
      const [cx, cy] = mid([k % M.COLS, Math.floor(k / M.COLS)]);
      words(String(n), cx, cy + 8, 22, n === 0 ? Chalk.green : Chalk.chalk, p.CENTER);
    }
    // The robot and the goal, named in their squares' top corners
    const [rx, ry] = mid(map.start);
    const [gx, gy] = mid(map.goal);
    words("robot", rx, ry - 18, 18, Chalk.blue, p.CENTER);
    words("goal", gx, gy - 18, 18, Chalk.green, p.CENTER);
    if (document.activeElement === stage) {
      const [fx, fy] = mid(focus);
      p.noFill();
      p.stroke(Chalk.chalk);
      p.strokeWeight(3);
      p.rect(fx - CELL / 2 + 3, fy - CELL / 2 + 3, CELL - 6, CELL - 6, 6);
    }
    const legend = [walk && best ? ["solid: downhill", Chalk.yellow] : null, hand && M.handOnWall(map) ? ["dashed: hand on the wall", Chalk.pink] : null].filter(Boolean);
    legend.forEach(([text, tint], k) => words(text, k ? W - 14 : 14, H - 20, 18, tint, k ? p.RIGHT : p.LEFT));
    if (!legend.length) words("filled squares are walls", 14, H - 20, 18, Chalk.dim);
    p.pop();
  };
});
