// Spreadsheet: a grid of cells where a formula in one cell reads the others.
//
// A cell shows its value; the bar above the grid shows what was typed. Blue values come from formulas.
// "Fill down" copies the chosen cell down its column, moving each cell name in the formula down with it,
// so one formula becomes a whole column: a function, worked out for every input at once.
// model.js works out the values. Open with ?mode=doubling or ?mode=bill to start on another example.

const S = SheetModel;
const EXAMPLES = {
  rule: { label: "A rule", cells: { A1: "x", B1: "3x + 2", A2: "0", A3: "=A2+1", B2: "=3*A2+2" }, fill: ["A3", "B2"], say: "Column B is the rule y = 3x + 2, worked out for every x in column A. Change A2 and watch both columns follow." },
  doubling: { label: "Doubling", cells: { A1: "Folds", B1: "Layers", C1: "Add 2", A2: "0", B2: "1", C2: "1", A3: "=A2+1", B3: "=B2*2", C3: "=C2+2" }, fill: ["A3", "B3", "C3"], say: "Column B doubles each row; column C adds 2 each row. Which is ahead by row 10, and by how much?" },
  bill: { label: "A bill", cells: { A1: "Part", B1: "Amount", C1: "Price", D1: "Cost", A2: "Lawn", B2: "192", C2: "8", D2: "=B2*C2", A3: "Path", B3: "48", C3: "40", A4: "Trees", B4: "3", C4: "180", A6: "Total", D6: "=SUM(D2:D4)" }, fill: [], say: "D2 multiplies amount by price. Choose D2 and press Fill down to price the other rows, then look at the total." },
  empty: { label: "Empty sheet", cells: {}, fill: [], say: "" },
};
const asked = new URLSearchParams(location.search).get("mode");
let cells = {};
let chosen = "A1";
const inputs = {};
const bar = document.getElementById("formula");
const say = (text) => (document.getElementById("say").textContent = text);

function build() {
  const head = document.getElementById("head").insertRow();
  head.append(document.createElement("th"));
  for (const c of S.COLS) head.append(Object.assign(document.createElement("th"), { textContent: c, scope: "col" }));
  for (let r = 1; r <= S.ROWS; r++) {
    const row = document.getElementById("body").insertRow();
    row.append(Object.assign(document.createElement("th"), { textContent: r, scope: "row" }));
    for (const c of S.COLS) {
      const name = `${c}${r}`;
      const input = Object.assign(document.createElement("input"), { autocomplete: "off", spellcheck: false });
      input.setAttribute("aria-label", `Cell ${name}`);
      input.addEventListener("focus", () => { chosen = name; input.value = cells[name] ?? ""; refresh(); });
      input.addEventListener("input", () => { cells[name] = input.value; bar.value = input.value; refresh(name); });
      input.addEventListener("blur", () => refresh());
      input.addEventListener("keydown", (e) => {
        // Enter and the up and down arrows move along the column, as in any spreadsheet
        const step = e.key === "Enter" || e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        const next = inputs[`${c}${r + step}`];
        if (step && next) { e.preventDefault(); next.focus(); }
      });
      // While a formula is waiting for a cell, tapping one writes its name in
      input.addEventListener("pointerdown", (e) => {
        const at = document.activeElement, editing = at === bar ? chosen : Object.keys(inputs).find((key) => inputs[key] === at);
        if (!editing || editing === name || !/^=.*[=+\-*/(:,]\s*$|^=\s*$/.test(at.value)) return;
        e.preventDefault();
        at.value += name;
        cells[editing] = bar.value = at.value;
        refresh(at === bar ? undefined : editing);
      });
      inputs[name] = input;
      row.insertCell().append(input);
    }
  }
}

// Show every cell's value, except the one being typed in, which keeps its text
function refresh(typing) {
  const values = S.evaluate(cells);
  const reads = new Set(((cells[chosen] ?? "").startsWith("=") ? cells[chosen].toUpperCase().match(/[A-E]\d+/g) : null) ?? []);
  for (const [name, input] of Object.entries(inputs)) {
    const result = values[name], raw = (cells[name] ?? "").trim();
    if (name !== typing && document.activeElement !== input) input.value = S.show(result);
    input.className = [("error" in result) ? "problem" : raw.startsWith("=") ? "formula" : "text" in result ? "words" : "", reads.has(name) ? "read" : ""].join(" ").trim();
  }
  chart(values);
  document.getElementById("name").textContent = chosen;
  if (document.activeElement !== bar) bar.value = cells[chosen] ?? "";
  const result = values[chosen];
  if ("error" in result) say(`${chosen} can't be worked out: it ${result.error}.`);
  else if ((cells[chosen] ?? "").startsWith("=")) say(`${chosen} holds the formula ${cells[chosen]} and shows ${S.show(result)}. The cells it reads are shaded.`);
  else if (typing) say("");
}

// The numbers in the chosen cell's column, as bars from zero
function chart(values) {
  const col = chosen[0], box = document.getElementById("chart");
  const found = [];
  for (let r = 1; r <= S.ROWS; r++) {
    const v = values[`${col}${r}`];
    if ((cells[`${col}${r}`] ?? "").trim() && typeof v?.value === "number") found.push([r, v.value]);
  }
  box.hidden = found.length < 2;
  if (box.hidden) return;
  const most = Math.max(...found.map(([, v]) => Math.abs(v))) || 1;
  box.setAttribute("aria-label", `Bars for column ${col}: ${found.map(([r, v]) => `row ${r}, ${v}`).join("; ")}`);
  box.replaceChildren(Object.assign(document.createElement("b"), { textContent: `Column ${col}` }), ...found.map(([r, v]) => {
    const row = document.createElement("div"), bar = document.createElement("i");
    bar.style.width = `${(Math.abs(v) / most) * 70}%`;
    if (v < 0) bar.className = "below";
    row.append(Object.assign(document.createElement("span"), { textContent: r }), bar, Object.assign(document.createElement("span"), { textContent: Number(v.toFixed(2)) }));
    return row;
  }));
}

function load(key) {
  const example = EXAMPLES[key];
  cells = { ...example.cells };
  for (const name of example.fill) cells = S.fillDown(cells, name);
  chosen = example.fill[example.fill.length - 1] ?? "A1";
  if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
  refresh();
  say(example.say);
}

build();
for (const [key, { label }] of Object.entries(EXAMPLES)) SimKit.button(document.getElementById("examples"), { label, onClick: () => load(key) });
bar.addEventListener("input", () => { cells[chosen] = bar.value; refresh(); });
SimKit.button(document.getElementById("buttons"), { label: "Fill down", primary: true, onClick: () => {
  if (!(cells[chosen] ?? "").trim()) return say("Choose a cell with something in it first.");
  // Like a real spreadsheet, stop where the rows beside it run out, or go to the bottom if there are none
  const { col, row } = S.parseName(chosen);
  const busy = (r) => [...S.COLS].some((c, i) => i !== col && (cells[`${c}${r + 1}`] ?? "").trim());
  let count = 0;
  while (row + 1 + count < S.ROWS && busy(row + 1 + count)) count++;
  cells = S.fillDown(cells, chosen, count || S.ROWS);
  refresh();
  say(`${chosen} was copied down ${count || S.ROWS - 1 - row} row${(count || S.ROWS - 1 - row) === 1 ? "" : "s"}. In each row the cell names in the formula moved down one too.`);
} });
SimKit.button(document.getElementById("buttons"), { label: "Clear the chosen cell", onClick: () => { delete cells[chosen]; refresh(); say(`${chosen} is empty.`); } });
load(EXAMPLES[asked] ? asked : "rule");
