// Hundred grid: one whole cut into 100 equal squares.
//
//     n squares = n/100 = n percent
//
// Money: the grid stands for the whole price, so one square is price ÷ 100.
//     discount = price × percent / 100,   you pay price − discount
//     tip      = bill  × percent / 100,   you pay bill + tip
// The price is a whole number of dollars, so price × percent is an exact number
// of cents and nothing needs rounding.
// Open with ?mode=discount or ?mode=tip to start there.

const asked = new URLSearchParams(location.search).get("mode");
let mode = asked === "discount" || asked === "tip" ? asked : "shade";
let count, price, readouts;
let puzzle = null; // { price, pays, percent }: find the discount that makes the price come to this

const usd = (cents) => `USD ${(cents / 100).toFixed(2)}`;

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
  let stage, cell = 1, x0 = 0, y0 = 0;
  const modeButtons = {};

  p.setup = () => {
    stage = document.getElementById("stage");
    p.createCanvas(500, 500).parent(stage);
    fit();
    p.textFont("Helvetica");

    const modes = document.getElementById("modes");
    const names = { shade: "Shade", discount: "Discount", tip: "Tip" };
    for (const key in names) modeButtons[key] = SimKit.button(modes, { label: names[key], onClick: () => { mode = key; } });

    const controls = document.getElementById("controls");
    count = SimKit.slider(controls, { label: "Squares shaded (percent)", min: 0, max: 100, step: 1, value: 25, digits: 0 });
    price = SimKit.slider(controls, { label: "Price or bill", min: 1, max: 200, step: 1, value: 40, unit: "USD", digits: 0 });

    const buttons = document.getElementById("buttons");
    for (const [label, d] of [["−10", -10], ["−1", -1], ["+1", 1], ["+10", 10]]) {
      SimKit.button(buttons, { label, onClick: () => count.set(Math.min(100, Math.max(0, count.value() + d))) });
    }

    readouts = SimKit.readouts(document.getElementById("readouts"), { a: "Fraction", b: "Decimal", c: "Percent", d: "Money" });

    const ask = document.getElementById("puzzle");
    const field = Object.assign(document.createElement("input"), { id: "guess", type: "number", min: "0", max: "100", inputMode: "numeric" });
    field.setAttribute("aria-label", "Your guess, in percent");
    SimKit.button(ask, { label: "Give me a price puzzle", onClick: () => {
      const cost = 20 * (1 + Math.floor(Math.random() * 10)), percent = 5 * (2 + Math.floor(Math.random() * 13));
      puzzle = { price: cost, pays: (cost * (100 - percent)) / 100, percent };
      mode = "discount";
      price.set(cost);
      count.set(0);
      field.value = "";
    } });
    ask.append(field);
  };

  function fit() {
    const w = Math.min(stage.clientWidth || 800, 960);
    // A square grid; on wide screens it is narrower than the page.
    p.resizeCanvas(w, Math.min(w, 520));
  }
  p.windowResized = fit;

  p.mousePressed = () => {
    // In Tip mode the right-hand grid holds the tip
    const from = mode === "tip" && p.mouseX > x0 + 10.5 * cell ? x0 + 11 * cell : x0;
    const col = Math.floor((p.mouseX - from) / cell);
    const row = Math.floor((p.mouseY - y0) / cell);
    if (col < 0 || col > 9 || row < 0 || row > 9) return;
    // Shade column by column, so one full column is one tenth.
    count.set(col * 10 + row + 1);
  };

  p.draw = () => {
    SimKit.grid(p, 40);
    for (const key in modeButtons) modeButtons[key].className = key === mode ? "primary" : "";
    const n = count.value(), cost = price.value();
    const wide = mode === "tip" ? 21 : 10; // two grids side by side, one square apart
    cell = Math.floor(Math.min((p.width - (mode === "tip" ? 16 : 40)) / wide, (p.height - 40) / 10));
    x0 = Math.round((p.width - wide * cell) / 2);
    y0 = Math.round((p.height - 10 * cell) / 2);

    for (let i = 0; i < 100; i++) {
      const col = Math.floor(i / 10), row = i % 10;
      const shaded = i < n;
      p.stroke(Chalk.dim);
      p.strokeWeight(1);
      let color = Chalk.board;
      if (mode === "shade" && shaded) color = Chalk.yellow;
      if (mode === "discount") color = shaded ? Chalk.pink : Chalk.blue;
      if (mode === "tip") color = Chalk.blue;
      p.fill(color);
      p.rect(x0 + col * cell, y0 + row * cell, cell, cell);
      if (mode === "tip") {
        p.fill(shaded ? Chalk.green : Chalk.board);
        p.rect(x0 + (11 + col) * cell, y0 + row * cell, cell, cell);
      }
    }

    p.noStroke();
    p.fill(Chalk.chalk);
    p.textSize(14);
    p.textAlign(p.CENTER, p.CENTER);
    const note = mode === "shade" ? "One column is one tenth."
      : mode === "discount" ? "Pink: taken off. Blue: you pay."
      : "Blue: the bill. Green: the tip, extra.";
    p.text(note, p.width / 2, y0 / 2);
    p.text(mode === "shade" ? `${n} of 100` : `1 square = ${usd(cost)}`, p.width / 2, y0 + 10 * cell + y0 / 2);

    const g = gcd(n, 100);
    let line = "";
    if (puzzle) {
      const met = mode === "discount" && cost === puzzle.price && n === puzzle.percent;
      const said = document.getElementById("guess").value;
      line = `What discount makes ${usd(puzzle.price * 100)} cost ${usd(puzzle.pays * 100)}? ${met ? `${puzzle.percent}% it is.${said === "" ? "" : Number(said) === puzzle.percent ? " Your guess was right." : ` You guessed ${said}%.`}` : "Type a guess, then shade until you pay that much."}`;
    }
    const goal = document.getElementById("goal");
    if (goal.textContent !== line) goal.textContent = line;

    readouts.set("a", `${n}/100` + (g > 1 && n > 0 ? (g === 100 ? " = 1" : ` = ${n / g}/${100 / g}`) : ""));
    readouts.set("b", (n / 100).toFixed(2));
    readouts.set("c", `${n}%`);
    const part = cost * n; // in cents
    if (mode === "shade") readouts.set("d", `${n}% of ${usd(cost * 100)} = ${usd(part)}`);
    else if (mode === "discount") readouts.set("d", `${usd(cost * 100)} − ${usd(part)} = ${usd(cost * 100 - part)}`);
    else readouts.set("d", `${usd(cost * 100)} + ${usd(part)} = ${usd(cost * 100 + part)}`);
  };
});
