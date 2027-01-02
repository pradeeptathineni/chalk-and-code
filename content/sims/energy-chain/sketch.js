// Energy chain: three links, and a band for every joule that passes through them each second.
// The sums are in model.js.

const E = ChainModel;
const names = {
  source: { sun: "Sunlight", river: "A river", rider: "A cyclist" },
  converter: { panel: "Solar panel", turbine: "Water turbine", dynamo: "Pedal generator" },
  user: { led: "LED lamp", bulb: "Filament bulb", fan: "Fan", heater: "Heater", speaker: "Speaker" },
};
const set = { source: "sun", converter: "panel", user: "led", strength: 100 };
let readouts;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const flow = () => E.flow(set.source, set.converter, set.user, set.strength / 100);
const low = (name) => (name.startsWith("LED") ? name : name.toLowerCase());
const J = (n) => `${n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)} J`;

function describe() {
  const f = flow();
  readouts.set("in", `${J(f.supplied)} each second`);
  readouts.set("use", `${J(f.useful)} as ${E.users[set.user].makes}`);
  readouts.set("heat", `${J(f.heatAtConverter + f.heatAtUser)}`);
  readouts.set("share", `${(f.share * 100).toFixed(1)}%`);
  const goal = document.getElementById("goal");
  goal.textContent = set.source !== "rider" ? "Goal: get the most light a cyclist can make."
    : set.converter === "dynamo" && set.user === "led" && set.strength === 100 ? `You found it: ${J(f.useful)} of light each second, the most this cyclist can make.`
    : f.fits && E.users[set.user].makes === "light" ? `${J(f.useful)} of light each second. A cyclist can make more than that.` : "Goal: get the most light a cyclist can make.";
  const el = document.getElementById("say");
  if (!f.fits) el.textContent = `A ${low(names.converter[set.converter])} takes ${E.converters[set.converter].takes}, not ${E.sources[set.source].form}. All ${J(f.supplied)} go by unused each second. Change a link.`;
  else el.textContent = `Each second: ${J(f.supplied)} in. ${J(f.heatAtConverter)} become heat at the ${low(names.converter[set.converter])}, ${set.user === "heater" ? "" : `${J(f.heatAtUser)} become heat at the ${low(names.user[set.user])}, `}and ${J(f.useful)} come out as ${E.users[set.user].makes}. Add them up.`;
}

new p5((p) => {
  let stage;
  let W = 960;
  let H = 400;
  let narrow = false;

  const words = (text, x, y, color, size = 13, align = p.CENTER) => {
    p.noStroke();
    p.fill(color);
    p.textSize(narrow ? size * 1.4 : size);
    p.textAlign(align, p.CENTER);
    p.text(text, x, y);
  };

  function changed() {
    describe();
    p.redraw();
  }

  p.setup = () => {
    stage = document.getElementById("stage");
    const canvas = p.createCanvas(W, H);
    canvas.parent(stage);
    p.textFont(getComputedStyle(document.body).fontFamily.split(",").map((name) => name.trim()).find((name) => !/[\s"]/.test(name)) || "sans-serif");
    canvas.elt.setAttribute("role", "img");
    canvas.elt.setAttribute("aria-label", "Three boxes in a row: a supply, a converter, and a user. A band of energy runs through them. At each box part of the band peels away as heat. The readings under the picture give the numbers.");
    readouts = SimKit.readouts(document.getElementById("readouts"), { in: "Into the chain", use: "Out, as wanted", heat: "Out, as heat along the way", share: "Share that did the job" });
    for (const group of ["source", "converter", "user"]) {
      const made = {};
      for (const [key, label] of Object.entries(names[group])) {
        made[key] = SimKit.button(document.getElementById(group), { label, onClick: () => {
          set[group] = key;
          for (const [k, b] of Object.entries(made)) b.setAttribute("aria-pressed", String(k === key));
          changed();
        } });
        made[key].setAttribute("aria-pressed", String(key === set[group]));
      }
    }
    SimKit.slider(document.getElementById("controls"), { label: "Strength of the supply", min: 10, max: 100, step: 10, value: 100, unit: "%", digits: 0, onChange: (n) => { set.strength = n; changed(); } });
    window.addEventListener("chalk-theme-change", () => p.redraw());
    if (still) p.noLoop();
    else p.frameRate(30);
    describe();
    p.windowResized();
  };

  p.windowResized = () => {
    narrow = (stage.clientWidth || 800) < 560;
    W = narrow ? 480 : 960;
    H = narrow ? 760 : 400;
    SimKit.fit(p, stage, W / H);
    p.redraw();
  };

  // The links run left to right on a wide screen and top to bottom on a narrow one. `along` is distance down the chain,
  // `across` is distance to the side: this turns the pair into a place on the canvas
  const at = (along, across) => (narrow ? [W * 0.36 + across, along] : [along, H * 0.56 + across]);

  // A band of energy between two distances along the chain, `thick` wide, centered `off` to the side
  function band(from, to, thick, off, color) {
    if (thick <= 0) return;
    const t = Math.max(thick, 1.5);
    const [x1, y1] = at(from, off - t / 2);
    const [x2, y2] = at(to, off + t / 2);
    p.noStroke();
    p.fill(color);
    p.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
  }

  // Heat leaving a link: a band that turns away from the chain, toward the top of a wide screen or the right of a narrow one
  function heat(along, thick, label) {
    if (thick <= 0) return;
    const t = Math.max(thick, 1.5);
    const side = narrow ? 1 : -1;
    const reach = narrow ? W * 0.3 : H * 0.36;
    const [x, y] = at(along, side * reach);
    const [x0, y0] = at(along, 0);
    p.noStroke();
    p.fill(SimKit.fade(p, Chalk.pink, 170));
    if (narrow) p.rect(x0, y0 - t / 2, x - x0, t);
    else p.rect(x0 - t / 2, y, t, y0 - y);
    if (narrow) words(label, x + 6, y, Chalk.pink, 11, p.LEFT);
    else words(label, x, y - 14, Chalk.pink, 12);
  }

  function box(along, title, sub, color) {
    const [x, y] = at(along, 0);
    const w = narrow ? 150 : 130;
    const h = narrow ? 70 : 64;
    p.fill(Chalk.board);
    p.stroke(color);
    p.strokeWeight(2);
    p.rect(x - w / 2, y - h / 2, w, h, 6);
    words(title, x, y - (narrow ? 12 : 10), Chalk.chalk, 13);
    words(sub, x, y + (narrow ? 14 : 12), Chalk.dim, 10);
  }

  p.draw = () => {
    p.scale(p.width / W);
    p.background(Chalk.board);
    const f = flow();
    const length = narrow ? H : W;
    const stops = [0.13, 0.42, 0.71, 0.96].map((s) => s * length);
    // 1000 joules a second is the thickest band
    const per = (narrow ? 110 : 120) / 1000;
    band(stops[0], stops[1], f.supplied * per, 0, SimKit.fade(p, Chalk.yellow, 200));
    if (f.fits) {
      band(stops[1], stops[2], f.electric * per, 0, SimKit.fade(p, Chalk.blue, 220));
      band(stops[2], stops[3], f.useful * per, 0, SimKit.fade(p, Chalk.green, 230));
      heat(stops[1], f.heatAtConverter * per, `heat ${J(f.heatAtConverter)}`);
      if (set.user !== "heater") heat(stops[2], f.heatAtUser * per, `heat ${J(f.heatAtUser)}`);
    } else {
      // Nothing gets through: the supply runs past the converter and away
      heat(stops[1], f.supplied * per, `unused ${J(f.supplied)}`);
    }
    // Packets of energy moving along, more of them for more energy, under the boxes
    if (!still) {
      const legs = f.fits ? [[stops[0], stops[1], f.supplied], [stops[1], stops[2], f.electric], [stops[2], stops[3], f.useful]] : [[stops[0], stops[1], f.supplied]];
      p.noStroke();
      p.fill(Chalk.chalk);
      for (const [from, to, joules] of legs) {
        const count = Math.max(1, Math.round(joules / 60));
        for (let i = 0; i < count; i++) {
          const [x, y] = at(from + ((p.millis() / 2200 + i / count) % 1) * (to - from), 0);
          p.circle(x, y, 5);
        }
      }
    }
    box(stops[0], names.source[set.source], E.sources[set.source].form, Chalk.yellow);
    box(stops[1], names.converter[set.converter], `takes ${E.converters[set.converter].takes}`, Chalk.blue);
    box(stops[2], names.user[set.user], `makes ${E.users[set.user].makes}`, Chalk.green);
    const mid = (a, b) => (a + b) / 2;
    const tag = (along, text, color) => {
      const [x, y] = at(along, narrow ? -64 : 78);
      words(text, x, y, color, 11, narrow ? p.RIGHT : p.CENTER);
    };
    tag(mid(stops[0], stops[1]), J(f.supplied), Chalk.yellow);
    if (f.fits) {
      tag(mid(stops[1], stops[2]), `${J(f.electric)} electrical`, Chalk.blue);
      const [x, y] = at(stops[3], 0);
      if (narrow) words(`${J(f.useful)} ${E.users[set.user].makes}`, x, y + 16, Chalk.green, 12);
      else words(`${J(f.useful)}`, x - 4, y + 78, Chalk.green, 12, p.RIGHT);
    }
    words("each second", narrow ? W - 10 : W - 12, narrow ? 16 : 18, Chalk.dim, 11, p.RIGHT);
  };
});
