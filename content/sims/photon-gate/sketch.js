// photon-gate/sketch.js - Draws a lamp sending packets of light at a metal plate, and the electrons that leave it.
//
// Set the wavelength and the brightness and pick a metal. Two bars compare what one packet carries with what it takes
// to free an electron. For pictures: ?metal=na|zn|cu&nm=400&bright=5.
// Every number comes from model.js. Nothing needs dragging.

const W = 540;
const H = 400;
const M = PhotonGate;
const LAMP = [70, 74];
const HIT = [400, 250];

let set = { ...M.START };
let readouts, metalBtns;
let single = null; // a lone packet on its way: 0 at the lamp, 1 at the plate
let spent = ""; // what became of it
const sliders = {};
const two = (n) => n.toFixed(2);

function refresh() {
  if (!metalBtns) return;
  Object.keys(M.METALS).forEach((metal, k) => {
    metalBtns[k].className = metal === set.metal ? "primary" : "";
    metalBtns[k].setAttribute("aria-pressed", metal === set.metal ? "true" : "false");
  });
  spent = "";
  readouts.set("light", `${set.nm} nm, ${M.band(set.nm)}`);
  readouts.set("packet", `${two(M.energy(set.nm))} eV`);
  readouts.set("needs", `${two(M.METALS[set.metal].needs)} eV`);
  readouts.set("out", `${M.out(set)}`);
  readouts.set("left", M.out(set) ? `${two(M.left(set.metal, set.nm))} eV` : "nothing leaves");
}

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  let tick = 0;
  const fit = () => {
    const w = Math.min(stage.clientWidth || W, 620);
    const h = Math.round((w * H) / W);
    if (p.width !== w || p.height !== h) p.resizeCanvas(w, h);
  };

  p.setup = () => {

    SimKit.calm(p);
    stage = document.getElementById("stage");
    p.createCanvas(W, H).parent(stage);
    if (SimKit.keepWords) SimKit.keepWords(p, 13);
    p.textFont("Helvetica");
    p.frameRate(12);
    document.getElementById("hint").textContent = "A lamp shines on a clean metal plate. Light arrives in packets. Change the wavelength and the brightness, and see what it takes to knock electrons out of the metal.";
    readouts = SimKit.readouts(document.getElementById("readouts"), {
      light: "The light",
      packet: "One packet carries",
      needs: "Freeing an electron takes",
      out: "Electrons out each moment",
      left: "The fastest leaves with",
    });
    const controls = document.getElementById("controls");
    const change = (k) => (v) => {
      set[k] = v;
      refresh();
    };
    sliders.nm = SimKit.slider(controls, { label: "Wavelength", min: 200, max: 700, step: 10, value: set.nm, digits: 0, unit: "nm", onChange: change("nm") });
    sliders.bright = SimKit.slider(controls, { label: "Brightness", min: 0, max: 10, step: 1, value: set.bright, digits: 0, unit: "packets", onChange: change("bright") });
    const buttons = document.getElementById("buttons");
    metalBtns = Object.entries(M.METALS).map(([metal, { name }]) =>
      SimKit.button(buttons, {
        label: name,
        onClick: () => {
          set.metal = metal;
          refresh();
        },
      }),
    );
    SimKit.button(buttons, { label: "Fire one packet", primary: true, onClick: () => { spent = ""; single = 0; } });
    SimKit.button(buttons, { label: "Lamp on again", onClick: () => { spent = ""; single = null; } });
    const asked = new URLSearchParams(window.location.search);
    if (M.METALS[asked.get("metal")]) set.metal = asked.get("metal");
    if (asked.has("nm")) set.nm = Number(asked.get("nm"));
    if (asked.has("bright")) set.bright = Number(asked.get("bright"));
    sliders.nm.set(set.nm);
    sliders.bright.set(set.bright);
    refresh();
    fit();
  };
  p.windowResized = fit;

  const words = (text, x, y, size, tint, alignX = p.LEFT, alignY = p.CENTER) => {
    p.noStroke();
    p.fill(tint);
    p.textSize(size);
    p.textAlign(alignX, alignY);
    p.text(text, x, y);
  };

  // One packet: a short wiggle along the beam. Shorter wavelengths wiggle more tightly.
  // The color of the light, or a pale violet for light too short to see
  const tint = () => (set.nm < 400 ? "#b79cf0" : `hsl(${Math.round(Math.max(0, Math.min(270, (650 - set.nm) * 1.08)))}, 85%, 62%)`);
  function packet(along) {
    const [dx, dy] = [HIT[0] - LAMP[0] - 30, HIT[1] - LAMP[1] - 20];
    const length = Math.hypot(dx, dy);
    const [ux, uy] = [dx / length, dy / length];
    const [cx, cy] = [LAMP[0] + 30 + dx * along, LAMP[1] + 20 + dy * along];
    const waves = 700 / set.nm + 1;
    p.noFill();
    p.stroke(tint());
    p.strokeWeight(2.5);
    p.beginShape();
    for (let s = -9; s <= 9; s += 1) {
      const side = 5 * Math.sin((s / 18) * waves * 2 * Math.PI);
      p.vertex(cx + ux * s - uy * side, cy + uy * s + ux * side);
    }
    p.endShape();
  }

  p.draw = () => {
    tick++;
    fit();
    p.background(Chalk.board);
    p.push();
    p.scale(p.width / W);
    const flying = M.out(set);
    const spare = M.left(set.metal, set.nm);
    const head = set.bright === 0 ? "The lamp is off" : flying ? `Electrons fly out, each with up to ${two(spare)} eV` : "Nothing comes out, however bright";
    words(head, W / 2, 22, 20, flying ? Chalk.green : Chalk.pink, p.CENTER);
    // The lamp, the plate, and the packets on their way
    p.stroke(Chalk.yellow);
    p.strokeWeight(2);
    p.fill(SimKit.fade(p, Chalk.yellow, set.bright * 20));
    p.circle(LAMP[0], LAMP[1], 44);
    words("lamp", LAMP[0], LAMP[1] + 40, 19, Chalk.dim, p.CENTER);
    p.stroke(Chalk.chalk);
    p.fill(SimKit.fade(p, Chalk.dim, 90));
    p.rect(290, HIT[1], 220, 20, 3);
    words(`${M.METALS[set.metal].name} plate`, 400, HIT[1] + 38, 19, Chalk.chalk, p.CENTER);
    if (single === null && !spent) for (let k = 0; k < set.bright; k++) packet(((k / set.bright + tick / 40) % 1) * 0.92 + 0.04);
    else if (single !== null) {
      packet(single * 0.92 + 0.04);
      single += 0.04;
      if (single >= 1) {
        single = null;
        spent = M.left(set.metal, set.nm) > 0 ? `One packet, one electron|${two(M.energy(set.nm))} − ${two(M.METALS[set.metal].needs)} = ${two(M.left(set.metal, set.nm))} eV to spare` : `${two(M.energy(set.nm))} eV is not enough.|It is spent as heat`;
      }
    } else spent.split("|").forEach((line, i) => words(line, W - 14, 100 + i * 24, 19, Chalk.chalk, p.RIGHT));
    // Electrons leave upward, faster when the packet had more to spare
    if (flying && single === null && !spent) {
      const speed = 2 + 5 * Math.sqrt(spare);
      for (let k = 0; k < flying; k++) {
        const along = ((tick * speed) / 120 + k / flying) % 1;
        const lean = ((k * 37) % 50) - 10;
        p.noStroke();
        p.fill(Chalk.blue);
        p.circle(HIT[0] + lean * along * 2 + ((k * 53) % 80) - 40, HIT[1] - 6 - along * 150, 9);
      }
      words("electrons (dots)", W - 14, 60, 19, Chalk.blue, p.RIGHT);
    }
    // The two energies, as bars of the same scale
    const scale = 80;
    const bar = (y, text, eV, tint) => {
      words(text, 20, y, 19, tint);
      p.noStroke();
      p.fill(tint);
      p.rect(20, y + 19, eV * scale, 10, 2);
    };
    bar(304, `one packet carries ${two(M.energy(set.nm))} eV`, M.energy(set.nm), Chalk.yellow);
    bar(352, `freeing an electron takes ${two(M.METALS[set.metal].needs)} eV`, M.METALS[set.metal].needs, Chalk.chalk);
    p.pop();
  };
});
