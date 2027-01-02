// two-slits/sketch.js - Draws waves from two openings, and the bands they make on a screen.
//
// Two views, picked with the buttons or the page address:
//   ?mode=tank   a ripple tank seen from above; tap anywhere to compare the two paths to that point (default)
//   ?mode=light  light through two slits onto a screen, with a ruler and two markers to measure the bands
// The numbers come from model.js. Tap or drag, use the sliders, or use the arrow keys.

const W = 540;
const HEIGHTS = { tank: 500, light: 468 };
// Tank view: the wall with its openings, the water, and the far side where brightness is drawn. 8 pixels to a centimeter.
const TK = { wall: 44, right: 452, mid: 250, scale: 8, cell: 2, strip: 458, graph: 484 };
// Light view: the screen seen face on, 20 pixels to a millimeter, with 0 in the middle
const LV = { left: 30, right: 510, mid: 270, top: 234, tall: 96, scale: 20 };

const S = TwoSlitsModel;
const VIEWS = ["tank", "light"];
const TITLES = { tank: "Ripple tank: two openings", light: "Light through two slits" };
const HINTS = {
  tank: "Waves spread from two openings in a wall. Tap the water or drag the marker: the lines show the path from each opening. Keys: arrows move the marker.",
  light: "Light from two slits falls on a screen. Tap the screen to place the two markers, or drag them, and read the distance between them. Keys: arrows move marker B, Shift and arrows move marker A.",
};

let view = "tank";
let both = true; // two openings, or one
let running = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let time = 0; // in wave periods
let probe = { x: 30, y: 0 }; // tank marker, in centimeters from the middle of the wall
let lamp = -1; // -1 is the lamp whose color the learner sets; 0, 1, 2 are the mystery lamps
let shown = false; // whether a mystery lamp's wavelength has been shown
let marks = { a: 0, b: 4.8 }; // light view markers, in millimeters from the middle of the screen
let nextMark = "b";
let readouts, viewBtns, lampBtns, btns, sliders;
let hunting = null; // still spots found since the hunt began, as "x,y"

const nmNow = () => (lamp < 0 ? sliders.color.value() : S.mystery[lamp].nm);
const fixed = (v, d = 1) => v.toFixed(d);

function setView(v) {
  view = VIEWS.includes(v) ? v : "tank";
  const box = document.getElementById("readouts");
  box.textContent = "";
  readouts = SimKit.readouts(
    box,
    view === "tank" ? { one: "From the top opening", two: "From the bottom opening", three: "Difference", what: "At the marker" } : { one: "Wavelength", two: "Between the markers", three: "Band spacing", what: "What to do" },
  );
  refresh();
  window.dispatchEvent(new Event("two-slits-view"));
}
function moveProbe(x, y) {
  probe = { x: Math.min(50, Math.max(2, x)), y: Math.min(28, Math.max(-28, y)) };
  refresh();
}
function setMark(which, mm) {
  marks[which] = Math.round(Math.min(12, Math.max(-12, mm)) * 10) / 10;
  refresh();
}
function setLamp(k) {
  lamp = k;
  shown = false;
  refresh();
}

function refresh() {
  if (!btns) return;
  document.getElementById("hint").textContent = HINTS[view];
  document.getElementById("title").textContent = TITLES[view];
  viewBtns.forEach((btn, i) => {
    const on = VIEWS[i] === view;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const tank = view === "tank";
  document.getElementById("lamps").style.display = tank ? "none" : "";
  lampBtns.forEach((btn, i) => {
    const on = i - 1 === lamp;
    btn.className = on ? "primary" : "";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  for (const key of ["wave", "gap"]) sliders[key].input.closest(".control").style.display = tank ? "" : "none";
  for (const key of ["slits", "screen"]) sliders[key].input.closest(".control").style.display = tank ? "none" : "";
  sliders.color.input.closest(".control").style.display = !tank && lamp < 0 ? "" : "none";
  btns.one.style.display = "";
  btns.one.textContent = tank ? (both ? "Cover one opening" : "Uncover the opening") : both ? "Cover one slit" : "Uncover the slit";
  btns.run.style.display = tank ? "" : "none";
  btns.hunt.style.display = tank ? "" : "none";
  btns.hunt.textContent = hunting ? "Stop the hunt" : "Find three still spots";
  btns.run.textContent = running ? "Pause the water" : "Run the water";
  btns.show.style.display = !tank && lamp >= 0 ? "" : "none";
  btns.show.textContent = shown ? "Hide the wavelength" : "Show the wavelength";

  if (tank) {
    const [gap, wave] = [sliders.gap.value(), sliders.wave.value()];
    const m = S.meet(gap, wave, probe.x, probe.y);
    readouts.set("one", `${fixed(m.top)} cm`);
    readouts.set("two", both ? `${fixed(m.bottom)} cm` : "covered");
    readouts.set("three", both ? `${fixed(m.differ)} cm, which is ${fixed(m.waves, 2)} wavelengths` : "–");
    readouts.set(
      "what",
      !both
        ? "One opening: its waves reach every point, and nothing cancels them."
        : m.kind === "add"
          ? "Close to a whole number of wavelengths. Crest meets crest: the water heaves twice as high."
          : m.kind === "cancel"
            ? "Close to a half wavelength over. Crest meets trough: the water stays almost still."
            : "In between: the two waves partly cancel.",
    );
    if (hunting && both) {
      if (m.kind === "cancel" && probe.x > 8 && !hunting.some((h) => Math.hypot(h[0] - probe.x, h[1] - probe.y) < 6)) hunting.push([probe.x, probe.y]);
      readouts.set("what", hunting.length >= 3 ? "Three still spots found. They lie along lines that fan out from between the openings." : `${m.kind === "cancel" ? "Still water here. " : ""}Still spots found: ${hunting.length} of 3. Each one must be well apart from the last.`);
    }
    return;
  }
  const [gap, screen] = [sliders.slits.value(), sliders.screen.value()];
  const nm = nmNow();
  const step = S.spacing(nm / 1e6, screen * 1000, gap);
  const known = lamp < 0 || shown;
  readouts.set("one", known ? `${nm} nm (${S.nameOf(nm)})` : "hidden: measure it");
  readouts.set("two", `${fixed(Math.abs(marks.b - marks.a))} mm`);
  readouts.set("three", !both ? "no bands" : known ? `${fixed(step, 2)} mm` : "hidden: measure it");
  readouts.set(
    "what",
    !both
      ? "One slit: the screen is evenly lit, with no bands. The dark bands need the second slit."
      : known
        ? "Change one slider at a time and watch the bands move apart or together."
        : "Put the markers on two bright bands a few bands apart. Divide the distance by the number of gaps between them. Then wavelength = spacing × slit gap ÷ screen distance.",
  );
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    p.resizeCanvas(w, Math.round((w * HEIGHTS[view]) / W));
  };
  window.addEventListener("two-slits-view", () => stage && fit());

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(W, HEIGHTS.tank).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);

    const views = document.getElementById("views");
    viewBtns = [SimKit.button(views, { label: "Ripple tank", onClick: () => setView("tank") }), SimKit.button(views, { label: "Light and a ruler", onClick: () => setView("light") })];
    const lamps = document.getElementById("lamps");
    lampBtns = [SimKit.button(lamps, { label: "Choose the color", onClick: () => setLamp(-1) }), ...S.mystery.map((m, i) => SimKit.button(lamps, { label: m.name, onClick: () => setLamp(i) }))];
    const controls = document.getElementById("controls");
    sliders = {
      wave: SimKit.slider(controls, { label: "Wavelength", min: 1, max: 4, step: 0.5, value: 2, unit: "cm", onChange: refresh }),
      gap: SimKit.slider(controls, { label: "Between the openings", min: 2, max: 10, step: 1, value: 4, unit: "cm", digits: 0, onChange: refresh }),
      color: SimKit.slider(controls, { label: "Color (wavelength)", min: 400, max: 700, step: 10, value: 600, unit: "nm", digits: 0, onChange: refresh }),
      slits: SimKit.slider(controls, { label: "Slit gap", min: 0.1, max: 0.5, step: 0.05, value: 0.25, unit: "mm", digits: 2, onChange: refresh }),
      screen: SimKit.slider(controls, { label: "Screen distance", min: 1, max: 3, step: 0.5, value: 2, unit: "m", onChange: refresh }),
    };
    const row = document.getElementById("buttons");
    btns = {
      one: SimKit.button(row, {
        label: "",
        onClick: () => {
          both = !both;
          refresh();
        },
      }),
      hunt: SimKit.button(row, {
        label: "",
        onClick: () => {
          hunting = hunting ? null : [];
          both = true;
          refresh();
        },
      }),
      run: SimKit.button(row, {
        label: "",
        onClick: () => {
          running = !running;
          refresh();
        },
      }),
      show: SimKit.button(row, {
        label: "",
        onClick: () => {
          shown = !shown;
          refresh();
        },
      }),
    };
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("mode");
    // A lesson opens one view, so the buttons that change view show only when no view was asked for
    if (wanted) views.style.display = "none";
    setView(wanted || "tank");

    // Put a finger on the marker or a ruler line and drag it; in the tank, an opening can be dragged too
    let held = null;
    const at = (e) => {
      const r = stage.getBoundingClientRect();
      return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * W) / r.width];
    };
    const grabbed = (e) => {
      const [x, y] = at(e);
      if (view === "tank") {
        const half = (sliders.gap.value() / 2) * TK.scale;
        if (Math.abs(x - TK.wall) < 24 && Math.abs(Math.abs(y - TK.mid) - half) < 24) return "opening";
        return x > TK.wall && x < TK.right && Math.hypot(x - TK.wall - probe.x * TK.scale, y - TK.mid - probe.y * TK.scale) < 30 ? "marker" : null;
      }
      if (y < LV.top - 30) return null;
      const near = (key) => Math.abs(x - LV.mid - marks[key] * LV.scale);
      const key = near("a") <= near("b") ? "a" : "b";
      return near(key) < 18 ? key : null;
    };
    const move = (e) => {
      const [x, y] = at(e);
      if (held === "opening") {
        sliders.gap.set(Math.max(2, Math.min(10, Math.round((2 * Math.abs(y - TK.mid)) / TK.scale))));
        refresh();
      } else if (held === "marker") moveProbe((x - TK.wall) / TK.scale, (y - TK.mid) / TK.scale);
      else setMark(held, (x - LV.mid) / LV.scale);
    };
    stage.addEventListener("pointerdown", (e) => {
      held = grabbed(e);
      if (held === null) return;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => held !== null && move(e));
    for (const type of ["pointerup", "pointercancel"]) stage.addEventListener(type, () => (held = null));
    stage.addEventListener("touchstart", (e) => grabbed(e.touches[0]) !== null && e.preventDefault(), { passive: false });
    stage.addEventListener("touchmove", (e) => held !== null && e.preventDefault(), { passive: false });
    // A tap elsewhere still puts the marker there
    stage.addEventListener("click", (e) => {
      const [x, y] = at(e);
      if (view === "tank") {
        if (x > TK.wall + 24 && x < TK.right) moveProbe((x - TK.wall) / TK.scale, (y - TK.mid) / TK.scale);
        return;
      }
      if (y < LV.top - 30 || x < LV.left || x > LV.right) return;
      if (["a", "b"].some((key) => Math.abs(x - LV.mid - marks[key] * LV.scale) < 18)) return;
      setMark(nextMark, (x - LV.mid) / LV.scale);
      nextMark = nextMark === "a" ? "b" : "a";
    });
    stage.addEventListener("keydown", (e) => {
      const moves = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
      if (!moves[e.key]) return;
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      if (view === "tank") moveProbe(probe.x + dx * 0.5, probe.y + dy * 0.5);
      else if (dx) setMark(e.shiftKey ? "a" : "b", marks[e.shiftKey ? "a" : "b"] + dx * 0.1);
    });
    new ResizeObserver(fit).observe(stage);
  };

  // The water is painted into a small picture of its own, one dot for each 2 by 2 square, then drawn in one go.
  // The dots have to be much smaller than the shortest wave (8 pixels), or the picture shows waves that aren't there.
  const pond = document.createElement("canvas");
  pond.width = (TK.right - TK.wall - 2) / TK.cell;
  pond.height = (HEIGHTS.tank - 20) / TK.cell;
  const pondPen = pond.getContext("2d");
  const pondDots = pondPen.createImageData(pond.width, pond.height);

  function drawTank() {
    const [gap, wave] = [sliders.gap.value(), sliders.wave.value()];
    // Crests in blue, troughs left as the board
    const blue = p.color(Chalk.blue);
    const [red, green, sky] = [p.red(blue), p.green(blue), p.blue(blue)];
    for (let row = 0, at = 0; row < pond.height; row++) {
      const y = (10 + (row + 0.5) * TK.cell - TK.mid) / TK.scale;
      for (let col = 0; col < pond.width; col++, at += 4) {
        const x = (2 + (col + 0.5) * TK.cell) / TK.scale;
        const h = S.height(gap, wave, x, y, time, both);
        pondDots.data[at] = red;
        pondDots.data[at + 1] = green;
        pondDots.data[at + 2] = sky;
        pondDots.data[at + 3] = ((h + 2) / 4) * 255;
      }
    }
    pondPen.putImageData(pondDots, 0, 0);
    p.drawingContext.drawImage(pond, TK.wall + 2, 10, pond.width * TK.cell, pond.height * TK.cell);
    // The wall, with its openings
    const [top, bottom] = [TK.mid - (gap / 2) * TK.scale, TK.mid + (gap / 2) * TK.scale];
    p.stroke(Chalk.chalk);
    p.strokeWeight(6);
    const hole = 7;
    p.line(TK.wall, 10, TK.wall, top - hole);
    if (both) p.line(TK.wall, top + hole, TK.wall, bottom - hole);
    else p.line(TK.wall, top + hole, TK.wall, HEIGHTS.tank - 10);
    if (both) p.line(TK.wall, bottom + hole, TK.wall, HEIGHTS.tank - 10);
    // The far side: how strongly the water moves there, as a strip and as a graph
    p.noStroke();
    const yellow = p.color(Chalk.yellow);
    for (let py = 10; py < HEIGHTS.tank - 10; py += 2) {
      const b = S.bright(gap, wave, (TK.right - TK.wall) / TK.scale, (py - TK.mid) / TK.scale, both);
      yellow.setAlpha(b * 255);
      p.fill(yellow);
      p.rect(TK.strip, py, 18, 2);
      p.fill(Chalk.yellow);
      p.rect(TK.graph, py, b * 46, 2);
    }
    p.fill(Chalk.dim);
    p.textSize(15);
    p.textAlign(p.CENTER, p.BOTTOM);
    // The marker and the two paths to it
    const [mx, my] = [TK.wall + probe.x * TK.scale, TK.mid + probe.y * TK.scale];
    p.strokeWeight(3);
    p.stroke(Chalk.yellow);
    p.line(TK.wall, top, mx, my);
    if (both) {
      p.stroke(Chalk.pink);
      p.line(TK.wall, bottom, mx, my);
    }
    p.stroke(Chalk.chalk);
    p.strokeWeight(2);
    p.fill(Chalk.board);
    p.circle(mx, my, 16);
  }

  function drawLight() {
    const [gap, screen] = [sliders.slits.value(), sliders.screen.value()];
    const nm = nmNow();
    const [r, g, b] = S.color(nm);
    // A sketch of the bench, not to scale: lamp, the card with two slits, the screen
    p.stroke(Chalk.dim);
    p.strokeWeight(2);
    p.noFill();
    p.circle(50, 84, 30);
    p.noStroke();
    p.fill(r, g, b);
    p.circle(50, 84, 18);
    p.stroke(Chalk.chalk);
    p.strokeWeight(5);
    const [sx, up, down] = [170, 84 - 10 - gap * 20, 84 + 10 + gap * 20];
    p.line(sx, 30, sx, up - 5);
    if (both) p.line(sx, up + 5, sx, down - 5);
    else p.line(sx, up + 5, sx, 140);
    if (both) p.line(sx, down + 5, sx, 140);
    p.line(480, 24, 480, 146);
    p.strokeWeight(1.5);
    p.stroke(r, g, b);
    p.line(66, 84, sx - 4, up);
    if (both) p.line(66, 84, sx - 4, down);
    for (const to of [50, 84, 118]) {
      p.line(sx + 4, up, 476, to);
      if (both) p.line(sx + 4, down, 476, to);
    }
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(16);
    p.textAlign(p.CENTER, p.TOP);
    p.text("lamp", 50, 112);
    p.text(both ? "two slits" : "one slit", sx, 148);
    p.text("screen", 480, 150);
    p.text(`${fixed(screen)} m`, (sx + 480) / 2, 148);
    p.textAlign(p.LEFT, p.TOP);
    // Its own line, above the markers' letters, so a marker never sits on it
    p.text("The screen, seen from the front:", LV.left, LV.top - 54);
    // The screen face on: one thin stripe for each pixel across
    for (let px = LV.left; px < LV.right; px++) {
      const mm = (px - LV.mid) / LV.scale;
      const k = S.bright(gap, nm / 1e6, screen * 1000, mm, both);
      p.fill(r * k, g * k, b * k);
      p.rect(px, LV.top, 1.5, LV.tall);
    }
    // The ruler: a tick each millimeter, a number every five
    const ry = LV.top + LV.tall + 8;
    p.stroke(Chalk.chalk);
    p.strokeWeight(1.5);
    p.line(LV.left, ry, LV.right, ry);
    for (let mm = -12; mm <= 12; mm++) {
      const px = LV.mid + mm * LV.scale;
      p.stroke(Chalk.chalk);
      p.line(px, ry, px, ry + (mm % 5 === 0 ? 14 : 8));
      if (mm % 5 === 0) {
        p.noStroke();
        p.fill(Chalk.chalk);
        p.textSize(16);
        p.textAlign(p.CENTER, p.TOP);
        p.text(mm, px, ry + 18);
      }
    }
    p.noStroke();
    p.fill(Chalk.dim);
    p.textSize(16);
    p.textAlign(p.CENTER, p.TOP);
    p.text("millimeters from the middle of the screen", LV.mid, ry + 42);
    // The two markers
    for (const [key, tint] of [["a", Chalk.pink], ["b", Chalk.blue]]) {
      const px = LV.mid + marks[key] * LV.scale;
      p.stroke(tint);
      p.strokeWeight(2);
      p.line(px, LV.top - 6, px, ry + 8);
      p.noStroke();
      p.fill(tint);
      p.textSize(16);
      p.textAlign(p.CENTER, p.BOTTOM);
      p.text(key.toUpperCase(), px, LV.top - 6);
    }
  }

  p.draw = () => {
    if (running && view === "tank") time += 0.07;
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    if (view === "tank") drawTank();
    else drawLight();
    p.pop();
  };
});
