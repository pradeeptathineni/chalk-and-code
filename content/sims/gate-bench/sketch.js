// gate-bench/sketch.js - Draws the gate bench from rules.js and lets you fill its slots and run its wires.
//
// rules.js holds what each gate and block does, the tasks, and the check. This file draws the bench and handles
// buttons, taps and keys. The page address picks the group of tasks a lesson opens:
//   ?mode=choosing   a multiplexer, a decoder for two bits, one bit of the ALU
//   ?mode=keeping    a D latch, a flip-flop, one bit of a register, a counter for two bits
//   ?mode=memory     a memory with two rows
//   ?mode=first      one AND gate
//   ?mode=feeding    XOR from OR, AND and NOT
//   ?mode=nand       NOT, AND and OR from NAND gates
//   ?mode=mixed      A AND (NOT B), then NOT (A AND B)
// and &task=decoder opens one of the group's tasks first.
//
// Reading the picture:
//   yellow  a wire or lamp that carries a 1
//   pink    the slot or output you have chosen, and the pin being wired
//   a dashed box is an empty slot
// Nothing needs dragging. Choose a slot, put a part in, choose one of its pins, and choose where that pin's wire
// comes from. Inputs flip when tapped or with their buttons.

// rules.js is loaded first, so its names (KINDS, TASKS, settle, check and the rest) are already here to use.

const asked = new URLSearchParams(location.search);
const group = tasksIn(asked.get("mode")).length ? asked.get("mode") : "choosing";
const keys = tasksIn(group);
const HINTS = {
  first: "Put a gate in the slot and join it to both inputs and to Q. A gate with a loose wire is not a circuit. Drag a gate onto a slot, or choose the slot and put one in. Then choose each of its pins and say where its wire comes from, or pull a wire onto it. <b>Check my circuit</b> tries every combination of inputs.",
  feeding: "Here one gate feeds another, and one input can feed two gates. Drag a gate onto a slot, or choose the slot and put one in. Then choose each of its pins and say where its wire comes from, or pull a wire onto it. <b>Check my circuit</b> tries every combination of inputs.",
  nand: "Only NAND gates this time. One wire can go to both pins of a gate. Drag a gate onto a slot, or choose the slot and put one in. Then choose each of its pins and say where its wire comes from, or pull a wire onto it. <b>Check my circuit</b> tries every combination of inputs.",
  mixed: "Where the NOT sits changes the answer. Build both and compare. Drag a gate onto a slot, or choose the slot and put one in. Then choose each of its pins and say where its wire comes from, or pull a wire onto it. <b>Check my circuit</b> tries every combination of inputs.",
  choosing: "Each slot takes one gate. Drag a gate onto a slot, or choose the slot and put one in. Then choose each of its pins and say where its wire comes from, or pull a wire onto it from an input or another gate. <b>Check my circuit</b> tries every combination of inputs.",
  keeping: "These parts remember. Some slots take a block you have already built. Drag a part onto a slot, or choose the slot and put one in, then wire each pin. Flip the inputs by hand to watch it work, then press <b>Check my circuit</b>.",
  memory: "Build a memory from register bits, a multiplexer and a few gates. Drag a part onto a slot, or choose the slot and put one in, then wire each pin. Flip the inputs by hand to watch it work, then press <b>Check my circuit</b>.",
};

// State shared by the buttons and the drawing
let task = keys.includes(asked.get("task")) ? asked.get("task") : keys[0];
const circuits = Object.fromEntries(keys.map((key) => [key, blank(key)]));
let inputs, memory, live; // the input values, what the blocks remember, and the outputs right now
let place = 0; // the chosen slot, or an output when past the last slot
let pin = null; // the chosen pin of that slot: its number
let verdict = "";
let said = "";
let touched = false; // whether the learner has changed anything since the page opened
const passed = {};

const spec = () => TASKS[task];
const circuit = () => circuits[task];
const slots = () => spec().at.length;
const isOut = () => place >= slots();
// The pins of the chosen place: a slot's pins by name, or the one wire an output needs
const pinsHere = () => (isOut() ? ["wire"] : circuit().kinds[place] ? KINDS[circuit().kinds[place]].pins : []);
const sourceHere = (i) => (isOut() ? circuit().outs[place - slots()] : circuit().pins[place][i]);
const nameOf = (source) => (!source ? "nothing" : source[0] === "i" ? spec().inputs[Number(source.slice(1))] : `slot ${Number(source.slice(1)) + 1}`);

// Lets the circuit settle again after any change
function work() {
  live = settle(circuit(), inputs, memory);
}
// Starts the task's inputs at 0 and everything remembered at 0
function reset() {
  inputs = spec().inputs.map(() => 0);
  memory = fresh(circuit());
  work();
}
function open(key) {
  task = key;
  place = 0;
  pin = null;
  verdict = "";
  said = `${spec().title}. ${spec().goal}`;
  reset();
}
function changed() {
  touched = true;
  verdict = "";
  passed[task] = false;
  memory = fresh(circuit());
  work();
}
function putIn(kind) {
  if (isOut()) return;
  circuit().kinds[place] = kind;
  circuit().pins[place] = KINDS[kind].pins.map(() => null);
  pin = 0;
  changed();
  said = `${KINDS[kind].name} is in slot ${place + 1}. Now say where its "${KINDS[kind].pins[0]}" pin gets its wire from.`;
}
function takeOut() {
  if (isOut() || !circuit().kinds[place]) return;
  // Wires that came from this slot go with it
  const gone = `s${place}`;
  circuit().kinds[place] = null;
  circuit().pins[place] = [];
  circuit().pins = circuit().pins.map((list) => list.map((source) => (source === gone ? null : source)));
  circuit().outs = circuit().outs.map((source) => (source === gone ? null : source));
  pin = null;
  changed();
  said = `Slot ${place + 1} is empty again, and the wires that came from it are gone.`;
}
function movePlace(by) {
  const count = slots() + spec().outputs.length;
  place = (place + by + count) % count;
  pin = isOut() ? 0 : null;
}
// Runs a wire from a source to the chosen pin, then moves on to the next pin of this part with no wire
function wire(source) {
  if (pin === null) return;
  const names = pinsHere();
  if (isOut()) circuit().outs[place - slots()] = source;
  else circuit().pins[place][pin] = source;
  const was = names[pin];
  const next = isOut() ? -1 : names.findIndex((_, i) => !circuit().pins[place][i]);
  changed();
  said = isOut() ? `${spec().outputs[place - slots()]} now comes from ${nameOf(source)}.` : `The "${was}" pin of slot ${place + 1} now gets its wire from ${nameOf(source)}.${next >= 0 ? ` Next: its "${names[next]}" pin.` : " Every pin of this part has a wire."}`;
  pin = next >= 0 ? next : isOut() ? 0 : null;
}
function flip(i) {
  inputs[i] = inputs[i] ? 0 : 1;
  work();
  said = live.steady ? `${spec().inputs[i]} is now ${inputs[i]}.` : "The circuit never settles: some gate's output runs back into itself.";
}
function checkNow() {
  const result = check(task, circuit());
  passed[task] = result.pass;
  verdict = result.words;
  reset();
}
function startAgain() {
  circuits[task] = blank(task);
  open(task);
  touched = true;
  said = "The bench is empty again.";
}

// Keeping work: bright's "keep this" messages (see the-machine/sketch.js). Every task of the group is kept
// together, each as its short string, so the whole set of parts comes back.
const inFrame = window.parent !== window;
function keepAll() {
  const lines = keys.flatMap((key) => [`${TASKS[key].title}${check(key, circuits[key]).pass ? " (works)" : ""}`, ...wiring(key, circuits[key]), ""]);
  const state = { task, ...Object.fromEntries(keys.map((key) => [key, pack(circuits[key])])) };
  window.parent.postMessage({ sim: "keep", name: group === "memory" ? "My memory from gates" : "My parts built from gates", text: lines.join("\n").trim(), state }, location.origin);
  said = "Handing your circuits to the page to keep.";
}
window.addEventListener("message", (event) => {
  if (event.source !== window.parent || !event.data || typeof event.data !== "object") return;
  const { sim, ok, saved, state, why } = event.data;
  if (sim === "kept") {
    said = saved ? "Kept in your notebook. Your circuits open again here just as they are now." : why === "look" ? "You are looking at kept work, so nothing was saved." : ok ? "Nobody is signed in, so it was not saved. Sign in to keep it in your notebook." : "It could not be kept just now. Try again in a moment.";
    return;
  }
  // Kept circuits come back only onto a bench that has not been touched yet
  if (sim !== "restore" || !state || typeof state !== "object" || touched) return;
  let back = 0;
  for (const key of keys) {
    if (typeof state[key] !== "string") continue;
    circuits[key] = unpack(key, state[key]);
    if (circuits[key].kinds.some(Boolean)) back += 1;
  }
  if (!back) return;
  if (keys.includes(state.task) && !asked.get("task")) task = state.task;
  open(task);
  said = "The circuits you kept are back on the bench.";
});

// Drawing width in units. One upright layout serves every screen, as in logic-parts.
const W = 540;
const WIDEST = 620;
const BOX = { w: 96, h: 70 };

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, readouts, lead;
  const taskBtns = {}, kindBtns = {}, pinBtns = [], sourceBtns = [], inputBtns = [];
  let hits = [];
  const $ = (id) => document.getElementById(id);
  const toggle = (parent, label, onClick) => {
    const b = SimKit.button(parent, { label, onClick });
    b.setAttribute("aria-pressed", "false");
    return b;
  };
  const fit = () => {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * spec().H) / W));
  };
  const pick = (key) => { open(key); fit(); };

  p.setup = () => {
    stage = $("stage");
    $("hint").innerHTML = HINTS[group];
    lead = $("lead");
    const c = p.createCanvas(W, 400);
    c.parent(stage);
    p.textFont("Helvetica");
    p.frameRate(12);
    c.elt.setAttribute("role", "img");
    c.elt.setAttribute("aria-label", "a bench with inputs on the left, slots for gates in the middle and outputs on the right, joined by wires. Everything it shows is also written below, and every action has a button.");

    if (keys.length > 1) for (const key of keys) taskBtns[key] = toggle($("tasks"), TASKS[key].title, () => pick(key));
    const places = $("places");
    places.setAttribute("role", "group");
    places.setAttribute("aria-label", "Slots and parts");
    SimKit.button(places, { label: "Previous slot", onClick: () => movePlace(-1) });
    SimKit.button(places, { label: "Next slot", onClick: () => movePlace(1) });
    for (const kind of Object.keys(KINDS)) {
      const b = SimKit.button(places, { label: `Put in: ${KINDS[kind].name}`, onClick: () => { if (!dragged) putIn(kind); } });
      kindBtns[kind] = b;
      draggable(b, kind);
    }
    const out = SimKit.button(places, { label: "Take it out", onClick: takeOut });
    kindBtns.out = out;
    for (let i = 0; i < 3; i++) pinBtns.push(toggle(places, "", () => { pin = pin === i ? null : i; }));
    const sources = $("sources");
    sources.setAttribute("role", "group");
    sources.setAttribute("aria-label", "Where the chosen pin's wire comes from");
    // Up to four inputs and six slots can be a wire's source, then "nothing"
    for (let i = 0; i < 10; i++) sourceBtns.push(toggle(sources, "", () => wire(i < 4 ? `i${i}` : `s${i - 4}`)));
    SimKit.button(sources, { label: "From nothing", onClick: () => wire(null) });
    const ins = $("inputs");
    ins.setAttribute("role", "group");
    ins.setAttribute("aria-label", "Inputs");
    for (let i = 0; i < 4; i++) inputBtns.push(toggle(ins, "", () => flip(i)));
    const b = $("buttons");
    SimKit.button(b, { label: "Check my circuit", primary: true, onClick: checkNow });
    SimKit.button(b, { label: "Start again", onClick: startAgain });
    if (inFrame) SimKit.button(b, { label: "Keep these circuits", onClick: keepAll });
    readouts = SimKit.readouts($("readouts"), { goal: "Goal", now: "Right now", w: "What just happened", check: "Check", wires: "Wiring" });
    open(task);
    said = "The bench is empty. Slot 1 is chosen: put a part in it.";
    fit();

    // A tap does what it did before. Pulled from an input or a part onto another place, it runs a wire there
    let from = null;
    stage.addEventListener("pointerdown", (e) => { from = under(e); });
    stage.addEventListener("pointerup", (e) => {
      const start = from, end = under(e);
      from = null;
      if (!start) return;
      if (!end || (end.x === start.x && end.y === start.y)) return end && end.fn();
      if (!start.src || end.at === undefined) return;
      place = end.at;
      const empty = isOut() ? 0 : pinsHere().findIndex((_, i) => !circuit().pins[place][i]);
      if (!isOut() && !circuit().kinds[place]) { pin = null; said = `Slot ${place + 1} is empty. Put a part in it, then pull a wire to it.`; return; }
      pin = Math.max(0, empty);
      wire(start.src);
    });
    stage.addEventListener("pointercancel", () => (from = null));
    stage.addEventListener("touchstart", (e) => under(e.touches[0])?.src && e.preventDefault(), { passive: false });
  };
  p.windowResized = fit;

  // A part's button can also be dragged straight onto a slot in the drawing
  let dragged = false;
  function draggable(button, kind) {
    let start = null, ghost = null;
    button.style.touchAction = "none";
    const end = () => { ghost?.remove(); start = ghost = null; };
    button.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY }; dragged = false; button.setPointerCapture(e.pointerId); });
    button.addEventListener("pointermove", (e) => {
      if (!start || (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8)) return;
      dragged = true;
      ghost ??= document.body.appendChild(Object.assign(document.createElement("div"), { className: "ghost", textContent: KINDS[kind].name }));
      ghost.style.left = `${e.pageX}px`;
      ghost.style.top = `${e.pageY}px`;
    });
    button.addEventListener("pointerup", (e) => {
      const slot = ghost && under(e);
      end();
      if (!slot || slot.at === undefined || slot.at >= slots()) return;
      place = slot.at;
      putIn(kind);
    });
    button.addEventListener("pointercancel", end);
  }
  // What in the drawing is under the pointer
  function under(e) {
    const r = stage.querySelector("canvas").getBoundingClientRect();
    const x = ((e.clientX - r.left) * W) / r.width;
    const y = ((e.clientY - r.top) * W) / r.width;
    return hits.findLast((h) => Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2);
  }

  const words = (text, x, y, size, color, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textAlign(align, p.CENTER);
    p.textSize(size);
    p.text(text, x, y);
  };
  // Where things sit: inputs down the left, outputs down the right, and each slot's pins on its left edge
  const inAt = (i) => [52, spec().ins[i]];
  const outAt = (j) => [W - 52, spec().outs[j]];
  const pinAt = (k, i, count) => [spec().at[k][0] - BOX.w / 2, spec().at[k][1] + (i - (count - 1) / 2) * 22];
  const endAt = (source) => (source[0] === "i" ? [inAt(Number(source.slice(1)))[0] + 20, inAt(Number(source.slice(1)))[1]] : [spec().at[Number(source.slice(1))][0] + BOX.w / 2, spec().at[Number(source.slice(1))][1]]);
  const valueOf = (source) => (source[0] === "i" ? inputs[Number(source.slice(1))] : memory.values[Number(source.slice(1))] || 0);

  // A wire from a source to a pin: a smooth curve, bright and thick when it carries a 1
  function drawWire(source, to, picked, pinNumber = 0) {
    const on = valueOf(source);
    const route = wirePath(task, source, to, pinNumber);
    p.noFill();
    p.stroke(picked ? Chalk.pink : on ? Chalk.yellow : Chalk.dim);
    p.strokeWeight(on ? 3.5 : 2);
    p.strokeJoin(p.ROUND);
    if (route.curve) p.bezier(...route.curve.flat());
    else {
      p.beginShape();
      route.line.forEach(([x, y]) => p.vertex(x, y));
      p.endShape();
    }
  }
  function lamp(x, y, on, name, side) {
    p.stroke(Chalk.chalk);
    p.strokeWeight(2.5);
    p.fill(on ? Chalk.yellow : Chalk.board);
    p.circle(x, y, 38);
    words(String(on), x, y + 1, 20, on ? (SimKit.on ? SimKit.on(Chalk.yellow) : Chalk.board) : Chalk.chalk);
    // Names start at the left edge for inputs and end at the right edge for outputs, so they stay clear of the slots
    words(name, side === p.LEFT ? x - 19 : x + 19, y - 32, 15, Chalk.chalk, side);
  }

  p.draw = () => {
    p.background(Chalk.board);
    hits = [];
    p.push();
    p.scale(p.width / W);
    const made = circuit();
    // Wires first, so parts sit on top of them
    made.kinds.forEach((kind, k) => {
      if (!kind) return;
      const count = KINDS[kind].pins.length;
      made.pins[k].forEach((source, i) => source && drawWire(source, pinAt(k, i, count), !isOut() && place === k && pin === i, i));
    });
    made.outs.forEach((source, j) => source && drawWire(source, [outAt(j)[0] - 20, outAt(j)[1]], isOut() && place - slots() === j));
    // Inputs
    spec().inputs.forEach((name, i) => {
      const [x, y] = inAt(i);
      lamp(x, y, inputs[i], name, p.LEFT);
      hits.push({ x, y, w: 60, h: 60, src: `i${i}`, fn: () => flip(i) });
    });
    // Slots
    spec().at.forEach(([x, y], k) => {
      const kind = made.kinds[k];
      const picked = !isOut() && place === k;
      p.drawingContext.setLineDash(kind ? [] : [6, 5]);
      p.stroke(picked ? Chalk.pink : kind && memory.values[k] ? Chalk.yellow : kind ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(picked ? 3.5 : 2.5);
      p.fill(Chalk.board);
      p.rect(x - BOX.w / 2, y - BOX.h / 2, BOX.w, BOX.h, 10);
      p.drawingContext.setLineDash([]);
      words(String(k + 1), x - BOX.w / 2 + 12, y - BOX.h / 2 + 13, 14, Chalk.dim);
      if (!kind) words("empty", x, y + 2, 15, Chalk.dim);
      else {
        const name = KINDS[kind].name.split(" ");
        // A long name is set a little smaller, so it stays clear of the box's edge
        name.forEach((part, n) => words(part, part.length > 9 ? x : x + 6, y + 2 + (n - (name.length - 1) / 2) * 18, part.length > 9 ? 13 : 16, Chalk.chalk));
        KINDS[kind].pins.forEach((_, i) => {
          const [px, py] = pinAt(k, i, KINDS[kind].pins.length);
          p.stroke(picked && pin === i ? Chalk.pink : Chalk.chalk);
          p.strokeWeight(2);
          p.fill(made.pins[k][i] ? Chalk.chalk : Chalk.board);
          p.circle(px, py, 10);
        });
        // The output dot, lit when the part gives a 1
        p.stroke(Chalk.chalk);
        p.fill(memory.values[k] ? Chalk.yellow : Chalk.board);
        p.circle(x + BOX.w / 2, y, 10);
      }
      hits.push({ x, y, w: BOX.w, h: BOX.h, src: `s${k}`, at: k, fn: () => { place = k; pin = null; } });
    });
    // Outputs
    spec().outputs.forEach((name, j) => {
      const [x, y] = outAt(j);
      lamp(x, y, live.outs[j], name, p.RIGHT);
      if (isOut() && place - slots() === j) {
        p.noFill();
        p.stroke(Chalk.pink);
        p.strokeWeight(3);
        p.circle(x, y, 50);
      }
      hits.push({ x, y, w: 60, h: 60, at: slots() + j, fn: () => { place = slots() + j; pin = 0; } });
    });
    p.pop();
    page();
  };

  // Keeps the page's buttons and written lines in step with the bench
  function page() {
    const made = circuit();
    const here = pinsHere();
    $("title").textContent = `Gate bench: ${/^[A-Z]{2}/.test(spec().title) ? spec().title : spec().title.charAt(0).toLowerCase() + spec().title.slice(1)}`;
    for (const [key, b] of Object.entries(taskBtns)) {
      b.setAttribute("aria-pressed", String(key === task));
      b.textContent = `${TASKS[key].title}${passed[key] ? ": built" : ""}`;
    }
    lead.textContent = isOut()
      ? `Chosen: the output ${spec().outputs[place - slots()]}. Its wire comes from ${nameOf(made.outs[place - slots()])}.`
      : `Chosen: slot ${place + 1}. ${made.kinds[place] ? `${KINDS[made.kinds[place]].name}, with ${here.filter((_, i) => made.pins[place][i]).length} of ${here.length} pins wired.` : "Empty."}`;
    for (const [kind, b] of Object.entries(kindBtns)) b.hidden = kind === "out" ? isOut() || !made.kinds[place] : isOut() || !spec().offer.includes(kind);
    pinBtns.forEach((b, i) => {
      b.hidden = !here[i];
      if (b.hidden) return;
      b.textContent = isOut() ? `Wire: from ${nameOf(sourceHere(i))}` : `Pin "${here[i]}": from ${nameOf(sourceHere(i))}`;
      b.setAttribute("aria-pressed", String(pin === i));
    });
    $("sources").hidden = pin === null || !here[pin];
    if (!$("sources").hidden) {
      sourceBtns.forEach((b, i) => {
        const source = i < 4 ? `i${i}` : `s${i - 4}`;
        // A wire can come from any input, or from any other slot. An empty slot can be named too, so a loop can be wired
        // in either order: it reads 0 until a part goes in
        const can = i < 4 ? i < spec().inputs.length : i - 4 < slots() && (isOut() || i - 4 !== place);
        b.hidden = !can;
        if (!can) return;
        b.textContent = i < 4 ? `From ${spec().inputs[i]}` : `From slot ${i - 3}: ${made.kinds[i - 4] ? KINDS[made.kinds[i - 4]].name : "empty"}`;
        b.setAttribute("aria-pressed", String(sourceHere(pin) === source));
      });
    }
    inputBtns.forEach((b, i) => {
      b.hidden = i >= spec().inputs.length;
      if (b.hidden) return;
      b.textContent = `${spec().inputs[i]}: ${inputs[i]}`;
      b.setAttribute("aria-pressed", String(Boolean(inputs[i])));
    });
    readouts.set("goal", spec().goal);
    readouts.set("now", live.steady ? spec().outputs.map((name, j) => `${name} is ${live.outs[j]}`).join(", ") + "." : "The circuit never settles.");
    readouts.set("w", said);
    readouts.set("check", verdict || "not checked yet");
    readouts.set("wires", wiring(task, made).join(" "));
  }
});
