// Park planner: the math course's final project.
//
// Plan   Put lawns, paths, a pond, and more on a plot drawn to scale. One square stands for 1, 2, or 5 meters.
// Price  Every part is priced by its real area, its edge, or its count, and added into a bill against a budget.
// Test   Draw a walking route, time some walkers over known distances, fit a line through the points,
//        and use it to predict how long the route takes. Then walk it and see how close the prediction was.
//
// All the arithmetic is in model.js; this file draws the plot and listens to the controls.
// Open with ?step=price or ?step=test to start on another step (one park is kept for all three, so the step is not a mode), and ?seed=7 to repeat the same walkers.

const M = ParkModel;
const query = new URLSearchParams(location.search);
const MODES = { plan: "1. Plan", price: "2. Price", test: "3. Test" };
const HINTS = {
  plan: "Add parts, then drag one to move it or drag its yellow corner to resize it. The buttons do the same from a keyboard.",
  price: "Each part is priced by its real size. Change the plan or the scale and watch the bill follow.",
  test: "Tap corners of squares to draw a walking route. Time some walkers, set your line, predict, then walk the route.",
};
const SCALES = [1, 2, 5];

const state = {
  mode: MODES[query.get("step") ?? query.get("mode")] ? (query.get("step") ?? query.get("mode")) : "plan",
  scale: 2,
  fenced: false,
  budget: 20000,
  items: [
    { kind: "lawn", x: 2, y: 2, w: 8, h: 6 },
    { kind: "path", x: 2, y: 9, w: 12, h: 1 },
    { kind: "pond", x: 18, y: 5, r: 2 },
    { kind: "play", x: 16, y: 11, w: 4, h: 3 },
    { kind: "tree", x: 3, y: 3 },
    { kind: "tree", x: 8, y: 6 },
    { kind: "tree", x: 12, y: 12 },
    { kind: "bench", x: 11, y: 8 },
  ],
  chosen: null,
  blocked: false,
  route: [],
  walks: [],
  slope: 1,
  showBest: false,
  walked: 0, // 0 to 1 along the route
  walking: false,
  measured: null,
};
state.chosen = state.items[0];

const rnd = M.random(Number(query.get("seed")) || Date.now());
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const tidy = (n, digits = 1) => (Math.abs(n - Math.round(n)) < 0.05 ? `${Math.round(n)}` : n.toFixed(digits));
const el = (id) => document.getElementById(id);

new p5((p) => {
  let stage, readouts, cell, pad, plotBottom, chart;
  const modeButtons = {}, editButtons = {};
  let scaleSlider, slopeSlider, drag = null;

  // ---------- what the numbers say ----------

  const routeMeters = () => M.routeLength(state.route, state.scale);
  const prediction = () => routeMeters() * state.slope;

  function say(text) { el("say").textContent = text; }

  function describe(item) {
    const kind = M.KINDS[item.kind], s = state.scale;
    if (kind.shape === "rect") return `${kind.label}, ${item.w * s} m by ${item.h * s} m`;
    if (kind.shape === "circle") return `${kind.label}, radius ${item.r * s} m`;
    return kind.label;
  }

  // Everything outside the canvas that depends on the plan
  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === state.mode ? "primary" : "";
    for (const key of Object.keys(MODES)) el(key).hidden = key !== state.mode;
    el("hint").textContent = HINTS[state.mode];

    const item = state.chosen, spot = item && M.shapeOf(item) === "spot";
    for (const key in editButtons) editButtons[key].disabled = !item || (spot && /wide|narrow|tall|short/.test(key));
    editButtons.next.disabled = !state.items.length;

    const { rows, total } = M.bill(state.items, state.scale, state.fenced);
    const s = state.scale;
    readouts.set("scale", `1 square = ${s} m`);
    readouts.set("plot", `${M.COLS * s} m by ${M.ROWS * s} m`);
    if (state.mode === "test") {
      readouts.set("a", state.route.length > 1 ? `${tidy(routeMeters())} m` : "not drawn yet");
      const timed = state.walks.length > 0, drawn = state.route.length > 1, margin = M.giveOrTake(state.walks, state.slope, prediction());
      readouts.set("plot", timed ? `${tidy(100 * M.missShare(state.walks, state.slope))} s in every 100 s` : "time some walkers first");
      readouts.set("b", drawn ? `${tidy(prediction())} s${timed ? `, give or take ${tidy(margin)} s` : ""}` : "–");
      readouts.set("c", state.measured === null ? "–" : `${tidy(state.measured)} s`);
      const off = state.measured === null ? 0 : Math.abs(state.measured - prediction());
      readouts.set("d", state.measured === null ? "–" : `${tidy(off)} s${timed ? (off <= margin ? ", inside your give or take" : ", outside your give or take") : ""}`);
    } else {
      readouts.set("a", item ? describe(item) : "nothing");
      readouts.set("b", item && !spot ? `${tidy(M.area(item, s))} m²` : "–");
      readouts.set("c", item && !spot ? `${tidy(M.edge(item, s))} m` : "–");
      readouts.set("d", item ? money(M.lines(item, s).reduce((sum, line) => sum + line.cost, 0)) : "–");
    }
    const names = state.mode === "test"
      ? ["Route length", "Your prediction", "Measured", "Off by"]
      : ["Chosen", "Area", "Distance around", "Cost"];
    ["a", "b", "c", "d"].forEach((key, i) => readouts.name(key, names[i]));
    readouts.name("plot", state.mode === "test" ? "Typical miss" : "Plot");
    if (state.mode !== "test") readouts.set("plot", `${M.COLS * s} m by ${M.ROWS * s} m`);

    const body = el("bill");
    body.replaceChildren();
    for (const row of rows) {
      const tr = document.createElement("tr");
      const cells = [row.label, `${row.unit === "each" ? row.amount : tidy(row.amount)} ${row.unit === "each" ? "" : row.unit}`.trim(),
        `${money(row.price)}${row.unit === "each" ? "" : ` per ${row.unit}`}`, money(row.cost)];
      cells.forEach((text, i) => {
        const td = document.createElement(i ? "td" : "th");
        if (!i) td.scope = "row";
        td.textContent = text;
        tr.append(td);
      });
      body.append(tr);
    }
    const left = state.budget - total;
    el("total").textContent = money(total);
    el("left-label").textContent = left < 0 ? "Over the budget by" : "Left in the budget";
    el("left").textContent = money(Math.abs(left));
    el("left").className = left < 0 ? "over" : "";

    size();
    p.redraw();
  }

  // ---------- changing the plan ----------

  function attempt(change, why) {
    const item = state.chosen;
    if (!item) return false;
    const next = { ...item, ...change };
    if (!M.allowed(state.items.filter((other) => other !== item), next)) {
      state.blocked = true;
      say(why ?? (M.inside(next) ? "No room there: two parts can't share the same ground." : "That would leave the plot."));
      return false;
    }
    Object.assign(item, change);
    state.blocked = false;
    say("");
    return true;
  }

  function add(kind) {
    const item = M.place(state.items, kind);
    if (!item) return say("The plot is full. Remove or shrink something first.");
    state.items.push(item);
    state.chosen = item;
    say(`${M.KINDS[kind].label} added. Move it where you want it.`);
    refresh();
  }

  function nudge(dx, dy) { attempt({ x: state.chosen.x + dx, y: state.chosen.y + dy }); refresh(); }

  function stretch(dw, dh) {
    const item = state.chosen;
    if (!item) return;
    if (M.shapeOf(item) === "circle") attempt({ r: item.r + (dw || dh) });
    else attempt({ w: item.w + dw, h: item.h + dh });
    refresh();
  }

  function clearWalk() { state.walked = 0; state.walking = false; state.measured = null; }

  // ---------- setup ----------

  p.setup = () => {
    stage = el("stage");
    const canvas = p.createCanvas(600, 400).parent(stage).elt;
    canvas.setAttribute("role", "img");
    if (SimKit.keepWords) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();

    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(el("modes"), { label, onClick: () => { state.mode = key; say(""); refresh(); } });
    }
    readouts = SimKit.readouts(el("readouts"), { scale: "Scale", plot: "Plot", a: "Chosen", b: "Area", c: "Distance around", d: "Cost" });
    // The four middle readouts change their names with the step
    const labels = [...el("readouts").children];
    readouts.name = (key, text) => { labels[["scale", "plot", "a", "b", "c", "d"].indexOf(key)].firstChild.textContent = `${text}: `; };

    for (const [kind, { label }] of Object.entries(M.KINDS)) SimKit.button(el("add"), { label, onClick: () => add(kind) });

    const edit = el("edit");
    editButtons.next = SimKit.button(edit, { label: "Choose the next part", onClick: () => {
      const i = state.items.indexOf(state.chosen);
      state.chosen = state.items[(i + 1) % state.items.length];
      state.blocked = false;
      say(`Chosen: ${describe(state.chosen)}.`);
      refresh();
    } });
    editButtons.left = SimKit.button(edit, { label: "← Left", onClick: () => nudge(-1, 0) });
    editButtons.right = SimKit.button(edit, { label: "Right →", onClick: () => nudge(1, 0) });
    editButtons.up = SimKit.button(edit, { label: "↑ Up", onClick: () => nudge(0, -1) });
    editButtons.down = SimKit.button(edit, { label: "↓ Down", onClick: () => nudge(0, 1) });
    editButtons.wider = SimKit.button(edit, { label: "Wider", onClick: () => stretch(1, 0) });
    editButtons.narrower = SimKit.button(edit, { label: "Narrower", onClick: () => stretch(-1, 0) });
    editButtons.taller = SimKit.button(edit, { label: "Taller", onClick: () => stretch(0, 1) });
    editButtons.shorter = SimKit.button(edit, { label: "Shorter", onClick: () => stretch(0, -1) });
    editButtons.remove = SimKit.button(edit, { label: "Remove", onClick: () => {
      state.items = state.items.filter((item) => item !== state.chosen);
      state.chosen = null;
      say("Removed.");
      refresh();
    } });

    const scaleText = (i) => `1 square = ${SCALES[i]} m`;
    scaleSlider = SimKit.slider(el("scale"), { label: "Scale", min: 0, max: 2, step: 1, value: 1, digits: 0, onChange: (i) => {
      state.scale = SCALES[i];
      clearWalk();
      scaleSlider.input.previousSibling.lastChild.textContent = scaleText(i);
      refresh();
    } });
    scaleSlider.input.previousSibling.lastChild.textContent = scaleText(1);
    scaleSlider.input.setAttribute("aria-valuetext", scaleText(1));
    scaleSlider.input.addEventListener("input", () => scaleSlider.input.setAttribute("aria-valuetext", scaleText(scaleSlider.value())));
    SimKit.checkbox(el("scale"), { label: "Fence around the whole plot", onChange: (on) => { state.fenced = on; refresh(); } });
    SimKit.button(el("add"), { label: "Clear the plot", onClick: () => { state.items = []; state.chosen = null; say("An empty plot. Add a part to begin."); refresh(); } });

    const budget = SimKit.slider(el("price-controls"), { label: "Budget", min: 10000, max: 150000, step: 5000, value: state.budget, digits: 0, onChange: (v) => {
      state.budget = v;
      budget.input.previousSibling.lastChild.textContent = money(v);
      refresh();
    } });
    budget.input.previousSibling.lastChild.textContent = money(state.budget);

    SimKit.button(el("route"), { label: "Route around the fence line", onClick: () => {
      state.route = [{ x: 0, y: 0 }, { x: M.COLS, y: 0 }, { x: M.COLS, y: M.ROWS }, { x: 0, y: M.ROWS }, { x: 0, y: 0 }];
      clearWalk();
      refresh();
    } });
    SimKit.button(el("route"), { label: "Undo the last point", onClick: () => { state.route.pop(); clearWalk(); refresh(); } });
    SimKit.button(el("route"), { label: "Clear the route", onClick: () => { state.route = []; clearWalk(); refresh(); } });

    SimKit.button(el("watch"), { label: "Time 5 walkers", primary: true, onClick: () => {
      for (let i = 0; i < 5; i++) {
        const x = 20 + Math.floor(rnd() * 19) * 10;
        state.walks.push({ x, y: M.timedWalk(x, rnd) });
      }
      if (state.walks.length > 60) state.walks.splice(0, state.walks.length - 60);
      say(`${state.walks.length} timed walks on the chart.`);
      refresh();
    } });
    SimKit.button(el("watch"), { label: "Walk the route", onClick: () => {
      if (state.route.length < 2) return say("Draw a route first: tap two or more corners on the plot.");
      state.measured = M.timedWalk(routeMeters(), rnd);
      state.walked = still ? 1 : 0;
      state.walking = !still;
      say(`The walk took ${tidy(state.measured)} seconds. You predicted ${tidy(prediction())}.`);
      refresh();
      if (state.walking) p.loop();
    } });
    SimKit.button(el("watch"), { label: "Clear the stopwatch data", onClick: () => { state.walks = []; clearWalk(); say(""); refresh(); } });

    slopeSlider = SimKit.slider(el("test-controls"), { label: "Your line: seconds for each meter", min: 0.3, max: 1.5, step: 0.01, value: state.slope, unit: "s", digits: 2, onChange: (v) => { state.slope = v; refresh(); } });
    SimKit.checkbox(el("test-controls"), { label: "Show the best-fit line", onChange: (on) => { state.showBest = on; refresh(); } });

    canvas.addEventListener("pointerdown", press);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", (e) => { corner(e); drag = null; });
    canvas.addEventListener("pointercancel", () => (drag = tap = null));
    // A finger that lands on a part moves the part, not the page
    canvas.addEventListener("touchstart", (e) => { if (state.mode !== "test" && grab(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("touchmove", (e) => drag && e.preventDefault(), { passive: false });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    keeping();
    refresh();
  };

  // ---------- keeping the park ----------
  // Inside a lesson the page around this frame can keep the park in the learner's notebook and hand it back next time.
  // The park goes as a few short values; the words that go with it are the bill and the test, for the notebook to show.

  function summary() {
    const s = state.scale, { rows, total } = M.bill(state.items, s, state.fenced);
    const lines = [`My park: ${M.COLS * s} m by ${M.ROWS * s} m, drawn at 1 square = ${s} m.`, ""];
    for (const row of rows) lines.push(`${row.label}: ${row.unit === "each" ? row.amount : `${tidy(row.amount)} ${row.unit}`}, ${money(row.cost)}`);
    lines.push(`Total: ${money(total)}. Budget: ${money(state.budget)}. ${total <= state.budget ? `${money(state.budget - total)} left` : `${money(total - state.budget)} over`}.`);
    if (state.route.length > 1) {
      lines.push("", `Walk: ${tidy(routeMeters())} m. My line: ${state.slope.toFixed(2)} seconds for each meter. Prediction: ${tidy(prediction())} s${state.walks.length ? `, give or take ${tidy(M.giveOrTake(state.walks, state.slope, prediction()))} s` : ""}.`);
      if (state.measured !== null) lines.push(`Measured: ${tidy(state.measured)} s. Off by ${tidy(Math.abs(state.measured - prediction()))} s.`);
    }
    return lines.join("\n");
  }

  function restore(kept) {
    const park = M.unpack(kept);
    if (!park.items.length) return;
    Object.assign(state, { items: park.items, route: park.route, chosen: park.items[0], walks: [] });
    clearWalk();
    // Through the controls, so each one shows what it holds
    const set = (input, value, event = "input") => { if (!input) return; if (input.type === "checkbox") input.checked = value; else input.value = value; input.dispatchEvent(new Event(event)); };
    set(scaleSlider.input, SCALES.indexOf(park.scale));
    set(el("scale").querySelector("input[type=checkbox]"), park.fenced, "change");
    set(el("price-controls").querySelector("input[type=range]"), park.budget);
    set(slopeSlider.input, park.slope);
    say("This is the park you kept. Carry on from here.");
    refresh();
  }

  function keeping() {
    if (window.parent === window) return;
    const send = (message) => window.parent.postMessage({ sim: "keep", name: "My park", ...message }, location.origin);
    el("keep").hidden = false;
    SimKit.button(el("keep"), { label: "Keep this park", primary: true, onClick: () => { say("Keeping your park…"); send({ text: summary(), state: M.pack(state) }); } });
    SimKit.button(el("keep"), { label: "Save a picture of the plan", onClick: () => {
      // A copy 800 wide at most, plot only, so the picture stays small
      const copy = document.createElement("canvas"), k = Math.min(1, 800 / p.canvas.width), tall = Math.min(p.canvas.height, (plotBottom + 8) * (p.canvas.width / p.width));
      copy.width = Math.round(p.canvas.width * k); copy.height = Math.round(tall * k);
      copy.getContext("2d").drawImage(p.canvas, 0, 0, p.canvas.width, tall, 0, 0, copy.width, copy.height);
      send({ picture: copy.toDataURL("image/png") });
      say("The picture is in your downloads.");
    } });
    window.addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
      if (e.data.sim === "restore") restore(e.data.state);
      if (e.data.sim === "kept") say(!e.data.ok ? "That didn't keep. Try again in a moment." : e.data.saved ? "Kept in your notebook. It opens here again next time, and in the next lesson." : "Sign in to keep your park in your notebook.");
    });
  }

  function size() {
    if (!stage) return;
    const w = Math.min(stage.clientWidth || 800, 960);
    pad = w < 500 ? 8 : 16;
    cell = (w - 2 * pad) / M.COLS;
    plotBottom = pad + cell * M.ROWS;
    const chartH = state.mode === "test" ? Math.max(250, Math.min(340, w * 0.42)) : 0;
    chart = { x: pad + 44, y: plotBottom + 100, w: w - 2 * pad - 54, h: chartH - 70 };
    const h = Math.round(plotBottom + 62 + chartH);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h, true);
  }
  p.windowResized = () => { size(); p.redraw(); };

  // ---------- pointer ----------

  // Where a press landed, in squares
  function at(e) {
    const rect = p.canvas.getBoundingClientRect();
    const k = p.width / rect.width;
    return { x: ((e.clientX - rect.left) * k - pad) / cell, y: ((e.clientY - rect.top) * k - pad) / cell };
  }

  const reach = () => Math.max(0.6, 16 / cell); // a finger-sized target, in squares

  function handle(item) {
    const shape = M.shapeOf(item);
    if (shape === "rect") return { x: item.x + item.w, y: item.y + item.h };
    if (shape === "circle") return { x: item.x + item.r, y: item.y };
    return null;
  }

  // What a press at this point would take hold of
  function grab(q) {
    const chosen = state.chosen, h = chosen && handle(chosen);
    if (h && Math.hypot(q.x - h.x, q.y - h.y) < reach()) return { item: chosen, resize: true };
    const hit = (item) => {
      const shape = M.shapeOf(item);
      if (shape === "circle") return Math.hypot(q.x - item.x, q.y - item.y) <= item.r;
      const [l, t, r, b] = M.box(item);
      return q.x >= l && q.x <= r && q.y >= t && q.y <= b;
    };
    const spots = state.items.filter((item) => M.shapeOf(item) === "spot");
    const ground = state.items.filter((item) => M.shapeOf(item) !== "spot");
    const item = [...spots].reverse().find(hit) ?? [...ground].reverse().find(hit);
    return item ? { item, dx: q.x - item.x, dy: q.y - item.y } : null;
  }

  let tap = null; // where a finger came down on the Test plot
  function corner(e) {
    const from = tap;
    tap = null;
    if (!from || state.mode !== "test" || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) return;
    const q = at(e), point = { x: Math.round(q.x), y: Math.round(q.y) };
    if (point.x < 0 || point.y < 0 || point.x > M.COLS || point.y > M.ROWS) return;
    const last = state.route[state.route.length - 1];
    if (last && last.x === point.x && last.y === point.y) return;
    state.route.push(point);
    clearWalk();
    refresh();
  }

  function press(e) {
    if (state.mode === "test") {
      tap = { x: e.clientX, y: e.clientY };
      return;
    }
    const q = at(e);
    drag = grab(q);
    state.chosen = drag ? drag.item : null;
    state.blocked = false;
    if (drag) { p.canvas.setPointerCapture(e.pointerId); say(`Chosen: ${describe(drag.item)}.`); }
    refresh();
  }

  function move(e) {
    if (!drag) return;
    const q = at(e), item = drag.item;
    let change;
    if (!drag.resize) change = { x: Math.round(q.x - drag.dx), y: Math.round(q.y - drag.dy) };
    else if (M.shapeOf(item) === "circle") change = { r: Math.max(1, Math.round(Math.hypot(q.x - item.x, q.y - item.y))) };
    else change = { w: Math.max(1, Math.round(q.x - item.x)), h: Math.max(1, Math.round(q.y - item.y)) };
    if (Object.keys(change).every((key) => change[key] === item[key])) return;
    attempt(change);
    refresh();
  }

  // ---------- drawing ----------

  const X = (squares) => pad + squares * cell;
  const Y = (squares) => pad + squares * cell;
  const COLORS = () => ({ lawn: Chalk.green, path: Chalk.dim, play: Chalk.yellow, flowers: Chalk.pink, pond: Chalk.blue, tree: Chalk.green, bench: Chalk.chalk });

  function drawItem(item) {
    const color = COLORS()[item.kind], shape = M.shapeOf(item), chosen = item === state.chosen && state.mode !== "test";
    p.stroke(chosen && state.blocked ? Chalk.pink : chosen ? Chalk.yellow : color);
    p.strokeWeight(chosen ? 3 : 1.5);
    p.fill(SimKit.fade(p, color, item.kind === "path" ? 110 : 80));
    if (shape === "rect") {
      p.rect(X(item.x), Y(item.y), item.w * cell, item.h * cell, 3);
      if (item.kind === "flowers") {
        p.noStroke(); p.fill(Chalk.pink);
        for (let i = 0.5; i < item.w; i++) for (let j = 0.5; j < item.h; j++) p.circle(X(item.x + i), Y(item.y + j), cell * 0.28);
      }
      if (item.kind === "play") {
        p.stroke(Chalk.yellow); p.strokeWeight(1);
        for (let i = 1; i < item.w + item.h; i++) {
          p.line(X(item.x + Math.max(0, i - item.h)), Y(item.y + Math.min(item.h, i)), X(item.x + Math.min(item.w, i)), Y(item.y + Math.max(0, i - item.w)));
        }
      }
    } else if (shape === "circle") {
      p.circle(X(item.x), Y(item.y), 2 * item.r * cell);
      // The radius, drawn in, because it is the number the area comes from
      p.stroke(Chalk.blue); p.strokeWeight(1.5);
      p.line(X(item.x), Y(item.y), X(item.x + item.r), Y(item.y));
    } else if (item.kind === "tree") {
      p.fill(SimKit.fade(p, Chalk.green, 200));
      p.circle(X(item.x + 0.5), Y(item.y + 0.5), cell * 0.86);
      p.noStroke(); p.fill(Chalk.board);
      p.circle(X(item.x + 0.5), Y(item.y + 0.5), cell * 0.2);
    } else {
      p.fill(SimKit.fade(p, Chalk.chalk, 200));
      p.rect(X(item.x + 0.08), Y(item.y + 0.32), cell * 0.84, cell * 0.36, 2);
    }
    if (shape !== "spot") {
      // Named only where the name fits inside the part
      const label = M.KINDS[item.kind].label;
      const [l, t, r, b] = M.box(item);
      p.textSize(12);
      const room = shape === "circle" ? item.r * cell * 1.5 : item.w * cell;
      if (p.textWidth(label) + 8 <= room && (b - t) * cell > p.textSize() * 1.25) {
        const [lx, ly] = [X((l + r) / 2), Y(shape === "circle" ? item.y + item.r * 0.5 : (t + b) / 2)];
        if (item.kind === "play") {
          // A plain patch, so the stripes don't run through the word
          p.noStroke(); p.fill(Chalk.board);
          p.rect(lx - p.textWidth(label) / 2 - 4, ly - p.textSize() * 0.7, p.textWidth(label) + 8, p.textSize() * 1.4, 3);
        }
        p.noStroke(); p.fill(Chalk.chalk); p.textAlign(p.CENTER, p.CENTER);
        p.text(label, lx, ly);
      }
    }
  }

  function drawPlot() {
    p.background(Chalk.board);
    p.stroke(Chalk.grid); p.strokeWeight(1);
    for (let i = 0; i <= M.COLS; i++) p.line(X(i), Y(0), X(i), Y(M.ROWS));
    for (let j = 0; j <= M.ROWS; j++) p.line(X(0), Y(j), X(M.COLS), Y(j));
    p.noFill();
    p.stroke(state.fenced ? Chalk.chalk : Chalk.dim); p.strokeWeight(state.fenced ? 3 : 1.5);
    if (state.fenced) p.drawingContext.setLineDash([2, 6]);
    p.rect(X(0), Y(0), M.COLS * cell, M.ROWS * cell);
    p.drawingContext.setLineDash([]);

    for (const item of state.items.filter((it) => M.shapeOf(it) !== "spot")) drawItem(item);
    for (const item of state.items.filter((it) => M.shapeOf(it) === "spot")) drawItem(item);

    const h = state.mode !== "test" && state.chosen && handle(state.chosen);
    if (h) {
      p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.yellow);
      p.square(X(h.x) - 6, Y(h.y) - 6, 12, 2);
    }

    // The scale bar: five squares and what they stand for
    const y = plotBottom + 16;
    p.stroke(Chalk.chalk); p.strokeWeight(2);
    p.line(X(0), y, X(5), y);
    for (let i = 0; i <= 5; i++) p.line(X(i), y - 4, X(i), y + 4);
    p.noStroke(); p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.LEFT, p.CENTER);
    p.text(`${5 * state.scale} m`, X(5) + 8, y);
    p.fill(Chalk.dim); p.textAlign(p.RIGHT, p.CENTER);
    p.text(`Whole plot: ${M.COLS * state.scale} m by ${M.ROWS * state.scale} m`, X(M.COLS), y);

    // The two parts too small to carry their names
    const ky = y + 24;
    p.stroke(Chalk.green); p.strokeWeight(1.5); p.fill(SimKit.fade(p, Chalk.green, 200));
    p.circle(X(0) + 7, ky, 14);
    p.noStroke(); p.fill(Chalk.board); p.circle(X(0) + 7, ky, 3.5);
    p.fill(Chalk.chalk); p.textAlign(p.LEFT, p.CENTER);
    p.text("tree", X(0) + 20, ky);
    const bx = X(0) + 30 + p.textWidth("tree") + 14;
    p.stroke(Chalk.chalk); p.strokeWeight(1.5); p.fill(SimKit.fade(p, Chalk.chalk, 200));
    p.rect(bx, ky - 4, 18, 8, 2);
    p.noStroke(); p.fill(Chalk.chalk);
    p.text("bench", bx + 25, ky);
  }

  function drawRoute() {
    const route = state.route;
    p.stroke(Chalk.yellow); p.strokeWeight(3); p.noFill();
    p.beginShape();
    for (const q of route) p.vertex(X(q.x), Y(q.y));
    p.endShape();
    p.noStroke(); p.fill(Chalk.yellow);
    for (const q of route) p.circle(X(q.x), Y(q.y), 8);
    if (route.length < 2) {
      // The prompt sits on a strip of board color along the top edge of the plot, clear of the parts drawn under it
      const words = route.length ? "Tap another corner to make a route" : "Tap corners of squares to draw a route";
      p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
      p.fill(Chalk.board); p.rect(p.width / 2 - p.textWidth(words) / 2 - 8, Y(0) + 4, p.textWidth(words) + 16, 22, 4);
      p.fill(Chalk.chalk); p.text(words, p.width / 2, Y(0) + 15);
      return;
    }
    // The walker, partway along
    const total = M.routeLength(route, 1);
    let left = state.walked * total, spot = route[0];
    for (let i = 1; i < route.length; i++) {
      const step = Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
      if (left <= step) {
        const t = step ? left / step : 0;
        spot = { x: route[i - 1].x + (route[i].x - route[i - 1].x) * t, y: route[i - 1].y + (route[i].y - route[i - 1].y) * t };
        break;
      }
      left -= step;
      spot = route[i];
    }
    p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.pink);
    p.circle(X(spot.x), Y(spot.y), 16);
  }

  function drawChart() {
    const { x, y, w, h } = chart;
    const far = Math.max(220, Math.ceil((routeMeters() * 1.1) / 50) * 50);
    const long = far; // seconds on the upright axis: the same number, so a slope of 1 is the corner-to-corner line
    const CX = (meters) => x + (meters / far) * w, CY = (seconds) => y + h - (seconds / long) * h;

    p.noStroke(); p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.LEFT, p.BOTTOM);
    p.text("Timed walks: seconds taken against meters walked", pad, y - 24);
    p.stroke(Chalk.grid); p.strokeWeight(1);
    const tick = far > 400 ? 100 : 50;
    p.textSize(11);
    for (let v = 0; v <= far; v += tick) {
      p.stroke(Chalk.grid);
      p.line(CX(v), y, CX(v), y + h);
      p.line(x, CY(v), x + w, CY(v));
      p.noStroke(); p.fill(Chalk.dim);
      p.textAlign(p.CENTER, p.TOP); p.text(`${v}`, CX(v), y + h + 4);
      p.textAlign(p.RIGHT, p.CENTER); p.text(`${v}`, x - 6, CY(v));
    }
    p.textAlign(p.RIGHT, p.TOP); p.text("meters", x + w, y + h + 18);
    p.textAlign(p.LEFT, p.BOTTOM); p.text("seconds", pad, y - 6);
    p.stroke(Chalk.chalk); p.strokeWeight(1.5);
    p.line(x, y, x, y + h); p.line(x, y + h, x + w, y + h);

    // A line through the corner, cut off where it leaves the chart
    const line = (slope, color, weight) => {
      const end = Math.min(far, long / slope);
      p.stroke(color); p.strokeWeight(weight);
      p.line(CX(0), CY(0), CX(end), CY(end * slope));
    };
    if (state.showBest && state.walks.length) line(M.bestSlope(state.walks), Chalk.green, 2);
    line(state.slope, Chalk.yellow, 2.5);

    p.noStroke(); p.fill(Chalk.blue);
    for (const walk of state.walks) if (walk.y <= long) p.circle(CX(walk.x), CY(walk.y), 7);

    const meters = routeMeters();
    if (state.route.length > 1) {
      const guess = Math.min(prediction(), long);
      p.stroke(Chalk.yellow); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
      p.line(CX(meters), y + h, CX(meters), CY(guess));
      p.line(x, CY(guess), CX(meters), CY(guess));
      p.drawingContext.setLineDash([]);
      p.noStroke(); p.fill(Chalk.yellow); p.circle(CX(meters), CY(guess), 10);
      if (state.measured !== null && state.walked >= 1) {
        p.stroke(Chalk.board); p.strokeWeight(2); p.fill(Chalk.pink);
        p.circle(CX(meters), CY(Math.min(state.measured, long)), 12);
      }
    }
    if (!state.walks.length) {
      p.noStroke(); p.fill(Chalk.dim); p.textSize(13); p.textAlign(p.CENTER, p.CENTER);
      p.textAlign(p.RIGHT, p.BOTTOM); p.text("No data yet. Press Time 5 walkers.", x + w - 6, y + h - 8);
    }
    // Key
    p.textSize(11); p.textAlign(p.LEFT, p.CENTER); p.noStroke();
    const key = [[Chalk.blue, "a timed walk"], [Chalk.yellow, "your line and prediction"]];
    if (state.showBest) key.push([Chalk.green, "best fit"]);
    if (state.measured !== null) key.push([Chalk.pink, "the route, measured"]);
    key.forEach(([color, words], i) => {
      p.fill(color); p.circle(x + 12, y + 10 + i * p.lineOf(15), 7);
      p.fill(Chalk.chalk); p.text(words, x + 20, y + 10 + i * p.lineOf(15));
    });
  }

  p.draw = () => {
    if (state.walking) {
      state.walked = Math.min(1, state.walked + Math.min(p.deltaTime, 50) / 2500);
      if (state.walked >= 1) { state.walking = false; p.noLoop(); }
    }
    drawPlot();
    if (state.mode === "test") { drawRoute(); drawChart(); }
    const { total } = M.bill(state.items, state.scale, state.fenced);
    p.canvas.setAttribute("aria-label", `A park plot of ${M.COLS * state.scale} by ${M.ROWS * state.scale} meters with ${state.items.length} parts, costing ${money(total)}.`);
  };
});
