// Double number line: two quantities in a fixed ratio.
//
// The rate tells how much of the bottom quantity goes with 1 of the top:
//     bottom = rate × top
// so dividing any pair gives the same number back:
//     bottom ÷ top = rate   (the unit rate)

const SCENES = {
  walk: { name: "Walking", top: "seconds", one: "second", bottom: "meters", min: 0.5, max: 3, start: 1.5 },
  recipe: { name: "Pancakes", top: "cups of flour", one: "cup of flour", bottom: "pancakes", min: 2, max: 8, start: 4 },
  map: { name: "Map", top: "cm on the map", one: "cm on the map", bottom: "km on the ground", min: 0.5, max: 5, start: 2 },
};
const TOP_MAX = 10;

let W = 960;
let H = 420;
let rate, topValue, hide, readouts;
let scene = "walk";
let guess;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const buttonsByScene = {};
  let dragging = false;

  // A narrow screen gets a narrower drawing, so the labels stay readable.
  function fit() {
    const narrow = stage.clientWidth < 560;
    W = narrow ? 420 : 960;
    H = narrow ? 360 : 420;
    SimKit.fit(p, stage, W / H);
  }

  const left = () => 30;
  const right = () => W - 30;
  const xOf = (top) => left() + (top / TOP_MAX) * (right() - left());

  function setScene(key) {
    scene = key;
    const s = SCENES[key];
    Object.assign(rate.input, { min: s.min, max: s.max });
    rate.set(s.start);
    for (const [k, b] of Object.entries(buttonsByScene)) b.className = k === key ? "primary" : "";
  }

  let stretch = null; // dragging the bottom dot: how far along it was taken hold of, and the rate then
  function stretchTo(event) {
    const box = event.target.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const s = SCENES[scene];
    const next = Math.round((stretch.rate + (x - stretch.x) / (W / 12)) * 2) / 2;
    rate.set(Math.min(s.max, Math.max(s.min, next)));
  }

  // Turn a pointer position into a value on the top line, in steps of 0.5.
  function dragTo(event) {
    const box = event.target.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const v = ((x - left()) / (right() - left())) * TOP_MAX;
    topValue.set(Math.min(TOP_MAX, Math.max(0, Math.round(v * 2) / 2)));
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(960, 420).parent(stage).elt;
    canvas.style.touchAction = "pan-y pinch-zoom"; // sideways drags move the marker, up and down still scrolls
    // A finger that lands by the marker keeps it, whichever way it then moves
    canvas.addEventListener("touchstart", (e) => {
      const box = canvas.getBoundingClientRect();
      if (e.touches.length === 1 && Math.abs(((e.touches[0].clientX - box.left) / box.width) * W - xOf(topValue.value())) < 30) e.preventDefault();
    }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * W, y = ((e.clientY - box.top) / box.height) * H;
      // The bottom dot stretches the bottom line, which changes the rate. Anywhere else moves the pair
      if (Math.abs(x - xOf(topValue.value())) < 30 && Math.abs(y - H * 0.66) < 30) stretch = { x, rate: rate.value() };
      else { dragging = true; dragTo(e); }
    });
    canvas.addEventListener("pointermove", (e) => { if (stretch) stretchTo(e); else if (dragging) dragTo(e); });
    for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { dragging = false; stretch = null; });
    p.textFont("Helvetica");

    const controls = document.getElementById("controls");
    rate = SimKit.slider(controls, { label: "Unit rate (bottom for 1 of top)", min: 0.5, max: 3, step: 0.5, value: 1.5 });
    topValue = SimKit.slider(controls, { label: "Marker (top line)", min: 0, max: TOP_MAX, step: 0.5, value: 4 });

    const buttons = document.getElementById("buttons");
    for (const [key, s] of Object.entries(SCENES)) buttonsByScene[key] = SimKit.button(buttons, { label: s.name, onClick: () => setScene(key) });

    readouts = SimKit.readouts(document.getElementById("readouts"), { pair: "Pair", ratio: "Ratio", unit: "Unit rate" });

    guess = SimGuess({
      parent: document.getElementById("stage"),
      truth: () => rate.value() * topValue.value(),
      answer: () => `${+(rate.value() * topValue.value()).toFixed(2)} ${SCENES[scene].bottom}`,
      question: () => `${scene} ${rate.value()} ${topValue.value()}`,
      change: () => p.redraw(),
    });
    hide = { value: () => guess.covered() };

    const wanted = new URLSearchParams(location.search).get("mode");
    setScene(SCENES[wanted] ? wanted : "walk");
    fit();
  };

  p.windowResized = fit;

  p.draw = () => {
    p.scale(p.width / W);
    SimKit.grid(p, 40);
    guess.sync();
    const s = SCENES[scene];
    const r = rate.value();
    const t = topValue.value();
    const b = r * t;
    const yTop = H * 0.34;
    const yBottom = H * 0.66;
    const narrow = W < 560;

    // The two lines, labeled
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(left(), yTop, right(), yTop);
    p.line(left(), yBottom, right(), yBottom);
    p.noStroke();
    p.textSize(16);
    p.textAlign(p.LEFT, p.CENTER);
    p.fill(Chalk.blue);
    p.text(s.top, left(), yTop - 62);
    p.fill(Chalk.green);
    p.text(s.bottom, left(), yBottom + 62);

    // Matching tick marks: each top number sits right above its partner
    p.textAlign(p.CENTER, p.CENTER);
    for (let n = 0; n <= TOP_MAX; n++) {
      const x = xOf(n);
      p.stroke(n === 1 ? Chalk.pink : Chalk.dim);
      p.strokeWeight(n === 1 ? 3 : 1);
      p.line(x, yTop - 9, x, yTop + 9);
      p.line(x, yBottom - 9, x, yBottom + 9);
      if (narrow && n % 2 === 1 && n !== 1) continue; // fewer labels on a phone
      p.noStroke();
      p.textSize(14);
      p.fill(n === 1 ? Chalk.pink : Chalk.chalk);
      p.text(n, x, yTop - 24);
      p.text(hide.value() && n !== 0 && n !== 1 ? "" : +(r * n).toFixed(1), x, yBottom + 26);
    }

    // The marker joins one pair
    const mx = xOf(t);
    p.stroke(Chalk.yellow);
    p.strokeWeight(3);
    p.line(mx, yTop, mx, yBottom);
    p.noStroke();
    p.fill(Chalk.yellow);
    p.circle(mx, yTop, 20);
    p.circle(mx, yBottom, 20);

    p.textSize(16);
    p.fill(Chalk.chalk);
    p.text(narrow ? "Drag the lower dot to change the rate." : "Pink marks show what goes with 1. Drag the lower dot to change the rate.", W / 2, H - 20);

    const bText = hide.value() ? "?" : +b.toFixed(2);
    readouts.set("pair", `${t} ${s.top} ↔ ${bText} ${s.bottom}`);
    readouts.set("ratio", `${t} : ${bText}`);
    readouts.set("unit", `${r} ${s.bottom} for every 1 ${s.one}`);
  };
});
