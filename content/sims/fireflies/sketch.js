// Fireflies in step: sixty clocks with no leader. Switch on one small rule, then change how strong it is, how far each
// one can see, and upset them with a lamp. Under the field, the same clocks drawn as hands on one dial.

(() => {
  const M = FireflyModel;
  const { text, dot } = Draw;
  const LAMP = 46;
  let flies, rule, push, sees, many, shown, stirred, lamp, seed = 5;

  const inStep = () => Math.round(M.together(flies) * 100);
  function fresh() { flies = M.swarm(many, seed); shown = ""; stirred = false; }

  // What happened, said once each time it changes
  function watch(ui) {
    const t = M.together(flies);
    const now = t > 0.95 ? "step" : t > 0.6 ? "most" : "apart";
    if (now === shown) return;
    const was = shown;
    shown = now;
    if (now === "step") {
      ui.say(stirred ? "Back in step. The others pulled the upset ones in again." : "They are flashing together. No one is in charge: each only hurries when it sees a flash.");
      if (rule && (ui.step < 3 || stirred)) ui.done();
    } else if (now === "most") ui.say("A crowd is forming. Many now flash at nearly the same moment.");
    else if (was) ui.say(rule ? "Out of step." : "Out of step. Each keeps its own time.");
  }

  function stir(ui, x, y) {
    if (!M.scramble(flies, x, y, LAMP)) return;
    stirred = true;
    shown = "";
    ui.say("You upset the clocks under the lamp. Watch whether they find the beat again.");
  }

  SimSteps({
    about: "A field of fireflies at night, each flashing on its own clock, with a dial under it where every clock is a hand.",
    start: Number(new URLSearchParams(location.search).get("step")) || 0,
    steps: [
      { task: "Each flashes on its own clock. Will they ever flash together? Guess, then switch the rule on." },
      { task: "How big a hurry? Find a small one that still gets them in step." },
      { task: "Now change how far each one can see. What happens when they only see close by?" },
      { task: "Once they are in step, drag a lamp across them. Can you break the beat for good?" },
      { task: "Everything together. Add or take away fireflies, and find a swarm that never agrees.", name: "Everything", all: true },
    ],
    view: () => [M.W, M.H + 104],
    reset(ui) {
      rule = ui.step > 0; push = 0.1; sees = 60; many = 60; lamp = null;
      fresh();
      // The lamp step starts with a swarm that has already found the beat
      if (ui.step === 3) for (let n = 0; n < 900; n++) M.tick(flies, 1 / 30, { push, sees });
      // Nothing moves by itself for someone who asked for less motion
      ui.paused = ui.calm;
      ui.say(ui.paused ? "Paused. Press Play when you are ready." : ui.step === 3 ? "Drag across them, or press Enter on the picture, to upset their clocks." : rule ? "The rule is on. Watch the hands on the dial gather." : "Each firefly is keeping its own time.");
    },
    controls(ui) {
      ui.button("Rule: see a flash, hurry", () => { rule = !rule; shown = ""; ui.say(rule ? "Rule on. A firefly that sees a flash jumps a little ahead in its own count." : "Rule off. Nobody reacts to anybody."); ui.rebuild(); }, { on: rule, key: "rule" });
      ui.time();
      ui.button("New swarm", () => { seed += 1; fresh(); }, { key: "new" });
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Hurry", min: 1, max: 30, step: 1, value: Math.round(push * 100), unit: "%", digits: 0, onChange: (v) => { push = v / 100; shown = ""; } });
      if (ui.has(2)) SimKit.slider(ui.controls, { label: "How far it sees", min: 20, max: 200, step: 5, value: sees, unit: "", digits: 0, onChange: (v) => { sees = v; shown = ""; } });
      if (ui.has(4)) SimKit.slider(ui.controls, { label: "Fireflies", min: 10, max: 150, step: 10, value: many, unit: "", digits: 0, onChange: (v) => { many = v; fresh(); } });
    },
    hit: (ui, at) => ui.step >= 3 && at.y < M.H,
    down(ui, at) { lamp = at; stir(ui, at.x, at.y); },
    move(ui, at) { lamp = at; stir(ui, at.x, at.y); },
    up() { lamp = null; },
    key(ui, key) {
      if (ui.step < 3 || (key !== "Enter" && key !== " ")) return false;
      stir(ui, M.W / 2, M.H / 2);
      return true;
    },
    tick(ui, dt) {
      M.tick(flies, dt, { push: rule ? push : 0, sees });
      watch(ui);
      if (ui.step === 2 && sees <= 40) ui.done();
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      // How far the first one can see
      if (ui.has(2)) {
        g.strokeStyle = Chalk.dim; g.lineWidth = 1; g.setLineDash([3, 4]);
        g.beginPath(); g.arc(flies[0].x, flies[0].y, sees, 0, 7); g.stroke();
        g.setLineDash([]);
        g.strokeStyle = Chalk.blue; g.lineWidth = 2;
        g.beginPath(); g.arc(flies[0].x, flies[0].y, 7, 0, 7); g.stroke();
      }
      for (const f of flies) {
        dot(g, f.x, f.y, 2.5, Chalk.dim);
        if (f.lit <= 0) continue;
        g.globalAlpha = f.lit * 0.35; dot(g, f.x, f.y, 10, Chalk.yellow);
        g.globalAlpha = Math.min(1, f.lit * 1.4); dot(g, f.x, f.y, 4.5, Chalk.yellow);
        g.globalAlpha = 1;
      }
      if (lamp) { g.strokeStyle = Chalk.pink; g.lineWidth = 2; g.beginPath(); g.arc(lamp.x, lamp.y, LAMP, 0, 7); g.stroke(); }

      // Every clock as a hand on one dial: at the top, it flashes
      const cx = 56, cy = M.H + 52, r = 38;
      g.strokeStyle = Chalk.grid; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, M.H + 2); g.lineTo(ui.W, M.H + 2); g.stroke();
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      let x = 0, y = 0;
      for (const f of flies) {
        const a = f.at * 2 * Math.PI - Math.PI / 2;
        x += Math.cos(a); y += Math.sin(a);
        dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, f.lit > 0.5 ? Chalk.yellow : Chalk.blue);
      }
      // The middle of all the hands: long when they agree
      Draw.arrow(g, cx, cy, cx + (x / flies.length) * r, cy + (y / flies.length) * r, Chalk.pink);
      text(g, "flash", cx, cy - r - 4, Chalk.dim, 11);
      text(g, "Every clock as a dot on one dial", 112, M.H + 30, Chalk.chalk, 13, "left");
      text(g, `In step: ${inStep()}%`, 112, M.H + 54, Chalk.chalk, 16, "left");
      g.strokeStyle = Chalk.grid; g.lineWidth = 1; g.strokeRect(112, M.H + 66, 210, 10);
      g.fillStyle = Chalk.pink; g.fillRect(112, M.H + 66, 210 * M.together(flies), 10);
    },
  });
})();
