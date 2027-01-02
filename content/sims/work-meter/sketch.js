// Work meter: the same crate, the same dock, and a ramp of any length. Force times distance is the work.
// The sums are in model.js.

const Wk = WorkModel;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const set = { mass: 20, length: 1, seconds: 4, rough: false };
let run = { at: 0, going: false, done: false }; // `at` runs from 0 at the bottom to 1 on the dock
let book = [];
const MOST = 250; // the hardest the learner can pull, in newtons
let readouts;

const say = (text) => (document.getElementById("say").textContent = text);
const pull = () => Wk.pullNeeded(set.mass, set.length, set.rough);
const joules = () => Wk.work(pull(), set.length);

function describe() {
  readouts.set("f", `${pull().toFixed(0)} N`);
  readouts.set("d", `${set.length.toFixed(1)} m`);
  readouts.set("w", run.done ? `${joules().toFixed(0)} J` : "pull it up to see");
  readouts.set("p", run.done ? `${Wk.power(joules(), set.seconds).toFixed(0)} W` : "–");
  const el = document.getElementById("book");
  el.innerHTML = "";
  if (!book.length) return;
  const t = document.createElement("table");
  const top = t.createTHead().insertRow();
  for (const h of ["Crate (kg)", "Ramp (m)", "Surface", "Force (N)", "Work (J)", "Time (s)", "Power (W)"]) top.append(Object.assign(document.createElement("th"), { textContent: h, scope: "col" }));
  const b = t.createTBody();
  for (const r of book) {
    const row = b.insertRow();
    for (const cell of r) row.insertCell().textContent = cell;
  }
  el.append(t);
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 330;
  let narrow = false;

  const words = (text, x, y, color, size = 13, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.4 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed(note) {
    run = { at: 0, going: false, done: false };
    describe();
    if (note) say(note);
    p.redraw();
  }

  function finish() {
    run = { at: 1, going: false, done: true };
    const lost = joules() - Wk.gained(set.mass);
    say(`On the dock. ${pull().toFixed(0)} N for ${set.length.toFixed(1)} m is ${joules().toFixed(0)} J of work, done in ${set.seconds} s: ${Wk.power(joules(), set.seconds).toFixed(0)} W. The crate gained ${Wk.gained(set.mass).toFixed(0)} J of height energy${lost > 0.5 ? `, and ${lost.toFixed(0)} J warmed the ramp and the crate.` : "."}`);
    describe();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "A crate at the foot of a ramp that leads up to a loading dock one meter high, with a rope and a force meter. The readings under the picture give the numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { f: "Force on the rope", d: "Distance pulled", w: "Work done", p: "Power" });
    const go = document.getElementById("go");
    SimKit.button(go, { label: "Pull it up", primary: true, onClick: () => {
      if (pull() > MOST) {
        changed(`The crate does not move. It needs ${pull().toFixed(0)} N and you can pull only ${MOST} N. Find a ramp that gets it up.`);
        return;
      }
      run = { at: 0, going: true, done: false };
      say("Pulling…");
      if (still) { finish(); p.redraw(); } else p.loop();
    } });
    SimKit.button(go, { label: "Write this run down", onClick: () => {
      if (!run.done) return say("Pull the crate up first. Then there is a run to write down.");
      const row = [set.mass, set.length.toFixed(1), set.rough ? "rough" : "smooth", pull().toFixed(0), joules().toFixed(0), set.seconds, Wk.power(joules(), set.seconds).toFixed(0)].map(String);
      if (!book.some((r) => r.join() === row.join())) book.push(row);
      if (book.length > 8) book.shift();
      describe();
      say("Written down. Change one thing and run it again, then compare the rows.");
    } });
    SimKit.button(go, { label: "Clear the table", onClick: () => { book = []; describe(); say("Table cleared."); } });
    const controls = document.getElementById("controls");
    SimKit.slider(controls, { label: "Ramp length", min: 1, max: 5, step: 0.5, value: set.length, unit: "m", digits: 1, onChange: (n) => { set.length = n; changed(n === 1 ? "No ramp: a straight lift of 1 m." : `A ramp ${n.toFixed(1)} m long.`); } });
    SimKit.slider(controls, { label: "Mass of the crate", min: 5, max: 60, step: 5, value: set.mass, unit: "kg", digits: 0, onChange: (n) => { set.mass = n; changed(`A crate of ${n} kg weighs ${Wk.weight(n).toFixed(0)} N.`); } });
    SimKit.slider(controls, { label: "Time taken", min: 1, max: 20, step: 1, value: set.seconds, unit: "s", digits: 0, onChange: (n) => { set.seconds = n; changed(`The pull will take ${n} s.`); } });
    SimKit.checkbox(controls, { label: "Rough ramp", onChange: (on) => { set.rough = on; changed(on ? "The ramp is rough now: friction pulls back along it." : "The ramp is smooth again, on rollers."); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    p.noLoop();
    say("A 20 kg crate at the foot of the dock. A ramp length of 1 m means no ramp: a straight lift.");
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 300 : 330;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  p.draw = () => {
    if (run.going) {
      // Shown faster than life when the pull is long, so nobody waits 20 seconds
      run.at += Math.min(p.deltaTime, 50) / 1000 / Math.min(set.seconds, 4);
      if (run.at >= 1) { finish(); p.noLoop(); }
    }
    p.scale(p.width / W);
    p.background(Chalk.board);
    const ground = H - (narrow ? 60 : 60);
    const per = narrow ? 76 : 150; // pixels for each meter
    const dockX = W - (narrow ? 90 : 160);
    const top = ground - Wk.RISE * per;
    const base = Math.sqrt(set.length * set.length - 1);
    const foot = dockX - base * per;
    // Ground and dock
    p.stroke(Chalk.chalk);
    p.strokeWeight(3);
    p.line(10, ground, W - 10, ground);
    p.noFill();
    p.rect(dockX, top, W - 10 - dockX, ground - top);
    words("dock", (dockX + W - 10) / 2, top + (ground - top) / 2, Chalk.dim, 12);
    // The height, marked
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.drawingContext.setLineDash([4, 5]);
    p.line(dockX + 8, top, dockX + 8, ground);
    p.drawingContext.setLineDash([]);
    words("1 m", dockX + (narrow ? 34 : 28), top + (narrow ? 22 : 18), Chalk.dim, 11);
    // The ramp
    if (set.length > 1) {
      p.stroke(set.rough ? Chalk.pink : Chalk.chalk);
      p.strokeWeight(set.rough ? 4 : 3);
      p.line(foot, ground, dockX, top);
      words(`${set.length.toFixed(1)} m of ${set.rough ? "rough " : ""}ramp`, (foot + dockX) / 2 - 20, (ground + top) / 2 - (narrow ? 40 : 34), Chalk.dim, 11, p.RIGHT);
    }
    // The crate, moved `at` of the way, turned to lie on the ramp
    const tilt = set.length > 1 ? Math.atan2(Wk.RISE, base) : Math.PI / 2;
    const cx = set.length > 1 ? foot + (dockX - foot) * run.at : dockX - 26;
    const cy = set.length > 1 ? ground + (top - ground) * run.at : ground + (top - ground) * run.at;
    const size = 20 + set.mass * 0.5;
    p.push();
    p.translate(cx, cy);
    if (set.length > 1) p.rotate(-tilt);
    p.stroke(Chalk.blue);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.blue, 80));
    p.rect(-size / 2, -size - 2, size, size, 3);
    // The rope and its force meter, along the direction of the pull
    p.stroke(Chalk.yellow);
    if (set.length > 1) p.line(size / 2, -size / 2 - 2, size / 2 + 46, -size / 2 - 2);
    else p.line(0, -size - 2, 0, -size - 48);
    p.pop();
    const ux = set.length > 1 ? Math.cos(tilt) : 0;
    const uy = set.length > 1 ? -Math.sin(tilt) : -1;
    const lift = size / 2 + 2;
    const mx = cx + ux * (size / 2 + 60) + (set.length > 1 ? Math.sin(tilt) * -lift : 0);
    const my = cy + uy * (size / 2 + 60) + (set.length > 1 ? -Math.cos(tilt) * lift : -size / 2);
    words(`${pull().toFixed(0)} N`, Math.min(mx + 26, W - 40), Math.max(my - 12, 16), Chalk.yellow, 13);
    words(`crate: ${set.mass} kg, ${Wk.weight(set.mass).toFixed(0)} N`, 16, ground + (narrow ? 28 : 24), Chalk.blue, 11, p.LEFT);
  };
});
