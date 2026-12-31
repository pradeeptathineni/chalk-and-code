// the-machine/sketch.js - Draws the small computer from machine.js and lets you run it one clock tick at a time.
//
// machine.js holds the rules (what each instruction does, which part may drive the bus).
// This file only draws the parts, moves the bits along the bus, and handles buttons, taps and keys.
//
// Reading the picture:
//   yellow  the part putting its value on the bus this tick, and bits that are 1
//   green   the parts taking the value off the bus
//   blue    the memory row the memory address register is pointing at
//   pink    the bit you are editing
// Nothing needs dragging: click or tap a memory bit to flip it, or use the keys shown on the buttons.

// machine.js is loaded first, so its names (PROGRAMS, tick, bits and the rest) are already here to use.

// Short names for the control signals, shown as chips under the picture
const CHIP = {
  pcOut: "PC out", ramOut: "memory out", irOut: "IR out", aOut: "A out", aluOut: "adder out",
  marIn: "MAR in", ramIn: "memory in", irIn: "IR in", aIn: "A in", bIn: "B in", outIn: "display in",
  pcIn: "PC in", pcCount: "PC count", subtract: "subtract", flagsIn: "flags in", halt: "halt",
};

// State shared by the logic, the buttons and the drawing
let programKey = "add";
let saved = PROGRAMS.add.bytes.slice(); // memory as loaded or as you last edited it; Start over returns to this
let m = newMachine(saved);
let last = null; // what the latest tick did, kept so the picture can go on showing it
let lastAt = 0; // when that tick happened, in milliseconds, for the moving bits
let running = false;
let runTimer = null;
let cursor = { row: 0, bit: 0 }; // the memory bit being edited; bit 0 is the leftmost
let said = "Press Tick the clock to take the first step.";
// Page widgets, filled in during setup
let readouts, btns;

// People who ask their device for less motion get no moving bits, only the lit paths
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

// Loads one of the ready-made programs and starts from a stopped, zeroed machine
function pick(key) {
  programKey = key;
  saved = PROGRAMS[key].bytes.slice();
  startOver();
  said = `${PROGRAMS[key].title}. ${PROGRAMS[key].about}`;
}

// Zeros every register and puts memory back the way it was loaded or last edited
function startOver() {
  stopRun();
  m = newMachine(saved);
  last = null;
  said = "Everything is back at zero. Memory holds the program.";
}

// One clock tick
function step() {
  if (m.halted) {
    said = "The clock has stopped. Press Start over to run the program again.";
    stopRun();
    return;
  }
  last = tick(m);
  lastAt = performance.now();
  said = sayTick(last, m);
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

// Writes one bit of memory where the cursor is. Editing changes the running machine and the saved copy.
function writeBit(value) {
  const mask = 1 << (7 - cursor.bit);
  for (const store of [m.ram, saved]) store[cursor.row] = value ? store[cursor.row] | mask : store[cursor.row] & ~mask;
  said = `Address ${cursor.row} now holds ${bits(m.ram[cursor.row])}, which reads as ${readAs(m.ram[cursor.row])} or the number ${m.ram[cursor.row]}.`;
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

// The p5 sketch: setup builds the page controls, draw repaints the machine each frame
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let L; // the layout in use: where every part sits, in drawing units

  // Two layouts. A wide page puts the bus across the middle; a phone puts it down the right side
  // and stacks the parts, so every bit stays big enough to tap.
  function layout(wide) {
    if (wide) {
      const box = (x, w, extra = {}) => ({ x, y: 352, w, h: 76, side: "below", ...extra });
      return {
        wide, W: 960, H: 664, cell: 16, ramCell: 20, rowH: 27,
        trunk: { x1: 20, x2: 940, y: 300 },
        parts: {
          mar: { x: 20, y: 150, w: 100, h: 76, side: "above", name: "MAR", width: 4 },
          ram: { x: 250, y: 20, w: 690, h: 244, side: "above", name: "Memory" },
          pc: box(20, 100, { name: "PC", width: 4 }),
          ir: box(128, 150, { name: "IR", width: 8 }),
          a: box(286, 150, { name: "A", width: 8 }),
          alu: box(444, 150, { name: "ALU", width: 8 }),
          flags: { x: 444, y: 436, w: 150, h: 76, side: "none", name: "Flags", width: 2 },
          b: box(602, 150, { name: "B", width: 8 }),
          out: box(760, 150, { name: "Display", width: 8 }),
        },
        strip: { x: 20, y: 524, w: 920, h: 124 },
      };
    }
    const row = (y, extra = {}) => ({ x: 14, y, w: 400, h: 46, side: "left", ...extra });
    return {
      wide, W: 480, H: 1042, cell: 22, ramCell: 22, rowH: 24,
      trunk: { x: 448, y1: 20, y2: 862 },
      parts: {
        pc: row(20, { name: "PC", width: 4 }),
        mar: row(72, { name: "MAR", width: 4 }),
        ram: { x: 14, y: 124, w: 400, h: 416, side: "left", name: "Memory" },
        ir: row(546, { name: "IR", width: 8 }),
        a: row(598, { name: "A", width: 8 }),
        alu: row(650, { name: "ALU", width: 8 }),
        flags: row(702, { name: "Flags", width: 2, side: "none" }),
        b: row(754, { name: "B", width: 8 }),
        out: row(806, { name: "Display", width: 8 }),
      },
      strip: { x: 14, y: 878, w: 452, h: 150 },
    };
  }

  // Picks the layout for the page width and sizes the canvas to match
  function fit() {
    const wide = (stage.clientWidth || 800) >= 620;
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

  // Builds the canvas, buttons, readouts, click handling and keys
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(960, 640);
    c.parent(stage);
    fit();
    p.textFont("Helvetica");
    // The canvas can take keyboard focus, so arrow keys can move through memory without scrolling the page
    c.elt.tabIndex = 0;
    c.elt.setAttribute("role", "img");
    c.elt.setAttribute("aria-label", "a small computer: memory, registers, an ALU and a display joined by one bus. With this picture focused, arrow keys choose a memory bit and 0 or 1 writes it. What each clock tick does is written below.");

    // Buttons that load a program
    const modes = document.getElementById("modes");
    for (const [key, program] of Object.entries(PROGRAMS)) SimKit.button(modes, { label: program.title, onClick: () => pick(key) });

    // Buttons that drive the clock and edit memory
    const b = document.getElementById("buttons");
    btns = {
      tick: SimKit.button(b, { label: "Tick the clock (T)", primary: true, onClick: step }),
      run: SimKit.button(b, { label: "Run (R)", onClick: toggleRun }),
      over: SimKit.button(b, { label: "Start over (S)", onClick: startOver }),
      zero: SimKit.button(b, { label: "Write 0", onClick: () => typeBit(0) }),
      one: SimKit.button(b, { label: "Write 1", onClick: () => typeBit(1) }),
    };
    readouts = SimKit.readouts(document.getElementById("readouts"), { d: "Display", w: "What just happened" });

    // A click or tap on a memory bit chooses it and flips it
    c.elt.addEventListener("click", (e) => {
      const r = c.elt.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * L.W;
      const y = ((e.clientY - r.top) / r.height) * L.H;
      for (let row = 0; row < 16; row++) {
        const at = ramRow(row);
        if (y < at.y || y > at.y + L.rowH) continue;
        const bit = Math.floor((x - at.cells) / L.ramCell);
        if (bit < 0 || bit > 7) continue;
        cursor = { row, bit };
        writeBit((m.ram[row] >> (7 - bit)) & 1 ? 0 : 1);
      }
    });

    // Keyboard shortcuts match the button labels. Space and Enter are left alone so they press the focused button.
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "t") step();
      else if (k === "r") toggleRun();
      else if (k === "s") startOver();
      else if (k === "0" || k === "1") typeBit(Number(k));
      else if (document.activeElement === c.elt && k.startsWith("arrow")) {
        e.preventDefault();
        moveCursor(k === "arrowup" ? -1 : k === "arrowdown" ? 1 : 0, k === "arrowleft" ? -1 : k === "arrowright" ? 1 : 0);
        said = `Address ${cursor.row}, bit ${cursor.bit + 1} of 8. It holds ${(m.ram[cursor.row] >> (7 - cursor.bit)) & 1}.`;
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
      label(String(on), x + i * size + size / 2, y + size / 2 + 1, p.CENTER, size * 0.62, on ? Chalk.board : Chalk.dim);
    }
  }

  // Where one memory row sits. A wide page shows two columns of eight; a phone shows one column of sixteen.
  function ramRow(row) {
    const ram = L.parts.ram;
    if (L.wide) {
      const x = ram.x + 12 + (row < 8 ? 0 : 345);
      return { x, y: ram.y + 26 + (row % 8) * L.rowH, cells: x + 62 };
    }
    return { x: ram.x + 8, y: ram.y + 28 + row * L.rowH, cells: ram.x + 72 };
  }

  // The box around a part. It lights yellow when the part drives the bus and green when it loads from it.
  function frame(key) {
    const part = L.parts[key];
    const drives = last && last.driver === key;
    const loads = last && (last.loaders.includes(key) || (key === "flags" && last.signals.includes("flagsIn")));
    p.stroke(drives ? Chalk.yellow : loads ? Chalk.green : Chalk.dim);
    p.strokeWeight(drives || loads ? 3 : 1.5);
    p.fill(SimKit.fade(p, drives ? Chalk.yellow : loads ? Chalk.green : Chalk.chalk, drives || loads ? 28 : 10));
    p.rect(part.x, part.y, part.w, part.h, 8);
    return part;
  }

  // A register: its name, its bits and the same value as an ordinary number
  function register(key, value, note) {
    const part = frame(key);
    if (L.wide) {
      label(part.name, part.x + part.w / 2, part.y + 14, p.CENTER, 15, Chalk.chalk);
      cells(value, part.width, part.x + (part.w - part.width * L.cell) / 2, part.y + 27, L.cell);
      label(note, part.x + part.w / 2, part.y + 60, p.CENTER, 13, Chalk.dim);
    } else {
      label(part.name, part.x + 10, part.y + 15, p.LEFT, 15, Chalk.chalk);
      label(note, part.x + 10, part.y + 33, p.LEFT, 12, Chalk.dim);
      cells(value, part.width, part.x + part.w - 10 - part.width * L.cell, part.y + 12, L.cell);
    }
  }

  // Memory: every address, its eight bits, and how the byte reads
  function memory() {
    const part = frame("ram");
    label("Memory: 16 bytes. Program and numbers share it.", part.x + 12, part.y + 14, p.LEFT, 14, Chalk.chalk);
    const data = PROGRAMS[programKey].data;
    for (let row = 0; row < 16; row++) {
      const at = ramRow(row);
      const mid = at.y + L.rowH / 2;
      // The row the memory address register points at
      if (row === m.mar) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.blue, 55));
        p.rect(at.x - 4, at.y, (L.wide ? 337 : 384), L.rowH, 4);
      }
      label(String(row).padStart(2, " "), at.x + 18, mid, p.RIGHT, 13, Chalk.chalk);
      label(bits(row, 4), at.x + 24, mid, p.LEFT, 11, Chalk.dim);
      cells(m.ram[row], 8, at.cells, at.y + (L.rowH - L.ramCell) / 2, L.ramCell, cursor.row === row ? cursor.bit : -1);
      const reads = data.includes(row) ? `the number ${m.ram[row]}` : programKey === "blank" ? `${readAs(m.ram[row])} or ${m.ram[row]}` : readAs(m.ram[row]);
      label(reads, at.cells + 8 * L.ramCell + 8, mid, p.LEFT, 13, row === m.pc && m.step === 0 ? Chalk.yellow : Chalk.chalk);
    }
  }

  // The bus: eight wires side by side. A wire glows when its bit is 1 during the latest tick.
  function bus() {
    const value = last && last.bus !== null ? last.bus : null;
    for (let i = 0; i < 8; i++) {
      const on = value !== null && (value >> (7 - i)) & 1;
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(on ? 2.5 : 1);
      const off = (i - 3.5) * 4;
      if (L.wide) p.line(L.trunk.x1, L.trunk.y + off, L.trunk.x2, L.trunk.y + off);
      else p.line(L.trunk.x + off, L.trunk.y1, L.trunk.x + off, L.trunk.y2);
    }
    if (L.wide) label("the bus: 8 wires", L.trunk.x1 + 112, L.trunk.y - 26, p.LEFT, 13, Chalk.dim);
    else {
      p.push();
      p.translate(L.trunk.x + 22, L.trunk.y1 + 4);
      p.rotate(Math.PI / 2);
      label("the bus: 8 wires", 0, 0, p.LEFT, 13, Chalk.dim);
      p.pop();
    }
  }

  // The short wire from each part to the bus, with an arrow showing which way the bits went
  function stubs() {
    for (const [key, part] of Object.entries(L.parts)) {
      if (part.side === "none") continue; // the flags hang off the ALU, not the bus
      const s = stub(part);
      const drives = last && last.driver === key;
      const loads = last && last.loaders.includes(key);
      if (!drives && !loads) {
        p.stroke(Chalk.dim);
        p.strokeWeight(2);
        p.line(...s.from, ...s.to);
        continue;
      }
      const [from, to] = drives ? [s.from, s.to] : [s.to, s.from];
      SimKit.arrow(p, from[0], from[1], to[0] - from[0], to[1] - from[1], drives ? Chalk.yellow : Chalk.green, "");
    }
  }

  // Two wires that do not go through the bus: the address from the MAR into memory, and the ALU's
  // carry and zero into the flags.
  function wires() {
    const { mar, ram, alu, flags } = L.parts;
    if (L.wide) {
      SimKit.arrow(p, mar.x + mar.w, mar.y + mar.h / 2, ram.x - mar.x - mar.w, 0, Chalk.blue, "");
      label("address", (mar.x + mar.w + ram.x) / 2, mar.y + mar.h / 2 - 12, p.CENTER, 13, Chalk.blue);
      SimKit.arrow(p, alu.x + alu.w / 2, alu.y + alu.h, 0, flags.y - alu.y - alu.h, Chalk.dim, "");
    } else {
      SimKit.arrow(p, mar.x + 150, mar.y + mar.h, 0, ram.y - mar.y - mar.h, Chalk.blue, "");
      label("address", mar.x + 160, mar.y + mar.h - 10, p.LEFT, 12, Chalk.blue);
      SimKit.arrow(p, alu.x + 150, alu.y + alu.h, 0, flags.y - alu.y - alu.h, Chalk.dim, "");
    }
  }

  // The moving bits: a small bright block that travels from the driver, along the bus, into each loader.
  // Skipped when the device asks for reduced motion; the lit wires and arrows already show the path.
  function travel() {
    if (!last || last.bus === null || calm.matches) return;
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
    const next = m.halted ? "Clock stopped" : m.step < 2 ? `Next tick: fetch, step ${m.step + 1} of 2` : `Next tick: carry out ${readAs(m.ir)}, step ${m.step - 1}`;
    label(next, s.x + 12, s.y + 18, p.LEFT, 15, Chalk.chalk);
    label(`Ticks so far: ${m.ticks}`, s.x + s.w - 12, s.y + 18, p.RIGHT, 13, Chalk.dim);
    label("Control signals on in the last tick:", s.x + 12, s.y + 44, p.LEFT, 13, Chalk.dim);
    // One chip per signal, wrapping onto another line when the strip is narrow
    let x = s.x + 12;
    let y = s.y + 58;
    p.textSize(13);
    for (const name of last ? last.signals : []) {
      const w = p.textWidth(CHIP[name]) + 18;
      if (x + w > s.x + s.w - 10) [x, y] = [s.x + 12, y + 26];
      const kind = SIGNALS[name].kind;
      p.stroke(kind === "out" ? Chalk.yellow : kind === "in" ? Chalk.green : Chalk.blue);
      p.strokeWeight(1.5);
      p.noFill();
      p.rect(x, y, w, 22, 11);
      label(CHIP[name], x + w / 2, y + 11, p.CENTER, 13, Chalk.chalk);
      x += w + 8;
    }
    if (last && !last.signals.length) label("none", x, y + 11, p.LEFT, 13, Chalk.chalk);
    if (last && last.bus !== null) label(`On the bus: ${bits(last.bus)}`, s.x + 12, s.y + s.h - 14, p.LEFT, 14, Chalk.yellow);
  }

  // Draws the whole machine, then updates the readouts and button labels
  p.draw = () => {
    p.scale(p.width / L.W);
    SimKit.grid(p, 40);
    bus();
    stubs();
    memory();
    const ins = readAs(m.ir);
    // The adder always shows A + B, or A - B while the control unit holds "subtract" on
    const minus = signalsFor(m).includes("subtract") || (last && last.signals.includes("subtract") && last.step >= 2 && m.step === 0);
    const adder = alu(m, minus);
    register("pc", m.pc, `next: address ${m.pc}`);
    register("mar", m.mar, `looking at ${m.mar}`);
    register("ir", m.ir, ins);
    register("a", m.a, `${m.a}`);
    register("alu", adder.value, minus ? "A − B right now" : "A + B right now");
    register("flags", (m.c << 1) | m.z, "C carry   Z zero");
    wires();
    register("b", m.b, `${m.b}`);
    register("out", m.out, `shows ${m.out}`);
    strip();
    travel();
    readouts.set("d", m.shown.length ? `${m.out} (so far: ${m.shown.join(", ")})` : "nothing yet");
    readouts.set("w", said);
    btns.run.textContent = running ? "Pause (R)" : "Run (R)";
  };
});
