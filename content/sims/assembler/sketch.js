// assembler/sketch.js - A program written in words on one side, the sixteen bytes it becomes on the other.
//
// The assembler itself is Machine.assemble in the-machine/machine.js, tested there. This file is the text box,
// the buttons, and a drawing of memory. The bytes are made again on every change, so a learner sees each
// line turn into its byte as they type, and a mistake is named by its line without anything being lost.
//   ?program=add|count  which example is in the box at the start

const W = 540;
const WIDEST = 620;
const ROW = 30;
const TOP = 44;
const H = TOP + 16 * ROW + 16;

const EXAMPLES = {
  add: ["LOAD 12   ; first number", "ADD 13    ; add the second", "OUT       ; show it", "HALT", "at 12", "38", "27"].join("\n"),
  count: ["LOAD start", "again: OUT", "SUB one", "JUMPZ done  ; zero yet?", "JUMP again", "done: OUT", "HALT", "at 14", "one: 1", "start: 5"].join("\n"),
};

const box = document.getElementById("source");
const inFrame = window.parent !== window;
let made = Machine.assemble("");
let ran = "";
let live = null; // the machine being stepped through
let note = "";
let readouts;

// What running the bytes on the machine shows on its display
function runIt() {
  if (made.errors.length) return (ran = "Fix the lines above first. A program with a mistake in it makes no bytes for that line.");
  const m = Machine.newMachine(made.bytes);
  const shown = Machine.run(m);
  ran = `${shown.length ? `The display showed ${shown.slice(0, 16).join(", ")}${shown.length > 16 ? " and more" : ""}` : "The display showed nothing"}${m.halted ? `, and the machine halted after ${m.ticks} ticks.` : ", and the machine had not halted after 2,000 ticks."}`;
}
function assembleNow() {
  live = null;
  made = Machine.assemble(box.value);
  ran = "";
  refresh();
}
function refresh() {
  if (!readouts) return;
  const lines = made.filled.length;
  readouts.set("made", made.errors.length ? `${made.errors.length} ${made.errors.length === 1 ? "line needs" : "lines need"} fixing` : `${lines} ${lines === 1 ? "byte" : "bytes"} from ${lines} ${lines === 1 ? "line" : "lines"}`);
  readouts.set("what", made.errors.length ? made.errors.slice(0, 3).map((e) => `Line ${e.line}: ${e.message}`).join(" ") : note || ran || "Every line became one byte. Press Run it to see what the machine does with them.");
  note = "";
}
// One whole instruction: tick until the machine is ready to fetch the next
function stepOne() {
  if (made.errors.length) return runIt();
  if (!live || live.halted) live = Machine.newMachine(made.bytes);
  const at = live.pc;
  do Machine.tick(live); while (!live.halted && live.step !== 0 && live.ticks < 2000);
  ran = `Address ${at}: ${Machine.readAs(live.ram[at])}. The accumulator holds ${live.a}, the display shows ${live.shown.length ? live.out : "nothing yet"}.${live.halted ? " Halted. Step again to start over." : ` Next: address ${live.pc}.`}`;
}
// Hands the program to the page that holds this simulation, which may keep it in the learner's notebook (bright's "keep this")
function keepIt() {
  window.parent.postMessage({ sim: "keep", name: "My assembly program", text: box.value.slice(0, 8000), state: { bytes: made.bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("") } }, location.origin);
  note = "Handing your program to the page to keep.";
  refresh();
}
window.addEventListener("message", (event) => {
  if (event.source !== window.parent || !event.data || typeof event.data !== "object") return;
  const { sim, ok, saved, text } = event.data;
  if (sim === "kept") note = saved ? "Kept in your notebook. It will be in the box the next time you open this lesson." : ok ? "Nobody is signed in, so it was not saved. Sign in to keep it in your notebook." : "It could not be kept just now. Try again in a moment.";
  // Kept words come back only into a box that still holds the example it opened with
  else if (sim === "restore" && typeof text === "string" && text.trim() && text.length <= 8000 && Object.values(EXAMPLES).includes(box.value)) {
    box.value = text;
    made = Machine.assemble(box.value);
    note = "The program you kept is back in the box.";
  } else return;
  refresh();
});

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p); // bright keeps words readable in its own frame
    const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
    p.resizeCanvas(w, Math.round((w * H) / W));
  };
  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    fit();
    p.textFont("Helvetica");
    p.frameRate(12);
    const wanted = new URLSearchParams(window.location.search).get("program");
    box.value = EXAMPLES[wanted] || EXAMPLES.add;
    box.addEventListener("input", assembleNow);
    const row = document.getElementById("buttons");
    SimKit.button(row, { label: "Run it", primary: true, onClick: () => { live = null; runIt(); refresh(); } });
    SimKit.button(row, { label: "Step one instruction", onClick: () => { stepOne(); refresh(); p.redraw(); } });
    SimKit.button(row, { label: "Example: add two numbers", onClick: () => { box.value = EXAMPLES.add; assembleNow(); } });
    SimKit.button(row, { label: "Example: count down with a loop", onClick: () => { box.value = EXAMPLES.count; assembleNow(); } });
    if (inFrame) SimKit.button(row, { label: "Keep this program", onClick: keepIt });
    readouts = SimKit.readouts(document.getElementById("readouts"), { made: "Assembled", what: "What is happening" });
    assembleNow();
  };
  p.windowResized = fit;
  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    p.noStroke();
    p.textSize(18);
    p.fill(Chalk.dim);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("address", 16, 20);
    p.text("byte", 120, 20);
    p.text("as an instruction", 262, 20);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("as a number", W - 16, 20);
    for (let address = 0; address < 16; address++) {
      const y = TOP + address * ROW + ROW / 2;
      const byte = live ? live.ram[address] : made.bytes[address];
      const filled = made.filled.includes(address);
      if (filled) {
        p.fill(SimKit.fade(p, Chalk.green, 45));
        p.rect(8, y - ROW / 2 + 2, W - 16, ROW - 4, 6);
      }
      // While stepping, the instruction about to be carried out is ringed
      if (live && !live.halted && live.pc === address) {
        p.noFill();
        p.stroke(Chalk.yellow);
        p.strokeWeight(3);
        p.rect(8, y - ROW / 2 + 2, W - 16, ROW - 4, 6);
        p.noStroke();
      }
      // Every byte can be read both ways. The machine decides which by where its program counter is, so both are shown
      p.fill(filled ? Chalk.chalk : Chalk.dim);
      p.textSize(19);
      p.textAlign(p.LEFT, p.CENTER);
      p.text(`${address}`, 16, y + 1);
      p.text(`${Machine.bits(byte >> 4, 4)} ${Machine.bits(byte & 15, 4)}`, 120, y + 1);
      p.text(Machine.readAs(byte), 262, y + 1);
      p.textAlign(p.RIGHT, p.CENTER);
      p.text(`${byte}`, W - 16, y + 1);
    }
    p.pop();
  };
});
