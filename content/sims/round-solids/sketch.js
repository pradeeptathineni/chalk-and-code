// Round solids: the volume of a cylinder, a cone, and a ball, compared with the can that just holds them.
//
// Cylinder  a circle of area pi × r × r, stacked h high:        V = pi × r² × h
// Cone      the same base and height hold exactly a third:       V = (1/3) × pi × r² × h
// Ball      inside a can 2r high it takes exactly two thirds:    V = (4/3) × pi × r³
// The "pour" control fills the can with cones of water, one at a time: it takes three.
// Open with ?mode=cone or ?mode=ball to start there.

const MODES = { cylinder: "Cylinder", cone: "Cone", ball: "Ball" };
const HINTS = {
  cylinder: "A cylinder is a circle stacked up. Change the radius, then the height. Which one changes the volume faster?",
  cone: "The cone has the same base and height as the can. Pour cones of water into the can. How many fill it?",
  ball: "The ball just fits its can: the can is one ball-width high. What share of the can does the ball fill?",
};
const asked = new URLSearchParams(location.search).get("mode");
let mode = MODES[asked] ? asked : "cylinder";
let radius, height, pour, readouts;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const modeButtons = {};
  const row = (slider) => slider.input.closest("label");

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 380).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    for (const [key, label] of Object.entries(MODES)) {
      modeButtons[key] = SimKit.button(document.getElementById("modes"), { label, onClick: () => { mode = key; refresh(); } });
    }
    const controls = document.getElementById("controls");
    radius = SimKit.slider(controls, { label: "Radius", min: 1, max: 5, step: 0.5, value: 3, unit: "cm", digits: 1, onChange: refresh });
    height = SimKit.slider(controls, { label: "Height", min: 1, max: 10, step: 0.5, value: 6, unit: "cm", digits: 1, onChange: refresh });
    pour = SimKit.slider(controls, { label: "Cones of water poured in", min: 0, max: 3, step: 1, value: 0, digits: 0, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Base circle", b: "Can", c: "", d: "" });
    refresh();
  };

  function refresh() {
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    document.getElementById("hint").textContent = HINTS[mode];
    row(height).hidden = mode === "ball";
    row(pour).hidden = mode !== "cone";
    const r = radius.value(), h = mode === "ball" ? 2 * r : height.value();
    const base = Math.PI * r * r, can = base * h;
    const labels = [...document.getElementById("readouts").children];
    readouts.set("a", `π × ${r}² = ${base.toFixed(1)} cm²`);
    readouts.set("b", `${base.toFixed(1)} × ${h} = ${can.toFixed(1)} cm³`);
    labels[2].hidden = labels[3].hidden = mode === "cylinder";
    if (mode === "cone") {
      labels[2].firstChild.textContent = "Cone: "; readouts.set("c", `${can.toFixed(1)} ÷ 3 = ${(can / 3).toFixed(1)} cm³`);
      labels[3].firstChild.textContent = "Water in the can: "; readouts.set("d", `${pour.value()} cone${pour.value() === 1 ? "" : "s"} = ${((can * pour.value()) / 3).toFixed(1)} cm³`);
    } else if (mode === "ball") {
      labels[2].firstChild.textContent = "Ball: "; readouts.set("c", `⅔ of the can = ${((2 * can) / 3).toFixed(1)} cm³`);
      labels[3].firstChild.textContent = "By the formula: "; readouts.set("d", `4⁄3 × π × ${r}³ = ${((4 / 3) * Math.PI * r ** 3).toFixed(1)} cm³`);
    }
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1.1 : 2.2);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const r = radius.value(), h = mode === "ball" ? 2 * r : height.value();
    const u = Math.min((p.height - 80) / 10.6, p.width / (mode === "cone" ? 23 : 15)); // pixels for one centimeter
    const squash = 0.3; // how flat a circle looks seen from the side
    const floor = p.height - 20 - 5 * u * squash - 18;

    // A can seen from the side: two flattened circles and two straight edges
    const can = (cx, water) => {
      const w = 2 * r * u, top = floor - h * u;
      if (water > 0) {
        const level = floor - h * u * water;
        p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 110));
        p.rect(cx - r * u, level, w, floor - level);
        p.ellipse(cx, floor, w, w * squash);
        p.fill(SimKit.fade(p, Chalk.blue, 190)); p.ellipse(cx, level, w, w * squash);
      }
      p.noFill(); p.stroke(Chalk.chalk); p.strokeWeight(2);
      p.line(cx - r * u, top, cx - r * u, floor); p.line(cx + r * u, top, cx + r * u, floor);
      p.ellipse(cx, top, w, w * squash);
      p.arc(cx, floor, w, w * squash, 0, p.PI);
      p.stroke(Chalk.dim); p.strokeWeight(1); p.arc(cx, floor, w, w * squash, p.PI, p.TWO_PI);
    };
    const measure = (cx) => {
      p.stroke(Chalk.yellow); p.strokeWeight(2);
      p.line(cx, floor, cx + r * u, floor);
      p.line(cx + r * u + 12, floor, cx + r * u + 12, floor - h * u);
      p.noStroke(); p.fill(Chalk.yellow); p.textSize(13);
      p.textAlign(p.CENTER, p.TOP); p.text(`r = ${r} cm`, cx + (r * u) / 2, floor + r * u * squash + 6);
      p.textAlign(p.LEFT, p.CENTER); p.text(mode === "ball" ? `2r = ${h} cm` : `h = ${h} cm`, cx + r * u + 18, floor - (h * u) / 2);
    };

    if (mode === "cylinder") {
      can(p.width / 2, 1);
      measure(p.width / 2);
    } else if (mode === "cone") {
      const left = p.width * 0.28, right = p.width * 0.68;
      // The cone stands point down, like a cup, with what is left of its water
      const top = floor - h * u, w = 2 * r * u;
      p.noFill(); p.stroke(Chalk.chalk); p.strokeWeight(2);
      p.line(left - r * u, top, left, floor); p.line(left + r * u, top, left, floor);
      p.fill(SimKit.fade(p, Chalk.blue, pour.value() < 3 ? 190 : 0));
      p.ellipse(left, top, w, w * squash);
      if (pour.value() < 3) { p.noStroke(); p.fill(SimKit.fade(p, Chalk.blue, 110)); p.triangle(left - r * u, top, left + r * u, top, left, floor); }
      p.noStroke(); p.fill(Chalk.chalk); p.textSize(13); p.textAlign(p.CENTER, p.TOP);
      p.text(pour.value() < 3 ? "a cone, full" : "all poured", left, floor + r * u * squash + 6);
      can(right, pour.value() / 3);
      measure(right);
    } else {
      const cx = p.width / 2;
      p.noStroke(); p.fill(SimKit.fade(p, Chalk.pink, 120));
      p.circle(cx, floor - r * u, 2 * r * u);
      p.noFill(); p.stroke(Chalk.pink); p.strokeWeight(2);
      p.circle(cx, floor - r * u, 2 * r * u);
      p.strokeWeight(1); p.ellipse(cx, floor - r * u, 2 * r * u, 2 * r * u * squash);
      can(cx, 0);
      measure(cx);
    }
  };
});
