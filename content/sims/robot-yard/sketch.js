// Robot yard: an on-screen robot that runs a small part of Python with Myro-style commands.
//
// The robot has two driven wheels. Each takes a speed from -1 (full backwards) to 1 (full forwards):
//     forward speed = (left + right) / 2 × 20 cm/s
//     turning rate  = (right - left) / 2 × 300 degrees/s   (positive turns left)
// so turnLeft(1, 0.3) turns 1 × 300 × 0.3 = 90 degrees, and forward(1, 1) drives 20 cm.
// These are round numbers for a model robot. A real robot needs its own measurements.
//
// The program is read and carried out by the small interpreter below. It never runs text as JavaScript.

// ---------------------------------------------------------------- reading the program

function fail(kind, message, line) {
  const error = new Error(`${kind}: ${message}${line ? ` (line ${line})` : ""}`);
  error.python = true;
  throw error;
}

// Split the text into logical lines of tokens, each with its indentation
function tokenize(source) {
  const lines = [];
  let current = null;
  let depth = 0;
  source.split("\n").forEach((raw, index) => {
    const number = index + 1;
    const text = raw.replace(/\t/g, "    ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    const pattern = /\s*(#.*|\d+\.?\d*|\.\d+|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_]\w*|\/\/|==|!=|<=|>=|\+=|-=|[-+*/%<>=()[\]:,.])/y;
    const tokens = [];
    let at = 0;
    while (at < text.length && text.slice(at).trim() !== "") {
      pattern.lastIndex = at;
      const match = pattern.exec(text);
      if (!match) fail("SyntaxError", `cannot read ${text.slice(at).trim().slice(0, 12)}`, number);
      at = pattern.lastIndex;
      if (match[1][0] === "#") break;
      tokens.push(match[1]);
      if ("([".includes(match[1])) depth++;
      if (")]".includes(match[1])) depth--;
    }
    if (!current && tokens.length === 0) return;
    if (!current) current = { indent: text.length - text.trimStart().length, tokens: [], line: number };
    current.tokens.push(...tokens);
    if (depth <= 0) {
      lines.push(current);
      current = null;
      depth = 0;
    }
  });
  if (current) fail("SyntaxError", "a bracket was never closed", current.line);
  return lines;
}

const KEYWORDS = ["for", "while", "if", "elif", "else", "def", "return", "break", "continue", "pass", "in", "and", "or", "not", "from", "import", "True", "False", "None"];
const isName = (t) => /^[A-Za-z_]\w*$/.test(t || "") && !KEYWORDS.includes(t);

// Turn one line's tokens into an expression tree
function reader(tokens, line) {
  let at = 0;
  const peek = () => tokens[at];
  const next = () => tokens[at++];
  const eat = (t) => (peek() === t ? (at++, true) : false);
  const need = (t) => {
    if (!eat(t)) fail("SyntaxError", `expected ${t}`, line);
  };

  function binary(operators, inner) {
    return () => {
      let left = inner();
      while (operators.includes(peek())) {
        const op = next();
        left = { op, left, right: inner(), line };
      }
      return left;
    };
  }
  const list = (close) => {
    const items = [];
    while (!eat(close)) {
      items.push(expression());
      if (!eat(",")) {
        need(close);
        break;
      }
    }
    return items;
  };
  function atom() {
    const t = next();
    if (t === undefined) fail("SyntaxError", "the line stops too soon", line);
    if (/^[\d.]/.test(t) && t !== ".") return { value: Number(t) };
    if (t[0] === '"' || t[0] === "'") return { value: t.slice(1, -1).replace(/\\(.)/g, (m, c) => (c === "n" ? "\n" : c)) };
    if (t === "True" || t === "False") return { value: t === "True" };
    if (t === "None") return { value: null };
    if (t === "[") return { list: list("]"), line };
    if (t === "(") {
      const inner = expression();
      need(")");
      return inner;
    }
    if (isName(t)) return { name: t, line };
    fail("SyntaxError", `did not expect ${t}`, line);
  }
  function postfix() {
    let node = atom();
    for (;;) {
      if (eat("(")) node = { call: node, args: list(")"), line };
      else if (eat("[")) {
        node = { index: expression(), of: node, line };
        need("]");
      } else if (eat(".")) {
        if (next() !== "append") fail("SyntaxError", "the yard only knows .append after a dot", line);
        need("(");
        const args = list(")");
        node = { append: node, args, line };
      } else return node;
    }
  }
  const unary = () => (eat("-") ? { negate: unary(), line } : postfix());
  const term = binary(["*", "/", "//", "%"], unary);
  const sum = binary(["+", "-"], term);
  function comparison() {
    let left = sum();
    if (["==", "!=", "<", ">", "<=", ">=", "in"].includes(peek())) {
      const op = next();
      left = { op, left, right: sum(), line };
    } else if (peek() === "not" && tokens[at + 1] === "in") {
      at += 2;
      left = { not: { op: "in", left, right: sum(), line } };
    }
    return left;
  }
  const inversion = () => (eat("not") ? { not: inversion() } : comparison());
  const conjunction = binary(["and"], inversion);
  const expression = binary(["or"], conjunction);
  return { peek, next, eat, need, expression, done: () => at >= tokens.length };
}

// Turn the lines into a tree of statements, following the indentation
function parse(source) {
  const lines = tokenize(source);
  let at = 0;

  function block(indent) {
    const statements = [];
    while (at < lines.length && lines[at].indent >= indent) {
      if (lines[at].indent > indent) fail("IndentationError", "this line is indented too far", lines[at].line);
      statements.push(statement(indent));
    }
    return statements;
  }

  // The body after a colon: the rest of the line, or the indented lines below
  function body(r, indent, line) {
    r.need(":");
    if (!r.done()) return [simple(r, line)];
    if (at >= lines.length || lines[at].indent <= indent) fail("IndentationError", "expected an indented block", line);
    return block(lines[at].indent);
  }

  function statement(indent) {
    const { tokens, line } = lines[at++];
    const r = reader(tokens, line);
    if (r.eat("for")) {
      const variable = r.next();
      if (!isName(variable)) fail("SyntaxError", "for needs a name", line);
      r.need("in");
      const items = r.expression();
      return { type: "for", variable, items, body: body(r, indent, line), line };
    }
    if (r.eat("while")) {
      const test = r.expression();
      return { type: "while", test, body: body(r, indent, line), line };
    }
    if (r.eat("if")) {
      const test = r.expression();
      const node = { type: "if", clauses: [{ test, body: body(r, indent, line) }], line };
      while (at < lines.length && lines[at].indent === indent && ["elif", "else"].includes(lines[at].tokens[0])) {
        const head = lines[at++];
        const h = reader(head.tokens, head.line);
        const isElse = h.next() === "else";
        const clauseTest = isElse ? { value: true } : h.expression();
        node.clauses.push({ test: clauseTest, body: body(h, indent, head.line) });
        if (isElse) break;
      }
      return node;
    }
    if (r.eat("def")) {
      const name = r.next();
      if (!isName(name)) fail("SyntaxError", "def needs a name", line);
      r.need("(");
      const params = [];
      while (!r.eat(")")) {
        const p = r.next();
        if (!isName(p)) fail("SyntaxError", "expected a parameter name", line);
        params.push(p);
        if (!r.eat(",")) {
          r.need(")");
          break;
        }
      }
      return { type: "def", name, params, body: body(r, indent, line), line };
    }
    return simple(r, line);
  }

  function simple(r, line) {
    if (r.peek() === "from" || r.peek() === "import") return { type: "pass", line };
    for (const type of ["break", "continue", "pass"]) if (r.eat(type)) return { type, line };
    if (r.eat("return")) return { type: "return", value: r.done() ? { value: null } : r.expression(), line };
    const targets = [r.expression()];
    while (r.eat(",")) targets.push(r.expression());
    let node;
    if (r.eat("=")) node = { type: "assign", targets, value: r.expression(), line };
    else if (r.peek() === "+=" || r.peek() === "-=") {
      const op = r.next()[0];
      node = { type: "assign", targets, value: { op, left: targets[0], right: r.expression(), line }, line };
    } else node = { type: "expression", value: targets[0], line };
    if (!r.done()) fail("SyntaxError", `did not expect ${r.peek()}`, line);
    return node;
  }

  return block(lines.length ? lines[0].indent : 0);
}

// ---------------------------------------------------------------- carrying it out

const truthy = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));

function show(v) {
  if (v === null || v === undefined) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (Array.isArray(v)) return `[${v.map((x) => (typeof x === "string" ? `'${x}'` : show(x))).join(", ")}]`;
  if (typeof v === "object") return v.pixels ? "<picture>" : `<pixel ${v.r}, ${v.g}, ${v.b}>`;
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000);
  return String(v);
}

function number(v, line) {
  if (typeof v !== "number" && typeof v !== "boolean") fail("TypeError", `expected a number, got ${show(v)}`, line);
  return Number(v);
}

function operate(op, a, b, line) {
  if (op === "==") return Array.isArray(a) ? show(a) === show(b) : a === b;
  if (op === "!=") return !operate("==", a, b, line);
  if (op === "in") {
    if (!Array.isArray(b) && typeof b !== "string") fail("TypeError", "'in' needs a list or a string", line);
    return b.includes(a);
  }
  if (op === "+" && typeof a === "string" && typeof b === "string") {
    if (a.length + b.length > 2000) fail("MemoryError", "that text is too long", line);
    return a + b;
  }
  if (op === "+" && Array.isArray(a) && Array.isArray(b)) {
    if (a.length + b.length > 5000) fail("MemoryError", "that list is too long", line);
    return a.concat(b);
  }
  if (op === "+" && (typeof a === "string" || typeof b === "string")) fail("TypeError", "cannot add text and a number: wrap the number in str()", line);
  if (["<", ">", "<=", ">="].includes(op) && typeof a === "string" && typeof b === "string") return op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b;
  const x = number(a, line);
  const y = number(b, line);
  if ((op === "/" || op === "//" || op === "%") && y === 0) fail("ZeroDivisionError", "division by zero", line);
  switch (op) {
    case "+": return x + y;
    case "-": return x - y;
    case "*": return x * y;
    case "/": return x / y;
    case "//": return Math.floor(x / y);
    case "%": return ((x % y) + y) % y;
    case "<": return x < y;
    case ">": return x > y;
    case "<=": return x <= y;
    default: return x >= y;
  }
}

// A running program. It is a generator, so the yard can pause it while the robot moves.
// It yields {sleep: seconds}, {tick: true} or {ask: question, options}
function* runProgram(tree, builtins, trace) {
  const globals = new Map();
  let work = 0;
  let calls = 0;

  function* block(statements, scope) {
    for (const s of statements) {
      if (++work > 400) {
        work = 0;
        yield { tick: true };
      }
      trace?.(s.line);
      const signal = yield* step(s, scope);
      if (signal) return signal;
    }
  }

  function* assign(target, value, scope, line) {
    if (target.name) scope.set(target.name, value);
    else if (target.of) {
      const box = yield* evaluate(target.of, scope);
      const i = number(yield* evaluate(target.index, scope), line);
      if (!Array.isArray(box) || !Number.isInteger(i) || i >= box.length || i < -box.length) fail("IndexError", "there is no such place in the list", line);
      box[i < 0 ? box.length + i : i] = value;
    } else fail("SyntaxError", "cannot put a value there", line);
  }

  function* step(s, scope) {
    if (s.type === "expression") yield* evaluate(s.value, scope);
    else if (s.type === "assign") {
      const value = yield* evaluate(s.value, scope);
      if (s.targets.length === 1) yield* assign(s.targets[0], value, scope, s.line);
      else {
        if (!Array.isArray(value) || value.length !== s.targets.length) fail("ValueError", "the number of names and values does not match", s.line);
        const copy = value.slice();
        for (let i = 0; i < copy.length; i++) yield* assign(s.targets[i], copy[i], scope, s.line);
      }
    } else if (s.type === "if") {
      for (const clause of s.clauses) {
        if (truthy(yield* evaluate(clause.test, scope))) return yield* block(clause.body, scope);
      }
    } else if (s.type === "for") {
      const items = yield* evaluate(s.items, scope);
      if (!Array.isArray(items) && typeof items !== "string") fail("TypeError", "for needs range() or a list", s.line);
      for (const item of items) {
        scope.set(s.variable, item);
        const signal = yield* block(s.body, scope);
        if (signal && signal.type === "break") break;
        if (signal && signal.type === "return") return signal;
      }
    } else if (s.type === "while") {
      while (truthy(yield* evaluate(s.test, scope))) {
        const signal = yield* block(s.body, scope);
        if (signal && signal.type === "break") break;
        if (signal && signal.type === "return") return signal;
        if (++work > 400) {
          work = 0;
          yield { tick: true };
        }
      }
    } else if (s.type === "def") scope.set(s.name, { def: s });
    else if (s.type === "return") return { type: "return", value: yield* evaluate(s.value, scope) };
    else if (s.type === "break" || s.type === "continue") return { type: s.type };
  }

  function* evaluate(e, scope) {
    if ("value" in e) return e.value;
    if (e.name !== undefined) {
      if (scope.has(e.name)) return scope.get(e.name);
      if (globals.has(e.name)) return globals.get(e.name);
      if (builtins.has(e.name)) return { builtin: e.name };
      fail("NameError", `name '${e.name}' is not defined`, e.line);
    }
    if (e.list) {
      const items = [];
      for (const item of e.list) items.push(yield* evaluate(item, scope));
      return items;
    }
    if (e.negate) return -number(yield* evaluate(e.negate, scope), e.line);
    if (e.not) return !truthy(yield* evaluate(e.not, scope));
    if (e.op) {
      const a = yield* evaluate(e.left, scope);
      if (e.op === "and") return truthy(a) ? yield* evaluate(e.right, scope) : a;
      if (e.op === "or") return truthy(a) ? a : yield* evaluate(e.right, scope);
      return operate(e.op, a, yield* evaluate(e.right, scope), e.line);
    }
    if (e.of) {
      const box = yield* evaluate(e.of, scope);
      const i = number(yield* evaluate(e.index, scope), e.line);
      if ((!Array.isArray(box) && typeof box !== "string") || !Number.isInteger(i) || i >= box.length || i < -box.length) fail("IndexError", "there is no such place in the list", e.line);
      return box[i < 0 ? box.length + i : i];
    }
    if (e.append) {
      const box = yield* evaluate(e.append, scope);
      if (!Array.isArray(box) || e.args.length !== 1) fail("TypeError", "append adds one thing to a list", e.line);
      if (box.length >= 5000) fail("MemoryError", "that list is too long", e.line);
      box.push(yield* evaluate(e.args[0], scope));
      return null;
    }
    const target = yield* evaluate(e.call, scope);
    const args = [];
    for (const a of e.args) args.push(yield* evaluate(a, scope));
    if (target && target.builtin) return yield* builtins.get(target.builtin)(args, e.line);
    if (target && target.def) {
      const d = target.def;
      if (args.length !== d.params.length) fail("TypeError", `${d.name}() takes ${d.params.length} values but got ${args.length}`, e.line);
      if (++calls > 40) fail("RecursionError", "a function keeps calling itself", e.line);
      const signal = yield* block(d.body, new Map(d.params.map((p, i) => [p, args[i]])));
      calls--;
      return signal && signal.type === "return" ? signal.value : null;
    }
    fail("TypeError", "that is not something you can call", e.line);
  }

  yield* block(tree, globals);
}

// ---------------------------------------------------------------- the yard and the robot

const YARD_W = 213; // cm
const YARD_H = 147;
const R = 9; // robot radius, cm
const TOP_SPEED = 20; // cm per second at speed 1
const TOP_TURN = 300; // degrees per second at speed 1
const PIC_W = 32;
const PIC_H = 24;

const wall = (x, y, w, h) => ({ x, y, w, h, color: [215, 210, 195] });
const card = (x, y, color) => ({ x, y, w: 14, h: 14, color });

// What the gearing trades: a fast robot covers ground, a strong one keeps moving where the floor drags.
// speed multiplies both driving and turning. rough is the share of its speed a robot keeps on gravel.
const GEARS = {
  fast: { label: "Fast", speed: 1.5, rough: 0.05 },
  balanced: { label: "Balanced", speed: 1, rough: 0.25 },
  strong: { label: "Strong", speed: 0.6, rough: 1 },
};
const SIDE_ANGLES = [20, 40, 70];
const RED = [220, 40, 40];
const GREEN = [40, 170, 70];
const BLUE = [40, 80, 220];
// Three colored plates on the far wall of the rescue yard: the corner of each, 6 cm deep and 14 cm wide
const CARD_SPOTS = [[207, 124], [207, 68], [207, 10]];
const plate = (x, y, color) => ({ x, y, w: 6, h: 14, color });
const HEAVY_TIME = 0.6; // seconds a heavy robot's wheels take to close most of the gap to a new speed
const RUN_LIMIT = 180; // seconds a rescue run may take

const SCENES = {
  open: { start: [60, 40, 0], blocks: [] },
  mark: { start: [50, 40, 0], blocks: [], mark: true },
  bench: { start: [100, 73, 0], blocks: [wall(140, 30, 8, 87)] },
  hall: { start: [22, 46, 0], blocks: [wall(0, 0, 110, 24), wall(110, 0, 103, 6)], side: 70 },
  room: { start: [40, 110, 0], blocks: [wall(100, 60, 8, 87)], lamp: [180, 110] },
  posts: { start: [30, 40, 0], blocks: [wall(90, 50, 14, 14), wall(135, 85, 14, 14)], lamp: [185, 115] },
  rescue: {
    start: [32, 22, 0],
    blocks: [wall(68, 50, 4, 47), wall(140, 50, 4, 97)],
    rough: [{ x: 60, y: 0, w: 20, h: 50 }],
    lamp: [13, 13],
    cards: true,
  },
  wall: { start: [40, 73, 0], blocks: [wall(160, 30, 8, 87)] },
  lamp: { start: [40, 40, 0], blocks: [], lamp: [170, 110] },
  cards: { start: [60, 73, 0], blocks: [card(120, 66, [220, 40, 40]), card(55, 125, [40, 170, 70]), card(55, 8, [40, 80, 220])] },
  maze: { start: [35, 25, 90], blocks: [wall(68, 0, 4, 97), wall(140, 50, 4, 97)], flag: [182, 122] },
};

// A small repeatable source of chance, so a run can be played again exactly
function chance(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// options: seed (a whole number), shuffle (cards change places), gear, side (degrees the side sensors point out)
function makeWorld(sceneName, options = {}) {
  const scene = SCENES[sceneName];
  const [x, y, degrees] = scene.start;
  const rand = chance(options.seed === undefined ? Math.floor(Math.random() * 1e9) : options.seed);
  for (let i = 0; i < 8; i++) rand();
  const blocks = scene.blocks.slice();
  let red = null;
  if (scene.cards) {
    const colors = [RED, GREEN, BLUE];
    if (options.shuffle) for (let i = 2; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [colors[i], colors[j]] = [colors[j], colors[i]];
    }
    CARD_SPOTS.forEach(([cx, cy], i) => blocks.push(plate(cx, cy, colors[i])));
    const at = CARD_SPOTS[colors.indexOf(RED)];
    red = [at[0] + 3, at[1] + 7];
  }
  return {
    x, y, heading: (degrees * Math.PI) / 180,
    left: 0, right: 0, stall: false,
    rand,
    noise: false,
    heavy: false,
    unplugged: false,
    spin: [0, 0],
    gear: Object.hasOwn(GEARS, options.gear) ? options.gear : "balanced",
    side: SIDE_ANGLES.includes(options.side) ? options.side : scene.side || 40,
    rough: scene.rough || [],
    mark: Boolean(scene.mark),
    start: [x, y],
    cards: Boolean(scene.cards),
    red,
    score: scene.cards ? { crossed: false, signalled: false, home: false, falseAlarms: 0, bumps: 0, time: null } : null,
    bumps: 0,
    log: [],
    blocks,
    lamp: scene.lamp ? scene.lamp.slice() : null,
    flag: scene.flag || null,
    found: false,
    trail: [[x, y]],
    time: 0,
    wobble: false,
    bias: [1, 1],
  };
}

function hits(world, x, y) {
  if (x < R || y < R || x > YARD_W - R || y > YARD_H - R) return true;
  return world.blocks.some((b) => Math.hypot(x - Math.max(b.x, Math.min(x, b.x + b.w)), y - Math.max(b.y, Math.min(y, b.y + b.h))) < R);
}

const onRough = (world) => world.rough.some((z) => world.x >= z.x && world.x <= z.x + z.w && world.y >= z.y && world.y <= z.y + z.h);

function move(world, dt) {
  world.time += dt;
  const gear = GEARS[world.gear];
  const grip = onRough(world) ? gear.rough : 1;
  // A heavy robot's wheels take a moment to reach the speed they are told: each closes part of the gap every instant
  if (world.heavy) {
    const share = 1 - Math.exp(-dt / HEAVY_TIME);
    world.spin[0] += (world.left - world.spin[0]) * share;
    world.spin[1] += (world.right - world.spin[1]) * share;
  } else world.spin = [world.left, world.right];
  const l = world.spin[0] * world.bias[0];
  const r = world.spin[1] * world.bias[1];
  const wanted = ((l + r) / 2) * TOP_SPEED * gear.speed;
  const speed = wanted * grip;
  world.heading += (((r - l) / 2) * TOP_TURN * gear.speed * grip * Math.PI * dt) / 180;
  const x = world.x + Math.cos(world.heading) * speed * dt;
  const y = world.y + Math.sin(world.heading) * speed * dt;
  const was = world.stall;
  // Stalled: the wheels are told to turn and the robot is not moving, against a wall or stuck on gravel
  const blocked = speed !== 0 && hits(world, x, y);
  world.stall = blocked || (grip < 0.1 && (l !== 0 || r !== 0));
  if (world.stall && !was) {
    world.bumps++;
    if (world.score && world.score.time === null) world.score.bumps++;
  }
  referee(world);
  if (!blocked && speed !== 0) {
    world.x = x;
    world.y = y;
    const last = world.trail[world.trail.length - 1];
    if (Math.hypot(x - last[0], y - last[1]) > 1) world.trail.push([x, y]);
    if (world.trail.length > 3000) world.trail.shift();
  }
}

// True while a heavy robot is still rolling after its program has let go
const coasting = (world) => world.heavy && Math.abs(world.spin[0]) + Math.abs(world.spin[1]) > 0.02;

// The rescue run's referee: which stages are done, and when the run is over
function referee(world) {
  const s = world.score;
  if (!s || s.time !== null) return;
  if (!s.crossed && world.x > 150) s.crossed = true;
  if (s.signalled && Math.hypot(world.x - world.lamp[0], world.y - world.lamp[1]) < 45) {
    s.home = true;
    s.time = world.time;
  } else if (world.time >= RUN_LIMIT) s.time = RUN_LIMIT;
}

// A beep or a word counts as the signal when the robot is at the red card, and as a false alarm at another card
function signal(world) {
  const s = world.score;
  if (!s || s.time !== null || s.signalled) return;
  const far = ([x, y]) => Math.hypot(world.x - x - 3, world.y - y - 7);
  const nearest = CARD_SPOTS.slice().sort((a, b) => far(a) - far(b))[0];
  if (far(nearest) > 48) return;
  if (nearest[0] + 3 === world.red[0] && nearest[1] + 7 === world.red[1]) s.signalled = true;
  else s.falseAlarms++;
}

// Set the wheels. With wobble on, each new command lands a little differently, like a real robot
function setMotors(world, left, right) {
  world.left = Math.max(-1, Math.min(1, left));
  world.right = Math.max(-1, Math.min(1, right));
  const jitter = () => (world.wobble ? 1 + (world.rand() - 0.5) * 0.08 : 1);
  world.bias = [jitter(), jitter()];
}

// Distance from (x, y) along a direction to the first thing hit, and what color it is
function ray(world, x, y, angle) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = Infinity;
  let color = [140, 120, 100];
  if (dx > 1e-9) best = Math.min(best, (YARD_W - x) / dx);
  if (dx < -1e-9) best = Math.min(best, -x / dx);
  if (dy > 1e-9) best = Math.min(best, (YARD_H - y) / dy);
  if (dy < -1e-9) best = Math.min(best, -y / dy);
  for (const b of world.blocks) {
    const tx = [(b.x - x) / (dx || 1e-9), (b.x + b.w - x) / (dx || 1e-9)].sort((p, q) => p - q);
    const ty = [(b.y - y) / (dy || 1e-9), (b.y + b.h - y) / (dy || 1e-9)].sort((p, q) => p - q);
    const enter = Math.max(tx[0], ty[0]);
    if (enter > 0 && enter <= Math.min(tx[1], ty[1]) && enter < best) {
      best = enter;
      color = b.color;
    }
  }
  return { distance: best, color };
}

const toward = (world, degrees) => ray(world, world.x, world.y, world.heading + (degrees * Math.PI) / 180).distance - R;

// A bell-shaped random number: mostly near 0, now and then further out
function bell(world) {
  return Math.sqrt(-2 * Math.log(1 - world.rand())) * Math.cos(2 * Math.PI * world.rand());
}

// What a real sensor adds to the true reading: a little jitter every time, and now and then a reading that is plain wrong
function noisyObstacle(world, value) {
  if (!world.noise) return value;
  const roll = world.rand();
  if (value === 0) return roll < 0.02 ? 300 + Math.round(world.rand() * 900) : 0;
  if (roll < 0.04) return 0;
  return Math.max(1, Math.min(7000, Math.round(value + bell(world) * 180)));
}
const noisyLight = (world, value) => (world.noise ? Math.max(0, Math.round(value + bell(world) * 60)) : value);

// The three light sensors: 0 to 5000, and a SMALL number means bright
function lightSensors(world) {
  return [35, 0, -35].map((degrees) => {
    let lamp = 0;
    if (world.lamp) {
      const dx = world.lamp[0] - world.x;
      const dy = world.lamp[1] - world.y;
      const facing = Math.max(0, Math.cos(Math.atan2(dy, dx) - world.heading - (degrees * Math.PI) / 180));
      lamp = Math.pow(120 / Math.max(10, Math.hypot(dx, dy)), 2) * facing * facing;
    }
    return Math.round(3000 / (1 + lamp));
  });
}

// The two front IR sensors: 0 means something is close, 1 means clear
const irSensors = (world) => [25, -25].map((d) => (toward(world, d) < 15 ? 0 : 1));

// The three obstacle sensors: 0 means nothing seen, bigger means closer
function obstacleSensors(world) {
  return [[world.side], [-15, 0, 15], [-world.side]].map((angles, i) => {
    if (world.unplugged && i === 1) return 0; // a sensor with its wire out says "nothing there"
    const distance = Math.max(0, Math.min(...angles.map((d) => toward(world, d))));
    return distance >= 60 ? 0 : Math.round(7000 * (1 - distance / 60));
  });
}

// A tiny camera picture: one ray for each column, taller shapes for nearer things
function camera(world, gray) {
  const columns = [];
  for (let x = 0; x < PIC_W; x++) {
    const angle = Math.atan((0.5 - (x + 0.5) / PIC_W) * 2 * Math.tan(Math.PI / 6));
    const hit = ray(world, world.x, world.y, world.heading + angle);
    columns.push({ half: Math.min(PIC_H / 2, 200 / Math.max(1, hit.distance * Math.cos(angle))), color: hit.color });
  }
  const pixels = [];
  for (let y = 0; y < PIC_H; y++) {
    for (let x = 0; x < PIC_W; x++) {
      const column = columns[x];
      let rgb = y < PIC_H / 2 ? [185, 205, 225] : [110, 100, 90];
      if (Math.abs(y + 0.5 - PIC_H / 2) < column.half) rgb = column.color;
      if (gray) {
        const g = Math.round((rgb[0] + rgb[1] + rgb[2]) / 3);
        rgb = [g, g, g];
      }
      pixels.push({ r: rgb[0], g: rgb[1], b: rgb[2], x, y });
    }
  }
  return { w: PIC_W, h: PIC_H, pixels };
}

// ---------------------------------------------------------------- the commands a program may use

function makeBuiltins(world, out) {
  const commands = new Map();
  const timers = new Map();

  // Register a command with the fewest and most values it accepts
  const add = (name, least, most, fn) =>
    commands.set(name, function* (args, line) {
      if (args.length < least || args.length > most) fail("TypeError", `${name}() was given ${args.length} values`, line);
      return yield* fn(args, line);
    });
  const n = (v, line) => number(v, line);
  const seconds = (v, line) => Math.max(0, Math.min(60, n(v, line)));

  // Drive at these wheel speeds, and stop afterwards if a time was given
  function* drive(left, right, time, line) {
    setMotors(world, left, right);
    if (time !== undefined && time !== null) {
      yield { sleep: seconds(time, line) };
      setMotors(world, 0, 0);
    }
    return null;
  }
  const speed = (v, line) => (v === undefined ? 1 : n(v, line));
  const moveBy = (t, r, line) => drive(t - r, t + r, undefined, line);

  add("forward", 0, 2, function* ([s, t], line) { const v = speed(s, line); return yield* drive(v, v, t, line); });
  add("backward", 0, 2, function* ([s, t], line) { const v = speed(s, line); return yield* drive(-v, -v, t, line); });
  add("turnLeft", 0, 2, function* ([s, t], line) { const v = speed(s, line); return yield* drive(-v, v, t, line); });
  add("turnRight", 0, 2, function* ([s, t], line) { const v = speed(s, line); return yield* drive(v, -v, t, line); });
  add("motors", 2, 2, function* ([l, r], line) { return yield* drive(n(l, line), n(r, line), undefined, line); });
  add("translate", 1, 1, function* ([t], line) { return yield* moveBy(n(t, line), 0, line); });
  add("rotate", 1, 1, function* ([r], line) { return yield* moveBy(0, n(r, line), line); });
  add("move", 2, 2, function* ([t, r], line) { return yield* moveBy(n(t, line), n(r, line), line); });
  add("stop", 0, 0, function* () { setMotors(world, 0, 0); return null; });
  add("wait", 1, 1, function* ([t], line) { yield { sleep: seconds(t, line) }; return null; });

  add("beep", 0, 3, function* ([t, f1, f2], line) {
    const time = t === undefined ? 0.5 : seconds(t, line);
    const freqs = [f1 === undefined ? 200 + Math.floor(Math.random() * 9800) : n(f1, line)];
    if (f2 !== undefined) freqs.push(n(f2, line));
    out.beep(time, freqs);
    signal(world);
    yield { sleep: time };
    return null;
  });
  add("speak", 1, 1, function* ([message]) {
    const text = show(message);
    const time = Math.min(10, 0.5 + text.length * 0.06);
    out.speak(text, time);
    signal(world);
    yield { sleep: time };
    return null;
  });
  add("print", 0, 12, function* (args) { out.print(args.map(show).join(" ")); return null; });
  add("initialize", 0, 1, function* () { out.print("The yard robot is already connected."); return null; });
  add("setName", 1, 1, function* ([name]) { world.name = show(name).slice(0, 16); return null; });
  add("getName", 0, 0, function* () { return world.name || "Scribbler"; });

  // Sensors take a moment to read, so a loop of readings lets time pass
  const sensor = (name, read, places) =>
    add(name, 0, 1, function* ([place], line) {
      yield { sleep: 0.05 };
      const values = read(world);
      if (place === undefined) return values;
      const i = typeof place === "number" ? place : places.indexOf(place);
      if (values[i] === undefined) fail("ValueError", `${name}() has no sensor called ${show(place)}`, line);
      return values[i];
    });
  sensor("getLight", (w) => lightSensors(w).map((v) => noisyLight(w, v)), ["left", "center", "right"]);
  sensor("getIR", irSensors, ["left", "right"]);
  sensor("getObstacle", (w) => obstacleSensors(w).map((v) => noisyObstacle(w, v)), ["left", "center", "right"]);
  add("currentTime", 0, 0, function* () { return Math.round(world.time * 1000) / 1000; });
  // The yard's own data log: log("name", number) adds a row with the time. A real robot would write these to a file.
  add("log", 2, 2, function* ([name, value], line) {
    if (typeof name !== "string" || !name || name.length > 16) fail("TypeError", "log() needs a short name in quotes, then a number", line);
    if (world.log.length >= 2000) fail("MemoryError", "the log is full at 2000 rows", line);
    world.log.push({ t: Math.round(world.time * 100) / 100, name, value: n(value, line) });
    return null;
  });
  add("getStall", 0, 0, function* () { yield { sleep: 0.05 }; return world.stall; });

  add("takePicture", 0, 1, function* ([mode]) { yield { sleep: 0.3 }; return camera(world, mode === "gray"); });
  add("show", 1, 1, function* ([picture], line) {
    if (!picture || !picture.pixels) fail("TypeError", "show() needs a picture", line);
    out.picture(picture);
    return null;
  });
  const needPicture = (p, line) => (p && p.pixels ? p : fail("TypeError", "that is not a picture", line));
  const needPixel = (p, line) => (p && p.r !== undefined ? p : fail("TypeError", "that is not a pixel or color", line));
  add("getWidth", 1, 1, function* ([p], line) { return needPicture(p, line).w; });
  add("getHeight", 1, 1, function* ([p], line) { return needPicture(p, line).h; });
  add("getPixels", 1, 1, function* ([p], line) { return needPicture(p, line).pixels; });
  add("getPixel", 3, 3, function* ([p, x, y], line) {
    needPicture(p, line);
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= p.w || y >= p.h) fail("IndexError", "that pixel is outside the picture", line);
    return p.pixels[y * p.w + x];
  });
  for (const [name, key] of [["getRed", "r"], ["getGreen", "g"], ["getBlue", "b"], ["getX", "x"], ["getY", "y"]]) {
    add(name, 1, 1, function* ([p], line) { return needPixel(p, line)[key]; });
  }
  add("makeColor", 3, 3, function* ([r, g, b], line) {
    const [cr, cg, cb] = [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(n(v, line)))));
    return { r: cr, g: cg, b: cb };
  });
  add("setColor", 2, 2, function* ([pixel, color], line) {
    needPixel(pixel, line);
    needPixel(color, line);
    Object.assign(pixel, { r: color.r, g: color.g, b: color.b });
    return null;
  });

  // True until this many seconds have passed since this line was first reached
  add("timeRemaining", 1, 1, function* ([limit], line) {
    if (!timers.has(line)) timers.set(line, world.time);
    if (world.time - timers.get(line) <= n(limit, line)) return true;
    timers.delete(line);
    return false;
  });
  add("askQuestion", 1, 2, function* ([question, options], line) {
    const choices = options === undefined ? ["Yes", "No"] : options;
    if (!Array.isArray(choices) || !choices.length || choices.length > 12) fail("TypeError", "askQuestion() needs a list of answers", line);
    return yield { ask: show(question), options: choices.map(show) };
  });
  add("pickOne", 1, 12, function* (args, line) {
    if (args.length === 1) return Math.floor(world.rand() * Math.max(1, n(args[0], line)));
    return args[Math.floor(world.rand() * args.length)];
  });

  // Ordinary Python helpers
  add("range", 1, 3, function* (args, line) {
    const [start, stop, step] = args.length === 1 ? [0, n(args[0], line), 1] : [n(args[0], line), n(args[1], line), args.length === 3 ? n(args[2], line) : 1];
    if (!Number.isInteger(start) || !Number.isInteger(stop) || !Number.isInteger(step) || step === 0) fail("TypeError", "range() needs whole numbers", line);
    if (Math.abs(stop - start) / Math.abs(step) > 5000) fail("MemoryError", "that range is too long for the yard", line);
    const items = [];
    for (let i = start; step > 0 ? i < stop : i > stop; i += step) items.push(i);
    return items;
  });
  add("len", 1, 1, function* ([v], line) {
    if (!Array.isArray(v) && typeof v !== "string") fail("TypeError", "len() needs a list or a string", line);
    return v.length;
  });
  const numbers = (args, line) => (args.length === 1 && Array.isArray(args[0]) ? args[0] : args).map((v) => n(v, line));
  add("sum", 1, 1, function* (args, line) { return numbers(args, line).reduce((a, b) => a + b, 0); });
  add("max", 1, 12, function* (args, line) { return Math.max(...numbers(args, line)); });
  add("min", 1, 12, function* (args, line) { return Math.min(...numbers(args, line)); });
  add("abs", 1, 1, function* ([v], line) { return Math.abs(n(v, line)); });
  // A new list with the same numbers, smallest first. The list it was given is left as it was
  add("sorted", 1, 1, function* ([v], line) {
    if (!Array.isArray(v)) fail("TypeError", "sorted() needs a list", line);
    return v.map((x) => n(x, line)).sort((a, b) => a - b);
  });
  // Python rounds a number that ends in exactly .5 to the even neighbor
  add("round", 1, 2, function* ([v, places], line) {
    const scale = 10 ** (places === undefined ? 0 : n(places, line));
    const x = n(v, line) * scale;
    const whole = Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : Math.round(x);
    return whole / scale;
  });
  add("int", 1, 1, function* ([v], line) { return Math.trunc(n(Number(v), line)); });
  add("str", 1, 1, function* ([v]) { return show(v); });
  return commands;
}

// Runs one program against one world, a little at a time
function makeRunner(source, world, out) {
  const program = runProgram(parse(source), makeBuiltins(world, out), out.line);
  const runner = { done: false, asking: null, sleep: 0, answer: undefined };
  runner.advance = (dt) => {
    let guard = 0;
    while (dt > 1e-9) {
      if (runner.sleep > 1e-9 || runner.done || runner.asking) {
        const step = runner.done || runner.asking ? Math.min(dt, 1 / 60) : Math.min(dt, runner.sleep, 1 / 60);
        move(world, step);
        runner.sleep -= step;
        dt -= step;
        continue;
      }
      const result = program.next(runner.answer);
      runner.answer = undefined;
      if (result.done) runner.done = true;
      else if (result.value.sleep !== undefined) runner.sleep = result.value.sleep;
      else if (result.value.ask !== undefined) runner.asking = result.value;
      else if (++guard > 8) {
        move(world, dt);
        return;
      }
    }
  };
  runner.reply = (choice) => {
    runner.asking = null;
    runner.answer = choice;
  };
  return runner;
}

// ---------------------------------------------------------------- starter programs

const PROGRAMS = {
  hello: {
    label: "Say hello",
    scene: "open",
    code: `from myro import *

beep(0.5, 880)
beep(0.5, 500)
name = "Sam"
speak("Hello, " + name)`,
  },
  drive: {
    label: "Drive and stop",
    scene: "open",
    code: `from myro import *

forward(1, 3)
wait(1)
backward(0.5, 2)`,
  },
  square: {
    label: "Draw a square",
    scene: "open",
    code: `from myro import *

for side in range(4):
    forward(1, 2)
    turnLeft(1, 0.3)`,
  },
  dance: {
    label: "Robot dance",
    scene: "open",
    code: `from myro import *

def wiggle():
    turnLeft(0.5, 0.3)
    turnRight(0.5, 0.3)

for verse in range(2):
    for note in [440, 550, 660]:
        beep(0.3, note)
        wiggle()
    turnLeft(1, 1.2)
    beep(0.6, 880)`,
  },
  light: {
    label: "Follow the light",
    scene: "lamp",
    code: `from myro import *

while timeRemaining(40):
    L, C, R = getLight()
    if C < 300:
        stop()
    elif L < R - 200:
        turnLeft(0.3, 0.1)
    elif R < L - 200:
        turnRight(0.3, 0.1)
    else:
        forward(0.6, 0.2)
stop()`,
  },
  wall: {
    label: "Stop before the wall",
    scene: "wall",
    code: `from myro import *

forward(0.5)
while getObstacle("center") < 4500:
    wait(0.1)
stop()
print(getObstacle())`,
  },
  camera: {
    label: "Find the red card",
    scene: "cards",
    code: `from myro import *

pic = takePicture()
count = 0
total = 0
for pixel in getPixels(pic):
    if getRed(pixel) > 150 and getGreen(pixel) < 90:
        count = count + 1
        total = total + getX(pixel)
show(pic)
print("red pixels:", count)
if count > 0:
    print("average x:", total / count)`,
  },
  decide: {
    label: "Avoid things",
    scene: "wall",
    code: `from myro import *

while timeRemaining(30):
    left, right = getIR()
    if left == 0 and right == 0:
        backward(0.5, 0.5)
        turnLeft(0.5, 0.6)
    elif left == 0:
        turnRight(0.5, 0.3)
    elif right == 0:
        turnLeft(0.5, 0.3)
    else:
        forward(0.5, 0.1)
stop()`,
  },
  maze: {
    label: "Maze runner",
    scene: "maze",
    code: `from myro import *

while timeRemaining(90):
    if getObstacle("center") < 4500:
        forward(0.8, 0.1)
    else:
        turnLeft(0.5, 0.6)
        leftSide = getObstacle("center")
        turnRight(0.5, 1.2)
        rightSide = getObstacle("center")
        if leftSide < rightSide:
            turnLeft(0.5, 1.2)
stop()`,
  },
  noise: {
    label: "Noisy numbers",
    scene: "bench", noise: true,
    code: `from myro import *

# the robot stands still and reads the same wall ten times
for i in range(10):
    print(getObstacle("center"))`,
  },
  logging: {
    label: "Keep a log",
    scene: "wall", noise: true,
    code: `from myro import *

# drive at the wall and write down what the front sensor says
while getObstacle("center") < 5000:
    forward(0.3)
    log("front", getObstacle("center"))
stop()`,
  },
  where: {
    label: "Where am I?",
    scene: "mark",
    code: `from myro import *

# the robot's own idea of where it is, in centimeters from the start
x = 0
y = 0
facing = 0            # 0 east, 1 north, 2 west, 3 south
stepX = [1, 0, -1, 0]
stepY = [0, 1, 0, -1]

for side in range(4):
    forward(0.5, 4)   # 0.5 x 20 cm/s x 4 s = 40 cm
    x += stepX[facing] * 40
    y += stepY[facing] * 40
    turnLeft(0.5, 0.6)
    facing = (facing + 1) % 4

print("I think I am at", x, y)`,
  },
  onoff: {
    label: "Stop at the wall, on or off",
    scene: "wall", heavy: true,
    code: `from myro import *

target = 6000         # the reading where the robot should stop

while getObstacle("center") < target:
    forward(1)
    log("error", target - getObstacle("center"))
stop()`,
  },
  steer: {
    label: "Bigger error, bigger move",
    scene: "wall", heavy: true,
    code: `from myro import *

target = 6000         # the reading where the robot should stop
gain = 0.0003

while timeRemaining(15):
    error = target - getObstacle("center")
    speed = error * gain
    translate(max(-1, min(1, speed)))
    log("error", error)
stop()`,
  },
  wallfollow: {
    label: "Follow a wall",
    scene: "hall", heavy: true,
    code: `from myro import *

target = 3000         # the side reading to hold
gain = 0.0005

while timeRemaining(25):
    error = getObstacle("right") - target
    move(0.5, max(-0.5, min(0.5, error * gain)))
    log("error", error)
stop()`,
  },
  states: {
    label: "States",
    scene: "room",
    code: `from myro import *

state = "search"
while timeRemaining(60):
    if state == "search":
        forward(0.6)
        if getLight("center") < 500:
            state = "found"
        elif getObstacle("center") > 4500:
            state = "turn"
    elif state == "turn":
        turnLeft(0.5, 0.5)
        state = "search"
    elif state == "found":
        stop()
        beep(0.4, 880)
        state = "done"
    else:
        break
stop()`,
  },
  wins: {
    label: "Which behavior wins",
    scene: "posts",
    code: `from myro import *

# each behavior does its move and answers True, or answers False when it has nothing to do
def escape():
    if getStall():
        backward(0.5, 0.6)
        turnLeft(0.5, 0.4)
        return True
    return False

def avoid():
    near = getObstacle()
    if near[1] > 4500:
        turnLeft(0.5, 0.2)
        return True
    if near[2] > 5500:
        move(0.3, 0.3)
        return True
    if near[0] > 5500:
        move(0.3, -0.3)
        return True
    return False

def seek():
    light = getLight()
    if min(light) > 2900:
        return False
    turn = (light[2] - light[0]) * 0.0008
    move(0.6, max(-0.5, min(0.5, turn)))
    return True

def wander():
    move(0.5, 0.15)
    return True

while timeRemaining(60) and getLight("center") > 150:
    acted = escape() or avoid() or seek() or wander()
stop()
if getLight("center") < 300:
    beep(0.4, 880)
else:
    print("Time is up, and no light reached")`,
  },
  trap: {
    label: "Which behavior wins: a wall in the way",
    scene: "room",
    code: `from myro import *

# each behavior does its move and answers True, or answers False when it has nothing to do
def escape():
    if getStall():
        backward(0.5, 0.6)
        turnLeft(0.5, 0.4)
        return True
    return False

def avoid():
    near = getObstacle()
    if near[1] > 4500:
        turnLeft(0.5, 0.2)
        return True
    if near[2] > 5500:
        move(0.3, 0.3)
        return True
    if near[0] > 5500:
        move(0.3, -0.3)
        return True
    return False

def seek():
    light = getLight()
    if min(light) > 2900:
        return False
    turn = (light[2] - light[0]) * 0.0008
    move(0.6, max(-0.5, min(0.5, turn)))
    return True

def wander():
    move(0.5, 0.15)
    return True

while timeRemaining(60) and getLight("center") > 150:
    acted = escape() or avoid() or seek() or wander()
stop()
if getLight("center") < 300:
    beep(0.4, 880)
else:
    print("Time is up, and no light reached")`,
  },
  unsafe: {
    label: "Stop before the wall, with no checks",
    scene: "bench", unplugged: true,
    code: `from myro import *

# the program from Sensing the world, on a robot whose front sensor has come unplugged
while getObstacle("center") < 5500:
    forward(0.6)
stop()
print("Stopped at the wall")`,
  },
  safety: {
    label: "Safe stops",
    scene: "bench", unplugged: true,
    code: `from myro import *

# drive up to the wall. Three things can each end the run.
start = currentTime()
why = "reached the wall"
while getObstacle("center") < 5500:
    forward(0.6)
    if getStall():
        why = "stalled"
        break
    if currentTime() - start > 8:
        why = "out of time"
        break
stop()
print("Stopped:", why)`,
  },
  rescue: {
    label: "Rescue run: full robot",
    scene: "rescue", noise: true,
    code: `from myro import *

quarter = 0.6     # seconds for a quarter turn at speed 0.5: measure it for your gearing

def reach():
    # drive until something is close ahead
    while getObstacle("center") < 4500:
        forward(0.8)
    stop()

def redAt():
    # how many red pixels the camera sees, and their middle column
    count = 0
    total = 0
    for p in getPixels(takePicture()):
        if getRed(p) > 150 and getGreen(p) < 100 and getBlue(p) < 100:
            count += 1
            total += getX(p)
    if count == 0:
        return [0, 16]
    return [count, total / count]

state = "cross"
while timeRemaining(175):
    if state == "cross":
        reach()
        turnLeft(0.5, quarter)
        state = "search"
    elif state == "search":
        seen = redAt()
        if seen[0] > 3:
            state = "approach"
        else:
            turnRight(0.5, quarter / 6)
    elif state == "approach":
        seen = redAt()
        if seen[0] > 200:
            stop()
            beep(0.5, 880)
            state = "home"
        elif getObstacle("center") > 6000 or getStall():
            backward(0.5, 0.5)
        elif seen[0] == 0:
            stop()
            state = "search"
        else:
            move(0.6, (16 - seen[1]) * 0.02)
    elif state == "home":
        light = getLight()
        if light[1] < 150:
            stop()
            state = "done"
        elif getStall():
            backward(0.6, 0.5)
            turnLeft(0.5, quarter / 2)
        elif getObstacle("center") > 4500:
            # a wall is in the way: turn left until the way is clear, then get past it
            while getObstacle("center") > 2500:
                turnLeft(0.5, quarter / 3)
            steps = 0
            while steps < 20 and getObstacle("center") < 4500:
                forward(0.8)
                steps += 1
            stop()
        elif min(light) > 2900:
            turnLeft(0.4, quarter / 3)
        else:
            turn = (light[2] - light[0]) * 0.0008
            move(0.7, max(-0.5, min(0.5, turn)))
    else:
        break
stop()`,
  },
  rescue1: {
    label: "Rescue run: reach the far room",
    scene: "rescue", noise: true,
    code: `from myro import *

quarter = 0.6     # seconds for a quarter turn at speed 0.5: measure it for your gearing

def reach():
    # drive until something is close ahead
    while getObstacle("center") < 4500:
        forward(0.8)
    stop()

state = "cross"
while timeRemaining(175):
    if state == "cross":
        reach()
        turnLeft(0.5, quarter)
        state = "search"
    else:
        break
stop()`,
  },
  rescue2: {
    label: "Rescue run: find the card",
    scene: "rescue", noise: true,
    code: `from myro import *

quarter = 0.6     # seconds for a quarter turn at speed 0.5: measure it for your gearing

def reach():
    # drive until something is close ahead
    while getObstacle("center") < 4500:
        forward(0.8)
    stop()

def redAt():
    # how many red pixels the camera sees, and their middle column
    count = 0
    total = 0
    for p in getPixels(takePicture()):
        if getRed(p) > 150 and getGreen(p) < 100 and getBlue(p) < 100:
            count += 1
            total += getX(p)
    if count == 0:
        return [0, 16]
    return [count, total / count]

state = "cross"
while timeRemaining(175):
    if state == "cross":
        reach()
        turnLeft(0.5, quarter)
        state = "search"
    elif state == "search":
        seen = redAt()
        if seen[0] > 3:
            state = "approach"
        else:
            turnRight(0.5, quarter / 6)
    elif state == "approach":
        seen = redAt()
        if seen[0] > 200:
            stop()
            beep(0.5, 880)
            state = "home"
        elif getObstacle("center") > 6000 or getStall():
            backward(0.5, 0.5)
        elif seen[0] == 0:
            stop()
            state = "search"
        else:
            move(0.6, (16 - seen[1]) * 0.02)
    elif state == "home":
        # your homing behavior goes here
        stop()
        break
    else:
        break
stop()`,
  },
  tictactoe: {
    label: "Tic-tac-toe",
    scene: "open",
    code: `from myro import *

board = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
lines = [[0,1,2], [3,4,5], [6,7,8], [0,3,6],
         [1,4,7], [2,5,8], [0,4,8], [2,4,6]]

def free():
    spots = []
    for i in range(9):
        if board[i] != "X" and board[i] != "O":
            spots.append(board[i])
    return spots

def finisher(mark):
    for spot in free():
        i = int(spot) - 1
        board[i] = mark
        won = winner(mark)
        board[i] = spot
        if won:
            return i
    return -1

def winner(mark):
    for a in lines:
        if board[a[0]] == mark and board[a[1]] == mark and board[a[2]] == mark:
            return True
    return False

def showBoard():
    print(board[0], board[1], board[2])
    print(board[3], board[4], board[5])
    print(board[6], board[7], board[8])
    print("")

def robotMove():
    i = finisher("O")
    if i < 0:
        i = finisher("X")
    if i < 0 and board[4] == "5":
        i = 4
    if i < 0:
        i = int(free()[0]) - 1
    board[i] = "O"

showBoard()
while len(free()) > 0:
    choice = askQuestion("Your square?", free())
    board[int(choice) - 1] = "X"
    if winner("X"):
        break
    if len(free()) > 0:
        robotMove()
    showBoard()
    if winner("O"):
        break
showBoard()
if winner("X"):
    speak("You win")
elif winner("O"):
    speak("I win")
else:
    speak("A draw")`,
  },
};

// The log as a table a spreadsheet opens
function logText(world) {
  return "time,name,value\n" + world.log.map((r) => `${r.t},${r.name},${Math.round(r.value * 1000) / 1000}`).join("\n") + "\n";
}

// The design menus belong to the rescue run. Every other yard keeps the robot it was drawn for, such as the hall's
// side sensors at 70 degrees, whatever the hidden menus happen to hold
const designFor = (scene, gear, side) => (scene === "rescue" ? { gear: gear || undefined, side: side || undefined } : {});

// A kept rescue robot reopening on a page. If the page's starter has stages the kept program lacks (the next
// lesson of a staged build), the starter stays and only the measured quarter turn comes along.
function carryOver(kept, starter) {
  const stages = (text) => new Set(text.match(/state == "\w+"/g) || []).size;
  if (stages(kept) >= stages(starter)) return { code: kept, whole: true };
  const line = kept.match(/^quarter = [0-9.]+/m);
  return { code: line ? starter.replace(/^quarter = [0-9.]+/m, line[0]) : starter, whole: false };
}

if (typeof module !== "undefined") module.exports = { parse, makeWorld, makeRunner, camera, PROGRAMS, show, move, coasting, lightSensors, obstacleSensors, logText, carryOver, designFor, GEARS, SCENES, CARD_SPOTS, RUN_LIMIT };

// ---------------------------------------------------------------- the page

if (typeof window !== "undefined") {
  const W = 639;
  const H = 441;
  const S = 3; // pixels per cm

  new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
    let stage, world, runner, readouts, wobble, noise, heavy, unplugged, sound, dragging, picture, bubble, audio, gear, side, starter, shown, drawn, results, restored;
    const framed = window.parent !== window;
    const chart = document.getElementById("chart");
    const design = document.getElementById("design");
    const status = document.getElementById("status");
    const now = document.getElementById("now");
    let source = "", pauseButton, slowButton;
    const table = document.getElementById("tests");
    const options = (seed) => ({ seed, shuffle: true, ...designFor(scene, gear && gear.value, side && Number(side.value)) });
    const code = document.getElementById("code");
    const output = document.getElementById("console");
    const answers = document.getElementById("answers");
    const example = document.getElementById("example");
    let scene = "open";

    const out = {
      print(text) {
        output.textContent = (output.textContent + text + "\n").slice(-4000);
        output.scrollTop = output.scrollHeight;
      },
      beep(time, freqs) {
        out.print(`beep ${freqs.map((f) => Math.round(f)).join(" + ")} Hz for ${show(time)} s`);
        bubble = { text: `♪ ${Math.round(freqs[0])} Hz`, until: world.time + time };
        if (!sound.value() || !audio) return;
        for (const f of freqs) {
          const osc = audio.createOscillator();
          const gain = audio.createGain();
          gain.gain.value = 0.08;
          osc.frequency.value = Math.max(20, Math.min(12000, f));
          osc.connect(gain).connect(audio.destination);
          osc.start();
          osc.stop(audio.currentTime + time);
        }
      },
      speak(text, time) {
        out.print(`says: ${text}`);
        bubble = { text, until: world.time + time };
        if (sound.value() && window.speechSynthesis) window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
      },
      picture(pic) {
        picture = pic;
      },
      line(number) {
        at = number;
      },
    };

    // The line being carried out, shown under the yard, and in words why a run ended
    let at = 0, paused = false, slow = false, stalled = false;
    const STALL = "Stalled: the wheels are told to turn but the robot cannot move. Look at the wall or the ground in front of it.";
    const running = () => {
      const text = at ? `Line ${at}: ${(source.split("\n")[at - 1] ?? "").trim()}` : "";
      if (now.textContent !== text) now.textContent = text;
    };

    function halt() {
      runner = null;
      if (world) setMotors(world, 0, 0);
      answers.replaceChildren();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }

    function reset() {
      halt();
      const name = world && world.name;
      world = makeWorld(scene, options());
      world.name = name;
      world.noise = noise ? noise.value() : false;
      world.heavy = heavy ? heavy.value() : false;
      world.unplugged = unplugged ? unplugged.value() : false;
      shown = world.log;
      picture = null;
      bubble = null;
      output.textContent = "";
      at = 0;
      running();
      status.textContent = "";
    }

    function load(key) {
      const chosen = PROGRAMS[key];
      example.value = key;
      starter = chosen.code;
      code.value = chosen.code;
      code.rows = Math.min(16, chosen.code.split("\n").length + 1);
      scene = chosen.scene;
      if (noise) noise.input.checked = Boolean(chosen.noise);
      if (heavy) heavy.input.checked = Boolean(chosen.heavy);
      if (unplugged) unplugged.input.checked = Boolean(chosen.unplugged);
      if (wobble) wobble.input.checked = scene === "rescue";
      const rescue = scene === "rescue";
      design.hidden = !rescue;
      keepRobot.hidden = !rescue;
      testButton.hidden = !rescue;
      table.hidden = true;
      results = null;
      status.textContent = "";
      reset();
    }

    function report(error) {
      if (!error.python) console.error(error);
      out.print(error.python ? error.message : "The yard could not run that line.");
      halt();
      status.textContent = "Stopped: the program hit a line it could not run. The message below says which.";
    }

    function hold(on) {
      paused = on;
      pauseButton.textContent = on ? "Go on" : "Pause";
      pauseButton.setAttribute("aria-pressed", String(on));
    }

    function run() {
      const keep = { x: world.x, y: world.y, heading: world.heading, lamp: world.lamp, name: world.name };
      halt();
      // A finished maze or a robot against a wall starts again from the beginning
      world = makeWorld(scene, options());
      world.name = keep.name;
      if (dragged) Object.assign(world, keep, { trail: [[keep.x, keep.y]] });
      world.wobble = wobble.value();
      world.noise = noise.value();
      world.heavy = heavy.value();
      world.unplugged = unplugged.value();
      shown = world.log;
      told = false;
      picture = null;
      output.textContent = "";
      if (sound.value() && !audio && window.AudioContext) audio = new AudioContext();
      if (audio) audio.resume();
      source = code.value;
      at = 0;
      stalled = false;
      status.textContent = "";
      hold(false);
      try {
        runner = makeRunner(source, world, out);
      } catch (error) {
        report(error);
      }
    }

    let dragged = false;
    let told = false;
    let keepRobot, keepLog, testButton;

    const yes = (v) => (v ? "yes" : "no");
    function scoreLine(s) {
      return `Far room: ${yes(s.crossed)}. Signal at the red card: ${yes(s.signalled)}. Home: ${s.home ? `yes, in ${s.time.toFixed(1)} s` : "no"}. Bumps: ${s.bumps}. False alarms: ${s.falseAlarms}.`;
    }

    // What to say when a run is over: the rescue score, or how far the robot really is from where it began
    function finish() {
      if (told) return;
      told = true;
      status.textContent = world.stall ? STALL : "The program ended: there are no more lines to run.";
      if (world.score) out.print(scoreLine(world.score));
      if (world.mark) out.print(`The robot is really at ${Math.round(world.x - world.start[0])}, ${Math.round(world.y - world.start[1])} from the start.`);
    }

    // Ten runs with nothing drawn, each with the cards in new places, for a table of results
    function testRuns() {
      halt();
      const source = code.value;
      const rows = [];
      const silent = { print() {}, beep() {}, speak() {}, picture() {} };
      table.hidden = false;
      table.replaceChildren();
      status.textContent = "Testing: run 1 of 10";
      const base = Math.floor(Math.random() * 1e6);
      const one = (i) => {
        const w = makeWorld(scene, options(base + i));
        w.wobble = wobble.value();
        w.noise = noise.value();
        try {
          const r = makeRunner(source, w, silent);
          while (w.score.time === null && !(r.done && !w.left && !w.right) && w.time < RUN_LIMIT + 1) r.advance(1 / 60);
        } catch (error) {
          status.textContent = error.python ? error.message : "The yard could not run that program.";
          return;
        }
        rows.push(w.score);
        showTests(rows);
        if (i < 10) {
          status.textContent = `Testing: run ${i + 1} of 10`;
          setTimeout(() => one(i + 1), 0);
        } else {
          const home = rows.filter((s) => s.home);
          const mean = home.length ? home.reduce((a, s) => a + s.time, 0) / home.length : 0;
          results = { runs: 10, home: home.length, mean: Math.round(mean * 10) / 10, bumps: rows.reduce((a, s) => a + s.bumps, 0) };
          status.textContent = `Home in ${home.length} of 10 runs.${home.length ? ` Mean time home: ${results.mean} s.` : ""} Bumps in all: ${results.bumps}.`;
        }
      };
      one(1);
    }

    function showTests(rows) {
      const line = (cells, tag) => {
        const tr = document.createElement("tr");
        for (const c of cells) {
          const cell = document.createElement(tag);
          cell.textContent = c;
          tr.append(cell);
        }
        return tr;
      };
      table.replaceChildren(line(["Run", "Far room", "Signal", "Home", "Time", "Bumps", "False alarms"], "th"));
      rows.forEach((s, i) => table.append(line([i + 1, yes(s.crossed), yes(s.signalled), yes(s.home), s.home ? `${s.time.toFixed(1)} s` : "–", s.bumps, s.falseAlarms], "td")));
    }

    // ---- keeping work. Inside a lesson the page saves it (bright's "keep this" messages); alone, the yard hands over a file.
    function give(text, name) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    function keep(kind) {
      if (kind === "robot") {
        const text = code.value;
        if (!text.trim() || text.length > 8000) return (status.textContent = "This program is too long to keep.");
        const state = { gear: gear.value, side: Number(side.value) };
        if (results) Object.assign(state, results);
        if (framed) window.parent.postMessage({ sim: "keep", name: "rescue-robot.py", text, state, download: true }, location.origin);
        else give(text.endsWith("\n") ? text : text + "\n", "rescue-robot.py");
        status.textContent = framed ? "Keeping your robot: its program, its design and your last test." : "Look for rescue-robot.py in your downloads.";
      } else {
        const text = logText({ log: shown });
        if (text.length > 8000) return (status.textContent = "This log is too long to keep. Log less often and run again.");
        if (framed) window.parent.postMessage({ sim: "keep", name: "robot-log.csv", text, download: true }, location.origin);
        else give(text, "robot-log.csv");
        status.textContent = framed ? "Keeping this log." : "Look for robot-log.csv in your downloads. A spreadsheet opens it.";
      }
    }
    // Only the page that holds this frame is listened to, and what it sends is used as text and nothing else
    window.addEventListener("message", ({ source, data }) => {
      if (source !== window.parent || !framed || !data || typeof data !== "object") return;
      if (data.sim === "kept") {
        if (data.saved === true) status.textContent += " It is in your notebook.";
        else if (data.why !== "look" && data.handed === false) status.textContent = "Nothing was saved this time. Press the button again in a moment.";
      }
      if (data.sim !== "restore" || restored) return;
      restored = true;
      if (data.found === false || typeof data.text !== "string" || data.text.length > 8000) return;
      if (data.text.startsWith("time,name,value")) {
        const rows = [];
        for (const row of data.text.split("\n").slice(1, 2001)) {
          const [t, name, value] = row.split(",");
          if (name && /^[\w .-]{1,16}$/.test(name) && Number.isFinite(Number(t)) && Number.isFinite(Number(value))) rows.push({ t: Number(t), name, value: Number(value) });
        }
        if (rows.length && !runner) {
          shown = rows;
          status.textContent = "This is the log you kept. Press Run to make a new one.";
        }
      } else if (scene === "rescue" && data.text.trim() && code.value === starter && !runner) {
        const carried = carryOver(data.text, starter);
        code.value = carried.code;
        const state = data.state && typeof data.state === "object" ? data.state : {};
        if (Object.hasOwn(GEARS, state.gear)) gear.value = state.gear;
        if (SIDE_ANGLES.includes(Number(state.side))) side.value = String(Number(state.side));
        reset();
        status.textContent = carried.whole ? "This is the robot you kept. Pick the program from the list again to start over." : "Your design and your quarter turn came with you. This program adds the next stage.";
      }
    });

    // The log as a line for each name, drawn under the yard
    function drawChart() {
      const rows = shown || [];
      chart.hidden = !rows.length;
      keepLog.hidden = !rows.length || scene === "rescue";
      if (!rows.length) return;
      const ctx = chart.getContext("2d");
      const w = chart.width;
      const h = chart.height;
      const names = [...new Set(rows.map((r) => r.name))].slice(0, 4);
      const t0 = rows[0].t;
      const t1 = Math.max(t0 + 1, rows[rows.length - 1].t);
      let low = Math.min(0, ...rows.map((r) => r.value));
      let high = Math.max(1, ...rows.map((r) => r.value));
      const X = (t) => 70 + ((t - t0) / (t1 - t0)) * (w - 84);
      const Y = (v) => h - 30 - ((v - low) / (high - low)) * (h - 58);
      ctx.fillStyle = Chalk.board;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = Chalk.grid;
      ctx.fillStyle = Chalk.dim;
      ctx.font = "18px Helvetica, Arial, sans-serif";
      ctx.lineWidth = 1;
      ctx.textAlign = "right";
      // The top and bottom values, and the zero line when it is far enough from both to read
      const lines = [low, high];
      if (low < 0 && Math.min(-low, high) > (high - low) * 0.15) lines.push(0);
      for (const v of lines) {
        ctx.beginPath();
        ctx.moveTo(70, Y(v));
        ctx.lineTo(w - 14, Y(v));
        ctx.stroke();
        ctx.fillText(String(Math.round(v)), 64, Y(v) + 6);
      }
      ctx.textAlign = "center";
      for (let i = 0; i <= 4; i++) {
        const t = t0 + ((t1 - t0) * i) / 4;
        ctx.textAlign = i === 4 ? "right" : i === 0 ? "left" : "center";
        ctx.fillText(`${t.toFixed(1)} s`, X(t), h - 8);
        if (i === 0) i = 3; // on a narrow chart only the first and last times fit
      }
      const colors = [Chalk.yellow, Chalk.blue, Chalk.pink, Chalk.green];
      ctx.textAlign = "left";
      names.forEach((name, i) => {
        ctx.strokeStyle = colors[i];
        ctx.fillStyle = colors[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        let first = true;
        for (const r of rows) {
          if (r.name !== name) continue;
          if (first) ctx.moveTo(X(r.t), Y(r.value));
          else ctx.lineTo(X(r.t), Y(r.value));
          first = false;
        }
        ctx.stroke();
        ctx.fillText(name, 76 + i * 130, 18);
      });
    }

    function ask(question) {
      out.print(question.ask);
      for (const option of question.options) {
        SimKit.button(answers, {
          label: option,
          onClick: () => {
            answers.replaceChildren();
            runner.reply(option);
          },
        });
      }
    }

    // Move the robot or the lamp by hand, keeping them inside the yard
    function place(what, x, y) {
      dragged = true;
      if (what === "lamp") world.lamp = [Math.max(3, Math.min(YARD_W - 3, x)), Math.max(3, Math.min(YARD_H - 3, y))];
      else if (!hits(world, x, y)) {
        world.x = x;
        world.y = y;
        world.trail = [[x, y]];
      }
    }

    p.setup = () => {
      stage = document.getElementById("stage");
      const canvas = p.createCanvas(W, H);
      canvas.parent(stage);
      SimKit.fit(p, stage, W / H);
      p.textFont("Helvetica");

      for (const [key, value] of Object.entries(PROGRAMS)) {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = value.label;
        example.append(option);
      }
      example.addEventListener("change", () => {
        dragged = false;
        load(example.value);
      });

      const buttons = document.getElementById("buttons");
      SimKit.button(buttons, { label: "Run", primary: true, onClick: run });
      pauseButton = SimKit.button(buttons, { label: "Pause", onClick: () => hold(!paused) });
      slowButton = SimKit.button(buttons, { label: "Slow motion", onClick: () => { slow = !slow; slowButton.setAttribute("aria-pressed", String(slow)); } });
      SimKit.button(buttons, { label: "Stop", onClick: () => { if (runner) status.textContent = "You pressed Stop. The wheels are off."; halt(); } });
      SimKit.button(buttons, { label: "Reset yard", onClick: () => { dragged = false; reset(); } });
      SimKit.button(buttons, { label: "Turn robot 45°", onClick: () => { world.heading += Math.PI / 4; dragged = true; } });
      testButton = SimKit.button(buttons, { label: "Test 10 runs", onClick: testRuns });
      keepRobot = SimKit.button(buttons, { label: "Keep my robot", onClick: () => keep("robot") });
      keepLog = SimKit.button(buttons, { label: "Keep the log", onClick: () => keep("log") });
      keepLog.hidden = true;

      // The robot's design: only the rescue run lets you change it
      const pick = (label, choices, value) => {
        const wrap = document.createElement("label");
        wrap.className = "label";
        const select = document.createElement("select");
        for (const [v, text] of choices) {
          const option = document.createElement("option");
          option.value = v;
          option.textContent = text;
          select.append(option);
        }
        select.value = value;
        select.addEventListener("change", () => { dragged = false; results = null; reset(); });
        wrap.append(label, select);
        design.append(wrap);
        return select;
      };
      gear = pick("Gearing", Object.entries(GEARS).map(([k, g]) => [k, `${g.label}: ${Math.round(TOP_SPEED * g.speed)} cm/s at full speed`]), "balanced");
      side = pick("Side sensors point", SIDE_ANGLES.map((a) => [String(a), `${a}° out from straight ahead`]), "40");

      const controls = document.getElementById("controls");
      wobble = SimKit.checkbox(controls, { label: "Real-robot wobble (motors are never exact)", onChange: (on) => (world.wobble = on) });
      noise = SimKit.checkbox(controls, { label: "Sensor noise (readings jitter, and now and then one is wrong)", onChange: (on) => (world.noise = on) });
      unplugged = SimKit.checkbox(controls, { label: "Front sensor unplugged (it always reads 0)", onChange: (on) => (world.unplugged = on) });
      heavy = SimKit.checkbox(controls, { label: "Heavy robot (wheels take time to speed up and slow down)", onChange: (on) => (world.heavy = on) });
      sound = SimKit.checkbox(controls, { label: "Play sounds" });

      readouts = SimKit.readouts(document.getElementById("readouts"), { t: "Time", moved: "Moved from the start", light: "getLight()", ir: "getIR()", obstacle: "getObstacle()", stall: "getStall()" });

      const asked = new URLSearchParams(window.location.search);
      const step = asked.get("step");
      const mode = asked.get("mode") === "rescue" && (step === "1" || step === "2") ? `rescue${step}` : asked.get("mode");
      load(Object.hasOwn(PROGRAMS, mode) ? mode : "hello");

      // Dragging with mouse or finger
      const point = (event) => {
        const box = canvas.elt.getBoundingClientRect();
        return [((event.clientX - box.left) / box.width) * YARD_W, (1 - (event.clientY - box.top) / box.height) * YARD_H];
      };
      canvas.elt.addEventListener("pointerdown", (event) => {
        const [x, y] = point(event);
        if (world.lamp && Math.hypot(x - world.lamp[0], y - world.lamp[1]) < 12) dragging = "lamp";
        else if (Math.hypot(x - world.x, y - world.y) < 14) dragging = "robot";
        if (dragging) canvas.elt.setPointerCapture(event.pointerId);
      });
      canvas.elt.addEventListener("pointermove", (event) => dragging && place(dragging, ...point(event)));
      for (const type of ["pointerup", "pointercancel"]) canvas.elt.addEventListener(type, () => (dragging = null));
      stage.addEventListener("keydown", (event) => {
        const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[event.key];
        if (!step) return;
        event.preventDefault();
        if (event.shiftKey && world.lamp) place("lamp", world.lamp[0] + step[0], world.lamp[1] + step[1]);
        else place("robot", world.x + step[0], world.y + step[1]);
      });
    };

    p.windowResized = () => SimKit.fit(p, stage, W / H);

    p.draw = () => {
      const dt = paused ? 0 : Math.min(p.deltaTime / 1000, 0.05) * (slow ? 0.25 : 1);
      if (runner) {
        try {
          if (runner.asking && !answers.childElementCount) ask(runner.asking);
          runner.advance(dt);
          if (runner && runner.done && !world.left && !world.right && !coasting(world)) {
            runner = null;
            finish();
          } else if (runner && runner.done && !world.stall) status.textContent = "The program has ended, but the wheels are still turning: no line told them to stop.";
          if (runner && world.stall && (!stalled || runner.done)) status.textContent = STALL;
          stalled = world.stall;
        } catch (error) {
          report(error);
        }
      }
      if (!runner && coasting(world)) move(world, dt);
      if (world.flag && !world.found && Math.hypot(world.x - world.flag[0], world.y - world.flag[1]) < 14) {
        world.found = true;
        out.print(`Reached the flag after ${world.time.toFixed(1)} s`);
        halt();
        status.textContent = "Reached the flag.";
      }

      if (world.score && world.score.time !== null && runner) {
        halt();
        finish();
      }
      running();

      SimKit.grid(p, (20 * S * p.width) / W); // one square is 20 cm
      p.scale(p.width / W);
      const sx = (x) => x * S;
      const sy = (y) => H - y * S;

      // On a phone the drawing shrinks, so its words are drawn larger to stay readable
      const big = (size) => (SimKit.small && SimKit.small(p) ? size * 1.5 : size);

      // Gravel, and the ring that counts as home
      p.textSize(big(12));
      p.textAlign(p.LEFT, p.TOP);
      for (const z of world.rough) {
        p.noStroke();
        p.fill(SimKit.fade(p, Chalk.dim, 70));
        p.rect(sx(z.x), sy(z.y + z.h), z.w * S, z.h * S);
        p.fill(Chalk.chalk);
        p.text("gravel", sx(z.x) + 4, sy(z.y + z.h) + 4);
      }
      if (world.score) {
        p.noFill();
        p.stroke(Chalk.yellow);
        p.strokeWeight(1);
        p.circle(sx(world.lamp[0]), sy(world.lamp[1]), 45 * 2 * S);
        p.noStroke();
        p.fill(Chalk.yellow);
        p.text("home", sx(world.lamp[0]) + 26, sy(world.lamp[1]) - 30);
      }
      if (world.mark) {
        p.stroke(Chalk.green);
        p.strokeWeight(2);
        const [mx, my] = [sx(world.start[0]), sy(world.start[1])];
        p.line(mx - 8, my - 8, mx + 8, my + 8);
        p.line(mx - 8, my + 8, mx + 8, my - 8);
      }

      // Lamp glow
      if (world.lamp) {
        p.noStroke();
        for (let r = 120; r > 0; r -= 20) {
          p.fill(SimKit.fade(p, Chalk.yellow, 16));
          p.circle(sx(world.lamp[0]), sy(world.lamp[1]), r * 2);
        }
        p.fill(Chalk.yellow);
        p.circle(sx(world.lamp[0]), sy(world.lamp[1]), 22);
      }
      if (world.flag) {
        p.noStroke();
        p.fill(Chalk.green);
        p.rect(sx(world.flag[0]), sy(world.flag[1]) - 22, 3, 30);
        p.triangle(sx(world.flag[0]) + 3, sy(world.flag[1]) - 22, sx(world.flag[0]) + 24, sy(world.flag[1]) - 15, sx(world.flag[0]) + 3, sy(world.flag[1]) - 8);
      }
      p.noStroke();
      for (const b of world.blocks) {
        p.fill(...b.color);
        p.rect(sx(b.x), sy(b.y + b.h), b.w * S, b.h * S);
      }

      // Pen trail
      p.noFill();
      p.stroke(Chalk.pink);
      p.strokeWeight(2);
      p.beginShape();
      for (const [x, y] of world.trail) p.vertex(sx(x), sy(y));
      p.vertex(sx(world.x), sy(world.y));
      p.endShape();

      // Robot, with a nose showing the way it faces
      p.push();
      p.translate(sx(world.x), sy(world.y));
      p.rotate(-world.heading);
      p.stroke(Chalk.chalk);
      p.strokeWeight(2);
      p.fill(world.stall ? Chalk.pink : Chalk.blue);
      p.circle(0, 0, 2 * R * S);
      p.fill(Chalk.board);
      p.rect(-10, -R * S - 2, 20, 8, 3);
      p.rect(-10, R * S - 6, 20, 8, 3);
      p.fill(Chalk.yellow);
      p.triangle(R * S, 0, 8, -9, 8, 9);
      p.pop();

      if (bubble && world.time < bubble.until) {
        p.textSize(big(16));
        const w = Math.min(W - 12, p.textWidth(bubble.text) + 16);
        const x = Math.max(6, Math.min(W - w - 6, sx(world.x) - w / 2));
        const y = Math.max(6, sy(world.y) - 62);
        p.noStroke();
        p.fill(Chalk.chalk);
        p.rect(x, y, w, 26, 8);
        p.fill(Chalk.board);
        p.textAlign(p.LEFT, p.CENTER);
        p.text(bubble.text, x + 8, y + 13);
      }

      if (picture) {
        const k = 6;
        const x0 = W - PIC_W * k - 8;
        p.noStroke();
        for (const px of picture.pixels) {
          p.fill(px.r, px.g, px.b);
          p.rect(x0 + px.x * k, 8 + px.y * k, k, k);
        }
        p.fill(Chalk.chalk);
        p.textSize(12);
        p.textAlign(p.LEFT, p.TOP);
        p.text(`camera picture, ${PIC_W} × ${PIC_H}`, x0, 12 + PIC_H * k);
      }

      p.noStroke();
      p.fill(Chalk.dim);
      p.textSize(12);
      p.textAlign(p.LEFT, p.BOTTOM);
      p.text("one square = 20 cm", 6, H - 4);

      if (p.frameCount % 6 === 1) {
        readouts.set("t", `${world.time.toFixed(1)} s`);
        readouts.set("moved", `${Math.round(world.x - world.start[0])}, ${Math.round(world.y - world.start[1])} cm`);
        if (drawn !== shown || shown.length !== chart.rows) {
          drawn = shown;
          chart.rows = shown.length;
          drawChart();
        }
        readouts.set("light", show(lightSensors(world).map((v) => noisyLight(world, v))));
        readouts.set("ir", show(irSensors(world)));
        readouts.set("obstacle", show(obstacleSensors(world).map((v) => noisyObstacle(world, v))));
        readouts.set("stall", show(world.stall));
      }
    };
  });
}
