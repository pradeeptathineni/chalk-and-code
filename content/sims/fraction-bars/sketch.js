// Fraction bars and pizzas: tap a piece to shade up to it, cut the whole into more or fewer pieces, then compare, add,
// and multiply; then build targets out of pieces of different sizes. The sums are in model.js. Open with ?mode=add or ?mode=multiply to start there.

(() => {
  const F = FractionModel;
  const { text } = Draw;
  const asked = new URLSearchParams(location.search).get("mode");
  const opens = asked === "add" || asked === "multiply" ? asked : null;
  let mode = opens ?? "compare", n1 = 1, d1 = 2, n2 = 1, d2 = 3, pizza = false, shown = true;

  const BUILD = 4;
  let pieces = [], target = 0;
  // The tray of sizes, three to a row, and where each laid piece sits: two wholes, one under the other
  const tile = (ui, i) => ({ x: 12 + (i % 3) * ((ui.W - 24) / 3) + 3, y: 158 + Math.floor(i / 3) * 52, w: (ui.W - 24) / 3 - 6, h: 44 });
  function laid(ui) {
    const unit = (ui.W - 24) / 24;
    let at = 0;
    return pieces.map((d) => {
      const wide = 24 / d, row = Math.floor(at / 24);
      const box = { x: 12 + (at % 24) * unit, y: 34 + row * 52, w: wide * unit, h: 44, d };
      at += wide;
      return box;
    });
  }
  const within = (b, at) => at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y - 3 && at.y <= b.y + b.h + 3;

  function built(ui) {
    const sum = F.total(pieces);
    ui.out.set("a", pieces.length ? pieces.map((d) => `1/${d}`).join(" + ") : "nothing yet");
    ui.out.set("c", pieces.length ? `${sum}/24${F.alsoSimplest(sum, 24)}` : "0");
    if (F.targets[target].done(pieces)) {
      ui.say(`Done: ${F.targets[target].ask} Press Next target, or find another way.`);
      ui.done();
    } else ui.say(`Target ${target + 1} of ${F.targets.length}: ${F.targets[target].ask}`);
  }
  // A piece may not run past the end of a whole, as a real one could not be split
  function lay(ui, d) {
    const sum = F.total(pieces);
    if (sum + 24 / d > 48) return ui.say("Both wholes are full. Take a piece away.");
    if (Math.floor(sum / 24) !== Math.floor((sum + 24 / d - 1) / 24)) return ui.say(`A 1/${d} piece is too long for the ${24 - (sum % 24)}/24 left in this whole. Try a smaller one.`);
    pieces.push(d);
    built(ui);
  }
  function lift(ui, i) {
    // Later pieces slide back; any that would then straddle the two wholes is taken off with it
    const rest = pieces.slice(0, i), after = pieces.slice(i + 1);
    for (const d of after) {
      const sum = F.total(rest);
      if (Math.floor(sum / 24) === Math.floor((sum + 24 / d - 1) / 24)) rest.push(d);
    }
    pieces = rest;
    built(ui);
  }

  function drawBuild(ui, g) {
    g.fillStyle = Chalk.board;
    g.fillRect(0, 0, ui.W, ui.H);
    const colors = { 2: Chalk.pink, 3: Chalk.blue, 4: Chalk.yellow, 6: Chalk.green, 8: Chalk.dim, 12: Chalk.chalk };
    const block = (b, d) => {
      g.fillStyle = colors[d];
      g.fillRect(b.x, b.y, b.w, b.h);
      g.strokeStyle = Chalk.chalk;
      g.lineWidth = 1.5;
      g.strokeRect(b.x, b.y, b.w, b.h);
      text(g, `1/${d}`, b.x + b.w / 2, b.y + b.h / 2 + 5, SimKit.on(colors[d]), b.w < 34 ? 11 : 14);
    };
    g.setLineDash([4, 5]);
    g.strokeStyle = Chalk.dim;
    g.lineWidth = 1.5;
    g.strokeRect(12, 34, ui.W - 24, 44);
    g.strokeRect(12, 86, ui.W - 24, 44);
    g.setLineDash([]);
    text(g, "one whole", 12, 24, Chalk.dim, 12, "left");
    for (const b of laid(ui)) block(b, b.d);
    text(g, "Tap a size to lay it. Tap a laid piece to take it off.", ui.W / 2, 148, Chalk.dim, 11);
    F.SIZES.forEach((d, i) => block(tile(ui, i), d));
  }

  function words(ui) {
    const L = F.add(n1, d1, n2, d2);
    const result = ui.step === 0 ? `${n1} of ${d1} equal parts`
      : !shown ? "guess first"
      : mode === "compare" ? `${n1}/${d1} ${F.compare(n1, d1, n2, d2)} ${n2}/${d2}` + (F.compare(n1, d1, n2, d2) === "=" ? " (equivalent)" : "")
      : mode === "add" ? `${L.first}/${L.parts} + ${L.second}/${L.parts} = ${L.sum}/${L.parts}${F.alsoSimplest(L.sum, L.parts)}`
      : `${n1}/${d1} × ${n2}/${d2} = ${n1 * n2}/${d1 * d2}${F.alsoSimplest(n1 * n2, d1 * d2)}`;
    ui.out.set("a", `${n1}/${d1}`);
    if (ui.step) ui.out.set("b", `${n2}/${d2}`);
    ui.out.set("c", result);
  }

  function changed(ui) {
    if (ui.step === 1) shown = false;
    words(ui);
    if (ui.step === 0) {
      ui.say(n1 === d1 ? `All ${d1} parts: the whole thing.` : `${n1} of ${d1} equal parts. ${d1 - n1} left empty.`);
      if (n1 > 1 && d1 >= 4) ui.done();
    } else if (ui.step === 2 && F.add(n1, d1, n2, d2).sum > F.lcm(d1, d2)) {
      ui.say("Past one whole: the rest goes on into a second one.");
      ui.done();
    } else if (ui.step === 3) {
      ui.say("Yellow is the answer: the boxes that are in both.");
      ui.done();
    }
  }

  // Where each whole sits, for drawing and for a finger
  function wholes(ui) {
    const x = 12, w = ui.W - 24;
    if (ui.step === 0) return [{ x, y: 60, w, h: 110, of: 1 }];
    if (mode === "compare") return [{ x, y: 34, w, h: 88, of: 1 }, { x, y: 152, w, h: 88, of: 2 }];
    if (mode === "add") return [{ x, y: 28, w, h: 52, of: 1 }, { x, y: 108, w, h: 52, of: 2 }];
    return [];
  }

  // The piece under a point, as the number of pieces up to and with it
  function piece(box, d, at) {
    if (!pizza) return Math.max(1, Math.min(d, Math.ceil(((at.x - box.x) / box.w) * d)));
    const turn = Math.atan2(at.y - (box.y + box.h / 2), at.x - (box.x + box.w / 2)) + Math.PI / 2;
    return Math.max(1, Math.min(d, Math.ceil((((turn + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * d)));
  }
  const under = (ui, at) => wholes(ui).find((b) => at.x >= b.x - 4 && at.x <= b.x + b.w + 4 && at.y >= b.y - 6 && at.y <= b.y + b.h + 6);
  let holding = null;

  function shade(ui, box, at, first) {
    const [n, d] = box.of === 1 ? [n1, d1] : [n2, d2];
    let to = piece(box, d, at);
    // A tap on the last shaded piece takes it back
    if (first && to === n) to -= 1;
    if (to === n) return;
    if (box.of === 1) n1 = to; else n2 = to;
    ui.rebuild();
    changed(ui);
  }

  // One whole cut into d parts, the first n filled. color may be a function of the part, for two-color sums
  function whole(g, box, n, d, color) {
    const { x, y, w, h } = box, size = Math.min(w, h), cx = x + w / 2, cy = y + h / 2;
    const part = pizza ? (Math.PI * size) / d : w / d;
    g.strokeStyle = Chalk.chalk;
    g.lineWidth = Math.max(0.5, Math.min(2, part * 0.08));
    for (let i = 0; i < d; i++) {
      g.fillStyle = i >= n ? Chalk.board : typeof color === "function" ? color(i) : color;
      g.beginPath();
      if (!pizza) g.rect(x + (i * w) / d, y, w / d, h);
      else {
        if (d > 1) g.moveTo(cx, cy);
        g.arc(cx, cy, size / 2, -Math.PI / 2 + (2 * Math.PI * i) / d, -Math.PI / 2 + (2 * Math.PI * (i + 1)) / d);
        g.closePath();
      }
      g.fill();
      g.stroke();
    }
    g.lineWidth = 2;
    g.beginPath();
    if (pizza) g.arc(cx, cy, size / 2, 0, 7); else g.rect(x, y, w, h);
    g.stroke();
  }

  SimSteps({
    about: "Bars cut into equal parts, some shaded. Tap a part to shade up to it. With the keyboard, the left and right arrows shade one part fewer or more; on the building step, keys 1 to 6 lay a piece and Backspace takes one off.",
    start: opens ? 5 : 0,
    steps: [
      { task: "Tap the bar to shade it. Then cut it into more parts. Do the parts get bigger or smaller?" },
      { task: "Two fractions. Guess which is bigger, then press Show." },
      { task: "Add them. Can you make the total go past one whole?" },
      { task: "One fraction of another. Count the boxes that are in both." },
      { task: "Build each target out of pieces. There is often more than one way.", name: "Build" },
      { task: "Everything together. Switch between compare, add, and multiply, as bars or pizzas.", name: "Everything", all: true },
    ],
    view: (ui, css) => (css < 600 ? [340, 262] : [640, 262]),
    reset(ui) {
      if (ui.step === BUILD) {
        // What is laid stays until it is cleared
        ui.out = SimKit.readouts(ui.readouts, { a: "Laid", c: "Altogether" });
        built(ui);
        return;
      }
      if (ui.step === 0) [n1, d1] = [1, 2];
      if (ui.step < 5) pizza = false;
      mode = ["compare", "compare", "add", "multiply", "compare", opens ?? mode][ui.step];
      shown = ui.step !== 1;
      ui.out = SimKit.readouts(ui.readouts, ui.step ? { a: "Pink", b: "Blue", c: "Result" } : { a: "Pink", c: "That is" });
      words(ui);
      ui.say(ui.step === 0 ? "One whole, in 2 equal parts." : ui.step === 1 ? "Which is bigger? Decide before you look." : "Tap a bar, or slide, to change a fraction.");
    },
    controls(ui) {
      if (ui.step === BUILD) {
        ui.button("Take one off", () => { if (pieces.length) lift(ui, pieces.length - 1); }, { key: "off" });
        ui.button("Next target", () => { target = (target + 1) % F.targets.length; pieces = []; built(ui); }, { key: "next" });
        ui.button("Clear", () => { pieces = []; built(ui); }, { key: "clear" });
        return;
      }
      if (ui.step === 1) ui.button("Show", () => {
        shown = true;
        words(ui);
        ui.say(`${n1}/${d1} ${F.compare(n1, d1, n2, d2)} ${n2}/${d2}. Change one and guess again.`);
        ui.done();
      }, { key: "show" }).classList.add("primary");
      if (ui.has(5)) for (const [key, label] of [["compare", "Compare"], ["add", "Add"], ["multiply", "Multiply"]]) {
        ui.button(label, () => { mode = key; ui.rebuild(); words(ui); }, { on: mode === key, key });
      }
      const slider = (label, min, value, set) => SimKit.slider(ui.controls, { label, min, max: 12, step: 1, value, digits: 0, onChange: (v) => {
        set(v);
        // A fraction here is at most one whole
        n1 = Math.min(n1, d1);
        n2 = Math.min(n2, d2);
        ui.rebuild();
        changed(ui);
        [...ui.controls.querySelectorAll("input")].find((i) => i.parentElement.textContent.startsWith(label))?.focus();
      } });
      slider("Pink: parts taken", 0, n1, (v) => { n1 = v; });
      slider("Pink: equal parts", 1, d1, (v) => { d1 = v; });
      if (ui.has(1)) {
        slider("Blue: parts taken", 0, n2, (v) => { n2 = v; });
        slider("Blue: equal parts", 1, d2, (v) => { d2 = v; });
      }
      if (ui.has(5)) SimKit.checkbox(ui.controls, { label: "Draw pizzas instead of bars", checked: pizza, onChange: (on) => { pizza = on; } });
    },
    tick() {},
    hit: (ui, at) => (ui.step === BUILD ? laid(ui).some((b) => within(b, at)) || F.SIZES.some((_, i) => within(tile(ui, i), at)) : Boolean(under(ui, at))),
    down(ui, at) {
      if (ui.step === BUILD) {
        const size = F.SIZES.findIndex((_, i) => within(tile(ui, i), at)), piece = laid(ui).findIndex((b) => within(b, at));
        if (size >= 0) lay(ui, F.SIZES[size]);
        else if (piece >= 0) lift(ui, piece);
        return;
      }
      holding = under(ui, at);
      shade(ui, holding, at, true);
    },
    move(ui, at) {
      if (holding) shade(ui, holding, at, false);
    },
    up() {
      holding = null;
    },
    key(ui, key) {
      if (ui.step === BUILD) {
        const i = Number(key) - 1;
        if (i >= 0 && i < F.SIZES.length) lay(ui, F.SIZES[i]);
        else if (key === "Backspace" && pieces.length) lift(ui, pieces.length - 1);
        else return false;
        return true;
      }
      if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
      n1 = Math.max(0, Math.min(d1, n1 + (key === "ArrowLeft" ? -1 : 1)));
      ui.rebuild();
      changed(ui);
      return true;
    },
    draw(ui, g) {
      if (ui.step === BUILD) return drawBuild(ui, g);
      const { W, H } = ui;
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, W, H);
      const boxes = wholes(ui);
      if (ui.step === 0) {
        whole(g, boxes[0], n1, d1, Chalk.pink);
        text(g, `${n1}/${d1}`, W / 2, 40, Chalk.chalk, 22);
        text(g, `each part is 1/${d1} of the whole`, W / 2, 200, Chalk.dim, 13);
        return;
      }
      if (mode === "compare") {
        whole(g, boxes[0], n1, d1, Chalk.pink);
        whole(g, boxes[1], n2, d2, Chalk.blue);
        text(g, `${n1}/${d1}`, 12, 24, Chalk.chalk, 16, "left");
        text(g, `${n2}/${d2}`, 12, 143, Chalk.chalk, 16, "left");
        return;
      }
      if (mode === "add") {
        const L = F.add(n1, d1, n2, d2);
        whole(g, boxes[0], n1, d1, Chalk.pink);
        whole(g, boxes[1], n2, d2, Chalk.blue);
        text(g, `${n1}/${d1} = ${L.first}/${L.parts}`, 12, 20, Chalk.chalk, 14, "left");
        text(g, `${n2}/${d2} = ${L.second}/${L.parts}`, 12, 100, Chalk.chalk, 14, "left");
        text(g, `Together: ${L.sum}/${L.parts}`, 12, 186, Chalk.chalk, 14, "left");
        // The sum can pass one whole, so up to two wholes sit side by side
        const count = L.sum > L.parts ? 2 : 1, gap = 12, wide = (W - 24 - gap * (count - 1)) / count;
        for (let k = 0; k < count; k++) {
          whole(g, { x: 12 + k * (wide + gap), y: 194, w: wide, h: 56 }, Math.max(0, Math.min(L.parts, L.sum - k * L.parts)), L.parts, (i) => (k * L.parts + i < L.first ? Chalk.pink : Chalk.blue));
        }
        return;
      }
      // Multiply: a square cut d2 ways across (blue) and d1 ways down (pink)
      const side = 200, sx = (W - side) / 2, sy = 32;
      text(g, `${n1}/${d1} of ${n2}/${d2}`, W / 2, 20, Chalk.chalk, 16);
      for (let r = 0; r < d1; r++) for (let c = 0; c < d2; c++) {
        const pink = r < n1, blue = c < n2;
        g.fillStyle = pink && blue ? Chalk.yellow : pink ? Chalk.pink : blue ? Chalk.blue : Chalk.board;
        g.strokeStyle = Chalk.chalk;
        g.lineWidth = 1;
        g.fillRect(sx + (c * side) / d2, sy + (r * side) / d1, side / d2, side / d1);
        g.strokeRect(sx + (c * side) / d2, sy + (r * side) / d1, side / d2, side / d1);
      }
      text(g, "Yellow: in both.", W / 2, sy + side + 20, Chalk.dim, 13);
    },
  });
})();
