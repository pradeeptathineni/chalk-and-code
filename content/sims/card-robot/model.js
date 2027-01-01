// card-robot/model.js - What the cards do, with no drawing in it.
//
// A program has three parts: cards before a repeat, a repeat (a count and the cards inside it), and cards after it.
// Lessons without loops leave the repeat empty. Running a program gives a trace: one row per card, in the order the
// robot follows them, so the page can show the same table a learner would write by hand.
//
// Two later lessons add to this. A card inside the repeat may be a repeat of its own, { card: "P", count, cards }.
// A program may define one block of the learner's own, `block`, and the card "B" anywhere else runs its cards.
//
// Two kinds of board share this file:
//   grid: FORWARD moves one square the way the robot faces; RIGHT and LEFT turn a quarter turn in place.
//   pen:  MOVE draws a line of a set length; TURN turns right by a set number of degrees.

const CardRobot = (() => {
  const FACING = ["north", "east", "south", "west"];
  const STEP = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const NAMES = { F: "FORWARD", R: "RIGHT", L: "LEFT", M: "MOVE", T: "TURN" };
  const MOST = 400; // cards followed in one run, so a huge count can't hang the page

  const empty = () => ({ before: [], count: 0, inside: [], after: [] });

  // The cards in the order the robot follows them. Each has `card`, `part`, `at` (its place in that part),
  // and `pass` (which trip through the repeat, from 1) for cards inside the repeat. A card from an inner repeat also
  // has `inner` (which trip through that one); a card from the learner's block has `use` (which time the block ran)
  // and `step` (its place in the block).
  function expand(program) {
    const out = [];
    let uses = 0;
    const follow = (card, where) => {
      if (out.length >= MOST) return;
      if (card === "B") {
        const use = ++uses;
        (program.block ?? []).forEach((c, step) => { if (c !== "B") follow(c, { ...where, use, step }); });
      } else if (card.card === "P") {
        for (let inner = 1; inner <= card.count && out.length < MOST; inner++) card.cards.forEach((c) => follow(c, { ...where, inner }));
      } else out.push({ card, ...where });
    };
    program.before.forEach((card, at) => follow(card, { part: "before", at }));
    for (let pass = 1; pass <= program.count && out.length < MOST; pass++) {
      program.inside.forEach((card, at) => follow(card, { part: "inside", at, pass }));
    }
    program.after.forEach((card, at) => follow(card, { part: "after", at }));
    return out;
  }

  const letters = (program) => expand(program).map((s) => s.card).join("");
  const size = (program) => program.before.length + program.inside.length + program.after.length + (program.count > 0 || program.inside.length ? 1 : 0) + (program.block?.length ?? 0);

  // ---- The grid
  // board: { cols, rows, start: { x, y, dir }, blocked: [[x, y]], goal: { x, y, dir? } | null }
  // The run stops at the first move that leaves the board or enters a blocked square.
  function run(board, program) {
    let { x, y, dir } = board.start;
    const rows = [{ card: null, x, y, dir }];
    let stopped = null;
    for (const step of expand(program)) {
      if (step.card === "R") dir = (dir + 1) % 4;
      else if (step.card === "L") dir = (dir + 3) % 4;
      else if (step.card === "F") {
        const nx = x + STEP[dir][0], ny = y + STEP[dir][1];
        if (nx < 0 || ny < 0 || nx >= board.cols || ny >= board.rows) stopped = "edge";
        else if ((board.blocked ?? []).some(([bx, by]) => bx === nx && by === ny)) stopped = "blocked";
        if (stopped) { rows.push({ ...step, x, y, dir, stopped, tried: [nx, ny] }); break; }
        x = nx; y = ny;
      }
      rows.push({ ...step, x, y, dir });
    }
    const goal = board.goal;
    const onGoal = !!goal && !stopped && x === goal.x && y === goal.y;
    const facingRight = !goal || goal.dir === undefined || goal.dir === dir;
    return { rows, stopped, end: { x, y, dir }, onGoal, facingRight, reached: onGoal && facingRight };
  }

  // The fewest cards that reach the goal, by trying every route one card longer at a time. Null when none exists.
  function shortest(board) {
    if (!board.goal) return null;
    const key = (x, y, d) => `${x},${y},${d}`;
    const seen = new Set([key(board.start.x, board.start.y, board.start.dir)]);
    let edge = [{ ...board.start, cards: "" }];
    while (edge.length) {
      const next = [];
      for (const s of edge) {
        if (s.x === board.goal.x && s.y === board.goal.y && (board.goal.dir === undefined || board.goal.dir === s.dir)) return s.cards;
        for (const card of ["F", "R", "L"]) {
          let { x, y, dir } = s;
          if (card === "R") dir = (dir + 1) % 4;
          else if (card === "L") dir = (dir + 3) % 4;
          else {
            x += STEP[dir][0]; y += STEP[dir][1];
            if (x < 0 || y < 0 || x >= board.cols || y >= board.rows) continue;
            if ((board.blocked ?? []).some(([bx, by]) => bx === x && by === y)) continue;
          }
          if (seen.has(key(x, y, dir))) continue;
          seen.add(key(x, y, dir));
          next.push({ x, y, dir, cards: s.cards + card });
        }
      }
      edge = next;
    }
    return null;
  }

  // A new board for more practice: a start, a goal, and one to three blocked squares, always with a route that needs
  // at least four cards. `random` gives numbers from 0 up to 1, so a test can pass its own.
  function newBoard(random = Math.random, cols = 4, rows = 4) {
    const pick = (n) => Math.floor(random() * n);
    for (let tries = 0; tries < 200; tries++) {
      const start = { x: pick(cols), y: pick(rows), dir: pick(4) };
      const goal = { x: pick(cols), y: pick(rows) };
      const blocked = [];
      const wanted = 1 + pick(3);
      while (blocked.length < wanted) {
        const b = [pick(cols), pick(rows)];
        const taken = (b[0] === start.x && b[1] === start.y) || (b[0] === goal.x && b[1] === goal.y) || blocked.some(([x, y]) => x === b[0] && y === b[1]);
        if (!taken) blocked.push(b);
      }
      const board = { cols, rows, start, goal, blocked };
      const route = shortest(board);
      if (route && route.length >= 4) return board;
    }
    return { cols, rows, start: { x: 0, y: 1, dir: 0 }, goal: { x: 2, y: 2 }, blocked: [[1, 1]] };
  }

  // ---- The pen
  // A pen card is { card: "M", n } or { card: "T", n }. Angles are in degrees, turning right (clockwise), and the pen
  // starts facing east. x grows to the right and y grows upward, as in the lesson's coordinates.
  function draw(program, start = { x: 0, y: 0, heading: 0 }) {
    let { x, y, heading } = start;
    let turned = 0, moved = 0;
    const tidy = (n) => Math.round(n * 1000) / 1000 + 0;
    const rows = [{ card: null, x, y, heading }];
    for (const step of expand(program)) {
      const c = step.card;
      if (c.card === "T") { heading = (((heading + c.n) % 360) + 360) % 360; turned += c.n; }
      else {
        const a = (heading * Math.PI) / 180;
        x = tidy(x + c.n * Math.cos(a)); y = tidy(y - c.n * Math.sin(a)); moved += c.n;
      }
      rows.push({ ...step, x, y, heading });
    }
    const closed = moved > 0 && Math.abs(x - start.x) < 0.01 && Math.abs(y - start.y) < 0.01;
    return { rows, end: { x, y, heading }, turned, moved, closed, sameWay: heading === start.heading };
  }

  const compass = (heading) => ({ 0: "east", 90: "south", 180: "west", 270: "north" })[heading] ?? `${heading}° right of east`;

  return { FACING, NAMES, MOST, empty, expand, letters, size, run, shortest, newBoard, draw, compass };
})();

if (typeof globalThis !== "undefined") globalThis.CardRobot = CardRobot;
