// verilog-bench/sketch.js - A box to write a part in Verilog, and a drawing of what it does when tried.
//
// rules.js reads the text and runs it. This file is the text box, the buttons, and the drawing under them:
// a truth table for a part made of wires, and a timing diagram for a part with a clock. The page address
// picks the group of tasks a lesson opens:
//   ?mode=wires   a NAND gate, a multiplexer, a decoder for two bits, one bit of the ALU   (assign)
//   ?mode=clock   a flip-flop, one bit of a register, a counter for two bits               (always @(posedge clk))
// and &task=mux opens one of the group's tasks first.
//
// Reading the picture:
//   yellow  a 1
//   green   an output that came out as it should
//   pink    an output that came out wrong, with what it should have been beside it

const V = VerilogBench;
const asked = new URLSearchParams(location.search);
const group = V.GROUPS[asked.get("mode")] ? asked.get("mode") : "wires";
const keys = V.GROUPS[group];
const HINTS = {
  wires: "The text in the box describes a part. An <b>assign</b> line says what a wire always carries: <b>~</b> is NOT, <b>&amp;</b> is AND, <b>|</b> is OR, <b>^</b> is XOR. Change the text, then press <b>Check my part</b> to try every combination of inputs.",
  clock: "These parts remember. A <b>reg</b> holds its bit between ticks, and <b>always @(posedge clk)</b> says what it takes at each tick, written with <b>&lt;=</b>. Change the text, then press <b>Check my part</b> to run the clock.",
};

const W = 540;
const WIDEST = 620;
const box = document.getElementById("source");
const inFrame = window.parent !== window;

let task = keys.includes(asked.get("task")) ? asked.get("task") : keys[0];
const texts = Object.fromEntries(keys.map((key) => [key, V.TASKS[key].starter]));
const results = {}; // the last check of each task, or nothing when its text has changed since
const passed = {};
let note = "";
let touched = false;
let readouts, taskButtons, redraw = () => {}, resize = () => {};

const spec = () => V.TASKS[task];

// The height of the drawing for the chosen task, in drawing units
const ROW = 28;
const WAVE = 52;
const heightOf = (key) => (V.TASKS[key].want ? 44 + 2 ** V.TASKS[key].inputs.length * ROW + 64 : 16 + (V.TASKS[key].inputs.length + V.TASKS[key].outputs.length) * WAVE + 96);

function refresh() {
  if (!readouts) return;
  const { errors } = V.read(box.value);
  const result = results[task];
  const count = V.parts(box.value);
  readouts.set("check", note || (errors.length ? `Line ${errors[0].line}: ${errors[0].message}` : result ? result.words : `Not checked yet${passed[task] ? " since you changed it" : ""}. Press Check my part.`));
  readouts.set("gates", count ? count.words : "fix the text first");
  readouts.set("done", `${keys.filter((key) => passed[key]).length} of ${keys.length} parts work`);
  note = "";
  redraw();
}
function open(key) {
  task = key;
  box.value = texts[key];
  box.rows = Math.max(7, box.value.split("\n").length + 2);
  document.getElementById("goal").textContent = `${spec().title}. ${spec().goal}`;
  taskButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(keys[i] === key)));
  resize();
  refresh();
}
function checkNow() {
  results[task] = V.check(box.value, task);
  if (results[task].pass) passed[task] = true;
  refresh();
}
function edited() {
  touched = true;
  texts[task] = box.value;
  delete results[task];
  refresh();
}
// Tab puts two spaces in the box, as a code editor does. Escape lets a keyboard leave the box the usual way.
let tabLeaves = false;
box.addEventListener("keydown", (event) => {
  if (event.key === "Escape") return void (tabLeaves = true);
  if (event.key !== "Tab" || event.shiftKey || tabLeaves) return void (tabLeaves = false);
  event.preventDefault();
  box.setRangeText("  ", box.selectionStart, box.selectionEnd, "end");
  edited();
});

// Keeping work: bright's "keep this" messages (see the-machine/sketch.js). Every part of the group is kept
// together as one text. That text is itself a Verilog file: a note with the part's name, then its module.
const header = (key) => `// ${V.TASKS[key].title}${passed[key] ? " (works)" : ""}`;
function keepAll() {
  const text = keys.map((key) => `${header(key)}\n${texts[key].trim()}`).join("\n\n").slice(0, 8000);
  // nosemgrep: wildcard-postmessage-configuration (a sandboxed frame has no origin to name; nothing private is sent)
  window.parent.postMessage({ sim: "keep", name: group === "clock" ? "My clocked parts in Verilog" : "My parts in Verilog", text, state: { task } }, "*");
  note = "Handing your Verilog to the page to keep.";
  refresh();
}
window.addEventListener("message", (event) => {
  if (event.source !== window.parent || !event.data || typeof event.data !== "object") return;
  const { sim, ok, saved, state, text, why } = event.data;
  if (sim === "kept") {
    note = saved ? "Kept in your notebook. Your Verilog opens again here just as it is now." : why === "look" ? "You are looking at kept work, so nothing was saved." : ok ? "Nobody is signed in, so it was not saved. Sign in to keep it in your notebook." : "It could not be kept just now. Try again in a moment.";
    return refresh();
  }
  // Kept text comes back only into a bench that has not been touched yet
  if (sim !== "restore" || typeof text !== "string" || text.length > 8000 || touched) return;
  let back = 0;
  const lines = text.split("\n");
  keys.forEach((key) => {
    const from = lines.findIndex((line) => line === `// ${V.TASKS[key].title}` || line === `// ${V.TASKS[key].title} (works)`);
    if (from < 0) return;
    const rest = lines.slice(from + 1);
    const to = rest.findIndex((line) => keys.some((other) => line === `// ${V.TASKS[other].title}` || line === `// ${V.TASKS[other].title} (works)`));
    const kept = rest.slice(0, to < 0 ? rest.length : to).join("\n").trim();
    if (!kept) return;
    texts[key] = kept;
    if (V.check(kept, key).pass) passed[key] = true;
    back += 1;
  });
  if (!back) return;
  if (state && keys.includes(state.task) && !asked.get("task")) task = state.task;
  note = "The Verilog you kept is back in the box.";
  open(task);
});

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p); // bright keeps words readable in its own frame
    const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * heightOf(task)) / W));
    p.redraw();
  };
  resize = fit;
  redraw = () => p.redraw();
  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, heightOf(task)).parent(stage);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").innerHTML = HINTS[group];
    const row = document.getElementById("tasks");
    taskButtons = keys.map((key) => SimKit.button(row, { label: V.TASKS[key].title, onClick: () => open(key) }));
    box.addEventListener("input", edited);
    const b = document.getElementById("buttons");
    SimKit.button(b, { label: "Check my part", primary: true, onClick: checkNow });
    SimKit.button(b, { label: "Start this part again", onClick: () => { texts[task] = spec().starter; delete results[task]; open(task); } });
    if (inFrame) SimKit.button(b, { label: "Keep my Verilog", onClick: keepAll });
    readouts = SimKit.readouts(document.getElementById("readouts"), { check: "Check", gates: "As gates, this text is", done: "So far" });
    open(task);
  };
  p.windowResized = fit;

  // A truth table: every combination of inputs, what the part should give, and what the text gave
  function table() {
    const t = spec();
    const result = results[task];
    const cols = t.inputs.length + t.outputs.length;
    const left = 16;
    const inW = Math.min(64, 250 / t.inputs.length);
    const outLeft = left + t.inputs.length * inW + 22;
    const outW = (W - 16 - outLeft) / t.outputs.length;
    p.textSize(cols > 5 ? 16 : 19);
    p.fill(Chalk.dim);
    p.textAlign(p.CENTER, p.CENTER);
    t.inputs.forEach((n, i) => p.text(n, left + i * inW + inW / 2, 22));
    t.outputs.forEach((n, i) => p.text(n, outLeft + i * outW + outW / 2, 22));
    const rowsEnd = 44 + 2 ** t.inputs.length * ROW;
    p.textSize(16);
    p.textAlign(p.LEFT, p.TOP);
    p.text(result && result.rows.length ? "A green row came out right. A pink row shows what your part gave, then what it should give in ( )." : "This is what each output should be. Press Check my part to try your text against it.", left, rowsEnd + 12, W - 32, 50);
    p.textAlign(p.CENTER, p.CENTER);
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.line(outLeft - 11, 10, outLeft - 11, rowsEnd);
    p.noStroke();
    for (let n = 0; n < 2 ** t.inputs.length; n++) {
      const y = 44 + n * ROW + ROW / 2;
      const values = Object.fromEntries(t.inputs.map((name, i) => [name, (n >> (t.inputs.length - 1 - i)) & 1]));
      const want = t.want(values);
      const row = result && result.rows[n];
      if (row) {
        p.fill(SimKit.fade(p, row.ok ? Chalk.green : Chalk.pink, row.ok ? 40 : 70));
        p.rect(outLeft - 4, y - ROW / 2 + 2, W - 12 - outLeft, ROW - 4, 6);
      }
      p.textSize(20);
      t.inputs.forEach((name, i) => { p.fill(values[name] ? Chalk.yellow : Chalk.chalk); p.text(values[name], left + i * inW + inW / 2, y + 1); });
      t.outputs.forEach((name, i) => {
        const x = outLeft + i * outW + outW / 2;
        if (!row) { p.fill(want[name] ? Chalk.yellow : Chalk.chalk); return p.text(want[name], x, y + 1); }
        const wrong = row.got[name] !== want[name];
        p.fill(wrong ? Chalk.chalk : row.got[name] ? Chalk.yellow : Chalk.chalk);
        p.text(wrong ? `${row.got[name]}  (${want[name]})` : row.got[name], x, y + 1);
      });
    }
  }

  // A timing diagram: each input and output as a line that steps between 0 and 1 as the check changes the inputs
  function waves() {
    const t = spec();
    const result = results[task];
    const names = [...t.inputs, ...t.outputs];
    const left = 78;
    const stepW = (W - left - 16) / t.script.length;
    // Rebuild the inputs over time from the script; outputs come from the check's rows
    const levels = Object.fromEntries(names.map((n) => [n, []]));
    const now = Object.fromEntries(t.inputs.map((n) => [n, 0]));
    t.script.forEach((step, i) => {
      Object.assign(now, step.set);
      t.inputs.forEach((n) => levels[n].push(now[n]));
      t.outputs.forEach((n) => levels[n].push(result && result.rows[i] ? result.rows[i].got[n] : null));
    });
    names.forEach((n, r) => {
      const base = 16 + r * WAVE + WAVE - 14;
      const high = base - 26;
      const isOut = r >= t.inputs.length;
      p.noStroke();
      p.fill(isOut ? Chalk.chalk : Chalk.dim);
      p.textSize(19);
      p.textAlign(p.RIGHT, p.CENTER);
      p.text(n, left - 12, base - 13);
      p.stroke(Chalk.grid);
      p.strokeWeight(1);
      p.line(left, base, W - 16, base);
      let before = 0;
      levels[n].forEach((v, i) => {
        const x = left + i * stepW;
        if (v !== null) {
          p.stroke(v ? Chalk.yellow : Chalk.chalk);
          p.strokeWeight(3);
          const y = v ? high : base;
          if (v !== before) p.line(x, before ? high : base, x, y);
          p.line(x, y, x + stepW, y);
          before = v;
        }
        const want = isOut && t.script[i].want ? t.script[i].want[n] : undefined;
        if (want === undefined) return;
        const ok = v === null ? null : v === want;
        p.noFill();
        p.stroke(ok === null ? Chalk.dim : ok ? Chalk.green : Chalk.pink);
        p.strokeWeight(ok === false ? 4 : 3);
        p.circle(x + stepW / 2, want ? high : base, 13);
      });
    });
    // Number the ticks under the clock's rises
    const foot = 16 + names.length * WAVE + 12;
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(16);
    p.textAlign(p.CENTER, p.CENTER);
    let ticks = 0;
    t.script.forEach((step, i) => { if (step.set.clk === 1) p.text(`${++ticks}`, left + i * stepW + stepW / 2, foot); });
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("tick", left - 12, foot);
    p.textAlign(p.LEFT, p.TOP);
    p.text(result && result.rows.length ? "Time runs left to right. A ring is a look at the output: green came out right, pink came out wrong." : "Time runs left to right. A ring marks a moment the output will be looked at, and the level it should be at.", 16, foot + 18, W - 32, 50);
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    p.noStroke();
    if (spec().want) table();
    else waves();
    p.pop();
  };
});
