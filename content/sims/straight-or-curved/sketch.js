// Straight or curved: three kinds of growth side by side.
//
//     add the same amount each step      y = 3x      the steps are equal        a straight line
//     square the input                   y = x²      the steps grow steadily     a curve
//     double each step                   y = 2^x     each step is as big as everything so far
// A table tells them apart before any graph is drawn: look at how much y changes from one row to the next.

const RULES = {
  add: { label: "Add 3 each step", name: "y = 3x", f: (x) => 3 * x, color: () => Chalk.blue },
  square: { label: "Square it", name: "y = x²", f: (x) => x * x, color: () => Chalk.green },
  double: { label: "Double each step", name: "y = 2ˣ", f: (x) => 2 ** x, color: () => Chalk.pink },
};
const shown = { add: true, square: true, double: false };
let upTo, readouts, guess;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 400).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Tick the rules to compare. Read the steps between rows in the table: equal steps make a straight line.";
    const controls = document.getElementById("controls");
    for (const [key, rule] of Object.entries(RULES)) SimKit.checkbox(controls, { label: `${rule.label} (${rule.name})`, checked: shown[key], onChange: (on) => { shown[key] = on; refresh(); } });
    upTo = SimKit.slider(controls, { label: "Show x from 0 up to", min: 1, max: 10, step: 1, value: 2, digits: 0, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Largest so far", b: "Steps are equal for" });
    const next = () => { const k = ["double", "square", "add"].find((n) => shown[n]) || "double"; return { rule: RULES[k], x: upTo.value() + 1 }; };
    guess = SimGuess({
      parent: document.getElementById("say"),
      truth: () => next().rule.f(next().x),
      answer: () => `${next().rule.f(next().x)}. Move the slider to ${next().x} to see that row`,
      question: () => `${next().rule.name} ${next().x}`,
      change: () => { const n = next(); document.getElementById("say").textContent = guess.covered() ? `What will ${n.rule.name} be at x = ${n.x}?` : ""; },
    });
    refresh();
  };

  function refresh() {
    if (!guess) return;
    guess.sync();
    const k = ["double", "square", "add"].find((n) => shown[n]) || "double";
    document.getElementById("say").textContent = guess.covered() ? `What will ${RULES[k].name} be at x = ${upTo.value() + 1}?` : "";
    const x = upTo.value(), on = Object.keys(RULES).filter((k) => shown[k]);
    const top = on.sort((a, b) => RULES[b].f(x) - RULES[a].f(x))[0];
    readouts.set("a", top ? `${RULES[top].name}, with ${RULES[top].f(x)} at x = ${x}` : "tick a rule");
    readouts.set("b", shown.add ? "y = 3x only: always 3" : "none of the rules shown");
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 0.72 : 1.8);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const n = upTo.value(), on = Object.keys(RULES).filter((k) => shown[k]);
    const narrow = p.width < 600;
    // The graph on the left (or on top), the table of values and steps beside it
    const g = narrow ? { x: 40, y: 14, w: p.width - 54, h: p.height * 0.46 } : { x: 44, y: 16, w: p.width * 0.5 - 50, h: p.height - 50 };
    const t = narrow ? { x: 10, y: g.y + g.h + 40, w: p.width - 20 } : { x: p.width * 0.54, y: 16, w: p.width * 0.44 };
    const high = Math.max(10, ...on.map((k) => RULES[k].f(n)));
    const X = (x) => g.x + (x / n) * g.w, Y = (y) => g.y + g.h - (y / high) * g.h;
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.line(g.x, g.y, g.x, g.y + g.h); p.line(g.x, g.y + g.h, g.x + g.w, g.y + g.h);
    p.textSize(11); p.noStroke(); p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.TOP); for (let x = 0; x <= n; x++) p.text(`${x}`, X(x), g.y + g.h + 4);
    p.textAlign(p.RIGHT, p.CENTER); p.text(`${high}`, g.x - 5, g.y + 4); p.text("0", g.x - 5, g.y + g.h);
    p.textAlign(p.RIGHT, p.TOP); p.text("x", g.x + g.w, g.y + g.h + 18);
    for (const key of on) {
      const rule = RULES[key];
      p.noFill(); p.stroke(rule.color()); p.strokeWeight(2);
      p.beginShape(); for (let x = 0; x <= n; x += 0.1) p.vertex(X(x), Y(rule.f(x))); p.endShape();
      p.noStroke(); p.fill(rule.color());
      for (let x = 0; x <= n; x++) p.circle(X(x), Y(rule.f(x)), 7);
    }
    // Table: x, then for each rule its value and the step from the row above
    const rowH = Math.min(22, (p.height - t.y - 8) / (n + 2)), colW = t.w / (1 + Math.max(on.length, 1));
    p.textSize(Math.min(13, rowH * 0.62)); p.textAlign(p.CENTER, p.CENTER);
    p.fill(Chalk.dim); p.text("x", t.x + colW / 2, t.y + rowH / 2);
    on.forEach((key, i) => { p.fill(RULES[key].color()); p.text(`${RULES[key].name}   (step)`, t.x + colW * (i + 1.5), t.y + rowH / 2); });
    for (let x = 0; x <= n; x++) {
      const y = t.y + rowH * (x + 1.5);
      p.fill(Chalk.chalk); p.text(`${x}`, t.x + colW / 2, y);
      on.forEach((key, i) => {
        const f = RULES[key].f;
        p.fill(Chalk.chalk); p.text(`${f(x)}`, t.x + colW * (i + 1.32), y);
        if (x > 0) { p.fill(Chalk.dim); p.text(`+${f(x) - f(x - 1)}`, t.x + colW * (i + 1.78), y); }
      });
    }
  };
});
