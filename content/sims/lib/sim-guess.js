// apps/web/public/sims/lib/sim-guess.js - "Guess first": the answer stays covered until the learner has typed a guess
// and checked it. A sim asks covered() before it shows the answer, and calls sync() when its numbers may have changed.
// Loaded after sim-kit.js.

window.SimGuess = ({ parent, truth, answer, question, change, near = 0.001 }) => {
  let on = false, checked = false, asked = "";
  const row = Object.assign(document.createElement("div"), { className: "buttons" });
  const said = Object.assign(document.createElement("p"), { className: "hint" });
  said.setAttribute("role", "status");
  parent.after(row, said);
  SimKit.checkbox(row, { label: "Guess first", onChange: (value) => { on = value; checked = false; said.textContent = ""; field.hidden = check.hidden = !on; change(); } });
  const field = Object.assign(document.createElement("input"), { type: "number", step: "any", inputMode: "decimal" });
  field.setAttribute("aria-label", "Your guess");
  field.style.cssText = "font:inherit;width:6em;min-height:44px;padding:8px 10px;border-radius:8px;background:var(--board,#1f2f28);color:var(--chalk,#f4f1e8);border:1px solid var(--chalk-dim,#aab8b0)";
  row.append(field);
  const check = SimKit.button(row, { label: "Check my guess", onClick: () => {
    if (field.value === "") return (said.textContent = "Type a number first.");
    checked = true;
    change();
    const off = Math.abs(Number(field.value) - truth());
    said.textContent = off < 0.001 ? `Yes: ${answer()}.` : off <= near ? `Close. You said ${field.value}; it is ${answer()}.` : `You said ${field.value}. It is ${answer()}.`;
  } });
  field.hidden = check.hidden = true;
  return {
    covered: () => on && !checked,
    sync() {
      const now = question();
      if (now === asked) return;
      asked = now;
      checked = false;
      field.value = said.textContent = "";
    },
  };
};
