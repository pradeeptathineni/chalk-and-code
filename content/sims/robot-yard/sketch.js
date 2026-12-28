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
function* runProgram(tree, builtins) {
  const globals = new Map();
  let work = 0;
  let calls = 0;

  function* block(statements, scope) {
    for (const s of statements) {
      if (++work > 400) {
        work = 0;
        yield { tick: true };
      }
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

const SCENES = {
  open: { start: [60, 40, 0], blocks: [] },
  wall: { start: [40, 73, 0], blocks: [wall(160, 30, 8, 87)] },
  lamp: { start: [40, 40, 0], blocks: [], lamp: [170, 110] },
  cards: { start: [60, 73, 0], blocks: [card(120, 66, [220, 40, 40]), card(55, 125, [40, 170, 70]), card(55, 8, [40, 80, 220])] },
  maze: { start: [35, 25, 90], blocks: [wall(68, 0, 4, 97), wall(140, 50, 4, 97)], flag: [182, 122] },
};

function makeWorld(sceneName) {
  const scene = SCENES[sceneName];
  const [x, y, degrees] = scene.start;
  return {
    x, y, heading: (degrees * Math.PI) / 180,
    left: 0, right: 0, stall: false,
    blocks: scene.blocks,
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

function move(world, dt) {
  world.time += dt;
  const l = world.left * world.bias[0];
  const r = world.right * world.bias[1];
  const speed = ((l + r) / 2) * TOP_SPEED;
  world.heading += (((r - l) / 2) * TOP_TURN * Math.PI * dt) / 180;
  const x = world.x + Math.cos(world.heading) * speed * dt;
  const y = world.y + Math.sin(world.heading) * speed * dt;
  world.stall = speed !== 0 && hits(world, x, y);
  if (!world.stall && speed !== 0) {
    world.x = x;
    world.y = y;
    const last = world.trail[world.trail.length - 1];
    if (Math.hypot(x - last[0], y - last[1]) > 1) world.trail.push([x, y]);
    if (world.trail.length > 3000) world.trail.shift();
  }
}

// Set the wheels. With wobble on, each new command lands a little differently, like a real robot
function setMotors(world, left, right) {
  world.left = Math.max(-1, Math.min(1, left));
  world.right = Math.max(-1, Math.min(1, right));
  const jitter = () => (world.wobble ? 1 + (Math.random() - 0.5) * 0.08 : 1);
  world.bias = [jitter(), jitter()];
}

// Distance from (x, y) along a direction to the first thing hit, and what colour it is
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
  return [[40], [-15, 0, 15], [-40]].map((angles) => {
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
    yield { sleep: time };
    return null;
  });
  add("speak", 1, 1, function* ([message]) {
    const text = show(message);
    const time = Math.min(10, 0.5 + text.length * 0.06);
    out.speak(text, time);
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
  sensor("getLight", lightSensors, ["left", "center", "right"]);
  sensor("getIR", irSensors, ["left", "right"]);
  sensor("getObstacle", obstacleSensors, ["left", "center", "right"]);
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
    if (args.length === 1) return Math.floor(Math.random() * Math.max(1, n(args[0], line)));
    return args[Math.floor(Math.random() * args.length)];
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
  add("int", 1, 1, function* ([v], line) { return Math.trunc(n(Number(v), line)); });
  add("str", 1, 1, function* ([v]) { return show(v); });
  return commands;
}

// Runs one program against one world, a little at a time
function makeRunner(source, world, out) {
  const program = runProgram(parse(source), makeBuiltins(world, out));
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

if (typeof module !== "undefined") module.exports = { parse, makeWorld, makeRunner, camera, PROGRAMS, show };

// ---------------------------------------------------------------- the page

if (typeof window !== "undefined") {
  const W = 639;
  const H = 441;
  const S = 3; // pixels per cm

  new p5((p) => {
  window.addEventListener("chalk-theme-change", () => p.redraw());
    let stage, world, runner, readouts, wobble, sound, dragging, picture, bubble, audio;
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
      world = makeWorld(scene);
      world.name = name;
      picture = null;
      bubble = null;
      output.textContent = "";
    }

    function load(key) {
      const chosen = PROGRAMS[key];
      example.value = key;
      code.value = chosen.code;
      code.rows = Math.min(16, chosen.code.split("\n").length + 1);
      scene = chosen.scene;
      reset();
    }

    function report(error) {
      if (!error.python) console.error(error);
      out.print(error.python ? error.message : "The yard could not run that line.");
      halt();
    }

    function run() {
      const keep = { x: world.x, y: world.y, heading: world.heading, lamp: world.lamp, name: world.name };
      halt();
      // A finished maze or a robot against a wall starts again from the beginning
      world = makeWorld(scene);
      world.name = keep.name;
      if (dragged) Object.assign(world, keep, { trail: [[keep.x, keep.y]] });
      world.wobble = wobble.value();
      picture = null;
      output.textContent = "";
      if (sound.value() && !audio && window.AudioContext) audio = new AudioContext();
      if (audio) audio.resume();
      try {
        runner = makeRunner(code.value, world, out);
      } catch (error) {
        report(error);
      }
    }

    let dragged = false;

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
      SimKit.button(buttons, { label: "Stop", onClick: halt });
      SimKit.button(buttons, { label: "Reset yard", onClick: () => { dragged = false; reset(); } });
      SimKit.button(buttons, { label: "Turn robot 45°", onClick: () => { world.heading += Math.PI / 4; dragged = true; } });

      const controls = document.getElementById("controls");
      wobble = SimKit.checkbox(controls, { label: "Real-robot wobble (motors are never exact)", onChange: (on) => (world.wobble = on) });
      sound = SimKit.checkbox(controls, { label: "Play sounds" });

      readouts = SimKit.readouts(document.getElementById("readouts"), { t: "Time", light: "getLight()", ir: "getIR()", obstacle: "getObstacle()", stall: "getStall()" });

      const mode = new URLSearchParams(window.location.search).get("mode");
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
      if (runner) {
        try {
          if (runner.asking && !answers.childElementCount) ask(runner.asking);
          runner.advance(Math.min(p.deltaTime / 1000, 0.05));
          if (runner && runner.done && !world.left && !world.right) runner = null;
        } catch (error) {
          report(error);
        }
      }
      if (world.flag && !world.found && Math.hypot(world.x - world.flag[0], world.y - world.flag[1]) < 14) {
        world.found = true;
        out.print(`Reached the flag after ${world.time.toFixed(1)} s`);
        halt();
      }

      SimKit.grid(p, (20 * S * p.width) / W); // one square is 20 cm
      p.scale(p.width / W);
      const sx = (x) => x * S;
      const sy = (y) => H - y * S;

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
        p.textSize(16);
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
        readouts.set("light", show(lightSensors(world)));
        readouts.set("ir", show(irSensors(world)));
        readouts.set("obstacle", show(obstacleSensors(world)));
        readouts.set("stall", show(world.stall));
      }
    };
  });
}
