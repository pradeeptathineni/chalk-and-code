// River crossing: relative velocity as vector addition.
// v(boat, ground) = v(boat, water) + v(water, ground)
// Heading is measured from straight across: 0° points at the far bank, negative angles point upstream.

const RIVER_W = 40; // meters across
const RIVER_L = 80; // meters of river shown along the flow
let boatSpeed, heading, current;
let boat = null; // {x, y, t, path, moving}
let readouts;
let aim = null; // the arrow being pulled from the boat
let tries = [];

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let scale;

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(960, 560).parent(stage);
    SimKit.fit(p, stage, 12 / 7);
    p.textFont("Helvetica");

    const controls = document.getElementById("controls");
    boatSpeed = SimKit.slider(controls, { label: "Boat speed (in still water)", min: 1, max: 8, step: 0.5, value: 4, unit: "m/s", onChange: changed });
    heading = SimKit.slider(controls, { label: "Heading (0° = straight across)", min: -80, max: 80, step: 1, value: 0, unit: "°", digits: 0, onChange: changed });
    current = SimKit.slider(controls, { label: "River current", min: 0, max: 6, step: 0.5, value: 2, unit: "m/s", onChange: changed });

    const buttons = document.getElementById("buttons");
    SimKit.button(buttons, { label: "Cross", primary: true, onClick: cross });
    SimKit.button(buttons, { label: "Reset", onClick: reset });
    SimKit.button(buttons, {
      label: "Show me: land opposite",
      onClick: () => {
        const ratio = current.value() / boatSpeed.value();
        if (ratio >= 1) {
          reset();
          readouts.set("note", "No heading lands straight across: the current is as fast as the boat, or faster. Try a faster boat.");
          return;
        }
        heading.set(-Math.round((Math.asin(ratio) * 180) / Math.PI));
        cross();
      },
    });

    readouts = SimKit.readouts(document.getElementById("readouts"), {
      ground: "Speed over ground",
      time: "Time to cross",
      drift: "Downstream drift",
      note: "Landing",
    });
    hands(stage.querySelector("canvas"));
    reset();
  };

  // A change in mid-river steers the crossing under way; on the bank it sets up a new one
  function changed() {
    if (boat?.moving) tell();
    else reset();
  }

  // Pull an arrow from the boat: which way it points is the heading, how long it is the speed
  function hands(canvas) {
    const at = (e) => { const box = canvas.getBoundingClientRect(); return { x: ((e.clientX - box.left) * p.width) / box.width, y: ((e.clientY - box.top) * p.height) / box.height }; };
    const takes = (e) => scale && Math.hypot(at(e).x - sx(boat.x), at(e).y - sy(boat.y)) < 36;
    canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && takes(e.touches[0])) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointerdown", (e) => { if (e.button > 0 || !takes(e)) return; aim = at(e); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => {
      if (!aim) return;
      aim = at(e);
      const dx = aim.x - sx(boat.x), dy = sy(boat.y) - aim.y, long = Math.hypot(dx, dy);
      if (long < 20) return;
      heading.set(Math.max(-80, Math.min(80, Math.round((Math.atan2(dx, dy) * 180) / Math.PI))));
      boatSpeed.set(Math.max(1, Math.min(8, Math.round(long / 10) / 2)));
      changed();
    });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (aim = null));
  }

  p.windowResized = () => SimKit.fit(p, stage, 12 / 7);

  function velocity() {
    const th = (heading.value() * Math.PI) / 180;
    // x runs downstream (to the right), y runs across (up the screen).
    return {
      bx: boatSpeed.value() * Math.sin(th),
      by: boatSpeed.value() * Math.cos(th),
      wx: current.value(),
      wy: 0,
    };
  }

  // What is true now is shown; where the boat will land is left for the crossing to tell
  function tell() {
    const v = velocity();
    readouts.set("ground", `${Math.hypot(v.bx + v.wx, v.by).toFixed(2)} m/s`);
    readouts.set("time", boat.moving ? `${boat.t.toFixed(1)} s so far` : "cross to find out");
    readouts.set("drift", "cross to find out");
    readouts.set("note", boat.moving ? "on the way: steer if you like" : "where do you think?");
  }

  function reset() {
    boat = { x: 20, y: 0, t: 0, path: [{ x: 20, y: 0 }], moving: false };
    tell();
  }

  function landed() {
    boat.moving = false;
    const off = boat.x - 20;
    const where = boat.y < RIVER_W ? "Swept out of sight before reaching the far bank" : Math.abs(off) < 0.5 ? "Straight across, on the dock" : `${Math.abs(off).toFixed(1)} m ${off > 0 ? "downstream" : "upstream"} of the dock`;
    tries = [...tries, Math.abs(off)].slice(-20);
    readouts.set("time", `${boat.t.toFixed(1)} s`);
    readouts.set("drift", `${off.toFixed(1)} m`);
    readouts.set("note", `${where}. Closest in ${tries.length} ${tries.length === 1 ? "try" : "tries"}: ${Math.min(...tries).toFixed(1)} m.`);
  }

  function cross() {
    reset();
    boat.moving = true;
  }

  const sx = (m) => 20 + m * scale;
  const sy = (m) => p.height - 50 - m * scale;

  p.draw = () => {
    scale = Math.min((p.width - 40) / RIVER_L, (p.height - 100) / RIVER_W);
    p.background(Chalk.board);

    // Banks and water.
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.blue, 60));
    p.rect(sx(0), sy(RIVER_W), RIVER_L * scale, RIVER_W * scale);
    p.fill(Chalk.grid);
    p.rect(0, sy(0), p.width, 50);
    p.rect(0, 0, p.width, sy(RIVER_W));

    // Flowing current lines.
    p.stroke(SimKit.fade(p, Chalk.blue, 150));
    p.strokeWeight(2);
    const shift = ((p.millis() / 1000) * current.value() * scale) % 60;
    for (let row = 4; row < RIVER_W; row += 8) {
      for (let x = -60 + shift; x < RIVER_L * scale; x += 60) {
        p.line(sx(0) + x, sy(row), sx(0) + x + 20, sy(row));
      }
    }

    // Docks: start and the point straight across.
    p.noStroke();
    p.fill(Chalk.chalk);
    p.rect(sx(20) - 6, sy(0), 12, 10);
    p.fill(Chalk.green);
    p.rect(sx(20) - 6, sy(RIVER_W) - 10, 12, 10);
    p.textSize(12);
    p.text("dock", sx(20) + 10, sy(0) + 14);
    p.text("straight across", sx(20) + 10, sy(RIVER_W) - 14);

    const v = velocity();
    if (boat.moving) {
      const dt = Math.min(p.deltaTime / 1000, 0.05);
      boat.x += (v.bx + v.wx) * dt;
      boat.y += v.by * dt;
      boat.t += dt;
      boat.path.push({ x: boat.x, y: boat.y });
      readouts.set("time", `${boat.t.toFixed(1)} s so far`);
      if (boat.y >= RIVER_W || boat.x > RIVER_L + 10 || boat.x < -10) landed();
    }

    // Path so far.
    p.noFill();
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.beginShape();
    for (const q of boat.path) p.vertex(sx(q.x), sy(q.y));
    p.endShape();

    // Boat, drawn pointing where it is heading (not where it is going).
    p.push();
    p.translate(sx(boat.x), sy(boat.y));
    p.rotate((heading.value() * Math.PI) / 180);
    p.noStroke();
    p.fill(Chalk.chalk);
    p.triangle(0, -14, -7, 8, 7, 8);
    p.pop();

    if (aim) SimKit.arrow(p, sx(boat.x), sy(boat.y), aim.x - sx(boat.x), aim.y - sy(boat.y), Chalk.pink, "");

    // Vector triangle, drawn large in a corner box so it is easy to read:
    // boat-through-water + water = boat-over-ground.
    // On a phone only the arrows fit in the box, so their names go on the near bank
    const small = p.width < 600;
    const k = small ? 7 : 16; // pixels per m/s
    const boxW = small ? 96 : 230;
    const boxH = small ? 84 : 200;
    const bx0 = small ? Math.min(sx(RIVER_L) + 6, p.width - boxW - 6) : sx(RIVER_L) - boxW - 10;
    const by0 = sy(RIVER_W) + 12;
    p.stroke(Chalk.dim);
    p.strokeWeight(1);
    p.fill(Chalk.board);
    p.rect(bx0, by0, boxW, boxH, 8);
    const ox = bx0 + (small ? 34 : 70);
    const oy = by0 + boxH - (small ? 10 : 24);
    SimKit.arrow(p, ox, oy, v.bx * k, -v.by * k, Chalk.chalk, "");
    SimKit.arrow(p, ox + v.bx * k, oy - v.by * k, v.wx * k, 0, Chalk.blue, "");
    SimKit.arrow(p, ox, oy, (v.bx + v.wx) * k, -v.by * k, Chalk.yellow, "");
    p.noStroke();
    if (small) {
      p.textSize(12);
      let at = 20;
      for (const [name, color] of [["boat", Chalk.chalk], ["current", Chalk.blue], ["together", Chalk.yellow]]) {
        p.fill(color);
        p.rect(at, sy(0) + 34, 12, 3);
        p.text(name, at + 17, sy(0) + 40);
        at += 17 + p.textWidth(name) + 18;
      }
      return;
    }
    p.fill(Chalk.chalk);
    p.textSize(13);
    p.text("Adding velocities", bx0 + 10, by0 + 18);
    p.textSize(12);
    p.text("boat through water", bx0 + 10, by0 + 36);
    p.fill(Chalk.blue);
    p.text("water over ground", bx0 + 10, by0 + 52);
    p.fill(Chalk.yellow);
    p.text("boat over ground", bx0 + 10, by0 + 68);
  };
});
