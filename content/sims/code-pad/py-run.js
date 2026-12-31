// code-pad/py-run.js - Runs the tree py-read.js makes, one statement at a time, with Python's own rules and error names.
// Every step is a pause point (a generator yield), which is what lets the pad step through a program line by line,
// wait for typing, animate a drawing, and stop a loop that never ends, all without eval or a worker.

(() => {
  const { PyError, parse, locals, declared } = globalThis.Py;

  // ---- Values. Python's int is a JS number (or BigInt when large), str a string, bool a boolean, None null, list an Array
  class PyFloat { constructor(v) { this.v = v; } }
  class PyTuple { constructor(items) { this.items = items; } }
  class PyRange {
    constructor(start, stop, step) { this.start = start; this.stop = stop; this.step = step; this.length = Math.max(0, Math.ceil((stop - start) / step)); }
    at(i) { return this.start + i * this.step; }
  }
  // A dictionary keeps Python's rules for keys: 1, 1.0, and True are one key, and a list can't be a key
  class PyDict {
    constructor() { this.map = new Map(); }
    get(k) { return this.map.get(hashKey(k))?.[1]; }
    has(k) { return this.map.has(hashKey(k)); }
    set(k, v) { const h = hashKey(k), old = this.map.get(h); if (old) old[1] = v; else this.map.set(h, [k, v]); }
    delete(k) { return this.map.delete(hashKey(k)); }
    keys() { return [...this.map.values()].map((e) => e[0]); }
    values() { return [...this.map.values()].map((e) => e[1]); }
    get size() { return this.map.size; }
  }
  class PyFunc { constructor(name, params, defaults, body, scope, node) { Object.assign(this, { name, params, defaults, body, scope, node }); } }
  class PyBuiltin { constructor(name, fn, more) { this.name = name; this.fn = fn; Object.assign(this, more); } }
  class PyModule { constructor(name, attrs) { this.name = name; this.attrs = attrs; } }
  // A thing with its own attributes, made by a module (a turtle, a screen)
  class PyObject { constructor(kind, attrs) { this.kind = kind; this.attrs = attrs; } }
  // What enumerate, zip, map, filter, and reversed give back: something to loop over once. Dictionary views can be walked again
  class PyIter {
    // A view is given a function, so it always shows the dictionary as it is now
    constructor(kind, list, view = false) { this.kind = kind; this.source = list; this.view = view; this.at = 0; }
    get list() { return typeof this.source === "function" ? this.source() : this.source; }
  }
  class PyExc { constructor(type, msg) { this.type = type; this.msg = msg; } }
  class PyExcClass { constructor(name) { this.name = name; } }
  // A class the program makes, the objects made from it, and a method tied to the object it was reached through
  class PyClass {
    constructor(name, base, attrs) { this.name = name; this.base = base; this.attrs = attrs; }
    find(name) { for (let c = this; c; c = c.base) if (c.attrs.has(name)) return c.attrs.get(name); return undefined; }
    isA(other) { for (let c = this; c; c = c.base) if (c === other) return true; return false; }
  }
  let made = 0;
  class PyInstance { constructor(cls) { this.cls = cls; this.attrs = new Map(); this.id = ++made; } }
  class PyMethod { constructor(self, fn) { this.self = self; this.fn = fn; } }
  class PySuper { constructor(self, start) { this.self = self; this.start = start; } }
  // An open file. The text itself lives in the machine's own small store of files, never on the computer's disk
  class PyFile {
    constructor(m, name, mode, kind) { this.m = m; this.name = name; this.mode = mode; this.kind = kind; this.pos = 0; this.closed = false; }
    get text() { return this.m.files.get(this.name) ?? ""; }
  }
  // The machine that is running now, so that print, ==, and sorting can call a class's own __str__, __eq__, and __lt__
  let ACTIVE = null, QUIET = false;
  const has = (o, name) => o instanceof PyInstance && o.cls.find(name) instanceof PyFunc && ACTIVE !== null;
  const special = (o, name, args = []) => ACTIVE.sync(o.cls.find(name), [o, ...args]);
  // What sits between square brackets when it has a colon: xs[1:3]
  class Slice { constructor(lo, hi, step) { this.lo = lo; this.hi = hi; this.step = step; } }

  // Which error is a kind of which, for except
  const PARENT = { ZeroDivisionError: "ArithmeticError", OverflowError: "ArithmeticError", IndexError: "LookupError", KeyError: "LookupError", UnboundLocalError: "NameError",
    ModuleNotFoundError: "ImportError", RecursionError: "RuntimeError", NotImplementedError: "RuntimeError", FileNotFoundError: "OSError", FileExistsError: "OSError", "io.UnsupportedOperation": "OSError",
    "json.decoder.JSONDecodeError": "ValueError" };
  const EXCEPTIONS = ["Exception", "ArithmeticError", "LookupError", "ZeroDivisionError", "OverflowError", "IndexError", "KeyError", "NameError", "UnboundLocalError", "TypeError",
    "ValueError", "AttributeError", "AssertionError", "ImportError", "ModuleNotFoundError", "RuntimeError", "RecursionError", "NotImplementedError", "StopIteration", "EOFError", "MemoryError", "OSError", "FileNotFoundError", "FileExistsError"];
  const isKind = (type, of) => { for (let t = type; t; t = PARENT[t]) if (t === of) return true; return of === "Exception"; };

  const err = (type, message) => new PyError(type, message);
  // Real Python has it and the pad doesn't: stop and say so, rather than guess. No except can catch it
  const limit = (what) => { const e = new PyError("NotInCodePad", `${what} is real Python, but this code pad doesn't have it yet. It will work in Python on your own computer`); e.fatal = true; return e; };
  const isInt = (v) => typeof v === "number" || typeof v === "bigint" || typeof v === "boolean";
  const isNum = (v) => isInt(v) || v instanceof PyFloat;
  const toNum = (v) => (v instanceof PyFloat ? v.v : Number(v));
  const TOO_BIG = 2e6, HUGE = 10n ** 3000n;

  function typeName(v) {
    if (v === null || v === undefined) return "NoneType";
    if (typeof v === "boolean") return "bool";
    if (typeof v === "number" || typeof v === "bigint") return "int";
    if (typeof v === "string") return "str";
    if (Array.isArray(v)) return "list";
    if (v instanceof PyFloat) return "float";
    if (v instanceof PyTuple) return "tuple";
    if (v instanceof PyDict) return "dict";
    if (v instanceof PyRange) return "range";
    if (v instanceof PyIter) return v.kind;
    if (v instanceof PyFunc) return "function";
    if (v instanceof PyBuiltin) return v.isType ? "type" : "builtin_function_or_method";
    if (v instanceof PyModule) return "module";
    if (v instanceof PyObject) return v.kind;
    if (v instanceof PyExc) return v.type;
    if (v instanceof PyExcClass || v instanceof PyClass) return "type";
    if (v instanceof PyInstance) return v.cls.name;
    if (v instanceof PyMethod) return "method";
    if (v instanceof PyFile) return "_io.TextIOWrapper";
    if (v instanceof PySuper) return "super";
    return "object";
  }

  function floatText(x) {
    if (Number.isNaN(x)) return "nan";
    if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
    if (Number.isInteger(x) && Math.abs(x) < 1e16) return x.toFixed(1);
    let s = String(x);
    if ((Math.abs(x) >= 1e16 || Math.abs(x) < 1e-4) && !s.includes("e")) s = x.toExponential();
    return s.replace(/e([+-])(\d)$/, "e$10$2");
  }
  // A number to a fixed count of decimals. JS rounds an exact tie up; Python rounds it to the even digit
  function fixed(a, places) {
    const up = a.toFixed(places), exact = a.toFixed(Math.min(100, places + 40));
    if (!/^50*$/.test(exact.slice(up.length + (places === 0 ? 1 : 0)))) return up;
    const kept = places === 0 ? exact.slice(0, exact.indexOf(".")) : exact.slice(0, exact.indexOf(".") + 1 + places);
    return Number(kept[kept.length - 1]) % 2 === 0 ? kept : up;
  }
  function strRepr(s) {
    const quote = s.includes("'") && !s.includes('"') ? '"' : "'";
    return quote + s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(new RegExp(quote, "g"), "\\" + quote) + quote;
  }
  // The way Python shows a value in a list or at its prompt
  function repr(v) {
    if (v === null || v === undefined) return "None";
    if (typeof v === "boolean") return v ? "True" : "False";
    if (typeof v === "number" || typeof v === "bigint") return String(v);
    if (typeof v === "string") return strRepr(v);
    if (v instanceof PyFloat) return floatText(v.v);
    if (Array.isArray(v)) return "[" + v.map(repr).join(", ") + "]";
    if (v instanceof PyTuple) return "(" + v.items.map(repr).join(", ") + (v.items.length === 1 ? ",)" : ")");
    if (v instanceof PyDict) return "{" + [...v.map.values()].map(([k, x]) => repr(k) + ": " + repr(x)).join(", ") + "}";
    if (v instanceof PyRange) return `range(${v.start}, ${v.stop}${v.step === 1 ? "" : ", " + v.step})`;
    if (v instanceof PyIter) return v.view ? `${v.kind}([${v.list.map(repr).join(", ")}])` : `<${v.kind} object>`;
    if (v instanceof PyFunc) return `<function ${v.name}>`;
    if (v instanceof PyBuiltin) return v.isType ? `<class '${v.isType}'>` : `<built-in function ${v.name}>`;
    if (v instanceof PyModule) return `<module '${v.name}'>`;
    if (v instanceof PyObject) return `<${v.kind} object>`;
    if (v instanceof PyExc) return `${v.type}(${v.msg === "" ? "" : strRepr(v.msg)})`;
    if (v instanceof PyExcClass) return `<class '${v.name}'>`;
    if (v instanceof PyInstance) {
      // The names panel shows what an object holds, and never runs the learner's own code to do it
      if (QUIET) return `<${v.cls.name}${v.attrs.size ? ": " : ""}${[...v.attrs.entries()].map(([k, x]) => `${k}=${repr(x)}`).join(", ")}>`;
      if (has(v, "__repr__")) { const text = special(v, "__repr__"); if (typeof text !== "string") throw err("TypeError", `__repr__ returned non-string (type ${typeName(text)})`); return text; }
      return `<__main__.${v.cls.name} object at 0x${(0x7f3a00000000 + v.id * 48).toString(16)}>`;
    }
    if (v instanceof PyClass) return `<class '__main__.${v.name}'>`;
    if (v instanceof PyMethod) return `<bound method ${v.fn.name} of ${repr(v.self)}>`;
    if (v instanceof PyFile && QUIET) return `<file ${strRepr(v.name)}, ${v.closed ? "closed" : v.kind === "r" ? "open to read" : "open to write"}>`;
    if (v instanceof PyFile) return `<_io.TextIOWrapper name=${strRepr(v.name)} mode=${strRepr(v.mode)} encoding='UTF-8'>`;
    return String(v);
  }
  // The way print shows it
  function str(v) {
    if (typeof v === "string") return v;
    if (v instanceof PyExc) return v.msg;
    if (!QUIET && has(v, "__str__")) { const text = special(v, "__str__"); if (typeof text !== "string") throw err("TypeError", `__str__ returned non-string (type ${typeName(text)})`); return text; }
    return repr(v);
  }

  function truthy(v) {
    if (v === null || v === undefined || v === false) return false;
    if (v === true) return true;
    if (typeof v === "number") return v !== 0;
    if (typeof v === "bigint") return v !== 0n;
    if (typeof v === "string" || Array.isArray(v)) return v.length > 0;
    if (v instanceof PyFloat) return v.v !== 0;
    if (v instanceof PyTuple) return v.items.length > 0;
    if (v instanceof PyDict) return v.size > 0;
    if (v instanceof PyIter) return v.view ? v.list.length > 0 : true;
    if (v instanceof PyRange) return v.length > 0;
    if (has(v, "__bool__")) return special(v, "__bool__") === true;
    if (has(v, "__len__")) return Number(special(v, "__len__")) !== 0;
    return true;
  }

  function hashKey(v) {
    if (typeof v === "string") return "s" + v;
    if (isNum(v)) return "n" + toNum(v);
    if (v === null) return "N";
    if (v instanceof PyTuple) return "t(" + v.items.map(hashKey).join(",") + ")";
    if (v instanceof PyFunc || v instanceof PyBuiltin) return "f" + v.name;
    if (v instanceof PyInstance && has(v, "__hash__")) return "h" + String(special(v, "__hash__"));
    if (v instanceof PyInstance && !has(v, "__eq__")) return "o" + v.id;
    if (v instanceof PyClass) return "c" + v.name;
    if (v instanceof PyInstance) throw err("TypeError", `unhashable type: '${typeName(v)}'`);
    throw err("TypeError", `unhashable type: '${typeName(v)}'. A ${typeName(v)} can't be a dictionary key, because it can change. Use a string, a number, or a tuple`);
  }

  function eq(a, b) {
    if (isNum(a) && isNum(b)) return typeof a === "bigint" || typeof b === "bigint" ? !(a instanceof PyFloat) && !(b instanceof PyFloat) && BigInt(a) === BigInt(b) : toNum(a) === toNum(b);
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => eq(x, b[i]));
    if (a instanceof PyTuple && b instanceof PyTuple) return eq(a.items, b.items);
    if (a instanceof PyDict && b instanceof PyDict) return a.size === b.size && [...a.map.entries()].every(([h, [, x]]) => b.map.has(h) && eq(x, b.map.get(h)[1]));
    if (a instanceof PyRange && b instanceof PyRange) return a.length === b.length && (a.length === 0 || (a.start === b.start && a.step === b.step));
    if (a === b) return true;
    if (has(a, "__eq__")) return truthy(special(a, "__eq__", [b]));
    if (has(b, "__eq__")) return truthy(special(b, "__eq__", [a]));
    return false;
  }
  // Is a before b? Python refuses to order things of different kinds
  function less(a, b, op = "<") {
    if (isNum(a) && isNum(b)) return typeof a === "bigint" || typeof b === "bigint" ? a < b : toNum(a) < toNum(b);
    if (typeof a === "string" && typeof b === "string") return a < b;
    const xs = Array.isArray(a) && Array.isArray(b) ? [a, b] : a instanceof PyTuple && b instanceof PyTuple ? [a.items, b.items] : null;
    if (xs) {
      for (let i = 0; i < Math.min(xs[0].length, xs[1].length); i++) if (!eq(xs[0][i], xs[1][i])) return less(xs[0][i], xs[1][i], op);
      return xs[0].length < xs[1].length;
    }
    if (has(a, "__lt__")) return truthy(special(a, "__lt__", [b]));
    throw err("TypeError", `'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
  }

  // Whole-number arithmetic that stays exact past what a JS number can hold
  function whole(op, a, b) {
    if (typeof a !== "bigint" && typeof b !== "bigint") {
      a = Number(a); b = Number(b);
      const r = op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "//" ? Math.floor(a / b) : op === "%" ? ((a % b) + b) % b : Math.pow(a, b);
      if (Number.isSafeInteger(r)) return r === 0 ? 0 : r;
    }
    const x = BigInt(a), y = BigInt(b);
    let r;
    if (op === "+") r = x + y; else if (op === "-") r = x - y; else if (op === "*") r = x * y;
    else if (op === "**") { if (y > 10000n && x !== 1n && x !== 0n && x !== -1n) throw err("OverflowError", "that power is too large for the code pad"); r = x ** y; }
    else { const q = x / y, floor = (x % y !== 0n) && ((x < 0n) !== (y < 0n)) ? q - 1n : q; r = op === "//" ? floor : x - floor * y; }
    if (r > HUGE || r < -HUGE) throw err("OverflowError", "that number has more than 3,000 digits, which is too large for the code pad");
    return r >= BigInt(Number.MIN_SAFE_INTEGER) && r <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(r) : r;
  }

  function repeat(seq, n) {
    n = Math.max(0, Number(n));
    const size = (typeof seq === "string" || Array.isArray(seq) ? seq.length : seq.items.length) * n;
    if (size > TOO_BIG) throw err("MemoryError", "that would make something too large for the code pad");
    if (typeof seq === "string") return seq.repeat(n);
    const out = [], items = Array.isArray(seq) ? seq : seq.items;
    for (let i = 0; i < n; i++) out.push(...items);
    return Array.isArray(seq) ? out : new PyTuple(out);
  }
  const isSeq = (v) => typeof v === "string" || Array.isArray(v) || v instanceof PyTuple;

  const OPERATOR = { "+": "__add__", "-": "__sub__", "*": "__mul__", "/": "__truediv__" };
  function binop(op, a, b) {
    if (op in OPERATOR && has(a, OPERATOR[op])) return special(a, OPERATOR[op], [b]);
    if (isNum(a) && isNum(b)) {
      const float = a instanceof PyFloat || b instanceof PyFloat;
      if ((op === "/" || op === "//" || op === "%") && toNum(b) === 0) throw err("ZeroDivisionError", float ? (op === "/" ? "float division by zero" : op === "%" ? "float modulo by zero" : "float floor division by zero") : op === "/" ? "division by zero" : op === "%" ? "integer modulo by zero" : "integer division or modulo by zero");
      if (op === "/") return new PyFloat(toNum(a) / toNum(b));
      if (op === "**" && !float && b < 0) return new PyFloat(Math.pow(toNum(a), toNum(b)));
      if (!float) return whole(op, a, b);
      const x = toNum(a), y = toNum(b);
      return new PyFloat(op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : op === "//" ? Math.floor(x / y) : op === "%" ? x - Math.floor(x / y) * y : Math.pow(x, y));
    }
    if (op === "+") {
      if ((typeof a === "string" || Array.isArray(a)) && typeof a === typeof b && a.length + b.length > 3 * TOO_BIG) throw err("MemoryError", "that would make something too large for the code pad");
      if (typeof a === "string" && typeof b === "string") return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
      if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.items, ...b.items]);
      if (typeof a === "string" || Array.isArray(a) || a instanceof PyTuple) throw err("TypeError", `can only concatenate ${typeName(a)} (not "${typeName(b)}") to ${typeName(a)}`);
    }
    if (op === "%" && typeof a === "string") throw limit("Formatting text with %");
    if (op === "*") {
      if (isSeq(a) && isInt(b)) return repeat(a, b);
      if (isSeq(b) && isInt(a)) return repeat(b, a);
      if (isSeq(a) || isSeq(b)) throw err("TypeError", `can't multiply sequence by non-int of type '${typeName(isSeq(a) ? b : a)}'`);
    }
    throw err("TypeError", `unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);
  }

  // Everything a for loop can walk, as a JS iterator. A list is walked live, so changes made in the loop are seen
  function* each(v) {
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) yield v[i]; }
    else if (v instanceof PyRange) { for (let i = 0; i < v.length; i++) yield v.at(i); }
    else if (typeof v === "string") yield* Array.from(v);
    else if (v instanceof PyTuple) yield* v.items;
    else if (v instanceof PyDict) { const size = v.size; for (const k of v.keys()) { yield k; if (v.size !== size) throw err("RuntimeError", "dictionary changed size during iteration"); } }
    else if (v instanceof PyIter) { if (v.view) yield* v.list; else while (v.at < v.list.length) yield v.list[v.at++]; }
    else if (v instanceof PyFile) { for (let line = FILE.readline(v); line; line = FILE.readline(v)) yield line; }
    else throw err("TypeError", `'${typeName(v)}' object is not iterable`);
  }
  // The same, all at once
  function items(v) {
    if (v instanceof PyRange && v.length > TOO_BIG) throw err("MemoryError", "that range is too long to hold all at once in the code pad");
    return Array.isArray(v) ? v : [...each(v)];
  }

  const index = (i, length, what) => {
    if (!isInt(i)) throw err("TypeError", `${what} indices must be integers or slices, not ${typeName(i)}`);
    let n = Number(i);
    if (n < 0) n += length;
    if (n < 0 || n >= length) throw err("IndexError", `${what === "str" ? "string" : what} index out of range`);
    return n;
  };
  // The positions a slice picks, by Python's rules for missing and negative ends
  function span(s, length) {
    const int = (v) => { if (v === null) return null; if (!isInt(v)) throw err("TypeError", "slice indices must be integers or None"); return Number(v); };
    const step = int(s.step) ?? 1;
    if (step === 0) throw err("ValueError", "slice step cannot be zero");
    const clamp = (v, low, high) => Math.max(low, Math.min(high, v < 0 ? v + length : v));
    const lo = int(s.lo), hi = int(s.hi), out = [];
    if (step > 0) for (let i = lo === null ? 0 : clamp(lo, 0, length), end = hi === null ? length : clamp(hi, 0, length); i < end; i += step) out.push(i);
    else for (let i = lo === null ? length - 1 : clamp(lo, -1, length - 1), end = hi === null ? -1 : clamp(hi, -1, length - 1); i > end; i += step) out.push(i);
    return out;
  }
  function getItem(o, i) {
    if (i instanceof Slice) {
      if (typeof o === "string") { const chars = Array.from(o); return span(i, chars.length).map((n) => chars[n]).join(""); }
      if (Array.isArray(o)) return span(i, o.length).map((n) => o[n]);
      if (o instanceof PyTuple) return new PyTuple(span(i, o.items.length).map((n) => o.items[n]));
      if (o instanceof PyRange) { const at = span(i, o.length); return at.length ? new PyRange(o.at(at[0]), o.at(at[at.length - 1]) + Math.sign(o.step * (Number(i.step) || 1)), o.step * (Number(i.step) || 1)) : new PyRange(0, 0, 1); }
    } else {
      if (typeof o === "string") { const chars = Array.from(o); return chars[index(i, chars.length, "str")]; }
      if (Array.isArray(o)) return o[index(i, o.length, "list")];
      if (o instanceof PyTuple) return o.items[index(i, o.items.length, "tuple")];
      if (o instanceof PyRange) return o.at(index(i, o.length, "range"));
      if (o instanceof PyDict) { if (!o.has(i)) throw err("KeyError", repr(i)); return o.get(i); }
    }
    if (has(o, "__getitem__")) return special(o, "__getitem__", [i]);
    throw err("TypeError", `'${typeName(o)}' object is not subscriptable`);
  }
  function setItem(o, i, v) {
    if (Array.isArray(o)) {
      if (i instanceof Slice) {
        const at = span(i, o.length), fresh = items(v);
        if (i.step !== null && Number(i.step) !== 1) { if (at.length !== fresh.length) throw err("ValueError", "the slice and the new values have different lengths"); at.forEach((n, k) => { o[n] = fresh[k]; }); }
        else { const lo = at.length ? at[0] : Math.max(0, Math.min(o.length, i.lo === null ? 0 : Number(i.lo) < 0 ? Number(i.lo) + o.length : Number(i.lo))); o.splice(lo, at.length, ...fresh); }
      } else o[index(i, o.length, "list")] = v;
    } else if (o instanceof PyDict) o.set(i, v);
    else throw err("TypeError", `'${typeName(o)}' object does not support item assignment`);
  }

  // ---- Format codes after the colon in an f-string or format(): width, alignment, commas, decimals
  function format(v, spec) {
    if (!spec) return str(v);
    const m = /^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?(,)?(?:\.(\d+))?([bdefgsx%])?$/.exec(spec);
    if (!m) throw err("ValueError", `Invalid format specifier '${spec}'`);
    let [, fill, align, sign, zero, width, comma, prec, type] = m;
    const number = isNum(v) && typeof v !== "boolean" || (typeof v === "boolean" && type && type !== "s");
    if (!number && type && type !== "s") throw err("ValueError", `Unknown format code '${type}' for object of type '${typeName(v)}'`);
    let body, lead = "";
    if (!number) body = prec === undefined ? str(v) : str(v).slice(0, Number(prec));
    else {
      type ??= v instanceof PyFloat ? (prec === undefined ? "r" : "g") : "d";
      const x = toNum(v), neg = x < 0 || Object.is(x, -0), a = Math.abs(x);
      if ("dxb".includes(type) && v instanceof PyFloat) throw err("ValueError", `Unknown format code '${type}' for object of type 'float'`);
      if (type === "d") body = typeof v === "bigint" ? (v < 0n ? -v : v).toString() : String(a);
      else if (type === "x" || type === "b") body = (typeof v === "bigint" ? (v < 0n ? -v : v) : a).toString(type === "x" ? 16 : 2);
      else if (type === "f") body = fixed(a, Number(prec ?? 6));
      else if (type === "%") body = fixed(a * 100, Number(prec ?? 6)) + "%";
      else if (type === "e") body = a.toExponential(Number(prec ?? 6)).replace(/e([+-])(\d)$/, "e$10$2");
      else if (type === "g") body = floatText(Number(a.toPrecision(Math.max(1, Number(prec))))).replace(/\.0$/, "");
      else body = floatText(a);
      if (comma) { const [w, f] = body.split("."); body = w.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f === undefined ? "" : "." + f); }
      lead = neg ? "-" : sign === "+" ? "+" : sign === " " ? " " : "";
    }
    if (zero && !align) { fill = "0"; align = "="; }
    const pad = Math.max(0, Number(width ?? 0) - body.length - lead.length);
    fill ??= " "; align ??= number ? ">" : "<";
    if (align === "<") return lead + body + fill.repeat(pad);
    if (align === ">") return fill.repeat(pad) + lead + body;
    if (align === "=") return lead + fill.repeat(pad) + body;
    return fill.repeat(Math.floor(pad / 2)) + lead + body + fill.repeat(Math.ceil(pad / 2));
  }

  // ---- Arguments. A builtin says what it takes, and the learner gets Python's own complaint when the call doesn't fit
  function want(name, args, min, max = min) {
    if (args.length < min || args.length > max) {
      const n = min === max ? `exactly ${min === 1 ? "one" : min}` : args.length < min ? `at least ${min}` : `at most ${max}`;
      throw err("TypeError", `${name}() takes ${n} argument${(args.length < min ? min : max) === 1 ? "" : "s"} (${args.length} given)`);
    }
  }
  const noKw = (name, kw) => { const k = Object.keys(kw)[0]; if (k) throw err("TypeError", `${name}() got an unexpected keyword argument '${k}'`); };
  const needInt = (v, name) => { if (!isInt(v)) throw err("TypeError", `'${typeName(v)}' object cannot be interpreted as an integer`); return Number(v); };
  const needNum = (v, name) => { if (!isNum(v)) throw err("TypeError", `${name}() needs a number, not '${typeName(v)}'`); return toNum(v); };
  const needStr = (v, name) => { if (typeof v !== "string") throw err("TypeError", `${name}() needs a string, not '${typeName(v)}'`); return v; };
  const number = (x) => (Number.isInteger(x) && Math.abs(x) < 1e15 ? x : new PyFloat(x));

  // Sorting with Python's ordering, an optional key function, and ties left in their first order
  function* sorted(m, list, kw) {
    const key = kw.key ?? null, keys = [];
    for (const v of list) keys.push(key === null ? v : yield* m.call(key, [v], {}));
    const order = list.map((_, i) => i);
    order.sort((i, j) => (less(keys[i], keys[j]) ? -1 : less(keys[j], keys[i]) ? 1 : i - j));
    if (truthy(kw.reverse ?? false)) { order.reverse(); /* Python keeps ties in their first order even when reversed */ order.sort((i, j) => (eq(keys[i], keys[j]) ? i - j : 0)); }
    return order.map((i) => list[i]);
  }

  // ---- Methods of strings, lists, dictionaries, and tuples. Each takes the value, then the call's arguments
  const strip = (s, chars, left, right) => {
    const set = chars === undefined || chars === null ? null : new Set(chars), drop = (c) => (set ? set.has(c) : /\s/.test(c));
    let a = 0, b = s.length;
    if (left) while (a < b && drop(s[a])) a++;
    if (right) while (b > a && drop(s[b - 1])) b--;
    return s.slice(a, b);
  };
  const STR = {
    upper: (s) => s.toUpperCase(), lower: (s) => s.toLowerCase(),
    title: (s) => s.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (_, a, b) => a + b.toUpperCase()),
    capitalize: (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(),
    strip: (s, [c]) => strip(s, c, true, true), lstrip: (s, [c]) => strip(s, c, true, false), rstrip: (s, [c]) => strip(s, c, false, true),
    split(s, [sep, max]) {
      if (sep === undefined || sep === null) return s.trim() ? s.trim().split(/\s+/) : [];
      if (needStr(sep, "split") === "") throw err("ValueError", "empty separator");
      const parts = s.split(sep), n = max === undefined ? -1 : Number(max);
      return n >= 0 && parts.length > n + 1 ? [...parts.slice(0, n), parts.slice(n).join(sep)] : parts;
    },
    splitlines: (s) => (s ? s.replace(/\n$/, "").split("\n") : []),
    join(s, [list]) {
      return items(list).map((x, i) => { if (typeof x !== "string") throw err("TypeError", `sequence item ${i}: expected str instance, ${typeName(x)} found`); return x; }).join(s);
    },
    replace: (s, [a, b]) => s.split(needStr(a, "replace")).join(needStr(b, "replace")),
    find: (s, [a]) => s.indexOf(needStr(a, "find")),
    index(s, [a]) { const i = s.indexOf(needStr(a, "index")); if (i < 0) throw err("ValueError", "substring not found"); return i; },
    count: (s, [a]) => (needStr(a, "count") ? s.split(a).length - 1 : s.length + 1),
    startswith: (s, [a]) => s.startsWith(needStr(a, "startswith")), endswith: (s, [a]) => s.endsWith(needStr(a, "endswith")),
    isdigit: (s) => /^\d+$/.test(s), isalpha: (s) => /^\p{L}+$/u.test(s), isalnum: (s) => /^[\p{L}\d]+$/u.test(s), isspace: (s) => /^\s+$/.test(s),
    isupper: (s) => /[A-Z]/.test(s) && s === s.toUpperCase(), islower: (s) => /[a-z]/.test(s) && s === s.toLowerCase(),
    zfill: (s, [n]) => (s[0] === "-" || s[0] === "+" ? s[0] + s.slice(1).padStart(Number(n) - 1, "0") : s.padStart(Number(n), "0")),
    ljust: (s, [n, c]) => s.padEnd(Number(n), c ?? " "), rjust: (s, [n, c]) => s.padStart(Number(n), c ?? " "),
    center(s, [n, c]) { const pad = Math.max(0, Number(n) - s.length), left = Math.floor(pad / 2) + (pad % 2 && Number(n) % 2 ? 1 : 0); return (c ?? " ").repeat(left) + s + (c ?? " ").repeat(pad - left); },
    format(s, args, kw) {
      let next = 0;
      return s.replace(/\{\{|\}\}|\{([^{}:!]*)(?:!([rs]))?(?::([^{}]*))?\}/g, (all, name, conv, spec) => {
        if (all === "{{") return "{";
        if (all === "}}") return "}";
        let v;
        if (name === "" || /^\d+$/.test(name)) { const i = name === "" ? next++ : Number(name); if (i >= args.length) throw err("IndexError", "Replacement index " + i + " out of range for positional args tuple"); v = args[i]; }
        else { if (!(name in kw)) throw err("KeyError", strRepr(name)); v = kw[name]; }
        return format(conv === "r" ? repr(v) : v, spec ?? "");
      });
    },
  };
  const LIST = {
    append: (l, [v]) => { l.push(v); return null; },
    extend: (l, [v]) => { l.push(...items(v)); return null; },
    insert(l, [i, v]) { let n = needInt(i); if (n < 0) n = Math.max(0, n + l.length); l.splice(n, 0, v); return null; },
    pop(l, [i]) { if (!l.length) throw err("IndexError", "pop from empty list"); return l.splice(index(i ?? -1, l.length, "list"), 1)[0]; },
    remove(l, [v]) { const i = l.findIndex((x) => eq(x, v)); if (i < 0) throw err("ValueError", "list.remove(x): x not in list"); l.splice(i, 1); return null; },
    index(l, [v]) { const i = l.findIndex((x) => eq(x, v)); if (i < 0) throw err("ValueError", `${repr(v)} is not in list`); return i; },
    count: (l, [v]) => l.filter((x) => eq(x, v)).length,
    reverse: (l) => { l.reverse(); return null; },
    copy: (l) => [...l],
    clear: (l) => { l.length = 0; return null; },
    sort: Object.assign(function* (l, args, kw, m) { const done = yield* sorted(m, [...l], kw); l.splice(0, l.length, ...done); return null; }, { gen: true, kw: true }),
  };
  const DICT = {
    get: (d, [k, other]) => (d.has(k) ? d.get(k) : other ?? null),
    keys: (d) => new PyIter("dict_keys", () => d.keys(), true), values: (d) => new PyIter("dict_values", () => d.values(), true),
    items: (d) => new PyIter("dict_items", () => [...d.map.values()].map(([k, v]) => new PyTuple([k, v])), true),
    pop(d, [k, other]) { if (!d.has(k)) { if (other === undefined) throw err("KeyError", repr(k)); return other; } const v = d.get(k); d.delete(k); return v; },
    setdefault(d, [k, v]) { if (!d.has(k)) d.set(k, v ?? null); return d.get(k); },
    update(d, [other]) { if (other instanceof PyDict) for (const [k, v] of other.map.values()) d.set(k, v); return null; },
    copy(d) { const c = new PyDict(); for (const [k, v] of d.map.values()) c.set(k, v); return c; },
    clear: (d) => { d.map.clear(); return null; },
  };
  const TUPLE = { index: (t, a) => LIST.index(t.items, a), count: (t, a) => LIST.count(t.items, a) };
  // How many arguments each method takes, least and most
  const TAKES = { upper: [0, 0], lower: [0, 0], title: [0, 0], capitalize: [0, 0], strip: [0, 1], lstrip: [0, 1], rstrip: [0, 1], split: [0, 2], splitlines: [0, 0], join: [1, 1], replace: [2, 2], find: [1, 1],
    index: [1, 1], count: [1, 1], startswith: [1, 1], endswith: [1, 1], isdigit: [0, 0], isalpha: [0, 0], isalnum: [0, 0], isspace: [0, 0], isupper: [0, 0], islower: [0, 0], zfill: [1, 1], ljust: [1, 2],
    rjust: [1, 2], center: [1, 2], append: [1, 1], extend: [1, 1], insert: [2, 2], pop: [0, 2], remove: [1, 1], reverse: [0, 0], copy: [0, 0], clear: [0, 0], sort: [0, 0], get: [1, 2], keys: [0, 0], values: [0, 0],
    items: [0, 0], setdefault: [1, 2], update: [1, 1] };
  // Slips from other languages, answered with the Python word
  const NEAR = { list: { push: "append", add: "append", length: "len(the_list)", size: "len(the_list)", contains: "in", delete: "remove" }, str: { length: "len(the_text)", toUpperCase: "upper", toLowerCase: "lower", contains: "in", trim: "strip", append: "+" }, dict: { has_key: "in", add: "d[key] = value", length: "len(the_dict)" } };

  // Methods real Python has that the pad leaves out, so the learner hears "not here yet" and not "no such thing"
  const REAL = { str: "casefold encode expandtabs format_map isascii isdecimal isidentifier isnumeric isprintable istitle maketrans partition removeprefix removesuffix rfind rindex rpartition rsplit swapcase translate".split(" "),
    list: [], dict: "fromkeys popitem".split(" "), tuple: [] };
  // ---- Files. Reading moves a place marker forward; writing adds to the end, as "w" and "a" both do after opening
  const usable = (f, need) => {
    if (f.closed) throw err("ValueError", "I/O operation on closed file.");
    if (need === "read" && f.kind !== "r") throw err("io.UnsupportedOperation", "not readable");
    if (need === "write" && f.kind === "r") throw err("io.UnsupportedOperation", "not writable");
  };
  const FILE = {
    read(f, [n] = []) { usable(f, "read"); const t = f.text, end = n === undefined || n === null || Number(n) < 0 ? t.length : Math.min(t.length, f.pos + Number(n)), out = t.slice(f.pos, end); f.pos = end; return out; },
    readline(f) { usable(f, "read"); const t = f.text, i = t.indexOf("\n", f.pos), end = i < 0 ? t.length : i + 1, out = t.slice(f.pos, end); f.pos = end; return out; },
    readlines(f) { const out = []; for (let line = FILE.readline(f); line; line = FILE.readline(f)) out.push(line); return out; },
    write(f, [s]) {
      usable(f, "write");
      if (typeof s !== "string") throw err("TypeError", `write() argument must be str, not ${typeName(s)}`);
      if (f.text.length + s.length > TOO_BIG / 4) throw err("MemoryError", "that file would be too large for the code pad");
      f.m.files.set(f.name, f.text + s);
      return Array.from(s).length;
    },
    writelines(f, [list]) { for (const s of items(list)) FILE.write(f, [s]); return null; },
    close(f) { f.closed = true; return null; },
  };
  const FILE_TAKES = { read: [0, 1], readline: [0, 0], readlines: [0, 0], write: [1, 1], writelines: [1, 1], close: [0, 0] };
  function openFile(m, args, kw) {
    want("open", args, 1, 2);
    for (const k of Object.keys(kw)) if (!["mode", "encoding", "newline"].includes(k)) throw limit(`open(${k}=...)`);
    const name = args[0], mode = args[1] ?? kw.mode ?? "r";
    if (typeof name !== "string") throw err("TypeError", `expected str, bytes or os.PathLike object, not ${typeName(name)}`);
    if (typeof mode !== "string") throw err("TypeError", `open() argument 'mode' must be str, not ${typeName(mode)}`);
    if (mode.includes("b")) throw limit('Opening a file as bytes ("b")');
    if (mode.includes("+")) throw limit('Reading and writing through one open file ("+")');
    const kind = mode.replace("t", "");
    if (!["r", "w", "a", "x"].includes(kind)) throw err("ValueError", `invalid mode: '${mode}'`);
    if (/[\/\\]/.test(name)) throw limit("A folder in a file's name");
    const there = m.files.has(name);
    if (kind === "r" && !there) throw err("FileNotFoundError", `[Errno 2] No such file or directory: ${strRepr(name)}`);
    if (kind === "x" && there) throw err("FileExistsError", `[Errno 17] File exists: ${strRepr(name)}`);
    if (!there && m.files.size >= 12) throw err("MemoryError", "the code pad holds at most 12 files. Remove one with os.remove");
    if (kind === "w" || kind === "x" || !there) m.files.set(name, "");
    return new PyFile(m, name, mode, kind);
  }

  function getAttr(o, name) {
    const table = typeof o === "string" ? STR : Array.isArray(o) ? LIST : o instanceof PyDict ? DICT : o instanceof PyTuple ? TUPLE : null;
    if (table) {
      const f = Object.hasOwn(table, name) ? table[name] : null;
      if (!f && REAL[typeName(o)].includes(name)) throw limit(`${typeName(o)}.${name}()`);
      if (!f) { const hint = NEAR[typeName(o)]?.[name]; throw err("AttributeError", `'${typeName(o)}' object has no attribute '${name}'` + (hint ? `. In Python that is ${hint}` : "")); }
      const label = `${typeName(o)}.${name}`;
      const count = (args) => { if (TAKES[name]) want(label, args, ...TAKES[name]); };
      if (f.gen) return new PyBuiltin(label, (args, kw, m) => { count(args); return f(o, args, kw, m); }, { gen: true });
      return new PyBuiltin(label, (args, kw) => { if (name !== "format") noKw(name, kw); count(args); return f(o, args, kw); });
    }
    if (o instanceof PyModule || o instanceof PyObject) {
      if (o.attrs.has(name)) return o.attrs.get(name);
      throw err("AttributeError", o instanceof PyModule ? `module '${o.name}' has no attribute '${name}'` : `'${o.kind}' object has no attribute '${name}'`);
    }
    if (o instanceof PyInstance) {
      if (o.attrs.has(name)) return o.attrs.get(name);
      const v = o.cls.find(name);
      if (v !== undefined) return v instanceof PyFunc ? new PyMethod(o, v) : v;
      if (name === "__class__") return o.cls;
      if (name === "__dict__") { const d = new PyDict(); for (const [k, x] of o.attrs) d.set(k, x); return d; }
      throw err("AttributeError", `'${o.cls.name}' object has no attribute '${name}'`);
    }
    if (o instanceof PyClass) {
      const v = o.find(name);
      if (v !== undefined) return v;
      if (name === "__name__") return o.name;
      throw err("AttributeError", `type object '${o.name}' has no attribute '${name}'`);
    }
    if (o instanceof PySuper) {
      const v = o.start?.find(name);
      if (v !== undefined) return v instanceof PyFunc ? new PyMethod(o.self, v) : v;
      if (name === "__init__") return new PyBuiltin("__init__", () => null);
      throw err("AttributeError", `'super' object has no attribute '${name}'`);
    }
    if (o instanceof PyFile) {
      if (name === "name" || name === "mode" || name === "closed") return o[name];
      if (!Object.hasOwn(FILE, name)) { if (["seek", "tell", "flush", "truncate", "readable", "writable", "fileno"].includes(name)) throw limit(`file.${name}()`); throw err("AttributeError", `'_io.TextIOWrapper' object has no attribute '${name}'`); }
      return new PyBuiltin(name, (args, kw) => { noKw(name, kw); want(name, args, ...FILE_TAKES[name]); return FILE[name](o, args); });
    }
    if (name === "__name__" && (o instanceof PyFunc || o instanceof PyExcClass || (o instanceof PyBuiltin && o.isType))) return (o.isType ?? o.name).split(".").pop();
    if (o instanceof PyFloat && name === "is_integer") return new PyBuiltin(name, () => Number.isInteger(o.v));
    if (o instanceof PyExc && name === "args") return new PyTuple([o.msg]);
    throw err("AttributeError", `'${typeName(o)}' object has no attribute '${name}'`);
  }

  // ---- Built-in functions
  const TYPES = {};
  const type = (name, fn, more) => (TYPES[name] = new PyBuiltin(name, fn, { isType: name, ...more }));
  function toInt(v, base) {
    if (typeof v === "string") {
      const s = v.trim().replace(/(?<=\d)_(?=\d)/g, "");
      if (base !== undefined) { const n = parseInt(s, Number(base)); if (Number.isNaN(n) || !/^[+-]?[0-9a-zA-Z]+$/.test(s.replace(/^([+-]?)0[xXbBoO]/, "$1"))) throw err("ValueError", `invalid literal for int() with base ${base}: ${strRepr(v)}`); return n; }
      if (!/^[+-]?\d+$/.test(s)) throw err("ValueError", `invalid literal for int() with base 10: ${strRepr(v)}`);
      return s.length > 15 ? whole("+", BigInt(s), 0) : Number(s);
    }
    if (v instanceof PyFloat) { if (!Number.isFinite(v.v)) throw err(Number.isNaN(v.v) ? "ValueError" : "OverflowError", "cannot convert float " + floatText(v.v) + " to integer"); return Number.isSafeInteger(Math.trunc(v.v)) ? Math.trunc(v.v) + 0 : whole("+", BigInt(Math.trunc(v.v)), 0); }
    if (isInt(v)) return typeof v === "boolean" ? Number(v) : v;
    throw err("TypeError", `int() argument must be a string or a number, not '${typeName(v)}'`);
  }
  function toFloat(v) {
    if (typeof v === "string") {
      const s = v.trim().toLowerCase();
      if (/^[+-]?(inf|infinity)$/.test(s)) return new PyFloat(s[0] === "-" ? -Infinity : Infinity);
      if (s === "nan") return new PyFloat(NaN);
      if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s)) throw err("ValueError", `could not convert string to float: ${strRepr(v)}`);
      return new PyFloat(Number(s));
    }
    if (isNum(v)) return new PyFloat(toNum(v));
    throw err("TypeError", `float() argument must be a string or a number, not '${typeName(v)}'`);
  }
  // Python rounds a tie to the even neighbor: round(2.5) is 2
  function round(x, places) {
    if (places === undefined || places === null) {
      if (isInt(x)) return x;
      const f = Math.floor(x.v), d = x.v - f, r = d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 === 0 ? f : f + 1;
      return toInt(new PyFloat(r));
    }
    const n = needInt(places);
    if (isInt(x)) return n >= 0 ? x : whole("*", Math.round(Number(x) / 10 ** -n), 10 ** -n);
    return new PyFloat(n >= 0 ? Number((x.v < 0 ? "-" : "") + fixed(Math.abs(x.v), Math.min(n, 60))) : Math.round(x.v / 10 ** -n) * 10 ** -n);
  }
  // min and max, with an optional key function. Of equal items the first wins, as in Python
  function* best(m, name, args, kw, pick) {
    const list = args.length === 1 ? items(args[0]) : args;
    if (!list.length) { if ("default" in kw) return kw.default; throw err("ValueError", `${name}() iterable argument is empty`); }
    const key = kw.key ?? null, keys = [];
    for (const v of list) keys.push(key === null ? v : yield* m.call(key, [v], {}));
    let at = 0;
    for (let i = 1; i < list.length; i++) if (pick(keys[i], keys[at])) at = i;
    return list[at];
  }

  const BUILTINS = {
    print(args, kw, m) {
      const sep = kw.sep ?? " ", end = kw.end ?? "\n";
      if ("file" in kw) throw limit("print(file=...)");
      for (const k of Object.keys(kw)) if (k !== "sep" && k !== "end" && k !== "flush") throw err("TypeError", `'${k}' is an invalid keyword argument for print()`);
      m.host.out(args.map(str).join(sep === null ? " " : needStr(sep, "print")) + (end === null ? "\n" : needStr(end, "print")));
      return null;
    },
    input: Object.assign(function* (args, kw, m) {
      want("input", args, 0, 1);
      const prompt = args.length ? str(args[0]) : "";
      m.host.out(prompt);
      const text = yield { state: "input", prompt };
      if (typeof text !== "string") throw err("EOFError", "the program asked for typing, but there was nothing left to type");
      return text;
    }, { gen: true }),
    len(args) {
      want("len", args, 1);
      const v = args[0];
      if (typeof v === "string") return Array.from(v).length;
      if (Array.isArray(v) || v instanceof PyRange) return v.length;
      if (v instanceof PyTuple) return v.items.length;
      if (v instanceof PyDict) return v.size;
      if (v instanceof PyIter && v.view) return v.list.length;
      if (has(v, "__len__")) return special(v, "__len__");
      throw err("TypeError", `object of type '${typeName(v)}' has no len()`);
    },
    range(args) {
      want("range", args, 1, 3);
      const [a, b, c] = args.map((v) => needInt(v));
      if (c === 0) throw err("ValueError", "range() arg 3 must not be zero");
      return args.length === 1 ? new PyRange(0, a, 1) : new PyRange(a, b, c ?? 1);
    },
    abs(args) { want("abs", args, 1); const v = args[0]; if (!isNum(v)) throw err("TypeError", `bad operand type for abs(): '${typeName(v)}'`); return v instanceof PyFloat ? new PyFloat(Math.abs(v.v)) : typeof v === "bigint" ? (v < 0n ? -v : v) : Math.abs(Number(v)); },
    min: Object.assign(function* (args, kw, m) { return yield* best(m, "min", args, kw, (a, b) => less(a, b)); }, { gen: true }),
    max: Object.assign(function* (args, kw, m) { return yield* best(m, "max", args, kw, (a, b) => less(b, a, ">")); }, { gen: true }),
    sum(args) {
      want("sum", args, 1, 2);
      let total = args[1] ?? 0;
      if (args[0] instanceof PyRange && args[0].length > 3e7) throw err("MemoryError", "that range is too long for the code pad to add up");
      for (const b of each(args[0])) { if (!isNum(b)) throw err("TypeError", `unsupported operand type(s) for +: '${typeName(total)}' and '${typeName(b)}'`); total = binop("+", total, b); }
      return total;
    },
    round(args) { want("round", args, 1, 2); if (!isNum(args[0])) throw err("TypeError", `type ${typeName(args[0])} doesn't define __round__ method`); return round(args[0], args[1]); },
    sorted: Object.assign(function* (args, kw, m) { want("sorted", args, 1); return yield* sorted(m, [...items(args[0])], kw); }, { gen: true }),
    reversed(args) { want("reversed", args, 1); if (args[0] instanceof PyDict || args[0] instanceof PyIter) return new PyIter("reversed", [...items(args[0])].reverse()); if (!isSeq(args[0]) && !(args[0] instanceof PyRange)) throw err("TypeError", `'${typeName(args[0])}' object is not reversible`); return new PyIter("reversed", [...items(args[0])].reverse()); },
    enumerate(args, kw) { want("enumerate", args, 1, 2); const start = Number(args[1] ?? kw.start ?? 0); return new PyIter("enumerate", items(args[0]).map((v, i) => new PyTuple([i + start, v]))); },
    zip(args) { const lists = args.map(items), n = lists.length ? Math.min(...lists.map((l) => l.length)) : 0; return new PyIter("zip", Array.from({ length: n }, (_, i) => new PyTuple(lists.map((l) => l[i])))); },
    map: Object.assign(function* (args, kw, m) { want("map", args, 2); const out = []; for (const v of items(args[1])) out.push(yield* m.call(args[0], [v], {})); return new PyIter("map", out); }, { gen: true }),
    filter: Object.assign(function* (args, kw, m) { want("filter", args, 2); const out = []; for (const v of items(args[1])) if (truthy(args[0] === null ? v : yield* m.call(args[0], [v], {}))) out.push(v); return new PyIter("filter", out); }, { gen: true }),
    any(args) { want("any", args, 1); return items(args[0]).some(truthy); },
    all(args) { want("all", args, 1); return items(args[0]).every(truthy); },
    chr(args) { want("chr", args, 1); return String.fromCodePoint(needInt(args[0])); },
    ord(args) { want("ord", args, 1); const s = needStr(args[0], "ord"); if (Array.from(s).length !== 1) throw err("TypeError", `ord() expected a character, but string of length ${s.length} found`); return s.codePointAt(0); },
    divmod(args) { want("divmod", args, 2); return new PyTuple([binop("//", args[0], args[1]), binop("%", args[0], args[1])]); },
    pow(args) { want("pow", args, 2); return binop("**", args[0], args[1]); },
    repr(args) { want("repr", args, 1); return repr(args[0]); },
    format(args) { want("format", args, 1, 2); return format(args[0], args[1] ?? ""); },
    isinstance(args) {
      want("isinstance", args, 2);
      const kinds = args[1] instanceof PyTuple ? args[1].items : [args[1]], name = typeName(args[0]);
      return kinds.some((k) => { if (k instanceof PyClass) return args[0] instanceof PyInstance && args[0].cls.isA(k); if (k instanceof PyExcClass) return args[0] instanceof PyExc && isKind(name, k.name); if (!(k instanceof PyBuiltin) || !k.isType) throw err("TypeError", "isinstance() arg 2 must be a type, such as int or str"); return k.isType === name || (k.isType === "int" && name === "bool"); });
    },
    type(args) { want("type", args, 1); const name = typeName(args[0]); if (args[0] instanceof PyInstance) return args[0].cls; return args[0] instanceof PyExc ? new PyExcClass(name) : TYPES[name] ?? type(name, () => { throw err("TypeError", `cannot create '${name}' instances`); }); },
    callable(args) { want("callable", args, 1); return args[0] instanceof PyFunc || args[0] instanceof PyBuiltin || args[0] instanceof PyExcClass || args[0] instanceof PyClass || args[0] instanceof PyMethod; },
    open: (args, kw, m) => openFile(m, args, kw),
    // super() inside a method: the same object, with names looked up from the parent class on
    super(args, kw, m) {
      if (args.length) throw limit("super() with something in its brackets");
      const top = m.stack[m.stack.length - 1], f = top?.scope.fn, self = f?.params.length ? top.scope.vars.get(f.params[0].name) : undefined;
      if (!f?.owner || !(self instanceof PyInstance)) throw err("RuntimeError", "super(): no arguments");
      return new PySuper(self, f.owner.base);
    },
    hasattr(args) { want("hasattr", args, 2); try { getAttr(args[0], needStr(args[1], "hasattr")); return true; } catch (e) { if (e instanceof PyError && e.type === "AttributeError") return false; throw e; } },
    getattr(args) { want("getattr", args, 2, 3); try { return getAttr(args[0], needStr(args[1], "getattr")); } catch (e) { if (e instanceof PyError && e.type === "AttributeError" && args.length === 3) return args[2]; throw e; } },
    setattr(args, kw, m) { want("setattr", args, 3); m.setAttr(args[0], needStr(args[1], "setattr"), args[2]); return null; },
    exit() { throw err("SystemExit", ""); },
    ...Object.fromEntries("set frozenset eval exec iter next object bytes bytearray complex vars dir help id hash slice globals locals compile memoryview bin hex oct ascii breakpoint classmethod staticmethod property".split(" ").map((name) => [name, () => { throw limit(`${name}()`); }])),
    quit() { throw err("SystemExit", ""); },
  };
  type("int", (args) => { want("int", args, 0, 2); return args.length ? toInt(args[0], args[1]) : 0; });
  type("float", (args) => { want("float", args, 0, 1); return args.length ? toFloat(args[0]) : new PyFloat(0); });
  type("str", (args) => { want("str", args, 0, 1); return args.length ? str(args[0]) : ""; });
  type("bool", (args) => { want("bool", args, 0, 1); return args.length ? truthy(args[0]) : false; });
  type("list", (args) => { want("list", args, 0, 1); return args.length ? [...items(args[0])] : []; });
  type("tuple", (args) => { want("tuple", args, 0, 1); return new PyTuple(args.length ? [...items(args[0])] : []); });
  type("dict", (args, kw) => {
    want("dict", args, 0, 1);
    const d = new PyDict();
    if (args[0] instanceof PyDict) for (const [k, v] of args[0].map.values()) d.set(k, v);
    else if (args.length) for (const pair of items(args[0])) { const p = items(pair); if (p.length !== 2) throw err("ValueError", "dict() needs pairs: a key and a value"); d.set(p[0], p[1]); }
    for (const [k, v] of Object.entries(kw)) d.set(k, v);
    return d;
  }, { kw: true });
  type("range", BUILTINS.range);
  delete BUILTINS.range;

  // ---- Modules. Each is a function from the machine to the module's names; turtle.js adds its own
  const fn = (name, f, more) => new PyBuiltin(name, f, more);
  // A small seeded generator, so a lesson's check can replay the same "random" numbers
  function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const STDLIB = "sys re datetime collections itertools functools string statistics pathlib csv decimal fractions copy typing tkinter pygame unittest pytest".split(" ");
  const MODULES = {
    random(m) {
      const between = (a, b) => a + Math.floor(m.random() * (b - a));
      const seq = (v) => { if (!isSeq(v) && !(v instanceof PyRange)) throw err("TypeError", `random needs a list or a string to pick from, not '${typeName(v)}'`); return items(v); };
      return {
        random: fn("random", (a) => { want("random", a, 0); return new PyFloat(m.random()); }),
        randint: fn("randint", (a) => { want("randint", a, 2); const lo = needInt(a[0]), hi = needInt(a[1]); if (hi < lo) throw err("ValueError", `empty range for randint(${lo}, ${hi}). The smaller number goes first`); return between(lo, hi + 1); }),
        randrange: fn("randrange", (a) => { want("randrange", a, 1, 3); const r = TYPES.range.fn(a); if (!r.length) throw err("ValueError", "empty range for randrange()"); return r.at(between(0, r.length)); }),
        choice: fn("choice", (a) => { want("choice", a, 1); const l = seq(a[0]); if (!l.length) throw err("IndexError", "Cannot choose from an empty sequence"); return l[between(0, l.length)]; }),
        shuffle: fn("shuffle", (a) => { want("shuffle", a, 1); const l = a[0]; if (!Array.isArray(l)) throw err("TypeError", "shuffle() needs a list"); for (let i = l.length - 1; i > 0; i--) { const j = between(0, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return null; }),
        sample: fn("sample", (a) => { want("sample", a, 2); const l = [...seq(a[0])], k = needInt(a[1]); if (k > l.length || k < 0) throw err("ValueError", "Sample larger than population or is negative"); const out = []; for (let i = 0; i < k; i++) out.push(l.splice(between(0, l.length), 1)[0]); return out; }),
        uniform: fn("uniform", (a) => { want("uniform", a, 2); const lo = needNum(a[0], "uniform"), hi = needNum(a[1], "uniform"); return new PyFloat(lo + (hi - lo) * m.random()); }),
        seed: fn("seed", (a) => { m.random = mulberry(a.length && isInt(a[0]) ? Number(a[0]) : m.host.now()); return null; }),
      };
    },
    math() {
      const one = (name, f, int) => fn(name, (a) => { want(name, a, 1); const r = f(needNum(a[0], name)); if (Number.isNaN(r)) throw err("ValueError", "math domain error"); return int ? toInt(new PyFloat(r)) : new PyFloat(r); });
      return {
        pi: new PyFloat(Math.PI), e: new PyFloat(Math.E), inf: new PyFloat(Infinity), tau: new PyFloat(2 * Math.PI),
        sqrt: one("sqrt", Math.sqrt), floor: one("floor", Math.floor, true), ceil: one("ceil", Math.ceil, true), trunc: one("trunc", Math.trunc, true),
        sin: one("sin", Math.sin), cos: one("cos", Math.cos), tan: one("tan", Math.tan), asin: one("asin", Math.asin), acos: one("acos", Math.acos), atan: one("atan", Math.atan),
        fabs: one("fabs", Math.abs), exp: one("exp", Math.exp), log2: one("log2", Math.log2), log10: one("log10", Math.log10),
        radians: one("radians", (x) => (x * Math.PI) / 180), degrees: one("degrees", (x) => (x * 180) / Math.PI),
        log: fn("log", (a) => { want("log", a, 1, 2); const x = needNum(a[0], "log"); if (x <= 0) throw err("ValueError", "math domain error"); return new PyFloat(a.length === 2 ? Math.log(x) / Math.log(needNum(a[1], "log")) : Math.log(x)); }),
        atan2: fn("atan2", (a) => { want("atan2", a, 2); return new PyFloat(Math.atan2(needNum(a[0], "atan2"), needNum(a[1], "atan2"))); }),
        hypot: fn("hypot", (a) => new PyFloat(Math.hypot(...a.map((v) => needNum(v, "hypot"))))),
        pow: fn("pow", (a) => { want("pow", a, 2); return new PyFloat(Math.pow(needNum(a[0], "pow"), needNum(a[1], "pow"))); }),
        dist: fn("dist", (a) => { want("dist", a, 2); const p = items(a[0]), q = items(a[1]); return new PyFloat(Math.hypot(...p.map((v, i) => toNum(v) - toNum(q[i])))); }),
        gcd: fn("gcd", (a) => { want("gcd", a, 2); let x = Math.abs(needInt(a[0])), y = Math.abs(needInt(a[1])); while (y) [x, y] = [y, x % y]; return x; }),
        factorial: fn("factorial", (a) => { want("factorial", a, 1); const n = needInt(a[0]); if (n < 0) throw err("ValueError", "factorial() not defined for negative values"); if (n > 2000) throw err("OverflowError", "that factorial is too large for the code pad"); let r = 1; for (let i = 2; i <= n; i++) r = whole("*", r, i); return r; }),
        isclose: fn("isclose", (a) => { want("isclose", a, 2); const x = needNum(a[0], "isclose"), y = needNum(a[1], "isclose"); return Math.abs(x - y) <= 1e-9 * Math.max(Math.abs(x), Math.abs(y)); }),
      };
    },
    // The pad's own small store of files, by the names real Python uses for a folder on a disk
    os(m) {
      const name = (a, f) => { want(f, a, 1); return needStr(a[0], f); };
      return {
        listdir: fn("listdir", (a) => { want("listdir", a, 0, 1); return [...m.files.keys()].sort(); }),
        remove: fn("remove", (a) => { const n = name(a, "remove"); if (!m.files.delete(n)) throw err("FileNotFoundError", `[Errno 2] No such file or directory: ${strRepr(n)}`); return null; }),
        path: new PyModule("os.path", new Map([["exists", fn("exists", (a) => m.files.has(name(a, "exists")))]])),
      };
    },
    // JSON: lists, dictionaries, text, numbers, True, False, and None as text, written the way Python's json writes it
    json() {
      const text = (s) => '"' + s.replace(/["\\\u0000-\u001f\u0080-\uffff]/g, (c) => ({ '"': '\\"', "\\": "\\\\", "\n": "\\n", "\t": "\\t", "\r": "\\r", "\b": "\\b", "\f": "\\f" })[c] ?? "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")) + '"';
      const number = (v) => (v instanceof PyFloat ? (Number.isFinite(v.v) ? floatText(v.v) : Number.isNaN(v.v) ? "NaN" : v.v > 0 ? "Infinity" : "-Infinity") : String(v));
      function dump(v, indent, depth) {
        if (v === null) return "null";
        if (typeof v === "boolean") return v ? "true" : "false";
        if (isNum(v)) return number(v);
        if (typeof v === "string") return text(v);
        const open = indent === null ? "" : "\n" + " ".repeat(indent * (depth + 1)), close = indent === null ? "" : "\n" + " ".repeat(indent * depth), sep = indent === null ? ", " : ",";
        if (Array.isArray(v) || v instanceof PyTuple) { const xs = Array.isArray(v) ? v : v.items; return xs.length ? "[" + xs.map((x) => open + dump(x, indent, depth + 1)).join(sep) + close + "]" : "[]"; }
        if (v instanceof PyDict) {
          const key = (k) => { if (typeof k === "string") return text(k); if (k === null || typeof k === "boolean" || isNum(k)) return '"' + dump(k, null, 0) + '"'; throw err("TypeError", `keys must be str, int, float, bool or None, not ${typeName(k)}`); };
          return v.size ? "{" + [...v.map.values()].map(([k, x]) => open + key(k) + ": " + dump(x, indent, depth + 1)).join(sep) + close + "}" : "{}";
        }
        throw err("TypeError", `Object of type ${typeName(v)} is not JSON serializable`);
      }
      function load(s) {
        let i = 0;
        const bad = (what = "Expecting value") => { const before = s.slice(0, i).split("\n"); return err("json.decoder.JSONDecodeError", `${what}: line ${before.length} column ${before[before.length - 1].length + 1} (char ${i})`); };
        const space = () => { while (/[ \t\n\r]/.test(s[i] ?? "")) i++; };
        function value() {
          space();
          const c = s[i];
          if (c === "{") {
            const d = new PyDict(); i++; space();
            if (s[i] === "}") { i++; return d; }
            for (;;) {
              space();
              if (s[i] !== '"') throw bad("Expecting property name enclosed in double quotes");
              const k = value(); space();
              if (s[i] !== ":") throw bad("Expecting ':' delimiter");
              i++; d.set(k, value()); space();
              if (s[i] === "}") { i++; return d; }
              if (s[i] !== ",") throw bad("Expecting ',' delimiter");
              i++;
            }
          }
          if (c === "[") {
            const out = []; i++; space();
            if (s[i] === "]") { i++; return out; }
            for (;;) { out.push(value()); space(); if (s[i] === "]") { i++; return out; } if (s[i] !== ",") throw bad("Expecting ',' delimiter"); i++; }
          }
          if (c === '"') {
            const end = /^"((?:[^"\\\u0000-\u001f]|\\["\\\/bfnrt]|\\u[0-9a-fA-F]{4})*)"/.exec(s.slice(i));
            if (!end) throw bad("Unterminated string starting at");
            i += end[0].length;
            return end[1].replace(/\\(u[0-9a-fA-F]{4}|.)/g, (_, e) => (e.length > 1 ? String.fromCharCode(parseInt(e.slice(1), 16)) : { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f" }[e] ?? e));
          }
          for (const [word, v] of [["true", true], ["false", false], ["null", null]]) if (s.startsWith(word, i)) { i += word.length; return v; }
          const n = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i));
          if (!n) throw bad();
          i += n[0].length;
          return n[2] || n[3] ? new PyFloat(Number(n[0])) : toInt(n[0]);
        }
        const v = value(); space();
        if (i < s.length) throw bad("Extra data");
        return v;
      }
      const indent = (kw, name) => { for (const k of Object.keys(kw)) if (k !== "indent") throw limit(`json.${name}(${k}=...)`); return kw.indent === undefined || kw.indent === null ? null : needInt(kw.indent); };
      return {
        dumps: fn("dumps", (a, kw) => { want("dumps", a, 1); return dump(a[0], indent(kw, "dumps"), 0); }),
        loads: fn("loads", (a) => { want("loads", a, 1); if (typeof a[0] !== "string") throw err("TypeError", `the JSON object must be str, bytes or bytearray, not ${typeName(a[0])}`); return load(a[0]); }),
        dump: fn("dump", (a, kw) => { want("dump", a, 2); if (!(a[1] instanceof PyFile)) throw err("TypeError", "json.dump() needs an open file as its second argument"); FILE.write(a[1], [dump(a[0], indent(kw, "dump"), 0)]); return null; }),
        load: fn("load", (a) => { want("load", a, 1); if (!(a[0] instanceof PyFile)) throw err("TypeError", "json.load() needs an open file. For text, use json.loads()"); return load(FILE.read(a[0])); }),
        JSONDecodeError: new PyExcClass("json.decoder.JSONDecodeError"),
      };
    },
    time(m) {
      return {
        time: fn("time", () => new PyFloat(m.host.now() / 1000)),
        sleep: fn("sleep", function* (a) { want("sleep", a, 1); const s = needNum(a[0], "sleep"); if (s < 0) throw err("ValueError", "sleep length must be non-negative"); m.slept += s; yield { state: "sleep", ms: s * 1000 }; return null; }, { gen: true }),
      };
    },
  };

  // ---- The machine. Where names live, then how each kind of statement and expression runs
  class Scope {
    constructor(fn, outer) { this.vars = new Map(); this.fn = fn; this.outer = outer; }
  }
  const BREAK = { signal: "break" }, CONTINUE = { signal: "continue" };
  const LINE = { state: "line" }, DONE = { state: "done" };

  class Machine {
    // host: out(text) takes what the program prints; now() is the clock in milliseconds; seed fixes the random numbers
    constructor(tree, host = {}) {
      this.tree = tree;
      this.host = { out() {}, now: () => Date.now(), ...host };
      this.random = host.seed === undefined ? Math.random : mulberry(host.seed);
      this.globals = new Scope(null, null);
      this.scope = this.globals;
      this.builtins = new Map(Object.entries(BUILTINS).map(([name, f]) => [name, f.gen ? fn(name, f, { gen: true }) : fn(name, f)]));
      for (const [name, t] of Object.entries(TYPES)) if (["int", "float", "str", "bool", "list", "tuple", "dict", "range"].includes(name)) this.builtins.set(name, t);
      for (const name of EXCEPTIONS) this.builtins.set(name, new PyExcClass(name));
      this.modules = new Map();
      // The pad's files: name to text. A lesson can start the program with some already there
      this.files = new Map(Object.entries(host.files ?? {}));
      this.line = 0; this.steps = 0; this.maxSteps = Infinity; this.slept = 0;
      this.stack = []; this.handling = [];
      this.gen = this.program();
    }

    *program() { yield* this.block(this.tree, this.globals); }

    // Run until the next pause: a new line, a wait for typing, a sleep, the end, or an error. `sent` answers a wait for typing
    advance(sent) {
      ACTIVE = this;
      try {
        const r = this.gen.next(sent);
        return r.done ? DONE : r.value === 0 ? LINE : r.value;
      } catch (e) {
        if (!(e instanceof PyError)) throw e;
        this.gen = (function* () {})();
        if (e.type === "SystemExit") return DONE;
        e.line ??= this.line;
        return { state: "error", error: e };
      }
    }
    // Start a call from outside the program: a key press or a timer the program asked for
    spawn(f, args = []) { const m = this; this.stack = []; this.scope = this.globals; this.gen = (function* () { yield* m.call(f, args, {}); })(); }

    fail(type, message) { const e = new PyError(type, message, this.line); return e; }

    // Run one of the program's functions to its end from inside a single step: how print reaches a class's __str__
    sync(f, args) {
      const line = this.line, scope = this.scope, g = this.call(f, args, {});
      try {
        for (;;) { const r = g.next(); if (r.done) return r.value; if (r.value !== 0) throw this.fail("RuntimeError", "a method that Python calls for you, such as __str__, can't wait for typing or sleep in the code pad"); }
      } finally { this.line = line; this.scope = scope; }
    }

    lookup(name, sc) {
      for (let s = sc; s; s = s.outer) {
        if (s.vars.has(name)) return s.vars.get(name);
        if (s === sc && s.fn && s.fn.node.locals.has(name) && !s.fn.node.globals.has(name) && !s.fn.node.nonlocals.has(name)) throw this.fail("UnboundLocalError", `cannot access local variable '${name}' where it is not associated with a value. This function stores into ${name}, so Python treats it as the function's own. Pass it in as a parameter, or return the new value`);
      }
      if (this.globals.vars.has(name)) return this.globals.vars.get(name);
      if (this.builtins.has(name)) return this.builtins.get(name);
      // A program run directly is named "__main__", here as on a computer, so the usual guard around main() works
      if (name === "__name__") return "__main__";
      throw this.fail("NameError", `name '${name}' is not defined`);
    }
    store(name, value, sc) {
      if (sc.fn && sc.fn.node.globals.has(name)) return void this.globals.vars.set(name, value);
      if (sc.fn && sc.fn.node.nonlocals.has(name)) { for (let s = sc.outer; s; s = s.outer) if (s.vars.has(name)) return void s.vars.set(name, value); throw this.fail("SyntaxError", `no binding for nonlocal '${name}' found`); }
      sc.vars.set(name, value);
    }

    *block(body, sc) {
      for (const s of body) { const r = yield* this.stmt(s, sc); if (r) return r; }
    }

    *stmt(s, sc) {
      this.line = s.line; this.scope = sc;
      if (++this.steps > this.maxSteps) { const e = this.fail("StepLimit", "the program ran for a very long time without finishing. Look for a loop whose condition never becomes False"); e.fatal = true; throw e; }
      yield 0;
      switch (s.t) {
        case "Expr": yield* this.ev(s.e, sc); return;
        case "Assign": { const v = yield* this.ev(s.value, sc); for (const t of s.targets) yield* this.assign(t, v, sc); return; }
        case "Aug": {
          const t = s.target;
          if (t.t === "Name") { const old = this.lookup(t.id, sc), v = yield* this.ev(s.value, sc); if (Array.isArray(old) && s.op === "+") old.push(...items(v)); else this.store(t.id, binop(s.op, old, v), sc); return; }
          const o = yield* this.ev(t.o, sc);
          if (t.t === "Sub") { const i = yield* this.key(t.i, sc), v = yield* this.ev(s.value, sc); setItem(o, i, binop(s.op, getItem(o, i), v)); return; }
          const old = getAttr(o, t.name), v = yield* this.ev(s.value, sc);
          if (Array.isArray(old) && s.op === "+") old.push(...items(v)); else this.setAttr(o, t.name, binop(s.op, old, v));
          return;
        }
        case "If": {
          for (const [cond, body] of s.tests) if (truthy(yield* this.ev(cond, sc))) return yield* this.block(body, sc);
          if (s.orelse) return yield* this.block(s.orelse, sc);
          return;
        }
        case "While": {
          while (truthy(yield* this.ev(s.cond, sc))) {
            const r = yield* this.block(s.body, sc);
            if (r === BREAK) return;
            if (r && r !== CONTINUE) return r;
            // The condition is asked again on the while line, so stepping shows the loop going back up
            this.line = s.line; this.scope = sc;
            if (++this.steps > this.maxSteps) { const e = this.fail("StepLimit", "the program ran for a very long time without finishing. Look for a loop whose condition never becomes False"); e.fatal = true; throw e; }
            yield 0;
          }
          if (s.orelse) return yield* this.block(s.orelse, sc);
          return;
        }
        case "For": {
          const source = yield* this.ev(s.iter, sc);
          let first = true;
          for (const v of each(source)) {
            if (!first) { this.line = s.line; this.scope = sc; this.steps++; yield 0; }
            first = false;
            yield* this.assign(s.target, v, sc);
            const r = yield* this.block(s.body, sc);
            if (r === BREAK) return;
            if (r && r !== CONTINUE) return r;
          }
          if (s.orelse) return yield* this.block(s.orelse, sc);
          return;
        }
        case "Def": {
          const defaults = [];
          for (const p of s.params) defaults.push(p.def ? yield* this.ev(p.def, sc) : undefined);
          this.prepare(s);
          // A method is named Class.method, as in Python's messages, and sees the names around the class, not the class's own
          const inside = sc.cls ? (sc.outer.fn || sc.outer.comp ? sc.outer : null) : sc.fn ? sc : null;
          this.store(s.name, new PyFunc(sc.cls ? `${sc.cls}.${s.name}` : s.name, s.params, defaults, s.body, inside, s), sc);
          return;
        }
        case "Class": {
          let base = null;
          if (s.base && !(s.base.t === "Name" && s.base.id === "object")) {
            base = yield* this.ev(s.base, sc);
            if (base instanceof PyExcClass) {
              // An error of the program's own: a new name that except can catch, and nothing more
              if (s.body.some((x) => x.t !== "Pass" && !(x.t === "Expr" && x.e.t === "Str"))) throw limit("An error class with methods of its own");
              PARENT[s.name] = base.name;
              this.store(s.name, new PyExcClass(s.name), sc);
              return;
            }
            if (base instanceof PyBuiltin && base.isType) throw limit(`A class built on ${base.isType}`);
            if (!(base instanceof PyClass)) throw this.fail("TypeError", "what goes in a class's brackets must be another class");
          }
          const body = new Scope(null, sc);
          body.cls = s.name;
          yield* this.block(s.body, body);
          const cls = new PyClass(s.name, base, body.vars);
          for (const v of body.vars.values()) if (v instanceof PyFunc) v.owner ??= cls;
          this.store(s.name, cls, sc);
          return;
        }
        case "With": {
          // Whatever happens inside, every file opened on the with line is closed on the way out
          const opened = [];
          try {
            for (const item of s.items) {
              const v = yield* this.ev(item.ctx, sc);
              if (has(v, "__enter__")) throw limit("with on a class of your own");
              if (!(v instanceof PyFile)) throw this.fail("TypeError", `'${typeName(v)}' object does not support the context manager protocol`);
              opened.push(v);
              if (item.target) yield* this.assign(item.target, v, sc);
            }
            return yield* this.block(s.body, sc);
          } finally { for (const f of opened) f.closed = true; }
        }
        case "Return": return { ret: s.e ? yield* this.ev(s.e, sc) : null };
        case "Break": return BREAK;
        case "Continue": return CONTINUE;
        case "Pass": case "Global": case "Nonlocal": return;
        case "Import": this.store(s.as, this.module(s.name), sc); return;
        case "From": {
          const mod = this.module(s.module);
          for (const [name, as] of s.names ?? [...mod.attrs.keys()].map((k) => [k, k])) {
            if (!mod.attrs.has(name)) throw this.fail("ImportError", `cannot import name '${name}' from '${s.module}'`);
            this.store(as, mod.attrs.get(name), sc);
          }
          return;
        }
        case "Assert": {
          if (truthy(yield* this.ev(s.test, sc))) return;
          throw this.fail("AssertionError", s.msg ? str(yield* this.ev(s.msg, sc)) : "");
        }
        case "Raise": {
          if (!s.e) { const now = this.handling[this.handling.length - 1]; if (!now) throw this.fail("RuntimeError", "No active exception to reraise"); throw now; }
          const v = yield* this.ev(s.e, sc);
          if (v instanceof PyExcClass) throw this.fail(v.name, "");
          if (v instanceof PyExc) throw this.fail(v.type, v.msg);
          throw this.fail("TypeError", "exceptions must derive from BaseException. Write, for example, raise ValueError(\"what went wrong\")");
        }
        case "Del": {
          const t = s.target;
          if (t.t === "Name") { this.lookup(t.id, sc); (sc.vars.has(t.id) ? sc : this.globals).vars.delete(t.id); return; }
          if (t.t !== "Sub") throw this.fail("SyntaxError", "del works on a name or on an item, like del scores[0]");
          const o = yield* this.ev(t.o, sc), i = yield* this.key(t.i, sc);
          if (Array.isArray(o)) { if (i instanceof Slice) { const at = span(i, o.length).sort((a, b) => b - a); at.forEach((n) => o.splice(n, 1)); } else o.splice(index(i, o.length, "list"), 1); }
          else if (o instanceof PyDict) { if (!o.delete(i)) throw this.fail("KeyError", repr(i)); }
          else throw this.fail("TypeError", `'${typeName(o)}' object doesn't support item deletion`);
          return;
        }
        case "Try": return yield* this.attempt(s, sc);
      }
      throw new Error("unknown statement " + s.t);
    }

    *attempt(s, sc) {
      let result;
      try {
        try {
          result = yield* this.block(s.body, sc);
          if (!result && s.orelse) result = yield* this.block(s.orelse, sc);
        } catch (e) {
          if (!(e instanceof PyError) || e.fatal || e.type === "SystemExit") throw e;
          e.line ??= this.line;
          let handler = null;
          for (const h of s.handlers) {
            if (!h.type) { handler = h; break; }
            const want = yield* this.ev(h.type, sc), kinds = want instanceof PyTuple ? want.items : [want];
            if (kinds.some((k) => !(k instanceof PyExcClass))) throw this.fail("TypeError", "after except comes an error's name, such as ValueError");
            if (kinds.some((k) => isKind(e.type, k.name))) { handler = h; break; }
          }
          if (!handler) throw e;
          if (handler.name) this.store(handler.name, new PyExc(e.type, e.message), sc);
          this.handling.push(e);
          try { result = yield* this.block(handler.body, sc); } finally { this.handling.pop(); }
        }
      } finally {
        // A finally block that returns replaces what came before, as in Python
        if (s.final) { const r = yield* this.block(s.final, sc); if (r) result = r; }
      }
      return result;
    }

    // Work out once which names a function owns
    prepare(node) {
      if (node.locals) return;
      node.globals = declared(node.body, "Global");
      node.nonlocals = declared(node.body, "Nonlocal");
      node.locals = locals(node.body);
      for (const p of node.params) node.locals.add(p.name);
    }

    module(name) {
      if (this.modules.has(name)) return this.modules.get(name);
      const make = MODULES[name];
      if (!make && STDLIB.includes(name)) throw limit(`The ${name} module`);
      if (!make) throw this.fail("ModuleNotFoundError", `No module named '${name}'. The code pad has ${Object.keys(MODULES).sort().join(", ")}`);
      const mod = new PyModule(name, new Map(Object.entries(make(this))));
      this.modules.set(name, mod);
      return mod;
    }

    *assign(t, v, sc) {
      if (t.t === "Name") return void this.store(t.id, v, sc);
      if (t.t === "Sub") { const o = yield* this.ev(t.o, sc), i = yield* this.key(t.i, sc); return void setItem(o, i, v); }
      if (t.t === "Attr") return void this.setAttr(yield* this.ev(t.o, sc), t.name, v);
      // a, b = ...  takes one value for each name
      if (!(isSeq(v) || v instanceof PyRange || v instanceof PyDict || v instanceof PyIter)) throw this.fail("TypeError", `cannot unpack non-iterable ${typeName(v)} object`);
      const values = items(v);
      if (values.length !== t.items.length) throw this.fail("ValueError", values.length > t.items.length ? `too many values to unpack (expected ${t.items.length})` : `not enough values to unpack (expected ${t.items.length}, got ${values.length})`);
      for (let i = 0; i < values.length; i++) yield* this.assign(t.items[i], values[i], sc);
    }
    setAttr(o, name, v) {
      if (o instanceof PyObject || o instanceof PyInstance) return void o.attrs.set(name, v);
      if (o instanceof PyClass) { if (v instanceof PyFunc) v.owner ??= o; return void o.attrs.set(name, v); }
      throw this.fail("AttributeError", `'${typeName(o)}' object has no attribute '${name}' that can be set`);
    }
    *key(i, sc) {
      if (i.t !== "Slice") return yield* this.ev(i, sc);
      return new Slice(i.lo ? yield* this.ev(i.lo, sc) : null, i.hi ? yield* this.ev(i.hi, sc) : null, i.step ? yield* this.ev(i.step, sc) : null);
    }

    *ev(e, sc) {
      switch (e.t) {
        case "Num": return "int" in e.v ? e.v.int : new PyFloat(e.v.float);
        case "Str": return e.v;
        case "Const": return e.v;
        case "Name": return this.lookup(e.id, sc);
        case "FStr": {
          let out = "";
          for (const p of e.parts) {
            if (typeof p === "string") { out += p; continue; }
            const v = yield* this.ev(p.e, sc);
            out += format(p.conv === "r" ? repr(v) : p.conv === "s" ? str(v) : v, p.spec);
          }
          return out;
        }
        case "List": { const out = []; for (const x of e.items) out.push(yield* this.ev(x, sc)); return out; }
        case "Tuple": { const out = []; for (const x of e.items) out.push(yield* this.ev(x, sc)); return new PyTuple(out); }
        case "Dict": { const d = new PyDict(); for (const [k, v] of e.pairs) { const key = yield* this.ev(k, sc); d.set(key, yield* this.ev(v, sc)); } return d; }
        case "Comp": {
          // Python gives a comprehension a scope of its own, so its loop name doesn't leak
          const inner = new Scope(sc.fn, sc), out = [];
          inner.vars = new Map(); inner.fn = null; inner.outer = sc; inner.comp = true;
          for (const v of each(yield* this.ev(e.iter, sc))) {
            if (++this.steps > this.maxSteps) { const x = this.fail("StepLimit", "the program ran for a very long time without finishing"); x.fatal = true; throw x; }
            yield* this.assign(e.target, v, inner);
            let keep = true;
            for (const c of e.conds) if (!truthy(yield* this.ev(c, inner))) { keep = false; break; }
            if (keep) out.push(yield* this.ev(e.elt, inner));
            if (out.length > TOO_BIG) throw this.fail("MemoryError", "that list is too large for the code pad");
          }
          return out;
        }
        case "Unary": {
          const v = yield* this.ev(e.e, sc);
          if (e.op === "not") return !truthy(v);
          if (!isNum(v)) throw this.fail("TypeError", `bad operand type for unary ${e.op}: '${typeName(v)}'`);
          if (e.op === "+") return typeof v === "boolean" ? Number(v) : v;
          return v instanceof PyFloat ? new PyFloat(-v.v) : typeof v === "bigint" ? -v : 0 - Number(v);
        }
        case "Bin": { const l = yield* this.ev(e.l, sc), r = yield* this.ev(e.r, sc); return binop(e.op, l, r); }
        case "Bool": {
          let v;
          for (const x of e.items) { v = yield* this.ev(x, sc); if (truthy(v) === (e.op === "or")) return v; }
          return v;
        }
        case "Cmp": {
          let left = yield* this.ev(e.first, sc);
          for (const [op, x] of e.ops) {
            const right = yield* this.ev(x, sc);
            if (!this.compare(op, left, right)) return false;
            left = right;
          }
          return true;
        }
        case "IfExp": return truthy(yield* this.ev(e.c, sc)) ? yield* this.ev(e.a, sc) : yield* this.ev(e.b, sc);
        case "Lambda": {
          const defaults = [];
          for (const p of e.params) defaults.push(p.def ? yield* this.ev(p.def, sc) : undefined);
          e.node ??= { params: e.params, body: [{ t: "Return", e: e.body, line: e.line }], locals: new Set(e.params.map((p) => p.name)), globals: new Set(), nonlocals: new Set() };
          return new PyFunc("<lambda>", e.params, defaults, e.node.body, sc.fn || sc.comp ? sc : null, e.node);
        }
        case "Call": {
          const f = yield* this.ev(e.f, sc), args = [], kw = {};
          for (const x of e.args) { if (x.t === "Star") args.push(...items(yield* this.ev(x.e, sc))); else args.push(yield* this.ev(x, sc)); }
          for (const [name, x] of e.kw) kw[name] = yield* this.ev(x, sc);
          const line = e.line;
          this.line = line;
          const v = yield* this.call(f, args, kw);
          this.line = line; this.scope = sc;
          return v;
        }
        case "Sub": { const o = yield* this.ev(e.o, sc); return getItem(o, yield* this.key(e.i, sc)); }
        case "Attr": return getAttr(yield* this.ev(e.o, sc), e.name);
      }
      throw new Error("unknown expression " + e.t);
    }

    compare(op, a, b) {
      switch (op) {
        case "==": return eq(a, b);
        case "!=": return !eq(a, b);
        case "<": return less(a, b, "<");
        case ">": return less(b, a, ">");
        case "<=": return !less(b, a, "<=");
        case ">=": return !less(a, b, ">=");
        case "is": return a === b || (a instanceof PyFloat && b instanceof PyFloat && a.v === b.v && false);
        case "is not": return a !== b;
        default: {
          let found;
          if (typeof b === "string") { if (typeof a !== "string") throw this.fail("TypeError", `'in <string>' requires string as left operand, not ${typeName(a)}`); found = b.includes(a); }
          else if (b instanceof PyDict) found = b.has(a);
          else if (has(b, "__contains__")) found = truthy(special(b, "__contains__", [a]));
          else if (b instanceof PyFile) found = items(b).some((x) => eq(x, a));
          else if (b instanceof PyRange) found = isInt(a) && (Number(a) - b.start) % b.step === 0 && (b.step > 0 ? a >= b.start && a < b.stop : a <= b.start && a > b.stop);
          else if (Array.isArray(b) || b instanceof PyTuple || b instanceof PyIter) found = items(b).some((x) => eq(x, a));
          else throw this.fail("TypeError", `argument of type '${typeName(b)}' is not iterable`);
          return op === "in" ? found : !found;
        }
      }
    }

    // Call anything callable with Python's rules for matching arguments to parameters
    *call(f, args, kw) {
      if (f instanceof PyBuiltin) {
        if (f.gen) return yield* f.fn(args, kw, this);
        return f.fn(args, kw, this) ?? null;
      }
      if (f instanceof PyExcClass) return new PyExc(f.name, args.length ? str(args[0]) : "");
      if (f instanceof PyMethod) return yield* this.call(f.fn, [f.self, ...args], kw);
      if (f instanceof PyClass) {
        // Calling a class makes a new, empty object and hands it to __init__ as self
        const o = new PyInstance(f), init = f.find("__init__");
        if (init instanceof PyFunc) { const r = yield* this.call(init, [o, ...args], kw); if (r !== null) throw this.fail("TypeError", `__init__() should return None, not '${typeName(r)}'`); }
        else if (args.length || Object.keys(kw).length) throw this.fail("TypeError", `${f.name}() takes no arguments`);
        return o;
      }
      if (!(f instanceof PyFunc)) throw this.fail("TypeError", `'${typeName(f)}' object is not callable` + (isNum(f) ? ". To multiply, write * between the two" : ""));
      const local = new Scope(f, f.scope), n = f.params.length;
      const least = f.defaults.filter((d) => d === undefined).length;
      if (args.length > n) throw this.fail("TypeError", `${f.name}() takes ${least < n ? `from ${least} to ${n}` : n} positional argument${n === 1 ? "" : "s"} but ${args.length} ${args.length === 1 ? "was" : "were"} given`);
      args.forEach((v, i) => local.vars.set(f.params[i].name, v));
      for (const [name, v] of Object.entries(kw)) {
        if (!f.params.some((p) => p.name === name)) throw this.fail("TypeError", `${f.name}() got an unexpected keyword argument '${name}'`);
        if (local.vars.has(name)) throw this.fail("TypeError", `${f.name}() got multiple values for argument '${name}'`);
        local.vars.set(name, v);
      }
      const missing = [];
      f.params.forEach((p, i) => { if (local.vars.has(p.name)) return; if (f.defaults[i] === undefined) missing.push(`'${p.name}'`); else local.vars.set(p.name, f.defaults[i]); });
      if (missing.length) throw this.fail("TypeError", `${f.name}() missing ${missing.length} required positional argument${missing.length === 1 ? "" : "s"}: ${missing.length > 2 ? missing.slice(0, -1).join(", ") + ", and " + missing[missing.length - 1] : missing.join(" and ")}`);
      if (this.stack.length >= 200) throw this.fail("RecursionError", "maximum recursion depth exceeded. A function keeps calling itself and never reaches a line that stops");
      this.stack.push({ name: f.name, line: this.line, scope: local });
      try {
        const r = yield* this.block(f.body, local);
        return r && "ret" in r ? r.ret : null;
      } catch (e) {
        if (e instanceof PyError && !e.trace) { e.line ??= this.line; e.trace = this.stack.slice(-6).map((s) => ({ name: s.name, line: s.line })); }
        throw e;
      } finally { this.stack.pop(); }
    }

    // What the names hold right now, for the pad's variables panel: the running function's own names, then the program's
    names() {
      const quiet = (v) => { QUIET = true; try { return repr(v); } finally { QUIET = false; } };
      const show = (sc) => [...sc.vars.entries()].filter(([, v]) => !(v instanceof PyModule) && !(v instanceof PyFunc) && !(v instanceof PyBuiltin) && !(v instanceof PyClass) && !(v instanceof PyMethod)).map(([name, v]) => ({ name, value: clip(quiet(v)), type: v instanceof PyFile ? "file" : typeName(v) }));
      const top = this.stack[this.stack.length - 1];
      // waiting: the calls that are paused until the one on top returns, newest first, each with its own names
      const waiting = this.stack.slice(0, -1).reverse().map((f) => ({ name: f.name, locals: show(f.scope) }));
      return { function: top ? top.name : null, locals: top ? show(top.scope) : [], waiting, globals: show(this.globals), functions: [...this.globals.vars.entries()].filter(([, v]) => v instanceof PyFunc).map(([name]) => name),
        classes: [...this.globals.vars.entries()].filter(([, v]) => v instanceof PyClass).map(([name]) => name), files: [...this.files.entries()].map(([name, text]) => ({ name, text })) };
    }
  }
  const clip = (s) => (s.length > 200 ? s.slice(0, 197) + "..." : s);

  // Run a whole program at once, without a screen: for lesson checks and tests. `inputs` are the lines a person would type
  function run(source, { inputs = [], maxSteps = 200000, seed, modules, files } = {}) {
    let out = "";
    const typed = [...inputs];
    let tree;
    try { tree = parse(source); } catch (e) { if (!(e instanceof PyError)) throw e; return { out, error: e, steps: 0 }; }
    const m = new Machine(tree, { out: (t) => { out += t; m.output = out; if (out.length > 200000) { const e = err("MemoryError", "the program printed far too much"); e.fatal = true; throw e; } }, seed, files, now: () => 0 });
    m.maxSteps = maxSteps;
    let send, r;
    do {
      r = m.advance(send); send = undefined;
      if (r.state === "input") { send = typed.length ? typed.shift() : null; if (send !== null) m.host.out(send + "\n"); }
    } while (r.state !== "done" && r.state !== "error");
    return { out, error: r.error ?? null, steps: m.steps, machine: m };
  }
  // Call one of the program's functions after it has run, for checks like "area(4, 3) gives 12"
  function callIn(m, name, args, maxSteps = 200000) {
    const f = m.globals.vars.get(name);
    if (!(f instanceof PyFunc)) return { error: err("NameError", `the program has no function called ${name}`) };
    let value = null;
    m.steps = 0; m.maxSteps = maxSteps; m.stack = [];
    ACTIVE = m;
    m.gen = (function* () { value = yield* m.call(f, args, {}); })();
    let r, send;
    do { r = m.advance(send); send = r.state === "input" ? null : undefined; } while (r.state !== "done" && r.state !== "error");
    return { value, error: r.error ?? null };
  }
  // A plain JS value (number, string, array, object) as the Python value a check compares against, and back
  function toPy(v) {
    if (Array.isArray(v)) return v.map(toPy);
    if (v && typeof v === "object" && "float" in v) return new PyFloat(v.float);
    if (v && typeof v === "object" && "tuple" in v) return new PyTuple(v.tuple.map(toPy));
    if (v && typeof v === "object") { const d = new PyDict(); for (const [k, x] of Object.entries(v)) d.set(k, toPy(x)); return d; }
    return v ?? null;
  }

  Object.assign(globalThis.Py, { Machine, run, callIn, toPy, repr, str, eq, typeName, format, MODULES, PyFloat, PyTuple, PyDict, PyFunc, PyBuiltin, PyObject, PyModule, PyExc, PyClass, PyInstance, PyFile, isKind,
    util: { want, needNum, needInt, needStr, items, truthy, toNum, isNum, fn, err } });
})();
