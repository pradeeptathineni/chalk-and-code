// Shapes on the canvas: drag a circle and a rectangle and watch the numbers in the code change with them.

(() => {
  const M = ShapesModel;
  const { text } = Draw;
  let c, r, circleFirst, held = null, grab = { x: 0, y: 0 }, pointer = null;
  const K = 0.8, OX = 10, OY = 20;
  const sx = (x) => OX + x * K, sy = (y) => OY + y * K;
  const toCanvas = (p) => ({ x: (p.x - OX) / K, y: (p.y - OY) / K });
  const top = (x, y) => {
    const order = circleFirst ? ["rect", "circle"] : ["circle", "rect"];
    return order.find((id) => (id === "circle" ? M.inCircle(c, x, y) : M.inRect(r, x, y)));
  };

  function moveTo(ui, id, x, y) {
    if (id === "circle") {
      c.x = M.clamp(x, 0, M.W); c.y = M.clamp(y, 0, M.H);
      ui.say(`circle(${c.x}, ${c.y}, ${c.d}): the first two numbers are its middle, ${c.x} from the left and ${c.y} down.`);
      if (ui.step === 0 && c.y > 150) ui.done();
    } else {
      r.x = M.clamp(x, 0, M.W - 20); r.y = M.clamp(y, 0, M.H - 10);
      ui.say(`rect(${r.x}, ${r.y}, ${r.w}, ${r.h}): the first two numbers are its top left corner.`);
      if (ui.step === 1) ui.done();
    }
  }

  SimSteps({
    about: "A canvas 400 wide and 300 high with a yellow circle and a blue rectangle, and the code that draws them.",
    steps: [
      { task: "Drag the circle downward. Does y get bigger or smaller?" },
      { task: "Drag the rectangle, and change its size. Which point of it do the first two numbers name?" },
      { task: "Put the shapes on top of each other. Then swap the two lines. What is in front now?" },
      { task: "Everything together. Tap the canvas to read a point. Where is 0, 0?", name: "Everything", all: true },
    ],
    view: () => [340, 404],
    reset(ui) {
      c = { x: 200, y: 100, d: 80 };
      r = { x: 50, y: 200, w: 300, h: 40 };
      circleFirst = true; held = null; pointer = null;
      ui.say("Drag a shape, or use the arrow keys for the circle.");
    },
    controls(ui) {
      if (ui.has(1)) {
        SimKit.slider(ui.controls, { label: "Rectangle width", min: 20, max: 400, step: 5, value: r.w, digits: 0, onChange: (v) => { r.w = v; moveTo(ui, "rect", r.x, r.y); } });
        SimKit.slider(ui.controls, { label: "Rectangle height", min: 10, max: 300, step: 5, value: r.h, digits: 0, onChange: (v) => { r.h = v; moveTo(ui, "rect", r.x, r.y); } });
        SimKit.slider(ui.controls, { label: "Circle diameter", min: 10, max: 200, step: 5, value: c.d, digits: 0, onChange: (v) => { c.d = v; moveTo(ui, "circle", c.x, c.y); } });
      }
      if (ui.has(2)) ui.button("Swap the order of the lines", () => { circleFirst = !circleFirst; ui.say(`The ${circleFirst ? "rectangle" : "circle"} is drawn last now, so it covers the other.`); ui.rebuild(); if (ui.step === 2) ui.done(); }, { key: "swap" });
    },
    hit: (ui, p) => { const q = toCanvas(p); return Boolean(top(q.x, q.y)); },
    down(ui, p) {
      const q = toCanvas(p);
      held = top(q.x, q.y);
      const s = held === "circle" ? c : r;
      grab = { x: q.x - s.x, y: q.y - s.y };
      pointer = { x: M.clamp(q.x, 0, M.W), y: M.clamp(q.y, 0, M.H) };
    },
    move(ui, p) { const q = toCanvas(p); if (held) { pointer = { x: M.clamp(q.x, 0, M.W), y: M.clamp(q.y, 0, M.H) }; moveTo(ui, held, q.x - grab.x, q.y - grab.y); } },
    up() { held = null; },
    key(ui, key) {
      const by = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[key];
      if (!by) return false;
      moveTo(ui, "circle", c.x + by[0], c.y + by[1]);
      return true;
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.save();
      g.beginPath(); g.rect(OX, OY, M.W * K, M.H * K); g.clip();
      g.fillStyle = "rgb(220,220,220)";
      g.fillRect(OX, OY, M.W * K, M.H * K);
      const circle = () => { g.fillStyle = "rgb(255,204,0)"; g.beginPath(); g.arc(sx(c.x), sy(c.y), (c.d / 2) * K, 0, 7); g.fill(); };
      const rect = () => { g.fillStyle = "rgb(40,110,200)"; g.fillRect(sx(r.x), sy(r.y), r.w * K, r.h * K); };
      (circleFirst ? [circle, rect] : [rect, circle]).forEach((f) => f());
      g.restore();
      text(g, "0, 0", OX, 14, Chalk.dim, 11, "left");
      text(g, "x → 400", OX + M.W * K, 14, Chalk.dim, 11, "right");
      text(g, "y ↓ 300", OX, OY + M.H * K + 16, Chalk.dim, 11, "left");
      if (ui.has(3) && pointer) text(g, `mouseX ${pointer.x}, mouseY ${pointer.y}`, OX + M.W * K, OY + M.H * K + 16, Chalk.yellow, 12, "right");
      M.code(c, r, circleFirst).forEach((line, i) => text(g, line, 16, 300 + i * 24, line.startsWith("fill") ? Chalk.dim : Chalk.chalk, 15, "left"));
    },
  });
})();
