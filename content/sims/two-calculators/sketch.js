// Two calculators: the same keys, two answers.
//
// A pocket calculator finishes each operation as soon as the next key is pressed, so 3 + 4 × 2 becomes 7 × 2 = 14.
// A scientific calculator waits for the whole sum and follows the order of operations, so it does 4 × 2 first: 3 + 8 = 11.
// The order of operations is an agreement about what a written sum means. model.js holds both ways of working.

const C = CalcModel;
const entry = document.getElementById("entry");
const KEYS = ["7", "8", "9", "÷", "(", "4", "5", "6", "×", ")", "1", "2", "3", "−", "x²", "0", ".", "⌫", "+", "Clear"];
const TRIES = ["3 + 4 × 2", "20 − 6 − 4", "(3 + 4) × 2", "2 × 3²", "12 ÷ 2 × 3", "10 − 2 × 3 + 1"];

function fill(id, lines) {
  const list = document.getElementById(id);
  list.replaceChildren(...lines.map((line) => Object.assign(document.createElement("li"), { textContent: line })));
}

// Your own order: tap a sign to do that part first, and see which answer you reach
let mine = [];
const OWN = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
// Brackets left around a single number come off by themselves
function unwrap(list) {
  for (let i = 0; i + 2 < list.length; i++) if (list[i] === "(" && typeof list[i + 1] === "number" && list[i + 2] === ")") { list.splice(i, 3, list[i + 1]); i = -1; }
  return list;
}
function yours(simple, ordered) {
  const row = document.getElementById("own"), said = document.getElementById("own-said");
  row.replaceChildren(...mine.map((token, i) => {
    const doable = token === "²" ? typeof mine[i - 1] === "number" : token in OWN && typeof mine[i - 1] === "number" && typeof mine[i + 1] === "number";
    if (!doable) return Object.assign(document.createElement("span"), { textContent: C.show(token) });
    const b = SimKit.button(row, { label: C.show(token), onClick: () => {
      if (token === "²") mine.splice(i - 1, 2, mine[i - 1] ** 2);
      else mine.splice(i - 1, 3, OWN[token](mine[i - 1], mine[i + 1]));
      unwrap(mine);
      yours(simple, ordered);
    } });
    b.setAttribute("aria-label", `Do ${C.show(mine[i - 1])} ${token}${token === "²" ? "" : ` ${C.show(mine[i + 1])}`} first`);
    return b;
  }));
  if (mine.length !== 1) { said.textContent = mine.length ? "Tap a sign to do that part first." : ""; return; }
  const got = mine[0], same = (v) => v !== undefined && Math.abs(got - v) < 1e-9;
  said.textContent = !Number.isFinite(got) ? "That divides by zero." : same(ordered) ? `You reached ${C.show(got)}: the answer the order of operations gives.` : same(simple) ? `You reached ${C.show(got)}: the pocket calculator's answer.` : `You reached ${C.show(got)}, which neither calculator gives. The order you choose changes the answer.`;
}

function work() {
  const { tokens, error } = C.read(entry.value);
  const [simple, ordered] = error ? [{ error }, { error }] : [C.asPressed(tokens), C.ordered(tokens)];
  document.getElementById("simple").textContent = simple.error ?? C.show(simple.value);
  document.getElementById("ordered").textContent = ordered.error ?? C.show(ordered.value);
  fill("simple-steps", simple.steps ?? []);
  fill("ordered-steps", ordered.error ? [] : ordered.steps);
  mine = simple.error && ordered.error ? [] : ordered.error ? [] : unwrap([...tokens]);
  yours(simple.value, ordered.value);
  const verdict = document.getElementById("verdict");
  if (simple.error || ordered.error) verdict.textContent = "";
  else if (Math.abs(simple.value - ordered.value) < 1e-9) verdict.textContent = "They agree. Working left to right happens to follow the order of operations here.";
  else verdict.textContent = `They disagree. The written expression means ${C.show(ordered.value)}; pressing the keys in order on a pocket calculator gives ${C.show(simple.value)}.`;
}

for (const key of KEYS) {
  const label = { "⌫": "Delete the last key", "x²": "Squared", "÷": "Divide", "×": "Times", "−": "Minus", "+": "Plus" }[key];
  const b = SimKit.button(document.getElementById("keys"), { label: key, onClick: () => {
    if (key === "Clear") entry.value = "";
    else if (key === "⌫") entry.value = entry.value.trimEnd().slice(0, -1).trimEnd();
    else if (key === "x²") entry.value = `${entry.value.trimEnd()}²`;
    else if (/[+−×÷]/.test(key)) entry.value = `${entry.value.trimEnd()} ${key} `;
    else entry.value += key;
    work();
  } });
  if (label) b.setAttribute("aria-label", label);
}
for (const sum of TRIES) SimKit.button(document.getElementById("tries"), { label: sum, onClick: () => { entry.value = sum; work(); } });
document.getElementById("own-again").addEventListener("click", work);
entry.addEventListener("input", work);
work();
