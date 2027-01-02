// hex-digits/sketch.js - Draws a byte as eight bits and two hexadecimal digits, and a screen color as six digits.
//
// Two views, picked with the buttons or the page address:
//   ?mode=byte   tap bits and watch the two digits, count up past 9 and past F, and make a target (default)
//   ?mode=color  six digits, two each for red, green, and blue: tap above a digit to raise it and below to lower it
// The numbers come from model.js. Nothing needs dragging: tap, or use the keys the hint names.

const W = 540;
const H = HexDigits;
const VIEWS = ["byte", "color"];
const HEIGHTS = { byte: 520, color: 500 };
const TITLES = { byte: "A byte as two hex digits", color: "A color as a hex code" };
const HINTS = {
  byte: "Tap a bit to flip it. Each group of four bits is one hex digit. Keys: arrows move the box, Enter flips the bit.",
  color: "Two digits each for red, green, and blue. Tap above a digit to raise it and below it to lower it. Keys: arrows left and right move, up and down change the digit.",
};
// Byte view: the eight bit boxes, left to right, and the lookup table
const BIT = { xs: [32, 87, 142, 197, 293, 348, 403, 458], y: 46, w: 50, h: 56 };
const GRID = { top: 338, w: 127, h: 43, left: 16 };
// Color view: the six digit columns, in three pairs
const COL = { xs: [86, 150, 228, 292, 370, 434], w: 60, top: 196, mid: 270, bottom: 344 };
const CHANNELS = [
  { key: "r", name: "Red", tint: () => Chalk.pink },
  { key: "g", name: "Green", tint: () => Chalk.green },
  { key: "b", name: "Blue", tint: () => Chalk.blue },
];

let view = "byte";
let byte = 0;
let target = null; // the byte to make, or null
let made = 0; // which target comes next
let focus = 0; // the keyboard's box: a bit or a digit, counted from the left
let color = "#000000";
let mystery = null; // the color to match, or null
let nextMystery = 0;
let shown = false; // whether the mystery's code is showing
let readouts, viewBtns, btns;
let groups = 1; // how many groups of four bits are on show: the second arrives when asked for, or when a count passes F

function setView(v) {
  view = VIEWS.includes(v) ? v : "byte";
  focus = v === "color" || groups > 1 ? 0 : 4;
  const box = document.getElementById("readouts");
  box.textContent = "";
  readouts = SimKit.readouts(box, view === "byte" ? { one: "Bits", two: "Hex", three: "Decimal", four: "Target" } : { one: "Code", two: "Red, green, blue", three: "Mystery color" });
  refresh();
  window.dispatchEvent(new Event("hex-digits-view"));
}
function flipBit(i) {
  byte = H.flip(byte, 7 - i);
  refresh();
}
function moveDigit(i, by) {
  color = H.nudge(color, i, by);
  refresh();
}
// What the notes under the color say about the mystery
function mysteryWords() {
  if (!mystery) return "none yet";
  const c = H.compare(color, mystery);
  if (c.same) return `matched: it was ${mystery}`;
  return `red is ${c.r}, green is ${c.g}, blue is ${c.b}${shown ? `. Its code is ${mystery}` : ""}`;
}

function refresh() {
  if (!btns) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  if (byte > 15 || (target !== null && target > 15)) groups = 2;
  btns.more.style.display = view === "byte" && groups === 1 ? "" : "none";
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const isByte = view === "byte";
  for (const k of ["up", "down", "clear", "target"]) btns[k].style.display = isByte ? "" : "none";
  for (const k of ["mystery", "show", "black"]) btns[k].style.display = isByte ? "none" : "";
  if (isByte) {
    readouts.set("one", `${H.bits(byte).slice(0, 4)} ${H.bits(byte).slice(4)}`);
    readouts.set("two", H.hex(byte));
    readouts.set("three", String(byte));
    readouts.set("four", target === null ? "none yet" : byte === target ? `you made ${H.hex(target)}` : `make ${H.hex(target)}`);
    return;
  }
  const c = H.parse(color);
  readouts.set("one", color);
  readouts.set("two", `${c.r}, ${c.g}, ${c.b}`);
  readouts.set("three", mysteryWords());
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * HEIGHTS[view]) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };
  window.addEventListener("hex-digits-view", () => stage && fit());

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, HEIGHTS.byte).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "A byte", onClick: () => setView("byte") }), SimKit.button(views, { label: "A color", onClick: () => setView("color") })];
    const row = document.getElementById("buttons");
    btns = {
      more: SimKit.button(row, {
        label: "Add four more bits",
        onClick: () => {
          groups = 2;
          refresh();
          document.getElementById("stage").focus();
        },
      }),
      up: SimKit.button(row, {
        label: "Add 1",
        primary: true,
        onClick: () => {
          byte = H.step(byte, 1);
          refresh();
        },
      }),
      down: SimKit.button(row, {
        label: "Take away 1",
        onClick: () => {
          byte = H.step(byte, -1);
          refresh();
        },
      }),
      clear: SimKit.button(row, {
        label: "Clear",
        onClick: () => {
          byte = 0;
          refresh();
        },
      }),
      target: SimKit.button(row, {
        label: "New target",
        onClick: () => {
          target = H.targets[made % H.targets.length];
          made++;
          refresh();
        },
      }),
      mystery: SimKit.button(row, {
        label: "Mystery color",
        primary: true,
        onClick: () => {
          mystery = H.mysteries[nextMystery % H.mysteries.length];
          nextMystery++;
          shown = false;
          refresh();
        },
      }),
      show: SimKit.button(row, {
        label: "Show its code",
        onClick: () => {
          shown = true;
          refresh();
        },
      }),
      black: SimKit.button(row, {
        label: "Back to black",
        onClick: () => {
          color = "#000000";
          refresh();
        },
      }),
    };
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    // ?byte=B4 and ?color=3366CC set the start (for pictures and tests)
    if (/^[0-9a-fA-F]{2}$/.test(asked.get("byte") || "")) byte = H.fromHex(asked.get("byte"));
    if (/^[0-9a-fA-F]{6}$/.test(asked.get("color") || "")) color = `#${asked.get("color").toUpperCase()}`;
    setView(wanted || "byte");

    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * W) / r.width;
      if (view === "byte") {
        if (y < BIT.y - 8 || y > BIT.y + BIT.h + 8) return;
        BIT.xs.forEach((bx, i) => {
          if ((groups > 1 || i > 3) && x >= bx - 2 && x <= bx + BIT.w + 2) {
            focus = i;
            flipBit(i);
          }
        });
        return;
      }
      if (y < COL.top || y > COL.bottom) return;
      COL.xs.forEach((cx, i) => {
        if (x >= cx - 2 && x <= cx + COL.w + 2) {
          focus = i;
          moveDigit(i, y < COL.mid ? 1 : -1);
        }
      });
    });
    stage.addEventListener("keydown", (e) => {
      const count = view === "byte" ? 8 : 6;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const first = view === "byte" && groups === 1 ? 4 : 0;
        focus = first + ((focus - first + (e.key === "ArrowLeft" ? count - first - 1 : 1)) % (count - first));
      } else if (view === "byte" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        flipBit(focus);
      } else if (view === "color" && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        moveDigit(focus, e.key === "ArrowUp" ? 1 : -1);
      }
    });
    new ResizeObserver(fit).observe(stage);
  };

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };
  const focused = () => document.activeElement === stage;

  function drawByte() {
    const all = H.bits(byte);
    const { high, low } = H.halves(byte);
    // The bits, in two groups of four, each under its place value
    BIT.xs.forEach((x, i) => {
      if (groups === 1 && i < 4) return;
      const on = all[i] === "1";
      words(String([8, 4, 2, 1][i % 4]), x + BIT.w / 2, BIT.y - 16, 19, Chalk.dim, p.CENTER);
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(on ? 3 : 1.5);
      p.fill(on ? SimKit.fade(p, Chalk.yellow, 50) : Chalk.board);
      p.rect(x, BIT.y, BIT.w, BIT.h, 8);
      words(all[i], x + BIT.w / 2, BIT.y + BIT.h / 2 + 1, 32, on ? Chalk.yellow : Chalk.chalk, p.CENTER);
      if (i === focus && focused()) {
        p.noFill();
        p.stroke(Chalk.chalk);
        p.strokeWeight(1.5);
        p.rect(x - 4, BIT.y - 4, BIT.w + 8, BIT.h + 8, 10);
      }
    });
    // Each group's digit under it
    [high, low].forEach((n, g) => {
      const left = BIT.xs[g * 4];
      if (groups === 1 && g === 0) {
        words("Four bits make", left + 107, 150, 20, Chalk.dim, p.CENTER);
        words("one hex digit.", left + 107, 176, 20, Chalk.dim, p.CENTER);
        words("Count past F to see more.", left + 107, 214, 18, Chalk.dim, p.CENTER);
        return;
      }
      const mid = left + 107;
      p.stroke(Chalk.dim);
      p.strokeWeight(2);
      p.noFill();
      p.line(left, 114, left, 122);
      p.line(left, 122, left + 215, 122);
      p.line(left + 215, 114, left + 215, 122);
      p.line(mid, 122, mid, 132);
      words(H.digit(n), mid, 168, 58, Chalk.yellow, p.CENTER);
      words(n > 9 ? `${H.digit(n)} stands for ${n}` : `worth ${n}`, mid, 214, 19, Chalk.chalk, p.CENTER);
      words(g === 0 ? "the sixteens digit" : "the ones digit", mid, 238, 18, Chalk.dim, p.CENTER);
    });
    words(groups === 1 ? `${all.slice(4)} is the digit ${H.digit(low)}` : `Hex ${H.hex(byte)} is ${H.sum(byte)}`, W / 2, 276, 21, Chalk.chalk, p.CENTER);
    if (target !== null) {
      const done = byte === target;
      words(done ? `You made ${H.hex(target)}. Press New target for another.` : `Target: make ${H.hex(target)}`, W / 2, 308, 20, done ? Chalk.green : Chalk.yellow, p.CENTER);
    }
    // The sixteen digits beside their bits, with the two in use marked
    H.table.forEach((row, n) => {
      const x = GRID.left + (n % 4) * GRID.w;
      const y = GRID.top + Math.floor(n / 4) * GRID.h;
      const on = n === low || (groups > 1 && n === high);
      if (on) {
        p.noFill();
        p.stroke(Chalk.yellow);
        p.strokeWeight(2);
        p.rect(x + 2, y + 3, GRID.w - 4, GRID.h - 6, 6);
      }
      words(row.digit, x + 14, y + GRID.h / 2, 22, on ? Chalk.yellow : Chalk.chalk);
      words(row.bits, x + 46, y + GRID.h / 2, 20, on ? Chalk.yellow : Chalk.dim);
    });
  }

  function drawColor() {
    const mine = H.parse(color);
    const d = H.digits(color);
    // The color itself, beside the mystery when there is one
    const half = mystery ? 245 : 500;
    p.stroke(Chalk.dim);
    p.strokeWeight(1.5);
    p.fill(mine.r, mine.g, mine.b);
    p.rect(20, 14, half, 118, 10);
    words(mystery ? "your color" : "the color this code makes", 20 + half / 2, 150, 18, Chalk.dim, p.CENTER);
    if (mystery) {
      const m = H.parse(mystery);
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.fill(m.r, m.g, m.b);
      p.rect(275, 14, 245, 118, 10);
      words("the mystery color", 397, 150, 18, Chalk.dim, p.CENTER);
    }
    // The six digits, with an arrow above and below each
    words("#", 52, COL.mid + 2, 44, Chalk.chalk, p.CENTER);
    COL.xs.forEach((x, i) => {
      const tint = CHANNELS[Math.floor(i / 2)].tint();
      const mid = x + COL.w / 2;
      p.noStroke();
      p.fill(d[i] < 15 ? tint : Chalk.grid);
      p.triangle(mid, COL.top + 8, mid - 15, COL.top + 30, mid + 15, COL.top + 30);
      p.fill(d[i] > 0 ? tint : Chalk.grid);
      p.triangle(mid, COL.bottom - 8, mid - 15, COL.bottom - 30, mid + 15, COL.bottom - 30);
      p.stroke(tint);
      p.strokeWeight(2);
      p.fill(Chalk.board);
      p.rect(x, COL.mid - 32, COL.w, 64, 8);
      words(H.digit(d[i]), mid, COL.mid + 2, 42, Chalk.chalk, p.CENTER);
      if (i === focus && focused()) {
        p.noFill();
        p.stroke(Chalk.chalk);
        p.strokeWeight(1.5);
        p.rect(x - 4, COL.top, COL.w + 8, COL.bottom - COL.top, 10);
      }
    });
    // Each pair's name, its value in decimal, and a bar from 0 to 255
    CHANNELS.forEach((ch, k) => {
      const left = COL.xs[k * 2];
      const wide = COL.w * 2 + 4;
      const n = mine[ch.key];
      words(`${ch.name} ${n}`, left + wide / 2, 368, 20, ch.tint(), p.CENTER);
      p.noFill();
      p.stroke(Chalk.dim);
      p.strokeWeight(1.5);
      p.rect(left, 386, wide, 12, 4);
      p.noStroke();
      p.fill(ch.tint());
      p.rect(left, 386, (wide * n) / 255, 12, 4);
    });
    if (mystery) {
      const c = H.compare(color, mystery);
      if (c.same) words(`Matched. The mystery color was ${mystery}.`, W / 2, 440, 20, Chalk.green, p.CENTER);
      else {
        words(`Red is ${c.r}. Green is ${c.g}. Blue is ${c.b}.`, W / 2, 432, 19, Chalk.yellow, p.CENTER);
        if (shown) words(`Its code is ${mystery}.`, W / 2, 462, 19, Chalk.chalk, p.CENTER);
      }
    } else words("Each pair runs from 00 (off) to FF (full).", W / 2, 440, 19, Chalk.dim, p.CENTER);
  }

  p.draw = () => {
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "byte") drawByte();
    else drawColor();
    p.pop();
  };
});
