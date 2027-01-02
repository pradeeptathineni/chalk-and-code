// Where the axis starts: two bars, and how their heights compare as the axis start moves.
//
// A bar's drawn length is value − start, so it looks (b − start) ÷ (a − start) times as tall.
// The real comparison is b ÷ a. The two agree only when the start is 0.

const A = 60, B = 66;
let start, readouts, guess;

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage;
  const looks = () => (B - start.value()) / (A - start.value());
  const times = (n) => `${Number(n.toFixed(2))} times`;

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(600, 380).parent(stage);
    if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
    p.textFont("Helvetica");
    p.noLoop();
    document.getElementById("hint").textContent = "Saturday had 60 visitors and Sunday had 66. The visitors never change. Only the number where the axis starts does.";
    start = SimKit.slider(document.getElementById("controls"), { label: "The axis starts at", min: 0, max: 58, step: 1, value: 0, digits: 0, onChange: refresh });
    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Sunday's bar looks", b: "Sunday really had", c: "Bar lengths drawn" });
    guess = SimGuess({
      parent: document.getElementById("ask"),
      truth: () => Number(looks().toFixed(2)),
      answer: () => `${times(looks())} as tall`,
      question: () => `${start.value()}`,
      change: () => refresh(),
      near: 0.2,
    });
    refresh();
  };

  function refresh() {
    guess.sync();
    const hide = guess.covered(), s = start.value();
    readouts.set("a", hide ? "guess first" : `${times(looks())} as tall`);
    readouts.set("b", `${times(B / A)} as many`);
    readouts.set("c", hide ? "guess first" : `${A} − ${s} = ${A - s} and ${B} − ${s} = ${B - s}`);
    SimKit.fit(p, stage, (stage.clientWidth || 800) < 600 ? 1 : 1.6);
    p.redraw();
  }
  p.windowResized = refresh;

  p.draw = () => {
    p.background(Chalk.board);
    const s = start.value(), left = 60, floor = p.height - 40, top = 30;
    // The top of the axis stays at 70, so the drawing fills the same room whatever the start
    const Y = (v) => floor - ((v - s) / (70 - s)) * (floor - top);
    p.stroke(Chalk.chalk); p.strokeWeight(2);
    p.line(left, top, left, floor); p.line(left, floor, p.width - 20, floor);
    p.textSize(14); p.noStroke(); p.fill(Chalk.dim); p.textAlign(p.RIGHT, p.CENTER);
    for (const v of [s, Math.round((s + 70) / 2), 70]) p.text(v, left - 8, Y(v));
    const wide = (p.width - left) / 5;
    [["Saturday", A, Chalk.blue], ["Sunday", B, Chalk.pink]].forEach(([name, v, color], i) => {
      const x = left + wide * (0.8 + i * 2);
      p.noStroke(); p.fill(color); p.rect(x, Y(v), wide * 1.4, floor - Y(v));
      p.fill(Chalk.chalk); p.textAlign(p.CENTER, p.BOTTOM); p.text(v, x + wide * 0.7, Y(v) - 4);
      p.textAlign(p.CENTER, p.TOP); p.text(name, x + wide * 0.7, floor + 8);
    });
  };
});
