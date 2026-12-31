// content/sims/two-calculators/model.js - Two ways to work out the same row of keys: as pressed, and by the order of operations.
//
// A sum is a list of tokens: numbers, + − × ÷, parentheses, and ² (square the thing before it).
// No drawing here, so both calculators can be tested without a browser (tools/tests/calculators.test.mjs).

const CalcModel = (() => {
  const OPS = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };

  // Turn typed text into tokens. A keyboard's - * / x and ^2 are accepted for − × ÷ and ².
  function read(text) {
    const tidy = text.replace(/\^\s*2/g, "²").replace(/[*xX·]/g, "×").replace(/\//g, "÷").replace(/-/g, "−").replace(/,/g, "");
    const tokens = [];
    const pattern = /\s*(\d+\.?\d*|\.\d+|[+−×÷()²])/y;
    let at = 0;
    while (at < tidy.length) {
      if (/^\s*$/.test(tidy.slice(at))) break;
      pattern.lastIndex = at;
      const found = pattern.exec(tidy);
      if (!found) return { error: `Can't read "${tidy.slice(at).trim()[0]}"` };
      tokens.push(/[\d.]/.test(found[1][0]) ? Number(found[1]) : found[1]);
      at = pattern.lastIndex;
    }
    return { tokens };
  }

  const show = (n) => (typeof n !== "number" ? n : `${Math.round(n * 1e6) / 1e6}`.replace("-", "−"));
  const write = (tokens) => tokens.map(show).join(" ").replace(/\( /g, "(").replace(/ \)/g, ")").replace(/ ²/g, "²");

  // A number, then (operation, number) pairs, with ² allowed after any number. No parentheses.
  function wellFormed(tokens) {
    let wantNumber = true;
    for (const t of tokens) {
      if (wantNumber) { if (typeof t !== "number") return false; wantNumber = false; }
      else if (t === "²") continue;
      else if (t in OPS) wantNumber = true;
      else return false;
    }
    return tokens.length > 0 && !wantNumber;
  }

  // Works as you press: one running total, each operation finished before the next key is looked at.
  function asPressed(tokens) {
    if (tokens.some((t) => t === "(" || t === ")")) return { error: "This calculator has no parenthesis keys." };
    if (!wellFormed(tokens)) return { error: "Not a finished expression yet." };
    let total = tokens[0], pending = null;
    const steps = [];
    for (let i = 1; i < tokens.length; i++) {
      const t = tokens[i];
      if (t === "²") {
        // The square key acts on the number in the display
        if (pending) { pending.right = pending.right ** 2; } else { steps.push(`${show(total)}² = ${show(total ** 2)}`); total **= 2; }
      } else if (t in OPS) {
        if (pending) total = finish(total, pending, steps);
        if (total === null) return { error: "Can't divide by zero.", steps };
        pending = { op: t, right: null };
      } else pending.right = t;
    }
    if (pending) total = finish(total, pending, steps);
    if (total === null) return { error: "Can't divide by zero.", steps };
    return { value: total, steps };
  }

  function finish(total, { op, right }, steps) {
    if (op === "÷" && right === 0) return null;
    const next = OPS[op](total, right);
    steps.push(`${show(total)} ${op} ${show(right)} = ${show(next)}`);
    return next;
  }

  // Follows the order of operations, one step at a time, writing the whole sum again after each step.
  function ordered(tokens) {
    let list = [...tokens];
    const steps = [write(list)];
    const fail = (error) => ({ error, steps });
    for (let guard = 0; guard < 200; guard++) {
      if (list.length === 1 && typeof list[0] === "number") return { value: list[0], steps };
      // The innermost pair of parentheses, or the whole sum when there are none
      let open = -1, close = list.length;
      for (let i = 0; i < list.length; i++) {
        if (list[i] === "(") open = i;
        if (list[i] === ")") { close = i; break; }
      }
      if ((open === -1) !== (close === list.length)) return fail("The parentheses don't match.");
      const inner = list.slice(open + 1, close);
      if (!wellFormed(inner)) return fail("Not a finished expression yet.");
      let at;
      if (inner.length === 1) {
        list.splice(open, 3, inner[0]); // parentheses around a single number just come off
        // A number left sitting next to another with nothing between is a sum this calculator can't read
        if (!wellFormed(list.filter((t) => t !== "(" && t !== ")")) ) return fail("Put an operation between a number and a parenthesis.");
      } else if ((at = inner.indexOf("²")) > 0) {
        list.splice(open + 1 + at - 1, 2, inner[at - 1] ** 2);
      } else {
        at = inner.findIndex((t) => t === "×" || t === "÷");
        if (at < 0) at = inner.findIndex((t) => t === "+" || t === "−");
        const [a, op, b] = [inner[at - 1], inner[at], inner[at + 1]];
        if (op === "÷" && b === 0) return fail("Can't divide by zero.");
        list.splice(open + 1 + at - 1, 3, OPS[op](a, b));
      }
      steps.push(write(list));
    }
    return fail("Too long to work out here.");
  }

  return { read, write, show, asPressed, ordered };
})();

if (typeof globalThis !== "undefined") globalThis.CalcModel = CalcModel;
