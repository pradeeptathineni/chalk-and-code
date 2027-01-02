// Why the sky is blue: drag the Sun from overhead to the horizon, thin or thicken the air, and see which colors
// are scattered across the sky and which come straight through.

(() => {
  const M = SkyModel;
  const { dot, text, arrow } = Draw;
  let height = 60, air = 1, guess = null, dragging = false;

  const CX = 170, CY = 190, R = 130;
  const sunAt = () => ({ x: CX - Math.cos((height * Math.PI) / 180) * R, y: CY - Math.sin((height * Math.PI) / 180) * R });
  // The color of the bands mixed in the given shares, brightened so it can be seen
  function mix(share, lift) {
    const parts = M.BANDS.map((b) => share(b.nm));
    const most = Math.max(...parts, 1e-9);
    const sum = [0, 1, 2].map((i) => M.BANDS.reduce((a, b, k) => a + b.rgb[i] * (parts[k] / most) * (b.name === "violet" ? 0.25 : 1), 0));
    const top = Math.max(...sum, 1);
    return `rgb(${sum.map((v) => Math.round((v / top) * 255 * lift)).join(",")})`;
  }
  const sky = () => (air === 0 ? "#05070d" : mix((nm) => M.scattered(nm, height, air), Math.min(1, 0.35 + air * 0.4) * (height < 5 ? 0.75 : 1)));
  const sun = () => (air === 0 ? "#fffdf6" : mix((nm) => M.left(nm, height, air), 1));

  function tell(ui) {
    if (air === 0) return ui.say("No air, nothing to scatter the light: a black sky and a white Sun, as on the Moon.");
    const blue = Math.round(M.left(470, height, air) * 100), red = Math.round(M.left(660, height, air) * 100);
    ui.say(`Sun ${height}° up: its light crosses ${M.path(height).toFixed(1)} times the air of overhead. ${blue}% of the blue gets straight through, and ${red}% of the red.`);
  }

  function set(ui, h) {
    height = Math.round(Math.max(0, Math.min(90, h)));
    tell(ui);
    if (ui.step === 0 && height <= 5) ui.done();
  }

  SimSteps({
    about: "The sky over a person, with a Sun you can drag from overhead down to the horizon, and bars showing how much of each color comes straight through. With the keyboard, the up and down arrows move the Sun.",
    steps: [
      { task: "Drag the Sun down to the horizon. What happens to its color?" },
      { task: "Look at the bars. Which color does the air take out first?" },
      { task: "Take the air away, or pile it on. Guess the sky's color first." },
      { task: "Everything together. Make a white Sun, an orange one, and a black sky.", name: "Everything", all: true },
    ],
    view: () => [340, 330],
    reset(ui) {
      height = 60;
      air = 1;
      guess = null;
      tell(ui);
    },
    controls(ui) {
      ui.button("Noon", () => set(ui, 90));
      ui.button("Sunset", () => { set(ui, 1); if (ui.step === 1) ui.done(); });
      if (ui.has(1)) SimKit.slider(ui.controls, { label: "Height of the Sun", min: 0, max: 90, step: 1, value: height, unit: "°", digits: 0, onChange: (v) => { set(ui, v); if (ui.step === 1 && v < 20) ui.done(); } });
      if (ui.has(2)) {
        for (const word of ["black", "deeper blue", "orange"]) ui.button(`I guess ${word}`, () => { guess = word; ui.rebuild(); ui.say("Now change the air."); }, { on: guess === word, key: word });
        SimKit.slider(ui.controls, { label: "Amount of air (1 = Earth)", min: 0, max: 5, step: 0.5, value: air, digits: 1, onChange: (v) => { air = v; tell(ui); if (ui.step === 2 && v !== 1) ui.done(); } });
      }
    },
    tick() {},
    hit: (ui, at) => { const s = sunAt(); return Math.hypot(at.x - s.x, at.y - s.y) < 34; },
    down() { dragging = true; },
    move(ui, at) { if (dragging) set(ui, (Math.atan2(CY - at.y, Math.max(0, CX - at.x)) * 180) / Math.PI); },
    up() { dragging = false; },
    key(ui, key) {
      if (key !== "ArrowUp" && key !== "ArrowDown") return false;
      set(ui, height + (key === "ArrowUp" ? 5 : -5));
      return true;
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      g.fillStyle = sky();
      g.beginPath(); g.roundRect(10, 24, 320, CY - 24, 10); g.fill();
      const s = sunAt();
      dot(g, s.x, s.y, 15, sun());
      g.strokeStyle = "#101010";
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(s.x, s.y, 15, 0, 7); g.stroke();
      arrow(g, s.x + (CX - s.x) * 0.16, s.y + (CY - 12 - s.y) * 0.16, s.x + (CX - s.x) * 0.9, s.y + (CY - 12 - s.y) * 0.9, sun(), 4);
      g.fillStyle = "#1d3b24";
      g.fillRect(10, CY, 320, 14);
      dot(g, CX, CY - 10, 6, "#101010");
      text(g, "you", CX, CY + 11, "#fff", 11);
      text(g, "drag the Sun", 12, 16, Chalk.chalk, 11, "left");
      text(g, "Straight through, of each color", 12, CY + 34, Chalk.chalk, 12, "left");
      M.BANDS.forEach((b, i) => {
        const y = CY + 44 + i * 18, share = air === 0 ? 1 : M.left(b.nm, height, air);
        text(g, b.name, 60, y + 10, Chalk.dim, 11, "right");
        g.fillStyle = `rgb(${b.rgb.join(",")})`;
        g.fillRect(68, y, 220 * share, 12);
        text(g, `${Math.round(share * 100)}%`, 330, y + 10, Chalk.chalk, 11, "right");
      });
    },
  });
})();
