// card-robot/robot.js - Lay out cards, follow them one at a time, and read the trace.
//
// The first coding lessons ask a learner to act out FORWARD, RIGHT, and LEFT cards on a paper grid, then to say a
// repeated group once with a repeat, then to draw a square with a move and a turn. This page is that paper grid:
// the lesson picks the board with ?mode=NAME, the learner changes the cards, and the trace table fills in as the
// robot follows them. What the cards do is in model.js.

const R = CardRobot;
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const svg = (tag, attrs = {}) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
const [N, E] = [0, 1];
const grid = (start, extra = {}) => ({ cols: 4, rows: 4, start, blocked: [], goal: null, ...extra });
const cards = (text) => ({ ...R.empty(), before: [...text] });
const at = (x, y) => `(${Math.round(x * 10) / 10 + 0}, ${Math.round(y * 10) / 10 + 0})`;

const MODES = {
  order: {
    title: "Card robot: instructions in order",
    task: "The robot follows the cards from left to right. Tap the square where you think it will finish, then press Step. Swap two cards and see what changes.",
    board: grid({ x: 1, y: 1, dir: N }), program: cards("FRF"), guess: true,
  },
  debug: {
    title: "Card robot: find the first wrong step",
    task: "The robot should reach the goal square (2, 2) facing east. These cards miss. Step through them, find the first card that differs from the plan, change it, and test again from the start.",
    board: grid({ x: 1, y: 1, dir: N }, { goal: { x: 2, y: 2, dir: E } }), program: cards("RFF"),
  },
  route: {
    title: "Card robot: a route around a blocked square",
    task: "Reach the goal without entering a blocked square. The run stops at the first move that breaks the rule. New board gives you another to plan.",
    board: grid({ x: 0, y: 1, dir: N }, { blocked: [[1, 1]], goal: { x: 2, y: 2 } }), program: cards("FRFF"), boards: true, guess: true,
  },
  repeat: {
    title: "Card robot: repeat",
    task: "The cards inside the repeat run once on every pass. A card after the repeat runs once, when all the passes are done. Change the count and predict the trace before you step.",
    board: grid({ x: 0, y: 0, dir: N }), program: { before: [], count: 3, inside: ["F", "R"], after: [] }, loop: true, guess: true,
  },
  pattern: {
    title: "Card robot: say the repeating group once",
    task: "The long way round the outlined squares takes ten cards: FORWARD, FORWARD, RIGHT, FORWARD, FORWARD, RIGHT, FORWARD, FORWARD, RIGHT, FORWARD. Find the group that repeats, put it inside the repeat, and keep any leftover card after it. The robot must walk the same route with fewer cards.",
    board: grid({ x: 0, y: 0, dir: N }), program: { ...R.empty(), count: 1 }, loop: true, target: "FFRFFRFFRF",
  },
  draw: {
    title: "Card robot: draw with a move and a turn",
    task: "The pen starts facing east. Each pass moves, which draws a side, then turns right in place, which draws nothing. Change the passes, the move, and the turn. Which settings close the shape?",
    pen: true, start: { x: -40, y: 40, heading: 0 }, program: { before: [], count: 4, inside: [{ card: "M", n: 40 }, { card: "T", n: 90 }], after: [] },
  },
  nest: {
    title: "Card robot: a repeat inside a repeat",
    task: "The inside repeat draws one whole shape. The outside repeat runs the inside repeat again and again, with one more turn after each shape. Predict how many sides get drawn, then run it.",
    pen: true, nest: true, start: { x: 0, y: 0, heading: 0 },
    program: { before: [], count: 3, inside: [{ card: "P", count: 4, cards: [{ card: "M", n: 40 }, { card: "T", n: 90 }] }, { card: "T", n: 120 }], after: [] },
  },
  block: {
    title: "Card robot: make your own block",
    task: "STAIR is a new card, and it does nothing yet. Put cards in the STAIR block so that the three STAIR cards in the program take the robot to the goal. One stair is one square forward and one square to the right, ending facing north.",
    board: grid({ x: 0, y: 0, dir: N }, { goal: { x: 3, y: 3, dir: N } }), program: { ...R.empty(), before: ["B", "B", "B"], block: [] }, own: "STAIR",
  },
};

const asked = new URLSearchParams(location.search).get("mode");
const M = MODES[asked] ?? MODES.order;
const clone = (c) => (typeof c === "string" ? c : c.cards ? { ...c, cards: c.cards.map(clone) } : { ...c });
const copy = (p) => ({ before: [...p.before], count: p.count, inside: p.inside.map(clone), after: [...p.after], ...(p.block && { block: [...p.block] }) });

let editing = false; // tapping squares places blocks and the goal
let board = M.board, program = copy(M.program), result, shown = 0, guess = null, picked = null, timer = null;

const name = (card) => (card === "B" ? M.own : typeof card === "string" ? R.NAMES[card] : card.card === "M" ? `MOVE ${card.n}` : `TURN RIGHT ${card.n}°`);
const last = () => result.rows.length - 1;
const work = () => { result = M.pen ? R.draw(program, M.start) : R.run(board, program); };

function changed() { stop(); shown = 0; work(); render(); }
function stop() { if (timer) clearInterval(timer); timer = null; }

// ---- The board
function drawGrid() {
  const now = result.rows[shown];
  const been = new Set(result.rows.slice(0, shown + 1).map((r) => `${r.x},${r.y}`));
  const guessing = M.guess && shown === 0;
  const path = new Set(M.target ? R.run(board, cards(M.target)).rows.map((r) => `${r.x},${r.y}`) : []);
  const box = el("div", { className: "board" });
  box.style.gridTemplateColumns = `1.4rem repeat(${board.cols}, minmax(0, 1fr))`;
  for (let y = board.rows - 1; y >= 0; y--) {
    box.append(el("span", { className: "axis", textContent: y, ariaHidden: "true" }));
    for (let x = 0; x < board.cols; x++) {
      const blocked = board.blocked.some(([bx, by]) => bx === x && by === y);
      const goal = board.goal && board.goal.x === x && board.goal.y === y;
      const here = now.x === x && now.y === y;
      const says = [`column ${x}, row ${y}`];
      if (blocked) says.push("blocked");
      if (goal) says.push(board.goal.dir === undefined ? "goal" : `goal, facing ${R.FACING[board.goal.dir]}`);
      if (here) says.push(`robot facing ${R.FACING[now.dir]}`);
      if (guess && guess[0] === x && guess[1] === y) says.push("your guess");
      const start = board.start.x === x && board.start.y === y;
      const sq = el((editing && !start) || (!editing && guessing && !blocked) ? "button" : "div", { className: "square" });
      if (sq.tagName === "BUTTON") { sq.type = "button"; sq.addEventListener("click", () => { if (editing) paint(x, y); else { guess = [x, y]; render(); } }); sq.dataset.at = `${x},${y}`; }
      else sq.setAttribute("role", "img");
      sq.setAttribute("aria-label", says.join(", "));
      if (blocked) sq.classList.add("blocked");
      if (goal) sq.classList.add("goal");
      if (been.has(`${x},${y}`)) sq.classList.add("been");
      if (path.has(`${x},${y}`)) sq.classList.add("path");
      if (guess && guess[0] === x && guess[1] === y) sq.classList.add("guess");
      if (blocked || goal) sq.append(el("span", { className: "mark", textContent: blocked ? "blocked" : board.goal.dir === undefined ? "goal" : `goal, face ${R.FACING[board.goal.dir]}` }));
      if (here) {
        const bot = svg("svg", { class: "robot", viewBox: "0 0 24 24", "aria-hidden": "true" });
        bot.style.transform = `rotate(${now.dir * 90}deg)`;
        bot.append(svg("path", { d: "M12 2 L21 21 L12 16 L3 21 Z" }));
        sq.append(bot);
      }
      box.append(sq);
    }
  }
  box.append(el("span", { className: "axis" }));
  for (let x = 0; x < board.cols; x++) box.append(el("span", { className: "axis", textContent: x, ariaHidden: "true" }));
  return el("div", {}, [box, el("p", { className: "caption", textContent: "A position is (column, row). Columns count from the left and rows from the bottom, both starting at 0." })]);
}

// One tap makes an empty square blocked, the next makes it the goal, and the next empties it
function paint(x, y) {
  const blocked = board.blocked.filter(([bx, by]) => bx !== x || by !== y);
  const goal = board.goal && board.goal.x === x && board.goal.y === y ? null : board.goal;
  if (blocked.length < board.blocked.length) board = { ...board, blocked, goal: { x, y } };
  else if (board.goal && !goal) board = { ...board, blocked, goal: null };
  else board = { ...board, blocked: [...blocked, [x, y]], goal };
  guess = null;
  changed();
  $("stage").querySelector(`[data-at="${x},${y}"]`)?.focus();
}

function drawPaper() {
  const pts = result.rows.map((r) => [r.x, r.y]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 40);
  const k = Math.min(240 / span, 4), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const sx = (x) => 150 + (x - cx) * k, sy = (y) => 150 - (y - cy) * k;
  const now = result.rows[shown];
  const paper = svg("svg", { class: "paper", viewBox: "0 0 300 300", role: "img" });
  paper.setAttribute("aria-label", `Drawing board. ${result.rows.slice(1, shown + 1).filter((r) => r.card.card === "M").length} sides drawn. The pen is at ${at(now.x, now.y)} facing ${R.compass(now.heading)}.`);
  const gap = span > 400 ? 100 : span > 160 ? 40 : 20;
  for (let gx = Math.ceil((cx - 150 / k) / gap) * gap; sx(gx) < 300; gx += gap) {
    for (let gy = Math.ceil((cy - 150 / k) / gap) * gap; sy(gy) > 0; gy += gap) paper.append(svg("circle", { class: "dot", cx: sx(gx), cy: sy(gy), r: 1.5 }));
  }
  paper.append(svg("circle", { class: "start", cx: sx(M.start.x), cy: sy(M.start.y), r: 7 }));
  const label = svg("text", { x: Math.min(sx(M.start.x) + 10, 200), y: Math.max(sy(M.start.y) - 10, 14) });
  label.textContent = `start ${at(M.start.x, M.start.y)}`;
  paper.append(label);
  paper.append(svg("polyline", { class: "line", points: pts.slice(0, shown + 1).map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ") }));
  paper.append(svg("path", { class: "pen", d: "M11 0 L-7 -7 L-3 0 L-7 7 Z", transform: `translate(${sx(now.x)} ${sy(now.y)}) rotate(${now.heading})` }));
  return paper;
}

// ---- The cards
const PARTS = [["before", "Cards before the repeat"], ["inside", "Repeat"], ["after", "Cards after the repeat"]];

function drawParts() {
  const box = $("parts");
  box.replaceChildren();
  const now = shown > 0 ? result.rows[shown] : null;
  for (const [part, title] of M.own ? [["block", `My block: ${M.own}`], ["before", "The program"]] : PARTS) {
    if (!M.loop && !M.own && part !== "before") continue;
    const head = el("h2");
    if (part === "inside") {
      const count = el("input", { type: "number", min: 0, max: 12, value: program.count, id: "count" });
      count.setAttribute("aria-label", "How many passes");
      count.addEventListener("change", () => { program.count = Math.max(0, Math.min(12, Math.round(Number(count.value) || 0))); changed(); });
      head.append("Repeat ", count, " times:");
    } else head.textContent = M.loop || M.own ? title : "The cards, in order";
    const row = el("div", { className: "cards" });
    program[part].forEach((card, i) => {
      const chip = el("button", { type: "button", className: "card", textContent: name(card) });
      const on = picked && picked.part === part && picked.at === i;
      chip.setAttribute("aria-pressed", on ? "true" : "false");
      if (now && (part === "block" ? now.use && now.step === i : now.part === part && now.at === i)) chip.classList.add("now");
      chip.addEventListener("click", () => { picked = on ? null : { part, at: i }; render(); });
      row.append(chip);
    });
    if (!program[part].length) row.append(el("span", { className: "none", textContent: part === "inside" || part === "block" ? "Nothing inside yet." : "No cards here." }));
    box.append(el("section", { className: part === "inside" || part === "block" ? "part loop" : "part" }, [head, row]));
  }
}

function addCard(card) {
  const part = M.loop || M.own ? $("where").value : "before";
  if (R.size(program) >= 30 || (card === "B" && part === "block")) return;
  program[part].push(card);
  picked = null;
  changed();
}

function movePicked(by) {
  const list = program[picked.part], to = picked.at + by;
  if (to < 0 || to >= list.length) return;
  [list[picked.at], list[to]] = [list[to], list[picked.at]];
  picked.at = to;
  changed();
}

function buildControls() {
  $("title").textContent = M.title;
  document.title = M.title;
  $("task").textContent = M.task;
  if (M.pen) {
    $("add").hidden = true;
    $("settings").hidden = false;
    const field = (label, min, max, get, set) => {
      const input = el("input", { type: "number", min, max, value: get() });
      input.addEventListener("change", () => { set(Math.max(min, Math.min(max, Math.round(Number(input.value) || 0)))); input.value = get(); changed(); });
      $("settings").append(el("label", { className: "control" }, [el("span", { textContent: label }), input]));
    };
    if (M.nest) {
      field("Outside passes (how many shapes)", 0, 12, () => program.count, (v) => { program.count = v; });
      field("Inside passes (sides per shape)", 0, 12, () => program.inside[0].count, (v) => { program.inside[0].count = v; });
      field("Inside: move this far", 5, 100, () => program.inside[0].cards[0].n, (v) => { program.inside[0].cards[0].n = v; });
      field("Inside: then turn right, in degrees", 0, 180, () => program.inside[0].cards[1].n, (v) => { program.inside[0].cards[1].n = v; });
      field("Outside: turn right after each shape", 0, 180, () => program.inside[1].n, (v) => { program.inside[1].n = v; });
    } else {
      field("Passes (repeat this many times)", 0, 12, () => program.count, (v) => { program.count = v; });
      field("Move this far each pass", 5, 100, () => program.inside[0].n, (v) => { program.inside[0].n = v; });
      field("Then turn right, in degrees", 0, 180, () => program.inside[1].n, (v) => { program.inside[1].n = v; });
    }
  } else {
    $("where-row").hidden = !M.loop && !M.own;
    if (M.own) {
      $("where-row").firstElementChild.textContent = "Add a card to";
      $("where").replaceChildren(el("option", { value: "block", textContent: `the ${M.own} block` }), el("option", { value: "before", textContent: "the program" }));
      $("where").addEventListener("change", render);
    }
    for (const card of ["F", "R", "L"]) SimKit.button($("palette"), { label: `Add ${R.NAMES[card]}`, onClick: () => addCard(card) });
    if (M.own) SimKit.button($("palette"), { label: `Add ${M.own}`, onClick: () => addCard("B") }).id = "own";
    SimKit.button($("edit"), { label: "Move earlier", onClick: () => movePicked(-1) }).id = "earlier";
    SimKit.button($("edit"), { label: "Move later", onClick: () => movePicked(1) }).id = "later";
    SimKit.button($("edit"), { label: "Remove", onClick: () => { program[picked.part].splice(picked.at, 1); picked = null; changed(); } }).id = "remove";
  }
  SimKit.button($("buttons"), { label: "Step", primary: true, onClick: () => { stop(); if (shown < last()) shown++; render(); } }).id = "step";
  SimKit.button($("buttons"), { label: "Run", onClick: run }).id = "run";
  SimKit.button($("buttons"), { label: "Back to the start", onClick: () => { stop(); shown = 0; render(); } });
  SimKit.button($("buttons"), { label: M.nest ? "The lesson's shapes" : M.pen ? "The lesson's square" : M.target ? "Clear the cards" : "The lesson's cards", onClick: () => { program = copy(M.program); board = M.board; guess = null; picked = null; rebuildSettings(); changed(); } });
  if (!M.pen && !M.target) {
    const mine = SimKit.button($("buttons"), { label: "Make my own board", onClick: () => {
      editing = !editing;
      mine.setAttribute("aria-pressed", String(editing));
      stop();
      shown = 0;
      render();
    } });
  }
  if (M.boards) SimKit.button($("buttons"), { label: "New board", onClick: () => { board = R.newBoard(); program = R.empty(); guess = null; picked = null; changed(); } });
}

function rebuildSettings() {
  if (!M.pen) return;
  const inputs = $("settings").querySelectorAll("input");
  const [a, b] = program.inside;
  (M.nest ? [program.count, a.count, a.cards[0].n, a.cards[1].n, b.n] : [program.count, a.n, b.n]).forEach((v, i) => { inputs[i].value = v; });
}

function run() {
  stop();
  if (shown >= last()) shown = 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { shown = last(); render(); return; }
  timer = setInterval(() => { if (shown < last()) shown++; if (shown >= last()) stop(); render(); }, 450);
  render();
}

// ---- The trace and what the page says
function drawTrace() {
  const table = $("trace");
  const cols = [M.nest ? "Outside" : M.loop || M.pen ? "Pass" : null, M.nest ? "Inside" : null, M.own ? "Which block" : null, "Card just used", "Position", "Facing"].filter(Boolean);
  table.replaceChildren(el("tr", {}, cols.map((c) => el("th", { textContent: c, scope: "col" }))));
  // Two repeats make a long trace, so that page shows the newest rows
  const from = M.nest ? Math.max(0, shown - 8) : 0;
  result.rows.slice(from, shown + 1).forEach((r, n) => {
    const i = from + n, cells = [];
    if (M.loop || M.pen) cells.push(r.pass ? String(r.pass) : r.part === "after" && M.loop ? "after" : "");
    if (M.nest) cells.push(r.inner ? String(r.inner) : "");
    if (M.own) cells.push(r.use ? `${M.own} ${r.use}` : "");
    cells.push(i === 0 ? "Start" : name(r.card));
    if (r.stopped) cells.push(r.stopped === "edge" ? `stays at ${at(r.x, r.y)}: the edge` : `stays at ${at(r.x, r.y)}: ${at(...r.tried)} is blocked`);
    else cells.push(at(r.x, r.y));
    cells.push(M.pen ? R.compass(r.heading) : R.FACING[r.dir]);
    const row = el("tr", {}, cells.map((c) => el("td", { textContent: c })));
    if (r.stopped) row.classList.add("stopped");
    table.append(row);
  });
  if (from) table.append(el("caption", { textContent: `The newest ${shown - from + 1} rows. Outside and Inside are the pass of each repeat.` }));
}

function verdict() {
  const end = result.rows[last()];
  if (M.nest) {
    const sides = result.rows.filter((r) => r.card?.card === "M").length, inner = program.inside[0].count;
    if (!sides) return "Nothing is drawn. Both repeats need at least one pass to draw a side.";
    return `${program.count} outside ${program.count === 1 ? "pass" : "passes"}, each with ${inner} inside ${inner === 1 ? "pass" : "passes"}: ${sides} sides drawn. The pen finishes at ${at(end.x, end.y)} facing ${R.compass(end.heading)}.`;
  }
  if (M.pen) {
    const where = `The pen finishes at ${at(end.x, end.y)} facing ${R.compass(end.heading)}, after moving ${result.moved} and turning ${result.turned}° in all.`;
    if (!result.moved) return "Nothing is drawn. A pass needs a move to draw a side.";
    if (result.closed && result.sameWay && result.turned === 360) return `${where} The shape closes, and the pen faces the way it started: the turns add up to one full turn.`;
    const back = result.rows.findIndex((r, i) => i > 0 && r.card.card === "M" && Math.abs(r.x - M.start.x) < 0.01 && Math.abs(r.y - M.start.y) < 0.01);
    if (!result.closed && back > 0) return `${where} The outline closed on pass ${result.rows[back].pass}. The passes after that drew over sides that were already there.`;
    if (result.closed) return `${where} The pen is back at the start, so the outline looks closed, but it has turned ${result.turned}°. Count the passes: did it draw over a side?`;
    return `${where} It is not back at the start, so the shape is open.`;
  }
  const where = `${at(end.x, end.y)} facing ${R.FACING[end.dir]}`;
  if (result.stopped === "blocked") return `Stopped. ${name(end.card)} would enter the blocked square ${at(...end.tried)}. Find the first card that sends the robot the wrong way, change it, and test again.`;
  if (result.stopped === "edge") return `Stopped. ${name(end.card)} would leave the board from ${at(end.x, end.y)}. Check which way the robot faces at that card.`;
  if (M.own && result.reached) return `Reached the goal. The robot followed ${result.rows.length - 1} cards, and you wrote only ${R.size(program)}.`;
  if (M.target) {
    const mine = R.letters(program), n = R.size(program);
    if (!mine) return "Add a card to start.";
    if (mine === M.target) return n < M.target.length ? `The same route with ${n} cards in place of ${M.target.length}. The repeat counts as one card.` : "The same route, but no shorter yet. Put the group that repeats inside the repeat.";
    let i = 0;
    while (mine[i] === M.target[i]) i++;
    return `Not the same route yet. Card ${i + 1} on the long route is ${R.NAMES[M.target[i]] ?? "nothing: the route has ended"}, and yours is ${R.NAMES[mine[i]] ?? "missing"}.`;
  }
  let text = `Finished at ${where}.`;
  if (board.goal) {
    const g = board.goal;
    if (result.reached) text = `Reached the goal ${at(g.x, g.y)}${g.dir === undefined ? "" : ` facing ${R.FACING[g.dir]}`}.${R.letters(program).length > R.shortest(board).length ? ` It took ${R.letters(program).length} cards. Can you do it in ${R.shortest(board).length}?` : ""}`;
    else if (result.onGoal) text = `On the goal square, but facing ${R.FACING[end.dir]}. The goal says ${R.FACING[g.dir]}.`;
    else text = `Finished at ${where}. The goal is ${at(g.x, g.y)}${g.dir === undefined ? "" : ` facing ${R.FACING[g.dir]}`}.`;
  }
  if (guess) text += guess[0] === end.x && guess[1] === end.y ? " Your guess was right." : ` Your guess was ${at(...guess)}. Go back to the start and trace one card at a time.`;
  return text;
}

function render() {
  $("stage").replaceChildren(M.pen ? drawPaper() : drawGrid());
  if (!M.pen) drawParts();
  drawTrace();
  const total = last(), now = result.rows[shown];
  const say = $("say");
  if (editing) say.textContent = "Tap a square once to block it, again to make it the goal, and again to empty it. Press the button again when you are done.";
  else if (!total && M.own) say.textContent = program.block.length ? `Add a ${M.own} card to the program.` : `The ${M.own} block is empty, so each ${M.own} card does nothing. Add cards to the block.`;
  else if (!total) say.textContent = M.pen ? "Zero passes: the move and the turn are skipped, so nothing is drawn." : program.inside.length ? "Zero passes: the cards inside the repeat are skipped, and there is no card after it to run." : "Add a card to start.";
  else if (shown >= total) say.textContent = verdict();
  else if (shown === 0) say.textContent = M.guess ? (guess ? `Your guess: ${at(...guess)}. Press Step to follow one card, or Run for all of them.` : "Tap the square where you think the robot will finish. Then press Step to follow one card, or Run for all of them.") : "Press Step to follow one card, or Run for all of them.";
  else say.textContent = `Card ${shown} of ${total}: ${name(now.card)}${now.pass ? `, pass ${now.pass} of ${program.count}` : ""}.`;
  const done = result.rows.slice(1, shown + 1);
  const facts = [["Cards followed", `${shown} of ${total}`]];
  if (M.pen) facts.push(["Moved so far", done.filter((r) => r.card.card === "M").reduce((s, r) => s + r.card.n, 0)], ["Turned so far", `${done.filter((r) => r.card.card === "T").reduce((s, r) => s + r.card.n, 0)}°`]);
  else {
    facts.push(["Moves", done.filter((r) => r.card === "F" && !r.stopped).length], ["Turns", done.filter((r) => r.card !== "F").length]);
    if (M.loop || M.own) facts.push(["Cards in your program", R.size(program)]);
  }
  $("readouts").replaceChildren(...facts.map(([k, v]) => el("span", {}, [`${k}: `, el("b", { textContent: v })])));
  $("step").disabled = shown >= total;
  $("run").disabled = !total;
  if (!M.pen) {
    if (M.own) $("own").disabled = $("where").value === "block";
    $("remove").disabled = !picked;
    $("earlier").disabled = !picked || picked.at === 0;
    $("later").disabled = !picked || picked.at === program[picked.part].length - 1;
  }
}

buildControls();
work();
render();
