// binary-counter/sketch.js - Row of bits shown as lamps or fingers, with the number they make.
//
// A bit is 1 (lamp on, finger up) or 0 (lamp off, finger down).
// The place values from the right are 1, 2, 4, 8, 16, 32, 64, 128.
// The number is the sum of the place values of the bits that are 1.
// With n bits the biggest number is 2^n - 1. One more wraps around to 0.
//
// Nothing here needs dragging: click or tap a lamp, press a button, use the
// slider with the arrow keys, or press a key.


// Canvas size in drawing units (the canvas scales to fit the page). A phone gets its own, with larger lamps
let W = 960;
let H = 480;
let narrow = false;
let wanted = null; // a number to make

// Current state: how many bits, the number they hold, and the message shown
let nBits = 5;
let value = 0; // the number, 0 to 2^nBits - 1
let note = "Flip a lamp to start.";

// Auto-count state: running flag, start time and the number it started from
let auto = false;
let autoStart = 0;
let autoFrom = 0;

// Page controls, filled in by setup
let readouts, numSlider, autoBtn, sizeBtns, fingerBox;

// Offer three row sizes and restore the count button label when stopped
const SIZES = [4, 5, 8];
const AUTO_LABEL = "Count up by itself";


// With all bits on, the number is one less than the next place value
const maxValue = () => 2 ** nBits - 1;


// Divide away smaller places. An odd whole part means bit k is 1
const bitOf = (v, k) => Math.floor(v / 2 ** k) % 2;


// Where each bit sits (x of its center), bit 0 on the right
// On a phone eight bits take two rows of four, the small places in the lower row
const across = () => (narrow ? Math.min(nBits, nBits === 8 ? 4 : 5) : nBits);
const rowOf = (k) => (narrow && nBits === 8 && k < 4 ? 1 : 0);
const slotX = (k) => {
  const inRow = narrow && nBits === 8 ? k % 4 : k;
  return W / 2 + ((across() - 1) / 2 - inRow) * (narrow ? Math.min(100, W / across()) : Math.min(100, 840 / nBits));
};
const slotY = (k) => (narrow ? 170 + rowOf(k) * 260 : 250);


// Sets the number, keeps the slider in step and shows a message
function setValue(v, msg) {
  value = v;
  note = msg || "";
  if (numSlider) numSlider.set(value);
}


// Flips one bit by adding or removing its place value
function toggleBit(k) {
  if (k >= nBits) return;
  stopAuto();

  // Keys start at 1, but the ones place has index 0
  const was = bitOf(value, k);
  setValue(value + (was ? -1 : 1) * 2 ** k, `Bit ${k + 1} (worth ${2 ** k}) is now ${was ? 0 : 1}.`);
}


// Adds d by hand, which also stops the automatic count
function add(d) {
  stopAuto();
  step(d);
}


// Moves the number by d, wrapping around at both ends because the bits run out
function step(d) {
  const next = value + d;
  if (next > maxValue()) setValue(0, `${nBits} bits can't hold ${next}, so the count wraps around to 0.`);
  else if (next < 0) setValue(maxValue(), `Below 0 wraps around to ${maxValue()}.`);
  else setValue(next, "");
}


// Switches to n bits and keeps the number inside the new range
function setBits(n) {
  nBits = n;
  stopAuto();

  // Change the slider limit before fitting the number to the new range
  if (numSlider) numSlider.input.max = maxValue();
  setValue(Math.min(value, maxValue()), `Now ${n} bits: the numbers run from 0 to ${maxValue()}.`);
  if (wanted !== null && wanted > maxValue()) wanted = null;
  refresh();
  window.dispatchEvent(new Event("resize"));
}


// Turns the automatic count off and resets its button
function stopAuto() {
  auto = false;
  if (autoBtn) autoBtn.textContent = AUTO_LABEL;
}


// The sum of place values that makes the number, such as "8 + 2 = 10"
function sumText() {
  const parts = [];
  for (let k = nBits - 1; k >= 0; k--) if (bitOf(value, k)) parts.push(2 ** k);
  return parts.length ? `${parts.join(" + ")} = ${value}` : "0";
}


// The bits as text, biggest place first, such as "01010"
function bitString() {
  let s = "";
  for (let k = nBits - 1; k >= 0; k--) s += bitOf(value, k);
  return s;
}


// Marks the button for the current bit count as selected
function refresh() {
  if (!sizeBtns) return;

  // Give screen readers the same selection shown by the button color
  sizeBtns.forEach((b, i) => {
    b.className = SIZES[i] === nBits ? "primary" : "";
    b.setAttribute("aria-pressed", SIZES[i] === nBits ? "true" : "false");
  });
}


// Use the same bit positions for drawing and for taps
new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;

  // True when the "Show bits as fingers" box is ticked
  const fingersOn = () => fingerBox && fingerBox.value();

  // Builds the canvas, buttons, slider, readouts and input handlers
  p.setup = () => {
    stage = document.getElementById("stage");
    const c = p.createCanvas(W, H);
    c.parent(stage);
    p.textFont("Helvetica");

    // Buttons: bit count, add or take one, reset and auto-count
    const buttons = document.getElementById("buttons");
    sizeBtns = SIZES.map((n) => SimKit.button(buttons, { label: `${n} bits`, onClick: () => setBits(n) }));
    SimKit.button(buttons, { label: "Add 1 (+)", onClick: () => add(1) });
    SimKit.button(buttons, { label: "Take 1 (-)", onClick: () => add(-1) });
    SimKit.button(buttons, { label: "Reset to 0", onClick: () => { stopAuto(); setValue(0, "Back to 0."); } });

    // Let learners pause the count to inspect the bits
    autoBtn = SimKit.button(buttons, {
      label: AUTO_LABEL,
      // Start the clock at the current number so paused time never counts
      onClick: () => {
        auto = !auto;
        autoStart = p.millis();
        autoFrom = value;
        autoBtn.textContent = auto ? "Stop" : AUTO_LABEL;
      },
    });

    // The number slider and the fingers option, then the text readouts
    SimKit.button(buttons, { label: "Give me a number to make", onClick: () => {
      stopAuto();
      do wanted = 1 + Math.floor(Math.random() * maxValue()); while (wanted === value);
      setValue(0, `Make ${wanted} by flipping lamps.`);
    } });

    const controls = document.getElementById("controls");
    numSlider = SimKit.slider(controls, {
      label: "Number",
      min: 0,
      max: maxValue(),
      step: 1,
      value: 0,
      digits: 0,
      // Stop counting so the next tick cannot undo a manual choice
      onChange: (v) => {
        stopAuto();
        value = v;
        note = "";
      },
    });

    // Both views share the same number and place-value sum
    fingerBox = SimKit.checkbox(controls, { label: "Show bits as fingers" });
    readouts = SimKit.readouts(document.getElementById("readouts"), { b: "Binary", d: "Decimal", s: "Sum", m: "Note" });
    refresh();
    p.windowResized();

    // One pointer listener covers mouse, touch and pen: a press on a bit flips it
    // A click, not a press, so that a finger starting to scroll flips nothing
    stage.addEventListener("click", (e) => {
      // Convert the press to drawing units even on a small screen
      const r = c.elt.getBoundingClientRect();
      const x = ((e.clientX - r.left) * W) / r.width;
      const y = ((e.clientY - r.top) * H) / r.height;

      // Use the same target for a lamp and a folded or raised finger
      for (let k = 0; k < nBits; k++) {
        if (Math.abs(x - slotX(k)) < 48 && Math.abs(y - slotY(k)) < 100) return toggleBit(k);
      }
    });

    // Keyboard shortcuts: 1 to 8 flip bits, + and - step, 0 resets
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Match only our shortcuts so arrow keys still move the focused slider
      const k = e.key;
      if (k >= "1" && k <= "8") toggleBit(Number(k) - 1);
      else if (k === "+" || k === "=") add(1);
      else if (k === "-" || k === "_") add(-1);
      else if (k === "0") { stopAuto(); setValue(0, "Back to 0."); }
    });
  };

  // Keep the whole row visible when the window changes size
  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 420 : 960;
    H = narrow ? (nBits === 8 ? 640 : 380) : 480;
    SimKit.fit(p, stage, W / H);
  };

  // Advances the auto-count, then draws the bits and updates the readouts
  p.draw = () => {
    // One count every 0.9 s, starting from where the number was
    if (auto) {
      const ticks = Math.floor((p.millis() - autoStart) / 900);
      // The remainder restarts the count after all possible values
      const want = (autoFrom + ticks) % (maxValue() + 1);
      if (want !== value) setValue(want, want === 0 ? `${nBits} bits can't hold ${maxValue() + 1}, so the count wraps around to 0.` : "");
    }

    // Scale the drawing to fit the available width
    p.scale(p.width / W);
    SimKit.grid(p, 40);

    // Show the range so learners can predict when the count wraps
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(16);
    p.textAlign(p.CENTER, p.CENTER);
    const met = wanted !== null && value === wanted;
    p.fill(wanted === null ? Chalk.dim : met ? Chalk.green : Chalk.yellow);
    p.textSize(narrow ? 20 : 16);
    p.text(wanted === null ? `${nBits} bits: the numbers run from 0 to ${maxValue()}` : met ? `You made ${wanted}.` : `Make ${wanted}`, W / 2, narrow ? 28 : 40);

    // Read each bit from the number shown below the row
    for (let k = 0; k < nBits; k++) drawBit(k, bitOf(value, k));

    // The same number written both ways
    p.fill(Chalk.chalk);
    p.textSize(narrow ? 20 : 30);
    p.text(`${bitString()} in binary = ${value} in decimal`, W / 2, H - (narrow ? 22 : 50));

    // Repeat the result outside the canvas with the sum and any wrap message
    readouts.set("b", bitString());
    readouts.set("d", String(value));
    readouts.set("s", sumText());
    readouts.set("m", note || "–");
  };

  // Draws one bit: its place value, a lamp or finger, its 0 or 1 and its key
  function drawBit(k, on) {
    const x = slotX(k);
    const SLOT_Y = slotY(k);
    const place = 2 ** k;

    // Place value above the bit, yellow when that bit counts
    p.noStroke();
    p.fill(on ? Chalk.yellow : Chalk.dim);
    p.textSize(22);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(place, x, SLOT_Y - 100);
    p.textSize(14);
    p.fill(Chalk.dim);
    if (k === 0) p.text("ones place", x, SLOT_Y - 80);

    if (!fingersOn()) {
      // A lamp: lit with a glow for 1, dark for 0
      if (on) {
        p.fill(SimKit.fade(p, Chalk.yellow, 45));
        p.circle(x, SLOT_Y, 120);
        p.fill(SimKit.fade(p, Chalk.yellow, 90));
        p.circle(x, SLOT_Y, 86);
      }
      p.fill(on ? Chalk.yellow : Chalk.grid);
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(3);
      p.circle(x, SLOT_Y, 64);
    } else {
      // A finger: tall for 1, folded down for 0
      const h = on ? 150 : 50;
      p.fill(on ? Chalk.yellow : Chalk.grid);
      p.stroke(on ? Chalk.yellow : Chalk.dim);
      p.strokeWeight(3);
      p.rect(x - 24, SLOT_Y + 75 - h, 48, h, 24);
    }

    // The bit's value and the key that flips it
    p.noStroke();
    p.fill(on ? Chalk.yellow : Chalk.chalk);
    p.textSize(34);
    p.text(on ? 1 : 0, x, SLOT_Y + (narrow ? 100 : 110));
    p.fill(Chalk.dim);
    p.textSize(14);
    if (!narrow) p.text(`key ${k + 1}`, x, SLOT_Y + 142);
  }
});
