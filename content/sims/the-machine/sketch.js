// the-machine/sketch.js - Draws the small computer from machine.js and lets you build it, run it and program it.
//
// machine.js holds the rules (what each instruction does, which part may drive the bus, what a missing part breaks).
// This file only draws the parts, moves the bits along the bus, and handles buttons, taps and keys.
//
// One drawing, six views, chosen by the page address (?mode=...), so each lesson opens the view it teaches:
//   run        the whole machine with ready-made programs (add &program=count to open one of them)
//   fetch      only the program counter, memory address register, memory and instruction register; nothing is carried out
//   decode     only memory, with one byte read as an instruction
//   control    you are the control unit: choose the signals for each step, then tick
//   build      the places are empty: put in the parts from earlier lessons, connect each to the bus, wire every
//              control line to its pin, fill in the control table, and test the machine.
//              &stage=table opens a finished machine with an empty control table, to build the control unit alone;
//              &stage=parts is the build lesson, where a kept table waits to go in with the control unit
//   challenge  write a program of your own and have it checked (add &goal=sum to open one of the goals)
//
// Reading the picture:
//   yellow  the part putting its value on the bus this tick, and bits that are 1
//   green   the parts taking the value off the bus
//   blue    the memory row the memory address register is pointing at
//   pink    the bit or the place you have chosen
// Nothing needs dragging, and everything can be done with the buttons under the picture.

// machine.js is loaded first, so its names (PROGRAMS, tick, bits and the rest) are already here to use.

// Short names for the control signals, shown as chips under the picture and on the control unit's buttons
const CHIP = Object.fromEntries(Object.entries(SIGNALS).map(([key, signal]) => [key, signal.name]));

// What each view shows and says
const VIEWS = {
  run: { title: "The machine: a computer you can step one tick at a time", parts: null, hint: "Pick a program, then press <b>Tick the clock</b> (<b>T</b>) and watch one value cross the bus. <b>R</b> runs and pauses, <b>S</b> starts over. To change memory, choose an address and press its bits." },
  fetch: { title: "Fetch: getting the next instruction out of memory", parts: ["pc", "mar", "ram", "ir"], hint: "Press <b>Tick the clock</b> (<b>T</b>). It takes two ticks to fetch one byte. In this view the byte is only fetched, never carried out, so you can watch the program counter walk through memory." },
  decode: { title: "Reading a byte as an instruction", parts: ["ram"], hint: "Choose an address, then press its bits to change them. The left four bits say what to do. The right four bits say where." },
  control: { title: "You are the control unit", parts: null, hint: "Read what this step is for. Turn on the signals that do it, then press <b>Tick the clock</b> (<b>T</b>). A wrong choice shows what it would do and is taken back, so try anything." },
  build: { title: "Put the machine together", parts: null, hint: "Every place is empty. Choose a place, put in its part, connect it, and wire each of its pins to a control line. Tick or test at any time: a machine with a part or a wire missing still runs, and shows you what that piece was for." },
  challenge: { title: "Write your own program", parts: null, hint: "Pick a goal, enter your program in binary, and press <b>Check my program</b>. Watch it run with <b>Tick the clock</b> (<b>T</b>) or <b>Run</b> (<b>R</b>) whenever you like." },
};

// The view and what it starts with, from the page address
const asked = new URLSearchParams(location.search);
const mode = VIEWS[asked.get("mode")] ? asked.get("mode") : "run";
// The build view has two lessons: "table" builds the control unit alone, "parts" builds the machine around it
const phase = mode === "build" && ["table", "parts"].includes(asked.get("stage")) ? asked.get("stage") : null;
const view = phase === "table" ? { title: "Build the control unit", parts: null, hint: "Every part is in place and wired, but the control table is empty, so no control line ever switches on. Choose a step in the table, switch on the lines that step needs, and press <b>Check this row</b>. Then tick the clock and watch your table run the machine." } : VIEWS[mode];

// State shared by the logic, the buttons and the drawing
let programKey = PROGRAMS[asked.get("program")] ? asked.get("program") : "add";
let goalKey = GOALS[asked.get("goal")] ? asked.get("goal") : "sum";
let saved = mode === "challenge" ? startBytes(goalKey) : PROGRAMS[programKey].bytes.slice(); // memory as loaded or last edited
// A kept program opens again from the address: &bytes= and 32 hex digits, two for each row of memory. Anything else is ignored.
const kept = asked.get("bytes") || "";
if (/^[0-9a-f]{32}$/i.test(kept)) saved = kept.match(/../g).map((pair) => parseInt(pair, 16));

// Keeping work. Inside a lesson this simulation runs in a frame that can save nothing, so it asks the page with
// bright's "keep this" messages: { sim: "keep", name, text, state } goes up, and the page answers { sim: "kept" }
// and, when the lesson opens again, sends { sim: "restore", state } with what was kept. A page that does not keep
// things ignores the message. Only words and a few short values are sent.
const inFrame = window.parent !== window;
function keep(name, text, state) {
  // nosemgrep: wildcard-postmessage-configuration (a sandboxed frame has no origin to name; nothing private is sent)
  window.parent.postMessage({ sim: "keep", name, text, state }, "*");
}
// The program in memory: its sixteen bytes as words, and as 32 hex digits that put it back exactly
function keepProgram() {
  const hex = saved.map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const lines = saved.map((byte, row) => `${String(row).padStart(2, " ")}  ${bits(byte >> 4, 4)} ${bits(byte & 15, 4)}  ${readAs(byte)} or ${byte}`);
  keep("My program for the machine", lines.join("\n"), { goal: goalKey, bytes: hex });
  said = "Handing your program to the page to keep.";
}
// A step of the control table in words
const stepWords = (step) => (step.length ? step.map((signal) => CHIP[signal]).join(", ") : "empty");
// The machine as built: the part in each place, its connections, the line on each pin, and the control table.
// The words are for reading; the short strings in "state" put the same machine back exactly.
function keepBuild() {
  const lines = Object.entries(PLACES).map(([key, { name }]) => {
    const part = build[key];
    if (!part) return `${name}: empty`;
    const pins = pinsOf(key).map((pin) => `${SIGNALS[pin].pin} pin on ${part.pins[pin] ? `"${CHIP[part.pins[pin]]}"` : "no line"}`).join(", ");
    return `${name}: ${KINDS[part.kind].name}, ${part.wired ? "connected" : "not connected"}${pins ? `; ${pins}` : ""}`;
  });
  if (build.control) {
    lines.push("", "Control table");
    for (const row of ROWS) {
      const { needs, steps } = build.control.table[row];
      lines.push(`${row}${needs ? ` (only when ${needs === "c" ? "carry" : "zero"} is 1)` : ""}: ${steps.map(stepWords).join(" | ")}`);
    }
  }
  const passed = testBuild(build).filter((r) => r.pass).length;
  keep(phase === "table" ? "My control unit" : "My machine", `${lines.join("\n")}\n\nPrograms it runs: ${passed} of 3`, { ...packBuild(build), ...(phase === "table" ? { stage: "table" } : {}) });
  said = phase === "table" ? "Handing your control unit to the page to keep." : "Handing your machine to the page to keep.";
}
// A complete machine whose control table has nothing in it yet
function tableStart() {
  const made = fullBuild();
  made.control.table = emptyTable();
  return made;
}
let build = mode !== "build" ? null : phase === "table" ? tableStart() : emptyBuild(); // which parts are in place (build view only)
let place = "control"; // the place chosen in the build view
let pin = null; // the pin of that place being wired, named by the control line that belongs on it
let cell = { row: "FETCH", step: 0 }; // the step of the control table being filled in
let marks = {}; // what the last check said about each row of the table
let tableSaid = ""; // what the last check of the table said, in words
let lastLine = null; // the control line switched most recently in the table, whose gates are written out
let keptTable = null; // a table kept in the control unit lesson, waiting to go in with the control unit
const tableBlank = (table) => ROWS.every((row) => table[row].steps.every((step) => !step.length));

// What the page says back. It is the only sender listened to, and what it sends is checked before use.
window.addEventListener("message", (event) => {
  if (event.source !== window.parent || !event.data || typeof event.data !== "object") return;
  const { sim, ok, saved: stored, state } = event.data;
  if (sim === "kept") {
    said = stored
      ? "Kept in your notebook. It opens again here just as it is now, and you can add it to your portfolio from the notebook."
      : ok
        ? "Nobody is signed in, so it was not saved. Sign in to keep it in your notebook."
        : "It could not be kept just now. Try again in a moment.";
    return;
  }
  if (sim !== "restore" || !state || typeof state !== "object") return;
  // A kept program comes back only into the goal it was written for, and only while memory is as the goal left it
  if (mode === "challenge" && state.goal === goalKey && /^[0-9a-f]{32}$/i.test(String(state.bytes)) && !asked.get("bytes") && saved.join() === startBytes(goalKey).join()) {
    saved = String(state.bytes).match(/../g).map((pair) => parseInt(pair, 16));
    startOver();
    said = "The program you kept is back in memory. Clear memory starts again from nothing.";
  }
  if (mode !== "build") return;
  const table = unpackTable(state);
  if (phase === "table") {
    // The control unit lesson: a kept table comes back only while the table on screen is still empty
    if (table && tableBlank(build.control.table)) {
      build.control.table = table;
      startOver();
      said = "The control table you kept is back. Check the whole table to see which rows work.";
    }
  } else if (phase === "parts" && state.stage === "table") {
    // The build lesson: a table from the control unit lesson waits, and goes in with the control unit
    if (table) {
      keptTable = table;
      said = "The control table you filled in is waiting. It goes in with the control unit.";
    }
  } else if (typeof state.build === "string" && Object.values(build).every((part) => !part)) {
    // A kept machine comes back only while every place is still empty, and only with parts that fit their places
    build = unpackBuild(state);
    startOver();
    said = "The machine you kept is back. Test the machine to see what it runs.";
  }
});
let chosen = []; // the signals turned on by the learner in the control view
let m = fresh();
let last = null; // what the latest tick did, kept so the picture can go on showing it
let lastAt = 0; // when that tick happened, in milliseconds, for the moving bits
let running = false;
let runTimer = null;
let cursor = { row: 0, bit: 0 }; // the memory bit being edited; bit 0 is the leftmost
let said = phase === "table" ? "The control table is empty, so a tick does nothing yet. Start with the Fetch row: step 1." : mode === "build" ? "Nothing is in the machine yet. Start with the control unit: without it, no part is ever told to do anything." : "Press Tick the clock to take the first step.";
let verdict = ""; // what the check of a learner's program said
// Page widgets, filled in during setup
let readouts, btns, bitBtns, signalBtns, kindBtns, wantedBox, lead, pinBtns, lineBtns, cellBtns, markCells, needsBtn;
const pickBtns = {}; // the buttons that choose a program or a goal

// People who ask their device for less motion get no moving bits, only the lit paths
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

// A stopped, zeroed machine holding the saved memory
function fresh() {
  const made = newMachine(saved, build ? JSON.parse(JSON.stringify(build)) : null);
  if (mode === "fetch") made.fetchOnly = true;
  return made;
}

// Loads one of the ready-made programs
function pick(key) {
  programKey = key;
  saved = PROGRAMS[key].bytes.slice();
  startOver();
  said = `${PROGRAMS[key].title}. ${PROGRAMS[key].about}`;
}

// Starts on one of the goals: empty memory with the goal's numbers in place
function pickGoal(key) {
  goalKey = key;
  saved = startBytes(key);
  verdict = "";
  cursor = { row: 0, bit: 0 }; // a new goal starts at the top of memory, not where the last program ended
  startOver();
  said = `${GOALS[key].title}. ${GOALS[key].task}`;
}

// Zeros every register and puts memory back the way it was loaded or last edited
function startOver() {
  stopRun();
  m = fresh();
  last = null;
  chosen = [];
  said = "Everything is back at zero. Memory holds the program.";
}

// One clock tick
function step() {
  if (m.halted) {
    said = "The clock has stopped. Press Start over to run the program again.";
    stopRun();
    return;
  }
  if (mode === "control") {
    last = tickWith(m, chosen);
    said = last.right ? `Yes, that is what the control unit turns on. ${sayTick(last, m)}` : `${chosen.length ? sayTick(last, m) : "No signals are on, so nothing would move."} That is not this step, so the tick is taken back. Try again.`;
    if (last.right) chosen = [];
  } else {
    last = tick(m);
    said = sayTick(last, m);
  }
  lastAt = performance.now();
  if (m.halted) stopRun();
}

// Run keeps ticking by itself, a little slower when motion is reduced so each step can be read
function toggleRun() {
  if (running) return stopRun();
  if (m.halted) startOver();
  running = true;
  runTimer = setInterval(step, calm.matches ? 1400 : 800);
}
function stopRun() {
  running = false;
  clearInterval(runTimer);
}

// Writes one bit of memory. Editing changes the running machine and the saved copy.
function writeBit(value, bit = cursor.bit) {
  cursor.bit = bit;
  const mask = 1 << (7 - bit);
  for (const store of [m.ram, saved]) store[cursor.row] = value ? store[cursor.row] | mask : store[cursor.row] & ~mask;
  verdict = "";
}
// Types a bit and moves right, onto the next row at the end, the way typing text works
function typeBit(value) {
  writeBit(value);
  moveCursor(0, 1, true);
}
function moveCursor(dRow, dBit, wrap = false) {
  let bit = cursor.bit + dBit;
  let row = cursor.row + dRow;
  if (wrap && bit > 7) [bit, row] = [0, row + 1];
  cursor = { row: Math.max(0, Math.min(15, row)), bit: Math.max(0, Math.min(7, bit)) };
}

// The chosen byte in words: its bits, how it reads as an instruction, and as a number
function byteWords() {
  const byte = m.ram[cursor.row];
  const ins = INSTRUCTIONS[byte >> 4];
  const reads = ins ? `${readAs(byte)}: ${ins.means.replace("this address", `address ${byte & 15}`).replace("this small number", `the number ${byte & 15}`)}` : "no instruction has this code";
  return `Address ${cursor.row} holds ${bits(byte >> 4, 4)} ${bits(byte & 15, 4)}. As an instruction, ${reads}. As a number, ${byte}.`;
}

// Build view: put a kind of part into the chosen place, take it out, or connect it
// What joining a place's data wires is called
const joinWords = (key) => (key === "flags" ? "wire it to the ALU" : key === "control" ? "wire it to the instruction register and the flags" : "connect it to the bus");
function putIn(kind) {
  const fit = fits(kind, place);
  if (fit.ok) build[place] = partFor(place, kind, place === "control" && keptTable ? JSON.parse(JSON.stringify(keptTable)) : null);
  pin = null;
  startOver();
  const table = place === "control" && fit.ok ? (keptTable ? " It holds the control table you filled in." : " Its control table is empty: fill it in below.") : "";
  said = fit.ok ? `${KINDS[kind].name} is in place: it ${KINDS[kind].does}. It comes from ${KINDS[kind].from}.${table} ${fit.note || ""} Now ${joinWords(place)}, then wire each of its pins to a control line.` : fit.note;
}
// Chooses one pin of the part in the chosen place, ready to be given a control line
function choosePin(index) {
  const pins = pinsOf(place);
  if (!build[place] || !pins[index]) return;
  pin = pin === pins[index] ? null : pins[index];
  if (pin) said = `Choose the control line that should end on the "${SIGNALS[pin].pin}" pin of ${PARTS[place]}.`;
}
// Runs a control line to the chosen pin, or takes the line off it, then moves to the next pin with no line
function setLine(signal) {
  const part = build[place];
  if (!part || !pin) return;
  part.pins[pin] = signal;
  const name = SIGNALS[pin].pin;
  const next = pinsOf(place).find((other) => !part.pins[other]);
  pin = next || null;
  startOver();
  said = signal ? `The "${CHIP[signal]}" line now ends on the "${name}" pin of ${PARTS[place]}.${next ? ` Next: its "${SIGNALS[next].pin}" pin.` : " Every pin of this part has a line."}` : `The "${name}" pin of ${PARTS[place]} has no line.`;
}
// The control table. Each change is tried at once: the machine starts over with the table as it now stands.
const tableNow = () => (build && build.control ? build.control.table : null);
function toggleLine(signal) {
  const step = tableNow()[cell.row].steps[cell.step];
  const at = step.indexOf(signal);
  if (at < 0) step.push(signal);
  else step.splice(at, 1);
  lastLine = signal;
  marks[cell.row] = null;
  startOver();
}
function changeNeeds() {
  const row = tableNow()[cell.row];
  row.needs = row.needs === null ? "c" : row.needs === "c" ? "z" : null;
  marks[cell.row] = null;
  startOver();
}
function clearRow() {
  tableNow()[cell.row] = { needs: null, steps: tableNow()[cell.row].steps.map(() => []) };
  marks[cell.row] = null;
  startOver();
}
function checkOneRow() {
  stopRun();
  marks[cell.row] = checkRow(tableNow(), cell.row);
  const left = ROWS.filter((row) => !checkRow(tableNow(), row).pass);
  tableSaid = marks[cell.row].words + (marks[cell.row].pass ? (left.length ? ` Still to do: ${left.join(", ")}.` : " Every row works now: the control unit is finished. Run a program and watch your table do the work.") : "");
  if (!left.length) for (const row of ROWS) marks[row] = { pass: true };
}
function checkWholeTable() {
  stopRun();
  const result = checkTable(tableNow());
  marks = result.rows;
  const first = ROWS.find((row) => !result.rows[row].pass);
  tableSaid = result.pass ? "All 12 rows work. The control unit is finished: a step counter, a decoder, and this table. Run a program and watch your table do the work." : `${result.right} of 12 rows work. First to fix: ${result.rows[first].words}`;
}
function takeOut() {
  const had = build[place];
  build[place] = null;
  pin = null;
  startOver();
  said = had ? `The place for ${PLACES[place].name.toLowerCase()} is empty again. Tick the clock or test the machine to see what goes missing.` : "This place is already empty.";
}
function connect() {
  if (!build[place]) return void (said = "There is nothing in this place to connect yet. Put a part in first.");
  build[place].wired = !build[place].wired;
  const wired = build[place].wired;
  startOver();
  said = place === "control" ? (wired ? "The control unit can now see the left four bits of the instruction register, and both flags. It is not on the bus: it sends control lines, never a byte." : "The control unit can no longer see the instruction register or the flags.") : place === "flags" ? (wired ? "The flags are wired to the ALU's carry and zero. They are not on the bus: only jumps look at them." : "The flags are loose again.") : wired ? `${PLACES[place].name} is connected to the bus.` : `${PLACES[place].name} is disconnected from the bus.`;
}
function movePlace(by) {
  const keys = Object.keys(PLACES);
  place = keys[(keys.indexOf(place) + by + keys.length) % keys.length];
  pin = null;
}
// Runs all three programs on the machine as built and says how each went
function testMachine() {
  stopRun();
  const results = testBuild(build);
  const passed = results.filter((r) => r.pass).length;
  const lines = results.map((r) => (r.pass ? `${r.title}: works.` : `${r.title}: ${r.shown.length ? `showed ${r.shown.join(", ")}${r.halted ? "" : " and never stopped"}` : r.halted ? "stopped without showing anything" : "showed nothing and never stopped"}, where ${r.wanted.join(", ")} was wanted.`));
  const first = results.find((r) => !r.pass);
  const table = tableNow() && !checkTable(tableNow()).pass ? " The control table has rows that do not work yet: choose the control unit and check the whole table." : "";
  said = passed === 3 ? `All three programs run. ${phase === "table" ? "The table you filled in runs the whole machine." : "This is a complete computer. You put in every part, ran every wire, and filled in the table that runs it."}${table}` : `${lines.join(" ")} The first thing to go wrong, at tick ${first.trouble ? first.trouble.tick : 1}: ${first.trouble ? first.trouble.words : "the machine never reached the end of the program."}${table}`;
}

// Challenge view: runs the learner's program against the goal on a copy, so the machine on screen is left alone
function checkProgram() {
  stopRun();
  let wanted = null;
  if (goalKey === "own") {
    const typed = (wantedBox.value.match(/\d+/g) || []).map(Number).filter((n) => n < 256);
    wanted = typed.length ? typed : null;
  }
  const result = judge(saved, goalKey, wanted);
  verdict = result.lines.join(" ");
  if (goalKey === "own" && !wanted) verdict += " To have it checked against what you meant, type the numbers it should show in the box and check again.";
}

// The p5 sketch: setup builds the page controls, draw repaints the machine each frame
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let L; // the layout in use: where every part sits, in drawing units
  const shows = (key) => !view.parts || view.parts.includes(key);
  // Ink that can be read on a filled shape: bright's kit picks it, Chalk & Code's board color does elsewhere
  const inkOn = (fill) => (SimKit.on ? SimKit.on(fill) : Chalk.board);

  // Two layouts. A wide page puts the bus across the middle; a narrow one puts it down the right side
  // and stacks the parts that this view shows, so words stay big enough to read on a phone.
  function layout(wide) {
    const names = { pc: "PC", mar: "MAR", ir: "IR", a: "A", alu: "ALU", flags: "Flags", b: "B", out: "Display", control: "Control unit" };
    const widths = { pc: 4, mar: 4, ir: 8, a: 8, alu: 8, flags: 2, b: 8, out: 8 };
    if (wide) {
      const box = (key, x, w) => ({ x, y: 352, w, h: 76, side: "below", name: names[key], width: widths[key] });
      const short = mode === "decode"; // memory and its reader only
      return {
        wide, W: 960, H: short ? 400 : 664, cell: 16, ramCell: 20, rowH: 27,
        trunk: { x1: 20, x2: 940, y: 300 },
        parts: {
          mar: { x: 20, y: 150, w: 100, h: 76, side: "above", name: "MAR", width: 4 },
          ram: { x: short ? 135 : 250, y: 20, w: 690, h: 244, side: "above", name: "Memory" },
          pc: box("pc", 20, 100), ir: box("ir", 128, 150), a: box("a", 286, 150), alu: box("alu", 444, 150),
          flags: { x: 444, y: 436, w: 150, h: 76, side: "none", name: "Flags", width: 2 },
          b: box("b", 602, 150), out: box("out", 760, 150),
          control: { x: 20, y: 436, w: 416, h: 76, side: "none", name: "Control unit", width: 3 },
        },
        strip: short ? { x: 135, y: 276, w: 690, h: 108 } : { x: 20, y: 524, w: 920, h: 124 },
      };
    }
    const parts = {};
    let y = 16;
    for (const key of ["pc", "mar", "ram", "ir", "a", "alu", "flags", "b", "out", "control"]) {
      if (!shows(key)) continue;
      const h = key === "ram" ? 34 + 16 * 25 : 50;
      parts[key] = { x: 10, y, w: 342, h, side: key === "flags" || key === "control" ? "none" : "left", name: key === "ram" ? "Memory" : names[key], width: key === "control" ? 3 : widths[key] };
      y += h + (key === "mar" || key === "alu" ? 18 : 6);
    }
    return { wide, W: 400, H: y + 136, cell: 20, ramCell: 20, rowH: 25, trunk: { x: 376, y1: 16, y2: y - 6 }, parts, strip: { x: 10, y: y + 4, w: 380, h: 122 } };
  }

  // Picks the layout for the page width and sizes the canvas to match
  function fit() {
    const wide = (stage.clientWidth || 800) >= 760;
    if (!L || L.wide !== wide) L = layout(wide);
    SimKit.fit(p, stage, L.W / L.H);
  }

  // Where a part's short wire meets the part and meets the bus
  function stub(part) {
    if (L.wide) {
      const x = part.x + part.w / 2;
      return part.side === "above" ? { from: [x, part.y + part.h], to: [x, L.trunk.y] } : { from: [x, part.y], to: [x, L.trunk.y] };
    }
    const y = part.y + part.h / 2;
    return { from: [part.x + part.w, y], to: [L.trunk.x, y] };
  }

  // A row of toggle buttons that say whether they are on, for people who cannot see the color
  function toggle(parent, label, onClick) {
    const b = SimKit.button(parent, { label, onClick });
    b.setAttribute("aria-pressed", "false");
    return b;
  }
  const group = (id, name) => {
    const el = document.getElementById(id);
    el.hidden = false;
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", name);
    return el;
  };

  // Builds the canvas, buttons, readouts, click handling and keys
  p.setup = () => {
    stage = document.getElementById("stage");
    document.querySelector("h1").textContent = view.title;
    document.title = view.title;
    document.querySelector(".hint").innerHTML = view.hint;
    const c = p.createCanvas(960, 640);
    c.parent(stage);
    fit();
    p.textFont("Helvetica");
    // The canvas can take keyboard focus, so arrow keys can move through memory or the places without scrolling the page
    c.elt.tabIndex = 0;
    c.elt.setAttribute("role", "img");
    c.elt.setAttribute("aria-label", "a small computer: memory, registers, an ALU and a display joined by one bus. With this picture focused, arrow keys choose a memory bit, or a place when building. Everything it shows is also written below, and every action has a button.");

    // Buttons that load a program or a goal
    const modes = document.getElementById("modes");
    if (mode === "challenge") {
      for (const [key, goal] of Object.entries(GOALS)) pickBtns[key] = toggle(modes, goal.title, () => pickGoal(key));
    } else if (mode !== "decode") {
      for (const [key, program] of Object.entries(PROGRAMS)) if (key !== "blank" || mode === "run") pickBtns[key] = toggle(modes, program.title, () => pick(key));
    }

    // A line above the buttons that says what to do next, in the two views where the buttons depend on it.
    // It keeps room for three lines so the buttons under it never move.
    if (["control", "build", "challenge"].includes(mode)) {
      lead = document.getElementById("lead");
      lead.hidden = false;
    }

    // The control unit's signals, in the control view
    if (mode === "control") {
      const s = group("signals", "Control signals");
      signalBtns = {};
      for (const name of Object.keys(SIGNALS)) {
        signalBtns[name] = toggle(s, CHIP[name], () => {
          chosen = chosen.includes(name) ? chosen.filter((n) => n !== name) : [...chosen, name];
        });
      }
      SimKit.button(s, { label: "Show me this step", onClick: () => { chosen = signalsFor(m).slice(); said = "These are the signals for this step. Press Tick the clock to see them work."; } });
    }

    // Places and parts, in the build view
    if (mode === "build") {
      const b = group("parts", "Build the machine");
      btns = {};
      if (phase !== "table") {
        SimKit.button(b, { label: "Previous place", onClick: () => movePlace(-1) });
        SimKit.button(b, { label: "Next place", onClick: () => movePlace(1) });
        kindBtns = {};
        for (const [kind, { name }] of Object.entries(KINDS)) kindBtns[kind] = SimKit.button(b, { label: `Put in: ${name}`, onClick: () => putIn(kind) });
        btns.connect = SimKit.button(b, { label: "Connect to the bus", onClick: connect });
        btns.out = SimKit.button(b, { label: "Take it out", onClick: takeOut });
        // The pins of the chosen part. No place has more than three. Pressing one opens the list of control lines.
        pinBtns = [0, 1, 2].map((i) => toggle(b, "", () => choosePin(i)));
        const l = group("lines", "Control lines from the control unit");
        lineBtns = {};
        for (const name of Object.keys(SIGNALS)) lineBtns[name] = toggle(l, CHIP[name], () => setLine(name));
        SimKit.button(l, { label: "No line", onClick: () => setLine(null) });
      }
      btns.test = SimKit.button(b, { label: "Test the machine", primary: true, onClick: testMachine });
      if (inFrame) SimKit.button(b, { label: phase === "table" ? "Keep this control unit" : "Keep this machine", onClick: keepBuild });

      // The control table: one row for fetch and one for each instruction, a button for every step.
      // It is a real table on the page, so its words wrap on a phone and a screen reader can walk it.
      const holder = document.getElementById("table");
      const table = document.createElement("table");
      table.className = "ctable";
      const caption = document.createElement("caption");
      caption.textContent = "The control table: which control lines are on at each step";
      table.append(caption);
      const head = table.createTHead().insertRow();
      for (const words of ["Row", "First step", "Second", "Third", "Check"]) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = words;
        head.append(th);
      }
      const body = table.createTBody();
      cellBtns = {};
      markCells = {};
      for (const row of ROWS) {
        const tr = body.insertRow();
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = row === "FETCH" ? "Fetch" : row;
        tr.append(th);
        for (let step = 0; step < 3; step++) {
          const td = tr.insertCell();
          if (step >= STANDARD[row].steps.length) continue;
          const button = document.createElement("button");
          button.type = "button";
          button.addEventListener("click", () => { cell = { row, step }; });
          td.append(button);
          cellBtns[`${row}.${step}`] = button;
        }
        markCells[row] = tr.insertCell();
      }
      holder.append(table);
      const s = group("signals", "Control lines for the chosen step");
      signalBtns = {};
      for (const name of Object.keys(SIGNALS)) signalBtns[name] = toggle(s, CHIP[name], () => toggleLine(name));
      const t = group("tablebtns", "Check the control table");
      needsBtn = SimKit.button(t, { label: "Runs: always", onClick: changeNeeds });
      SimKit.button(t, { label: "Check this row", primary: phase === "table", onClick: checkOneRow });
      SimKit.button(t, { label: "Check the whole table", onClick: checkWholeTable });
      SimKit.button(t, { label: "Clear this row", onClick: clearRow });
    }

    // The byte editor: an address to choose and eight bits to press, big enough for a thumb
    const edits = ["run", "decode", "challenge"].includes(mode);
    if (edits) {
      const e = group("editor", "Change one byte of memory");
      // These two go around: one press of Previous from address 0 reaches the numbers at the end of memory
      SimKit.button(e, { label: "Previous address", onClick: () => moveCursor(cursor.row === 0 ? 15 : -1, 0) });
      SimKit.button(e, { label: "Next address", onClick: () => moveCursor(cursor.row === 15 ? -15 : 1, 0) });
      const byte = document.createElement("div");
      byte.className = "byte";
      e.append(byte);
      bitBtns = [128, 64, 32, 16, 8, 4, 2, 1].map((worth, bit) => {
        const b = toggle(byte, "0", () => writeBit((m.ram[cursor.row] >> (7 - bit)) & 1 ? 0 : 1, bit));
        b.dataset.worth = worth;
        b.className = "bit";
        return b;
      });
    }

    // Checking a program, in the challenge view
    if (mode === "challenge") {
      const g = group("goal", "Check your program");
      const label = document.createElement("label");
      label.className = "control";
      label.textContent = "For your own idea: the numbers it should show, with commas";
      wantedBox = document.createElement("input");
      Object.assign(wantedBox, { type: "text", inputMode: "numeric", autocomplete: "off", placeholder: "3, 6, 9" });
      label.append(wantedBox);
      g.append(label);
      SimKit.button(g, { label: "Check my program", primary: true, onClick: checkProgram });
      SimKit.button(g, { label: "Clear memory", onClick: () => pickGoal(goalKey) });
      if (inFrame) SimKit.button(g, { label: "Keep this program", onClick: keepProgram });
    }

    // Buttons that drive the clock
    const b = document.getElementById("buttons");
    if (mode !== "decode") {
      btns = {
        ...btns,
        tick: SimKit.button(b, { label: "Tick the clock (T)", primary: mode !== "build" && mode !== "challenge", onClick: step }),
        run: mode === "control" ? null : SimKit.button(b, { label: "Run (R)", onClick: toggleRun }),
        over: SimKit.button(b, { label: "Start over (S)", onClick: startOver }),
      };
    }
    const labels = { d: "Display", w: "What just happened" };
    if (mode === "fetch") delete labels.d;
    if (edits) labels.byte = "Chosen byte";
    if (mode === "build") Object.assign(labels, { table: "Control table", gates: "The gates this makes" });
    if (mode === "challenge") labels.check = "Check";
    if (mode === "decode") delete labels.d, delete labels.w;
    readouts = SimKit.readouts(document.getElementById("readouts"), labels);

    // A click or tap chooses a place when building, or chooses a memory bit and flips it
    c.elt.addEventListener("click", (e) => {
      const r = c.elt.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * L.W;
      const y = ((e.clientY - r.top) / r.height) * L.H;
      if (mode === "build") {
        if (phase === "table") return;
        for (const [key, part] of Object.entries(L.parts)) if (x >= part.x && x <= part.x + part.w && y >= part.y && y <= part.y + part.h && key !== place) [place, pin] = [key, null];
        return;
      }
      if (!edits) return;
      for (let row = 0; row < 16; row++) {
        const at = ramRow(row);
        if (y < at.y || y > at.y + L.rowH || x < at.x || x > at.x + at.w) continue;
        const bit = Math.floor((x - at.cells) / L.ramCell);
        cursor.row = row;
        if (bit >= 0 && bit <= 7) writeBit((m.ram[row] >> (7 - bit)) & 1 ? 0 : 1, bit);
      }
    });

    // Keyboard shortcuts match the button labels. Space and Enter are left alone so they press the focused button,
    // and nothing is taken from a box someone is typing in.
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (k === "t" && mode !== "decode") step();
      else if (k === "r" && btns && btns.run) toggleRun();
      else if (k === "s" && mode !== "decode") startOver();
      else if ((k === "0" || k === "1") && edits) typeBit(Number(k));
      else if (document.activeElement === c.elt && k.startsWith("arrow")) {
        e.preventDefault();
        if (mode === "build" && phase !== "table") movePlace(k === "arrowup" || k === "arrowleft" ? -1 : 1);
        else if (edits) moveCursor(k === "arrowup" ? -1 : k === "arrowdown" ? 1 : 0, k === "arrowleft" ? -1 : k === "arrowright" ? 1 : 0);
      }
    });
  };

  // Keeps the canvas fitted when the window changes size
  p.windowResized = fit;

  // Writes words at a size and color
  function label(words, x, y, align, size, color) {
    p.noStroke();
    p.fill(color);
    p.textAlign(align, p.CENTER);
    p.textSize(size);
    p.text(words, x, y);
  }

  // A row of bit cells. A 1 is a filled yellow cell and a 0 an empty one, and each shows its digit,
  // so the value never depends on color alone.
  function cells(value, width, x, y, size, mark = -1) {
    for (let i = 0; i < width; i++) {
      const on = (value >> (width - 1 - i)) & 1;
      p.stroke(i === mark ? Chalk.pink : Chalk.dim);
      p.strokeWeight(i === mark ? 3 : 1);
      p.fill(on ? Chalk.yellow : Chalk.board);
      p.rect(x + i * size + 1, y + 1, size - 2, size - 2, 3);
      label(String(on), x + i * size + size / 2, y + size / 2 + 1, p.CENTER, size * 0.68, on ? inkOn(Chalk.yellow) : Chalk.chalk);
    }
  }

  // Where one memory row sits. A wide page shows two columns of eight; a narrow one shows one column of sixteen.
  function ramRow(row) {
    const ram = L.parts.ram;
    if (L.wide) {
      const x = ram.x + 12 + (row < 8 ? 0 : 345);
      return { x, y: ram.y + 26 + (row % 8) * L.rowH, cells: x + 62, w: 333 };
    }
    return { x: ram.x + 6, y: ram.y + 30 + row * L.rowH, cells: ram.x + 34, w: 330 };
  }

  // Whether a place has a part, and whether that part is joined up (always true outside the build view)
  const present = (key) => !build || Boolean(build[key]);
  const joined = (key) => !build || Boolean(build[key] && build[key].wired);

  // The box around a part. It lights yellow when the part drives the bus and green when it loads from it.
  // An empty place is a dashed outline, and the chosen place has a pink edge.
  function frame(key) {
    const part = L.parts[key];
    const drives = last && last.driver === key;
    const fights = last && last.fight && last.fight.includes(key);
    const loads = last && (last.loaders.includes(key) || (key === "flags" && last.signals.includes("flagsIn") && joined("flags") && !last.fight));
    const picked = mode === "build" && place === key;
    p.drawingContext.setLineDash(present(key) ? [] : [6, 5]);
    p.stroke(picked || fights ? Chalk.pink : drives ? Chalk.yellow : loads ? Chalk.green : Chalk.dim);
    p.strokeWeight(picked || drives || loads || fights ? 3 : 1.5);
    p.fill(SimKit.fade(p, drives ? Chalk.yellow : loads ? Chalk.green : Chalk.chalk, !present(key) ? 0 : drives || loads ? 28 : 10));
    p.rect(part.x, part.y, part.w, part.h, 8);
    p.drawingContext.setLineDash([]);
    return part;
  }

  // One dot for each pin of a part, while the machine is being built: hollow with no line on it,
  // solid with a line, and yellow on a tick when that line was on
  function pinDots(key, x, y) {
    if (!build || !build[key]) return;
    pinsOf(key).forEach((name, i) => {
      const wired = Boolean(build[key].pins[name]);
      const lit = last && last.live && last.live.includes(name);
      p.stroke(mode === "build" && place === key && pin === name ? Chalk.pink : lit ? Chalk.yellow : wired ? Chalk.chalk : Chalk.dim);
      p.strokeWeight(2);
      p.fill(lit ? Chalk.yellow : wired ? Chalk.chalk : Chalk.board);
      p.circle(x + i * 15, y, 9);
    });
  }
  // How far along a name ends, so the pin dots can follow it
  const after = (words, size) => { p.textSize(size); return p.textWidth(words); };

  // The control unit: a step counter, shown as three bits, and what its decoder reads the instruction as.
  // It is not on the bus. Its outputs are the control lines listed in the strip under the picture.
  function controlUnit() {
    if (!shows("control")) return;
    const part = frame("control");
    const empty = !present("control");
    const reading = !joined("control") ? "cannot see the instruction" : m.halted ? "clock stopped" : m.step < 2 ? `step ${m.step + 1}: fetch` : `step ${m.step + 1}: ${readAs(m.ir).split(" ")[0]}`;
    const note = empty ? "empty" : mode === "control" ? "you, in this view" : reading;
    if (L.wide) {
      label(part.name, part.x + 12, part.y + 16, p.LEFT, 15, empty ? Chalk.dim : Chalk.chalk);
      pinDots("control", part.x + 24 + after(part.name, 15), part.y + 16);
      label(empty ? "empty" : `Step counter, decoder and control table. ${note}`, part.x + 12, part.y + 48, p.LEFT, 13, Chalk.dim);
      if (!empty) cells(m.step + 1, 3, part.x + part.w - 12 - 3 * L.cell, part.y + 8, L.cell);
    } else {
      label(part.name, part.x + 8, part.y + 15, p.LEFT, 15, empty ? Chalk.dim : Chalk.chalk);
      pinDots("control", part.x + 20 + after(part.name, 15), part.y + 15);
      label(note, part.x + 8, part.y + 35, p.LEFT, 13, Chalk.dim);
      if (!empty) cells(m.step + 1, 3, part.x + part.w - 8 - 3 * L.cell, part.y + 15, L.cell);
    }
  }

  // A register: its name, its bits and the same value as an ordinary number
  function register(key, value, note) {
    if (!shows(key)) return;
    const part = frame(key);
    const empty = !present(key);
    if (empty) note = "empty";
    else if (build && build[key].kind !== PLACES[key].needs) note = `a ${build[key].kind}`;
    if (L.wide) {
      label(part.name, part.x + part.w / 2, part.y + 14, p.CENTER, 15, empty ? Chalk.dim : Chalk.chalk);
      if (!empty) cells(value, part.width, part.x + (part.w - part.width * L.cell) / 2, part.y + 27, L.cell);
      label(note, part.x + part.w / 2, part.y + (empty ? 44 : 60), p.CENTER, 13, Chalk.dim);
    } else {
      label(part.name, part.x + 8, part.y + 15, p.LEFT, 15, empty ? Chalk.dim : Chalk.chalk);
      pinDots(key, part.x + 20 + after(part.name, 15), part.y + 15);
      label(note, part.x + 8, part.y + 35, p.LEFT, 13, Chalk.dim);
      if (!empty) cells(value, part.width, part.x + part.w - 8 - part.width * L.cell, part.y + 15, L.cell);
    }
  }

  // Memory: every address, its eight bits, and how the byte reads
  function memory() {
    const part = frame("ram");
    if (!present("ram")) {
      label("Memory", part.x + part.w / 2, part.y + part.h / 2 - 12, p.CENTER, 15, Chalk.dim);
      label("empty", part.x + part.w / 2, part.y + part.h / 2 + 10, p.CENTER, 13, Chalk.dim);
      return;
    }
    const heading = L.wide ? "Memory: 16 bytes. Program and numbers share it." : "Memory: 16 bytes";
    label(heading, part.x + 12, part.y + 15, p.LEFT, 14, Chalk.chalk);
    pinDots("ram", part.x + 24 + after(heading, 14), part.y + 15);
    const data = mode === "challenge" || mode === "decode" ? null : PROGRAMS[programKey].data;
    const editing = Boolean(bitBtns);
    for (let row = 0; row < 16; row++) {
      const at = ramRow(row);
      const mid = at.y + L.rowH / 2;
      // The row the memory address register points at
      if (row === m.mar && mode !== "decode") {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.blue, 55));
        p.rect(at.x - 4, at.y, at.w + 4, L.rowH, 4);
      }
      // The row chosen for editing
      if (editing && row === cursor.row) {
        p.noFill();
        p.stroke(Chalk.pink);
        p.strokeWeight(1.5);
        p.rect(at.x - 4, at.y + 1, at.w + 4, L.rowH - 2, 4);
      }
      label(String(row), at.x + 18, mid, p.RIGHT, 13, Chalk.chalk);
      if (L.wide) label(bits(row, 4), at.x + 24, mid, p.LEFT, 12, Chalk.dim);
      cells(m.ram[row], 8, at.cells, at.y + (L.rowH - L.ramCell) / 2, L.ramCell, editing && cursor.row === row ? cursor.bit : -1);
      const reads = data && data.includes(row) ? `the number ${m.ram[row]}` : !data || programKey === "blank" ? `${readAs(m.ram[row])} or ${m.ram[row]}` : readAs(m.ram[row]);
      label(reads, at.cells + 8 * L.ramCell + 8, mid, p.LEFT, 13, row === m.pc && m.step === 0 && mode !== "decode" ? Chalk.yellow : Chalk.chalk);
    }
  }

  // The bus: eight wires side by side. A wire glows when its bit is 1 during the latest tick.
  function bus() {
    const value = last && last.bus !== null ? last.bus : null;
    const clash = last && last.fight;
    for (let i = 0; i < 8; i++) {
      const on = value !== null && (value >> (7 - i)) & 1;
      p.stroke(clash ? Chalk.pink : on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(on || clash ? 2.5 : 1);
      const off = (i - 3.5) * (L.wide ? 4 : 2.6);
      if (L.wide) p.line(L.trunk.x1, L.trunk.y + off, L.trunk.x2, L.trunk.y + off);
      else p.line(L.trunk.x + off, L.trunk.y1, L.trunk.x + off, L.trunk.y2);
    }
    if (L.wide) label("the bus: 8 wires", L.trunk.x1 + 112, L.trunk.y - 26, p.LEFT, 13, Chalk.dim);
  }

  // The short wire from each part to the bus, with an arrow showing which way the bits went.
  // A part that is not connected has a gap in its wire.
  function stubs() {
    for (const [key, part] of Object.entries(L.parts)) {
      if (part.side === "none" || !present(key) || !shows(key)) continue; // the flags and the control unit are not on the bus
      const s = stub(part);
      const drives = last && (last.driver === key || (last.fight && last.fight.includes(key)));
      const loads = last && last.loaders.includes(key);
      if (!joined(key)) {
        const mid = [(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2];
        const gap = [(s.to[0] - s.from[0]) * 0.22, (s.to[1] - s.from[1]) * 0.22];
        p.stroke(Chalk.dim);
        p.strokeWeight(2);
        p.line(...s.from, mid[0] - gap[0], mid[1] - gap[1]);
        p.line(mid[0] + gap[0], mid[1] + gap[1], ...s.to);
        p.fill(Chalk.board);
        p.circle(mid[0] - gap[0], mid[1] - gap[1], 6);
        p.circle(mid[0] + gap[0], mid[1] + gap[1], 6);
        continue;
      }
      if (!drives && !loads) {
        p.stroke(Chalk.dim);
        p.strokeWeight(2);
        p.line(...s.from, ...s.to);
        continue;
      }
      const [from, to] = drives ? [s.from, s.to] : [s.to, s.from];
      SimKit.arrow(p, from[0], from[1], to[0] - from[0], to[1] - from[1], last.fight ? Chalk.pink : drives ? Chalk.yellow : Chalk.green, "");
    }
  }

  // Two wires that do not go through the bus: the address from the MAR into memory, and the ALU's
  // carry and zero into the flags. Each is drawn only when both of its ends are in place.
  function wires() {
    const { mar, ram, alu, flags } = L.parts;
    if (mar && ram && present("mar") && present("ram")) {
      if (L.wide) {
        SimKit.arrow(p, mar.x + mar.w, mar.y + mar.h / 2, ram.x - mar.x - mar.w, 0, Chalk.blue, "");
        label("address", (mar.x + mar.w + ram.x) / 2, mar.y + mar.h / 2 - 12, p.CENTER, 13, Chalk.blue);
      } else {
        SimKit.arrow(p, mar.x + 150, mar.y + mar.h, 0, ram.y - mar.y - mar.h, Chalk.blue, "");
        label("address", mar.x + 160, mar.y + mar.h + 9, p.LEFT, 13, Chalk.blue);
      }
    }
    if (alu && flags && present("alu") && joined("flags")) {
      const x = L.wide ? alu.x + alu.w / 2 : alu.x + 150;
      SimKit.arrow(p, x, alu.y + alu.h, 0, flags.y - alu.y - alu.h, Chalk.dim, "");
    }
  }

  // The moving bits: a small bright block that travels from the driver, along the bus, into each loader.
  // Skipped when the device asks for reduced motion; the lit wires and arrows already show the path.
  function travel() {
    if (!last || last.bus === null || !last.driver || calm.matches) return;
    const t = (performance.now() - lastAt) / 650;
    if (t >= 1) return;
    const start = stub(L.parts[last.driver]);
    for (const key of last.loaders) {
      const end = stub(L.parts[key]);
      const path = [start.from, start.to, end.to, end.from];
      const lengths = [0, 1, 2].map((i) => Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]));
      let along = t * (lengths[0] + lengths[1] + lengths[2]);
      let leg = 0;
      while (leg < 2 && along > lengths[leg]) along -= lengths[leg++];
      const f = lengths[leg] ? along / lengths[leg] : 0;
      const x = path[leg][0] + (path[leg + 1][0] - path[leg][0]) * f;
      const y = path[leg][1] + (path[leg + 1][1] - path[leg][1]) * f;
      p.noStroke();
      p.fill(Chalk.yellow);
      p.rect(x - 7, y - 7, 14, 14, 3);
    }
  }

  // Under the picture: which step this is, the control signals that are on, and the value on the bus
  function strip() {
    const s = L.strip;
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.fill(SimKit.fade(p, Chalk.chalk, 10));
    p.rect(s.x, s.y, s.w, s.h, 8);
    if (mode === "decode") {
      const byte = m.ram[cursor.row];
      const ins = INSTRUCTIONS[byte >> 4];
      label(`Address ${cursor.row}`, s.x + 12, s.y + 20, p.LEFT, 15, Chalk.chalk);
      cells(byte >> 4, 4, s.x + 12, s.y + 36, 22);
      cells(byte & 15, 4, s.x + 112, s.y + 36, 22);
      label(ins ? ins.name : "no such code", s.x + 12, s.y + 76, p.LEFT, 14, Chalk.yellow);
      label(ins && !ins.operand ? "not used" : `address ${byte & 15}`, s.x + 112, s.y + 76, p.LEFT, 14, Chalk.blue);
      label("what to do", s.x + 12, s.y + 94, p.LEFT, 13, Chalk.dim);
      label("where", s.x + 112, s.y + 94, p.LEFT, 13, Chalk.dim);
      return;
    }
    const next = m.halted ? "Clock stopped" : m.step < 2 ? `Next tick: fetch, step ${m.step + 1} of 2` : `Next tick: ${readAs(m.ir)}, step ${m.step - 1}`;
    label(next, s.x + 12, s.y + 18, p.LEFT, 15, Chalk.chalk);
    label(L.wide ? `Ticks so far: ${m.ticks}` : `Ticks: ${m.ticks}`, s.x + s.w - 12, s.y + 18, p.RIGHT, 13, Chalk.dim);
    const picking = mode === "control";
    label(picking ? "Signals you have turned on:" : "Signals on in the last tick:", s.x + 12, s.y + 42, p.LEFT, 13, Chalk.dim);
    // One chip per signal, wrapping onto another line when the strip is narrow
    let x = s.x + 12;
    let y = s.y + 54;
    p.textSize(13);
    const list = picking ? chosen : last ? last.signals : [];
    for (const [i, name] of list.entries()) {
      const w = p.textWidth(CHIP[name]) + 18;
      if (x + w > s.x + s.w - 10) [x, y] = [s.x + 12, y + 24];
      // Out of room: say how many are left over instead of drawing past the edge
      const lastLine = y + 24 + 21 > s.y + s.h - 4;
      if (y + 21 > s.y + s.h - 4 || (lastLine && i < list.length - 1 && x + w + 70 > s.x + s.w - 10)) {
        label(`and ${list.length - i} more`, x, y + 11, p.LEFT, 13, Chalk.chalk);
        break;
      }
      const kind = SIGNALS[name].kind;
      p.stroke(kind === "out" ? Chalk.yellow : kind === "in" ? Chalk.green : Chalk.blue);
      p.strokeWeight(1.5);
      p.noFill();
      p.rect(x, y, w, 21, 10);
      label(CHIP[name], x + w / 2, y + 11, p.CENTER, 13, Chalk.chalk);
      x += w + 8;
    }
    if (!list.length && (picking || last)) label("none", x, y + 11, p.LEFT, 13, Chalk.chalk);
    if (L.wide && last && last.bus !== null) label(`On the bus: ${bits(last.bus)}`, s.x + s.w - 12, s.y + 42, p.RIGHT, 14, Chalk.yellow);
  }

  // Keeps the page's buttons and written lines in step with the machine
  function page() {
    if (readouts && mode !== "decode") {
      if (mode !== "fetch") readouts.set("d", !present("out") ? "no display yet" : m.shown.length ? `${m.out} (so far: ${m.shown.join(", ")})` : "nothing yet");
      readouts.set("w", said);
    }
    if (mode === "control") lead.textContent = `This step: ${aimFor(m)}`;
    if (mode === "build") {
      const has = build[place];
      const pins = pinsOf(place);
      if (phase !== "table") {
        const joinedTo = place === "flags" ? "wired to the ALU" : place === "control" ? "wired to the instruction register and the flags" : "connected to the bus";
        const lines = has ? pins.filter((name) => has.pins[name]).length : 0;
        const state = !has ? "Empty." : `${KINDS[has.kind].name} in place, ${has.wired ? joinedTo : "not connected yet"}, ${lines} of ${pins.length} control line${pins.length === 1 ? "" : "s"} wired.`;
        lead.textContent = `Chosen place: ${PLACES[place].name}, for ${PLACES[place].job}. ${state}`;
        btns.connect.textContent = place === "control" ? (has && has.wired ? "Unwire from the instruction register" : "Wire to the instruction register and flags") : place === "flags" ? (has && has.wired ? "Unwire from the ALU" : "Wire to the ALU") : has && has.wired ? "Disconnect from the bus" : "Connect to the bus";
        pinBtns.forEach((b, i) => {
          b.hidden = !has || !pins[i];
          if (b.hidden) return;
          b.textContent = `Pin "${SIGNALS[pins[i]].pin}": ${has.pins[pins[i]] ? `on ${CHIP[has.pins[pins[i]]]}` : "no line"}`;
          b.setAttribute("aria-pressed", String(pin === pins[i]));
        });
        document.getElementById("lines").hidden = !pin;
        if (pin) for (const [name, b] of Object.entries(lineBtns)) b.setAttribute("aria-pressed", String(has.pins[pin] === name));
      }
      // What the chosen step of the table is for. A step past the end of an instruction has no aim: it stays empty.
      const aim = cell.row === "FETCH" ? FETCH_AIMS[cell.step] : AIMS[cell.row][cell.step] || (cell.row === "NOP" ? "NOP does nothing, so its steps stay empty." : "If the instruction is finished by now, leave this step empty: an empty step sends the step counter back to fetch.");
      const stepSays = `Chosen step: ${cell.row === "FETCH" ? `fetch, step ${cell.step + 1}` : `${cell.row}, step ${cell.step + 3}`}. ${aim}`;
      if (phase === "table") lead.textContent = stepSays;
      else if (place === "control" && has) lead.textContent += ` ${stepSays}`;
      // The control table shows whenever there is a control unit to hold it and that place is the chosen one
      const table = tableNow();
      const open = Boolean(table) && (phase === "table" || place === "control");
      for (const id of ["table", "stepsay", "signals", "tablebtns"]) document.getElementById(id).hidden = !open;
      // The same sentence again just above the line buttons, so a phone needs no scroll back up for each step
      document.getElementById("stepsay").textContent = stepSays;
      if (open) {
        for (const row of ROWS) {
          table[row].steps.forEach((step, i) => {
            const b = cellBtns[`${row}.${i}`];
            if (!b) return;
            b.textContent = stepWords(step);
            b.setAttribute("aria-pressed", String(cell.row === row && cell.step === i));
          });
          const needs = table[row].needs;
          markCells[row].textContent = `${needs ? `only if ${needs === "c" ? "carry" : "zero"} is 1. ` : ""}${marks[row] ? (marks[row].pass ? "works" : "not yet") : ""}`;
        }
        const needs = table[cell.row].needs;
        needsBtn.hidden = cell.row === "FETCH";
        needsBtn.textContent = `${cell.row} runs: ${needs === "c" ? "only when carry is 1" : needs === "z" ? "only when zero is 1" : "always"}`;
        readouts.set("table", tableSaid || "Not checked yet. Choose a step, switch on its control lines, and check the row.");
        readouts.set("gates", lastLine ? gatesFor(table, lastLine) : "Switch a control line on in the table, and the gates that line needs are written here.");
      } else {
        readouts.set("table", table ? "Choose the control unit to see its table." : "No control unit yet.");
        readouts.set("gates", "");
      }
    }
    if (bitBtns) {
      readouts.set("byte", byteWords());
      bitBtns.forEach((b, bit) => {
        const on = (m.ram[cursor.row] >> (7 - bit)) & 1;
        b.textContent = String(on);
        b.setAttribute("aria-pressed", String(Boolean(on)));
        b.setAttribute("aria-label", `bit worth ${b.dataset.worth}: ${on}`);
      });
    }
    const lit = mode === "build" ? (tableNow() ? tableNow()[cell.row].steps[cell.step] : []) : chosen;
    if (signalBtns) for (const [name, b] of Object.entries(signalBtns)) b.setAttribute("aria-pressed", String(lit.includes(name)));
    if (mode === "challenge") {
      lead.textContent = `Goal: ${GOALS[goalKey].task}`;
      readouts.set("check", verdict || "not checked yet");
    }
    for (const [key, b] of Object.entries(pickBtns)) b.setAttribute("aria-pressed", String(key === (mode === "challenge" ? goalKey : programKey)));
    if (btns && btns.run) btns.run.textContent = running ? "Pause (R)" : "Run (R)";
  }

  // Draws the whole machine, then updates the readouts and button labels
  p.draw = () => {
    p.scale(p.width / L.W);
    SimKit.grid(p, 40);
    if (mode !== "decode") {
      bus();
      stubs();
    }
    memory();
    // The ALU always shows A + B, or A - B while the control unit holds "subtract" on
    const minus = signalsFor(m).includes("subtract") || (mode === "control" && chosen.includes("subtract")) || (last && last.signals.includes("subtract") && last.step >= 2 && m.step === 0);
    const adder = alu(m, minus);
    register("pc", m.pc, `next: address ${m.pc}`);
    register("mar", m.mar, `looking at ${m.mar}`);
    register("ir", m.ir, readAs(m.ir));
    register("a", m.a, `${m.a}`);
    register("alu", adder.value, minus ? "A − B right now" : "A + B right now");
    register("flags", (m.c << 1) | m.z, "C carry, Z zero");
    if (mode !== "decode") wires();
    register("b", m.b, `${m.b}`);
    register("out", m.out, `shows ${m.out}`);
    controlUnit();
    strip();
    if (mode !== "decode") travel();
    page();
  };
});
