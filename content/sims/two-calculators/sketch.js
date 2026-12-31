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

function work() {
  const { tokens, error } = C.read(entry.value);
  const [simple, ordered] = error ? [{ error }, { error }] : [C.asPressed(tokens), C.ordered(tokens)];
  document.getElementById("simple").textContent = simple.error ?? C.show(simple.value);
  document.getElementById("ordered").textContent = ordered.error ?? C.show(ordered.value);
  fill("simple-steps", simple.steps ?? []);
  fill("ordered-steps", ordered.error ? [] : ordered.steps);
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
entry.addEventListener("input", work);
work();
