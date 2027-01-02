// Two pulls: gravity between two bodies. Five steps with a planet and a moon to drag, let go, and throw, then the
// Earth and the Moon at their real masses and distance. The physics is in model.js.

(() => {
  const P = PullModel, { dot, text, arrow } = Draw;
  const NUMBERS = 5;
  const COLOR = { hit: "#ff7b6b", round: "#7ee2a0", gone: "#ffb454" };
  // Masses are set in Earth masses and Moon masses, and the distance in thousands of kilometers
  const set = { a: 1, b: 1, far: 384, effect: false };
  const stars = Array.from({ length: 90 }, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.3 + ((i * 13) % 10) / 8]);
  let moonMass = 1, planet, moon, free = false, ended = false, held = null, aim = null, view, turn = 0, angle = null, trails;

  const radius = (m) => 7 + 6 * Math.cbrt(m);
  const force = () => P.pull(set.a * P.EARTH, set.b * P.MOON, set.far * 1e6);
  // Big and small numbers written as "1.98 × 10^20"
  function sci(n, unit) {
    const power = Math.floor(Math.log10(Math.abs(n)));
    return `${(n / 10 ** power).toFixed(2)} × 10^${power} ${unit}`;
  }

  function place(ui) {
    const thrown = ui.step >= 3;
    planet = { x: ui.W * (thrown ? 0.5 : 0.28), y: ui.H * 0.5, vx: 0, vy: 0, m: 6, r: radius(6), color: "#6fb7ff", name: "planet" };
    moon = { x: ui.W * (thrown ? 0.5 : 0.72), y: ui.H * (thrown ? 0.22 : 0.5), vx: 0, vy: 0, m: moonMass, r: radius(moonMass), color: "#d9d4c7", name: "moon" };
    free = ended = false;
    held = aim = angle = null;
    turn = 0;
    trails = [[], []];
    view = { z: 1, x: ui.W / 2, y: ui.H / 2 };
  }

  // The speed a finger's pull gives: the moon flies the opposite way, faster the farther the pull
  function pullBack(ui, to) {
    let vx = (moon.x - to.x) * view.z * 2.6, vy = (moon.y - to.y) * view.z * 2.6;
    const fast = Math.hypot(vx, vy), keep = fast > 320 ? 320 / fast : 1;
    aim = { x: vx * keep, y: vy * keep };
    ui.say(ui.step === 3 ? "Guess: does it hit, go around, or leave?" : told(foreseen(ui)));
  }
  const foreseen = (ui) => (Math.hypot(aim.x, aim.y) < 25 ? { end: "short", path: [] } : P.foresee(planet, { ...moon, vx: aim.x, vy: aim.y }, Math.max(ui.W, ui.H) * 0.8));
  const told = ({ end }) => ({ hit: "This one hits the planet.", round: "This one goes around.", gone: "This one leaves and never comes back.", short: "Pull farther for more speed." })[end];
  function fire(ui) {
    if (Math.hypot(aim.x, aim.y) > 25) {
      Object.assign(moon, { vx: aim.x, vy: aim.y });
      planet.vx = planet.vy = 0;
      free = true;
      ended = false;
      turn = 0;
      angle = null;
      ui.say("Off it goes, along the path you aimed.");
    }
    aim = null;
  }

  function drag(ui, to) {
    const other = held === moon ? planet : moon;
    const dx = to.x - other.x, dy = to.y - other.y, r = Math.hypot(dx, dy), least = planet.r + moon.r + 2;
    held.x = r < least ? other.x + (dx / (r || 1)) * least : to.x;
    held.y = r < least ? other.y + (dy / (r || 1)) * least : to.y;
    trails = [[], []];
    ended = false;
    if (ui.step === 0) {
      const times = ((ui.W * 0.44) / Math.max(r, least)) ** 2;
      ui.say(`Pull on each: ${times.toFixed(1)} times the starting pull. ${times > 1 ? "Closer is stronger" : "Farther is weaker"}, for both of them.`);
      ui.done();
    }
  }

  function numbers(ui) {
    const f = force();
    ui.out.set("onA", sci(f, "N"));
    ui.out.set("onB", sci(f, "N"));
    ui.out.set("upA", `${(P.speedingUp(f, set.a * P.EARTH) * 1000).toFixed(3)} mm/s²`);
    ui.out.set("upB", `${(P.speedingUp(f, set.b * P.MOON) * 1000).toFixed(3)} mm/s²`);
  }
  // What the picture holds now, so the words never describe a setting that has gone
  const realWords = () => (set.a === 1 && set.b === 1 && set.far === 384 ? "A is the Earth and B is the Moon, 384 thousand kilometers apart, as they really are." : `A has ${set.a} times the Earth's mass and B has ${set.b} times the Moon's, ${set.far} thousand kilometers apart.`);

  function realControls(ui) {
    const changed = (note = realWords()) => { numbers(ui); ui.say(note); };
    ui.button("Earth and Moon", () => { Object.assign(set, { a: 1, b: 1, far: 384 }); ui.rebuild(); changed(); });
    SimKit.slider(ui.controls, { label: "Mass of A, in Earths", min: 0.5, max: 5, step: 0.5, value: set.a, digits: 1, onChange: (n) => { set.a = n; changed(); } });
    SimKit.slider(ui.controls, { label: "Mass of B, in Moons", min: 0.5, max: 10, step: 0.5, value: set.b, digits: 1, onChange: (n) => { set.b = n; changed(); } });
    SimKit.slider(ui.controls, { label: "Centers apart, in thousand km", min: 96, max: 768, step: 96, value: set.far, digits: 0, onChange: (n) => { set.far = n; changed(); } });
    SimKit.checkbox(ui.controls, { label: "Show what the pull does to each", checked: set.effect, onChange: (on) => {
      set.effect = on;
      changed(on ? "The short green arrows show how quickly each body's motion changes. The pulls are equal. The effects are not." : realWords());
    } });
  }

  // The Earth and the Moon to one scale, with the pulls in a row of their own so they can grow as the bodies close in
  function drawReal(ui, g) {
    const { W, H } = ui, narrow = W < 600;
    g.fillStyle = Chalk.board;
    g.fillRect(0, 0, W, H);
    const mid = narrow ? 104 : 156;
    const reach = (W - (narrow ? 90 : 260)) * (set.far / 768);
    const ax = W / 2 - reach / 2, bx = W / 2 + reach / 2;
    const ra = (narrow ? 13 : 24) * Math.cbrt(set.a), rb = (narrow ? 5 : 9) * Math.cbrt(set.b);
    g.setLineDash([4, 6]);
    g.strokeStyle = Chalk.dim;
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(ax, mid); g.lineTo(bx, mid); g.stroke();
    g.setLineDash([]);
    text(g, `${set.far} thousand km`, W / 2, mid + 52, Chalk.dim);
    dot(g, ax, mid, ra, Chalk.blue);
    dot(g, bx, mid, rb, Chalk.chalk);
    text(g, "A", ax, mid - ra - 8, Chalk.blue, 15);
    text(g, "B", bx, mid - rb - 8, Chalk.chalk, 15);
    // A row fits 16 times the real Earth-Moon pull, and a second scale takes over above that
    const times = force() / P.pull(P.EARTH, P.MOON, 384e6);
    const fits = times <= 16.0001 ? 16 : 1024;
    const edge = narrow ? 16 : 40, row = mid + 86, next = row + 40;
    // Each arrow has a row to itself, so the smallest pull in the lesson still shows on a phone
    const len = Math.max(2, (times / fits) * (W - 2 * edge));
    text(g, "pull on A", edge, row - 12, Chalk.pink, 13, "left");
    text(g, "pull on B", W - edge, next - 12, Chalk.pink, 13, "right");
    arrow(g, edge, row, edge + len, row, Chalk.pink);
    arrow(g, W - edge, next, W - edge - len, next, Chalk.pink);
    if (fits > 16) text(g, "drawn 64 times shorter, to fit", W / 2, next + 20, Chalk.dim, 12);
    if (set.effect) {
      const f = force(), a = P.speedingUp(f, set.a * P.EARTH), b = P.speedingUp(f, set.b * P.MOON);
      const scale = (narrow ? 44 : 70) / Math.max(a, b);
      arrow(g, ax, mid + 26, ax + Math.max(2, a * scale), mid + 26, Chalk.green, 2.5);
      arrow(g, bx, mid + 26, bx - b * scale, mid + 26, Chalk.green, 2.5);
    }
    text(g, "pink: the pull on each, always equal", W / 2, H - 28, Chalk.pink, 12);
    if (set.effect) text(g, "green: how fast motion changes", W / 2, H - 10, Chalk.green, 12);
  }

  SimSteps({
    about: "A planet and a moon in space, each with an arrow showing the other's pull on it. Drag either one. With the keyboard, the arrow keys move the moon, or aim a throw and Enter lets it go.",
    steps: [
      { task: "Drag the small moon nearer and farther. Watch both yellow arrows." },
      { task: "Now make the moon heavier. Which arrow grows?" },
      { task: "Let go of both. Who moves more?" },
      { task: "Pull the moon back like a slingshot and let go. Can you make it go around and around?" },
      { task: "Everything together. Try: two equal worlds that circle each other.", name: "Everything", all: true },
      { task: "The Earth and the Moon as they really are. Change a mass or the distance, and read the pull.", name: "Numbers", extra: true },
    ],
    view: (ui, css) => {
      if (ui.step === NUMBERS) return css < 600 ? [340, 330] : [960, 390];
      return css < 600 ? [340, 300] : [760, 400];
    },
    reset(ui) {
      if (ui.step === NUMBERS) {
        ui.out = SimKit.readouts(ui.readouts, { onA: "Pull on A", onB: "Pull on B", upA: "A speeds up by", upB: "B speeds up by" });
        numbers(ui);
        ui.say(realWords());
        return;
      }
      place(ui);
      ui.say("The two arrows are the two pulls.");
    },
    controls(ui) {
      if (ui.step === NUMBERS) return realControls(ui);
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Moon's mass", min: 1, max: 6, step: 1, value: moonMass, digits: 0, unit: "×", onChange: (v) => {
        moonMass = moon.m = v;
        moon.r = radius(v);
        ui.say(v === 6 ? "Now they are equal, and each pulls the other exactly as hard." : "Both arrows grow together. One pull cannot exist without the other.");
        if (ui.step === 1) ui.done();
      } });
      if (!ui.has(2)) return;
      ui.button(free ? "Hold them" : "Let go", () => {
        // They are let go, or stopped, where the learner has them. Only a pair that has flown out of the picture is put back
        const gone = [planet, moon].some((o) => o.x < 0 || o.y < 0 || o.x > ui.W || o.y > ui.H);
        free = !free;
        if (gone) { const going = free; place(ui); free = going; }
        planet.vx = planet.vy = moon.vx = moon.vy = 0;
        ended = false;
        turn = 0;
        angle = null;
        trails = [[], []];
        ui.rebuild();
        ui.say(free ? "Both move. The lighter one moves more, with the same pull." : "The two arrows are the two pulls.");
      }, { key: "free" });
      if (ui.has(3)) ui.button("Circle it", () => {
        P.circle(planet, moon);
        free = true;
        ended = false;
        turn = 0;
        angle = null;
        trails = [[], []];
        ui.rebuild();
        ui.say("Exactly enough sideways speed for a circle. Change the mass and see what that does to it.");
      });
      ui.time();
    },
    tick(ui, dt) {
      if (ui.step === NUMBERS || !free || ended) return;
      for (let n = 0; n < 8; n++) {
        if (P.fly(planet, moon, dt / 8, held)) {
          ended = true;
          ui.say("Crash. Not enough sideways speed to miss each other.");
          if (ui.step > 1) ui.done();
          return;
        }
        angle ??= Math.atan2(moon.y - planet.y, moon.x - planet.x);
        const d = P.turned(planet, moon, angle);
        angle += d;
        turn += d;
      }
      [planet, moon].forEach((o, i) => { trails[i].push([o.x, o.y]); if (trails[i].length > 600) trails[i].shift(); });
      if (P.energy(planet, moon) > 0 && Math.hypot(moon.x - planet.x, moon.y - planet.y) > Math.max(ui.W, ui.H) * 0.8) {
        ended = true;
        ui.say("Escaped. Too fast for the pull ever to bring it back.");
        if (ui.step > 1) ui.done();
      } else if (Math.abs(turn) > 2 * Math.PI && ui.step === 3) {
        ui.say("An orbit: falling all the time, and missing all the time.");
        ui.done();
      } else if (Math.abs(turn) > 2 * Math.PI && ui.step === 4) ui.say("Still going around. Circle or oval depends on your pull.");
    },
    hit(ui, at) {
      if (ui.step === NUMBERS) return false;
      const w = { x: (at.x - ui.W / 2) / view.z + view.x, y: (at.y - ui.H / 2) / view.z + view.y };
      return Math.min(...[planet, moon].map((o) => Math.hypot(o.x - w.x, o.y - w.y))) <= 44 / view.z;
    },
    down(ui, at) {
      const w = { x: (at.x - ui.W / 2) / view.z + view.x, y: (at.y - ui.H / 2) / view.z + view.y };
      held = Math.hypot(planet.x - w.x, planet.y - w.y) < Math.hypot(moon.x - w.x, moon.y - w.y) ? planet : moon;
      ended = false;
      if (ui.has(3) && held === moon) { aim = { x: 0, y: 0 }; free = false; trails = [[], []]; }
    },
    move(ui, at) {
      if (!held) return;
      // A finger's place in the world, not on the zoomed screen
      const w = { x: (at.x - ui.W / 2) / view.z + view.x, y: (at.y - ui.H / 2) / view.z + view.y };
      if (aim) pullBack(ui, w);
      else drag(ui, w);
    },
    up(ui) {
      if (!held) return;
      if (aim) fire(ui);
      held = null;
      if (ui.has(2)) ui.rebuild();
    },
    key(ui, key) {
      if (ui.step === NUMBERS) return false;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
      if (ui.has(3)) {
        // The keys move the point the finger would hold, and Enter lets go
        if (step) {
          free = false;
          trails = [[], []];
          aim ??= { x: 0, y: 0 };
          pullBack(ui, { x: moon.x - aim.x / 2.6 / view.z + step[0] * 8, y: moon.y - aim.y / 2.6 / view.z + step[1] * 8 });
        } else if ((key === "Enter" || key === " ") && aim) { fire(ui); ui.rebuild(); }
        else return false;
        return true;
      }
      if (!step) return false;
      held = moon;
      drag(ui, { x: moon.x + step[0] * 8, y: moon.y + step[1] * 8 });
      held = null;
      return true;
    },
    draw(ui, g) {
      if (ui.step === NUMBERS) return drawReal(ui, g);
      const { W, H } = ui;
      g.fillStyle = "#070b18";
      g.fillRect(0, 0, W, H);
      for (const [x, y, r] of stars) dot(g, x * W, y * H, r, "rgba(255,255,255,.55)");
      // The view follows the pair's shared center and zooms out so neither leaves the picture. It holds still under a finger
      let { z, x: cx, y: cy } = view;
      if (!held && !aim) {
        z = 1; cx = W / 2; cy = H / 2;
        if (free) {
          const all = planet.m + moon.m;
          cx = (planet.x * planet.m + moon.x * moon.m) / all;
          cy = (planet.y * planet.m + moon.y * moon.m) / all;
          const ex = Math.max(Math.abs(planet.x - cx), Math.abs(moon.x - cx)) + 40;
          const ey = Math.max(Math.abs(planet.y - cy), Math.abs(moon.y - cy)) + 50;
          z = Math.max(0.25, Math.min(1, W / 2 / ex, H / 2 / ey));
        }
      }
      view = { z, x: cx, y: cy };
      g.save();
      g.translate(W / 2, H / 2);
      g.scale(z, z);
      g.translate(-cx, -cy);
      const line = (points, color, width) => {
        g.strokeStyle = color;
        g.lineWidth = width / z;
        g.beginPath();
        points.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      };
      line(trails[0], "#6fb7ff88", 2);
      line(trails[1], "#d9d4c788", 2);
      if (aim) {
        const { end, path } = foreseen(ui);
        // In the guessing step only the start of the path shows
        g.setLineDash([2 / z, 7 / z]);
        g.lineCap = "round";
        line(ui.step === 3 ? path.slice(0, 36) : path, ui.step === 3 ? "#fff" : COLOR[end] ?? "#fff", 3);
        g.setLineDash([]);
        g.lineCap = "butt";
        const back = [moon.x - aim.x / 2.6 / z, moon.y - aim.y / 2.6 / z];
        line([[moon.x, moon.y], back], "#ffffff88", 2);
        dot(g, ...back, 6 / z, "#fff");
      }
      const dx = moon.x - planet.x, dy = moon.y - planet.y, r = Math.hypot(dx, dy);
      // Each arrow starts at its body's edge, 24 long for the real moon at the starting distance, and stops short of the middle
      const long = Math.max(0, Math.min((r - planet.r - moon.r) / 2 - 1, 24 * moon.m * ((W * 0.44) / r) ** 2)), ux = dx / r, uy = dy / r;
      for (const o of [planet, moon]) {
        const shine = g.createRadialGradient(o.x - o.r * 0.4, o.y - o.r * 0.4, 1, o.x, o.y, o.r);
        shine.addColorStop(0, "#fff");
        shine.addColorStop(0.3, o.color);
        shine.addColorStop(1, o === moon ? "#6b675d" : "#174a86");
        dot(g, o.x, o.y, o.r, shine);
      }
      arrow(g, planet.x + ux * planet.r, planet.y + uy * planet.r, planet.x + ux * (planet.r + long), planet.y + uy * (planet.r + long), "#ffd45c", 4 / z);
      arrow(g, moon.x - ux * moon.r, moon.y - uy * moon.r, moon.x - ux * (moon.r + long), moon.y - uy * (moon.r + long), "#ffd45c", 4 / z);
      // Each name sits on the side away from the other body, clear of the arrows
      for (const [o, other] of [[planet, moon], [moon, planet]]) text(g, o.name, o.x, other.y < o.y ? o.y + o.r + 16 : o.y - o.r - 8, "#dfe6ee");
      g.restore();
      text(g, "Yellow: the pull on each, always equal.", W / 2, H - 10, "#9fb0c8", 12);
    },
  });
})();
