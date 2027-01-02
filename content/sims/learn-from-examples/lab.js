// learn-from-examples/lab.js - A chart of labelled tomatoes. In ?mode=guess the learner does the machine's job by hand;
// in ?mode=data they choose what the machine is taught with and test it on tomatoes it has never seen.

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const svg = (tag, attrs = {}, text) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text !== undefined) n.textContent = text; return n; };
const data = new URLSearchParams(location.search).get("mode") === "data";
const WORD = { ripe: "ripe", not: "not ripe" };

let set = "good", k = 1, at = 0, guess = null, tested = false;
let own = null; // a tomato the learner has put on the chart
const asked = () => own || (data ? null : Learn.NEW[at]);
function place(red, soft) {
  const clamp = (v) => Math.min(10, Math.max(0, Math.round(v)));
  own = { red: clamp(red), soft: clamp(soft) };
  guess = null;
  chart();
  buttons();
  words();
}

const X = (red) => 34 + red * 28, Y = (soft) => 296 - soft * 28;
const mark = (label, x, y, extra = "") => (label === "ripe"
  ? svg("circle", { class: `ripe ${extra}`, cx: x, cy: y, r: 7 })
  : svg("rect", { class: `not ${extra}`, x: x - 6, y: y - 6, width: 12, height: 12 }));

function chart() {
  const examples = Learn.SETS[set].examples, fresh = asked();
  const c = svg("svg", { class: "chart", viewBox: "0 0 330 340", role: "application", tabindex: 0 });
  c.addEventListener("click", (e) => {
    const box = c.getBoundingClientRect(), scale = 330 / box.width;
    place(((e.clientX - box.left) * scale - X(0)) / 28, (Y(0) - (e.clientY - box.top) * scale) / 28);
  });
  c.addEventListener("keydown", (e) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!move) return;
    e.preventDefault();
    const from = own || { red: 5, soft: 5 };
    place(from.red + move[0], from.soft + move[1]);
    $("stage").firstChild.focus();
  });
  for (let i = 0; i <= 10; i++) {
    c.append(svg("line", { class: "grid", x1: X(i), y1: Y(0), x2: X(i), y2: Y(10) }), svg("line", { class: "grid", x1: X(0), y1: Y(i), x2: X(10), y2: Y(i) }));
    if (i % 2 === 0) c.append(svg("text", { x: X(i), y: Y(0) + 18, "text-anchor": "middle" }, i), svg("text", { x: X(0) - 10, y: Y(i) + 4, "text-anchor": "end" }, i));
  }
  c.append(svg("text", { x: X(5), y: 336, "text-anchor": "middle" }, "redness →"), svg("text", { x: 12, y: Y(5), "text-anchor": "middle", transform: `rotate(-90 12 ${Y(5)})` }, "softness →"));
  const near = fresh && (guess || (data && own)) ? Learn.nearest(examples, fresh, k) : [];
  // The path to each near example goes across and then up, the way the steps are counted
  for (const n of near) c.append(svg("polyline", { class: "line", points: `${X(fresh.red)},${Y(fresh.soft)} ${X(n.red)},${Y(fresh.soft)} ${X(n.red)},${Y(n.soft)}` }));
  for (const e of examples) c.append(mark(e.label, X(e.red), Y(e.soft)));
  if (fresh) {
    c.append(svg("circle", { class: "new", cx: X(fresh.red), cy: Y(fresh.soft), r: 10 }), svg("text", { class: "new-mark", x: X(fresh.red), y: Y(fresh.soft) + 5, "text-anchor": "middle" }, "?"));
  }
  if (data && tested) {
    for (const r of Learn.test(examples, k).rows) {
      const x = X(r.red), y = Y(r.soft);
      if (r.said === r.label) c.append(svg("circle", { class: "new", cx: x, cy: y, r: 4 }));
      else c.append(svg("path", { class: "miss", d: `M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}` }));
    }
  }
  const list = examples.map((e) => `redness ${e.red}, softness ${e.soft}, ${WORD[e.label]}`).join("; ");
  c.setAttribute("aria-label", `Chart of ${examples.length} examples: ${list}. Tap, or use the arrow keys, to put down your own tomato.${fresh ? ` The new tomato has redness ${fresh.red} and softness ${fresh.soft}.` : ""}`);
  $("stage").replaceChildren(c);
}

function words() {
  const examples = Learn.SETS[set].examples;
  $("about").textContent = data ? Learn.SETS[set].about : "";
  if (data && own) {
    const near = Learn.nearest(examples, own, k);
    $("say").textContent = `Your tomato, redness ${own.red}, softness ${own.soft}: the machine says ${WORD[Learn.label(examples, own, k)]}, copying ${near.map((n) => `(${n.red}, ${n.soft}) ${WORD[n.label]}`).join("; ")}.`;
    $("marks").hidden = true;
    return;
  }
  if (data) {
    if (!tested) { $("say").textContent = `The machine knows ${examples.length} examples and asks the nearest ${k === 1 ? "one" : "three"}. Press Test.`; $("marks").hidden = true; return; }
    const { rows, right } = Learn.test(examples, k);
    $("say").textContent = `Right on ${right} of ${rows.length} new tomatoes. A cross marks each one it got wrong; a dot marks each one it got right.`;
    const table = $("marks");
    table.replaceChildren(el("caption", { className: "hint small", textContent: "The ones it got wrong" }), el("tr", {}, ["Redness", "Softness", "Machine said", "Really"].map((h) => el("th", { scope: "col", textContent: h }))),
      ...rows.filter((r) => r.said !== r.label).map((r) => el("tr", { className: "wrong" }, [r.red, r.soft, WORD[r.said], WORD[r.label]].map((v) => el("td", { textContent: v })))));
    table.hidden = right === rows.length;
    return;
  }
  const p = asked();
  if (!guess) { $("say").textContent = `${own ? "Your tomato" : `Tomato ${at + 1} of ${Learn.NEW.length}`}: redness ${p.red}, softness ${p.soft}. You are the machine: find the ${k === 1 ? "nearest example" : "three nearest examples"} and choose a label.`; return; }
  const near = Learn.nearest(examples, p, k), said = Learn.label(examples, p, k);
  const how = near.map((n) => `(${n.red}, ${n.soft}) ${WORD[n.label]}, ${n.steps} ${n.steps === 1 ? "step" : "steps"}`).join("; ");
  $("say").textContent = `The machine says ${WORD[said]}. Nearest: ${how}. ${guess === said ? "You labelled it the way the machine does." : "Count the steps across and up again for the examples close by."}`;
}

function buttons() {
  const box = $("buttons");
  box.replaceChildren();
  const add = (label, onClick, props = {}) => box.append(el("button", { type: "button", textContent: label, onclick: onClick, ...props }));
  if (data) add("Test on 12 new tomatoes", () => { tested = true; own = null; render(); }, { className: "primary" });
  else {
    add("Ripe", () => { guess = "ripe"; render(); }, { disabled: !!guess });
    add("Not ripe", () => { guess = "not"; render(); }, { disabled: !!guess });
    add("Next tomato", () => { at = own ? at : (at + 1) % Learn.NEW.length; own = null; guess = null; render(); });
  }
  add(k === 1 ? "Ask the three nearest" : "Ask only the nearest", () => { k = k === 1 ? 3 : 1; if (!data) guess = null; render(); });
  $("sets").hidden = !data;
  if (data) $("sets").replaceChildren(...Object.entries(Learn.SETS).map(([key, s]) => {
    const b = el("button", { type: "button", textContent: s.name, onclick: () => { set = key; tested = false; render(); } });
    b.setAttribute("aria-pressed", key === set ? "true" : "false");
    return b;
  }));
}

function render() {
  const focused = document.activeElement?.textContent;
  buttons();
  chart();
  words();
  // The buttons are drawn again, so the keyboard's place is put back
  const again = [...document.querySelectorAll("button")].find((b) => b.textContent === focused);
  if (again && !again.disabled) again.focus();
}

$("title").textContent = data ? "Teach the machine, then test it" : "Label it like the machine";
document.title = $("title").textContent;
$("task").textContent = data
  ? "Choose the examples the machine learns from, then test it on twelve tomatoes it has never seen. Every tomato here is invented."
  : "The machine knows only the examples on this chart. Steps to an example are counted across plus up. Every tomato here is invented.";
render();
