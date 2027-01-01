// code-pad/py-read.js - Reads a Python program: text to tokens, tokens to a tree. py-run.js walks the tree.
// The code pad runs inside a frame that forbids eval and WebAssembly, so nothing here builds JavaScript from the
// learner's text. It accepts a subset of real Python 3 and nothing that Python would refuse, so a program that runs
// here runs unchanged in Python on any computer.

(() => {
  // A mistake in the learner's program, named the way Python names it
  class PyError extends Error {
    constructor(type, message, line) { super(message); this.type = type; this.line = line; }
  }

  const KEYWORDS = new Set(["False", "None", "True", "and", "as", "assert", "break", "class", "continue", "def", "del", "elif", "else", "except", "finally", "for", "from",
    "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try", "while", "with", "yield", "async", "await"]);
  // Longest first, so "**=" is found before "**" and "*"
  const OPERATORS = ["**=", "//=", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "**", "//", "->", "+", "-", "*", "/", "%", "<", ">", "=", "(", ")", "[", "]",
    "{", "}", ",", ":", ".", ";"];
  const OPEN = { "(": ")", "[": "]", "{": "}" };
  const ESCAPES = { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"', 0: "\0", r: "\r" };

  // Backslash pairs in a string become the characters they stand for
  function unescape(text) {
    return text.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|\n|[\s\S])/g, (all, c) => {
      if (c === "\n") return "";
      if (c[0] === "x" || c[0] === "u") return c.length > 1 ? String.fromCharCode(parseInt(c.slice(1), 16)) : all;
      return c in ESCAPES ? ESCAPES[c] : all;
    });
  }

  // Text to tokens. Indentation becomes "indent" and "dedent" tokens, the way Python reads blocks
  function tokens(source) {
    const out = [], indents = [0], open = [];
    const text = source.replace(/\r\n?/g, "\n");
    let i = 0, line = 1, lineStart = true;
    const push = (k, v) => out.push({ k, v, line });
    while (i < text.length) {
      if (lineStart && !open.length) {
        // Measure this line's indentation; blank lines and comment lines don't count
        let width = 0, j = i;
        for (; text[j] === " " || text[j] === "\t"; j++) width += text[j] === "\t" ? 8 - (width % 8) : 1;
        if (text[j] === "\n") { i = j + 1; line++; continue; }
        if (text[j] === "#") { while (j < text.length && text[j] !== "\n") j++; i = j; continue; }
        if (j >= text.length) break;
        i = j; lineStart = false;
        if (width > indents[indents.length - 1]) { indents.push(width); push("indent"); }
        while (width < indents[indents.length - 1]) { indents.pop(); push("dedent"); }
        if (width !== indents[indents.length - 1]) throw new PyError("IndentationError", "this line's indentation doesn't match any line above it", line);
      }
      const c = text[i];
      if (c === "\n") {
        if (!open.length && out.length && out[out.length - 1].k !== "nl") push("nl");
        i++; line++; lineStart = true; continue;
      }
      // Inside brackets a line's start means nothing, and the bracket may close on this very line
      lineStart = false;
      if (c === " " || c === "\t") { i++; continue; }
      if (c === "#") { while (i < text.length && text[i] !== "\n") i++; continue; }
      if (c === "\\" && text[i + 1] === "\n") { i += 2; line++; continue; }
      // Strings, with an optional r or f in front
      const lead = /^([rRfFbB]{0,2})('''|"""|'|")/.exec(text.slice(i, i + 5));
      if (lead && !(lead[1] && /[A-Za-z0-9_]/.test(text[i - 1] ?? ""))) {
        const prefix = lead[1].toLowerCase(), quote = lead[2], begins = line;
        if (prefix.includes("b")) throw new PyError("SyntaxError", "bytes strings (b\"...\") aren't in the code pad", line);
        let j = i + lead[0].length, body = "";
        for (;;) {
          if (j >= text.length || (quote.length === 1 && text[j] === "\n")) throw new PyError("SyntaxError", "this string never closes. Add the matching quote at its end", begins);
          if (text.startsWith(quote, j)) break;
          if (text[j] === "\\" && j + 1 < text.length) { body += text[j] + text[j + 1]; if (text[j + 1] === "\n") line++; j += 2; continue; }
          if (text[j] === "\n") line++;
          body += text[j++];
        }
        i = j + quote.length;
        out.push({ k: prefix.includes("f") ? "fstr" : "str", v: prefix.includes("f") ? body : prefix.includes("r") ? body : unescape(body), raw: prefix.includes("r"), line: begins });
        continue;
      }
      // Numbers
      const number = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|(\d[\d_]*)?\.\d[\d_]*([eE][+-]?\d+)?|\d[\d_]*\.?([eE][+-]?\d+)?)/.exec(text.slice(i, i + 80));
      if (number && (/\d/.test(c) || (c === "." && /\d/.test(text[i + 1] ?? "")))) {
        const raw = number[0].replace(/_/g, "");
        i += number[0].length;
        if (/[A-Za-z_]/.test(text[i] ?? "")) throw new PyError("SyntaxError", "a name can't start with a number", line);
        if (/^0[xXbB]/.test(raw)) push("num", { int: Number(raw) });
        else if (/[.eE]/.test(raw)) push("num", { float: Number(raw) });
        else if (raw.length > 1 && raw[0] === "0" && /[1-9]/.test(raw)) throw new PyError("SyntaxError", "a whole number can't start with 0. Write " + raw.replace(/^0+/, ""), line);
        else push("num", { int: raw.length > 15 ? BigInt(raw) : Number(raw) });
        continue;
      }
      const word = /^[A-Za-z_\u00C0-\uFFFF][A-Za-z0-9_\u00C0-\uFFFF]*/.exec(text.slice(i, i + 200));
      if (word) { push(KEYWORDS.has(word[0]) ? "kw" : "name", word[0]); i += word[0].length; continue; }
      const op = OPERATORS.find((o) => text.startsWith(o, i));
      if (!op && c === "@") throw new PyError("SyntaxError", "decorators (lines that start with @) aren't in the code pad", line);
      if (!op) throw new PyError("SyntaxError", c === "!" ? "a lone ! means nothing in Python. For \"not equal\" write !=" : `Python doesn't use the character ${c} here`, line);
      if (op in OPEN) open.push({ op, line });
      else if (op === ")" || op === "]" || op === "}") {
        const last = open.pop();
        if (!last) throw new PyError("SyntaxError", `this ${op} has no opening bracket to match`, line);
        if (OPEN[last.op] !== op) throw new PyError("SyntaxError", `the ${last.op} on line ${last.line} was closed with ${op}. It needs ${OPEN[last.op]}`, line);
      }
      push("op", op); i += op.length;
    }
    if (open.length) throw new PyError("SyntaxError", `the ${open[open.length - 1].op} on this line is never closed. Add ${OPEN[open[open.length - 1].op]}`, open[open.length - 1].line);
    if (out.length && out[out.length - 1].k !== "nl") push("nl");
    while (indents.length > 1) { indents.pop(); push("dedent"); }
    push("eof");
    return out;
  }

  const COMPARE = new Set(["==", "!=", "<", ">", "<=", ">="]);
  const BLOCK_WORDS = new Set(["if", "elif", "else", "for", "while", "def", "try", "except", "finally", "class", "with"]);

  // Tokens to a tree, by recursive descent: one function per rule of the grammar
  class Parser {
    constructor(toks) { this.t = toks; this.p = 0; }
    get tok() { return this.t[this.p]; }
    is(k, v) { const t = this.tok; return t.k === k && (v === undefined || t.v === v); }
    isOp(v) { return this.is("op", v); }
    isKw(v) { return this.is("kw", v); }
    take(k, v) { if (this.is(k, v)) return this.t[this.p++]; return null; }
    fail(message, line = this.tok.line, type = "SyntaxError") { throw new PyError(type, message, line); }
    // What the learner would call the token in hand
    seen() { const t = this.tok; return t.k === "nl" ? "the end of the line" : t.k === "eof" ? "the end of the program" : t.k === "indent" ? "extra indentation" : t.k === "dedent" ? "less indentation" : t.k === "str" || t.k === "fstr" ? "a string" : t.k === "num" ? "a number" : `"${t.v}"`; }
    need(k, v, why) { return this.take(k, v) ?? this.fail(why ?? `expected "${v}" here but found ${this.seen()}`); }

    program() {
      const body = [];
      while (!this.is("eof")) {
        if (this.is("indent")) this.fail("this line is indented, but nothing above it starts a block. Remove the spaces at its start", this.tok.line, "IndentationError");
        body.push(...this.statement());
      }
      return body;
    }

    // A block: the indented lines after a colon, or one simple statement on the same line
    block(owner) {
      const line = this.tok.line;
      if (!this.take("op", ":")) this.fail(`the ${owner} line needs a colon (:) at its end`, this.t[this.p - 1]?.line ?? line);
      if (!this.take("nl")) return this.simpleLine();
      if (!this.take("indent")) this.fail(`the lines that belong to this ${owner} must be indented under it (4 spaces)`, this.tok.line, "IndentationError");
      const body = [];
      while (!this.take("dedent")) { if (this.is("eof")) break; body.push(...this.statement()); }
      return body;
    }

    statement() {
      const t = this.tok, line = t.line;
      if (t.k === "kw") {
        switch (t.v) {
          case "if": {
            this.p++;
            const tests = [[this.condition(), this.block("if")]];
            let orelse = null;
            while (this.isKw("elif")) { this.p++; tests.push([this.condition(), this.block("elif")]); }
            if (this.take("kw", "else")) orelse = this.block("else");
            return [{ t: "If", tests, orelse, line }];
          }
          case "while": { this.p++; const cond = this.condition(); const body = this.block("while"); const orelse = this.take("kw", "else") ? this.block("else") : null; return [{ t: "While", cond, body, orelse, line }]; }
          case "for": {
            this.p++;
            const target = this.targetList();
            if (!this.take("kw", "in")) this.fail("a for loop reads: for NAME in THINGS:");
            const iter = this.exprList();
            const body = this.block("for");
            const orelse = this.take("kw", "else") ? this.block("else") : null;
            return [{ t: "For", target, iter, body, orelse, line }];
          }
          case "def": {
            this.p++;
            const name = this.need("name", undefined, "after def comes the function's name").v;
            if (!this.isOp("(")) this.fail(`a function's name is followed by brackets: def ${name}():`);
            this.p++;
            const params = this.params(")");
            this.need("op", ")");
            if (this.take("op", "->")) this.expr();
            const body = this.block("def");
            this.globalsFirst(body, params);
            return [{ t: "Def", name, params, body, line }];
          }
          case "try": {
            this.p++;
            const body = this.block("try"), handlers = [];
            let orelse = null, final = null;
            while (this.isKw("except")) {
              const at = this.tok.line; this.p++;
              let type = null, name = null;
              if (!this.isOp(":")) { type = this.expr(); if (this.take("kw", "as")) name = this.need("name", undefined, "after as comes a name for the error").v; }
              handlers.push({ type, name, body: this.block("except"), line: at });
            }
            if (this.take("kw", "else")) orelse = this.block("else");
            if (this.take("kw", "finally")) final = this.block("finally");
            if (!handlers.length && !final) this.fail("a try needs an except under it", line);
            return [{ t: "Try", body, handlers, orelse, final, line }];
          }
          case "elif": case "else": case "except": case "finally": this.fail(`this ${t.v} has no ${t.v === "elif" || t.v === "else" ? "if" : "try"} lined up above it. Check the indentation`);
          case "class": {
            this.p++;
            const name = this.need("name", undefined, "after class comes the class's name, such as Pet").v;
            let base = null;
            if (this.take("op", "(")) {
              if (!this.isOp(")")) base = this.expr();
              if (this.isOp(",")) this.fail("the code pad allows one parent class in the brackets");
              if (this.isOp("=")) this.fail("the code pad allows only a parent class in a class's brackets");
              this.need("op", ")");
            }
            const body = this.block("class");
            return [{ t: "Class", name, base, body, line }];
          }
          case "with": {
            this.p++;
            const items = [];
            do {
              const ctx = this.expr();
              items.push({ ctx, target: this.take("kw", "as") ? this.target(this.postfix(), true) : null });
            } while (this.take("op", ","));
            return [{ t: "With", items, body: this.block("with"), line }];
          }
          case "yield": case "async": case "await": this.fail(`${t.v} isn't in the code pad`);
        }
      }
      return this.simpleLine();
    }

    // `global x` must come before the function touches x. Real Python refuses the whole program, so the pad does too
    globalsFirst(body, params) {
      const used = new Set(), stored = new Set();
      const walk = (node, store) => {
        if (Array.isArray(node)) return node.forEach((n) => walk(n, store));
        if (!node || typeof node !== "object") return;
        if (node.t === "Global") {
          for (const name of node.names) {
            const how = params.some((p) => p.name === name) ? "is parameter and global" : used.has(name) ? "is used prior to global declaration" : stored.has(name) ? "is assigned to before global declaration" : "";
            if (how) this.fail(`name '${name}' ${how}`, node.line);
          }
        } else if (node.t === "Def" || node.t === "Class") stored.add(node.name);
        else if (node.t === "Lambda") return;
        else if (node.t === "Name") (store ? stored : used).add(node.id);
        else if (node.t === "Assign") { walk(node.value); walk(node.targets, true); }
        else if (node.t === "Aug") { walk(node.value); walk(node.target, true); }
        else if (node.t === "For") { walk(node.target, true); walk([node.iter, node.body, node.orelse]); }
        // Only a plain name, or names in a tuple, are stored into: d[k] = v and a.b = v use d and a
        else Object.values(node).forEach((v) => walk(v, store && (node.t === "Tuple" || node.t === "List")));
      };
      walk(body);
    }

    // if and while conditions: catch the classic single = before it becomes a confusing error
    condition() {
      const e = this.expr();
      if (this.isOp("=")) this.fail("use == to compare two things. A single = stores a value");
      return e;
    }

    // One line of simple statements, separated by semicolons
    simpleLine() {
      const out = [this.simple()];
      while (this.take("op", ";")) { if (this.is("nl")) break; out.push(this.simple()); }
      if (!this.take("nl") && !this.is("eof")) {
        const prev = this.t[this.p - 1];
        if (prev?.k === "name" && prev.v === "print") this.fail('print needs brackets: print("hello")');
        if (this.tok.k === "indent") this.fail("this line is indented more than the line above, but that line doesn't end with a colon", this.tok.line, "IndentationError");
        const first = this.t.slice(0, this.p).reverse().find((x) => x.k === "nl" || x.k === "indent" || x.k === "dedent");
        const start = this.t[first ? this.t.indexOf(first) + 1 : 0];
        if (start?.k === "kw" && BLOCK_WORDS.has(start.v)) this.fail(`the ${start.v} line needs a colon (:) at its end`);
        this.fail(`Python can't read this line from ${this.seen()} on. Check for a missing comma, bracket, or operator`);
      }
      return out;
    }

    simple() {
      const t = this.tok, line = t.line;
      if (t.k === "kw") {
        switch (t.v) {
          case "pass": this.p++; return { t: "Pass", line };
          case "break": this.p++; return { t: "Break", line };
          case "continue": this.p++; return { t: "Continue", line };
          case "return": this.p++; return { t: "Return", e: this.is("nl") || this.isOp(";") ? null : this.exprList(), line };
          case "global": case "nonlocal": { this.p++; const names = [this.need("name").v]; while (this.take("op", ",")) names.push(this.need("name").v); return { t: t.v === "global" ? "Global" : "Nonlocal", names, line }; }
          case "import": {
            this.p++;
            const name = this.need("name", undefined, "after import comes a module's name, such as random").v;
            return { t: "Import", name, as: this.take("kw", "as") ? this.need("name").v : name, line };
          }
          case "from": {
            this.p++;
            const module = this.need("name").v, names = [];
            this.need("kw", "import");
            if (this.take("op", "*")) return { t: "From", module, names: null, line };
            do { const n = this.need("name").v; names.push([n, this.take("kw", "as") ? this.need("name").v : n]); } while (this.take("op", ","));
            return { t: "From", module, names, line };
          }
          case "assert": { this.p++; const test = this.expr(); return { t: "Assert", test, msg: this.take("op", ",") ? this.expr() : null, line }; }
          case "raise": { this.p++; return { t: "Raise", e: this.is("nl") ? null : this.expr(), line }; }
          case "del": { this.p++; return { t: "Del", target: this.expr(), line }; }
        }
      }
      const first = this.exprList();
      if (this.isOp("=")) {
        const targets = [first];
        let value;
        while (this.take("op", "=")) { value = this.exprList(); if (this.isOp("=")) targets.push(value); }
        targets.forEach((x) => this.target(x));
        return { t: "Assign", targets, value, line };
      }
      const aug = this.tok.k === "op" && /^(\+|-|\*|\/|\/\/|%|\*\*)=$/.test(this.tok.v) ? this.t[this.p++].v : null;
      if (aug) { this.target(first, true); return { t: "Aug", target: first, op: aug.slice(0, -1), value: this.exprList(), line }; }
      return { t: "Expr", e: first, line };
    }

    // Only names, items, attributes, and lists of those can be stored into
    target(e, single) {
      if (e.t === "Name" || e.t === "Sub" || e.t === "Attr") return e;
      if ((e.t === "Tuple" || e.t === "List") && !single) { e.items.forEach((x) => this.target(x)); return e; }
      this.fail(e.t === "Call" ? "a function call can't be on the left of =. For a comparison use ==" : e.t === "Num" || e.t === "Str" || e.t === "Const" ? "a value can't be on the left of =. The name goes on the left, the value on the right" : "the left side of = must be a name", e.line);
    }

    targetList() {
      const items = [this.target(this.postfix())];
      let tuple = false;
      while (this.take("op", ",")) { tuple = true; if (this.isKw("in")) break; items.push(this.target(this.postfix())); }
      return tuple ? { t: "Tuple", items, line: items[0].line } : items[0];
    }

    params(closer) {
      const params = [];
      while (!this.isOp(closer) && !this.isOp(":")) {
        if (this.isOp("*") || this.isOp("**")) this.fail("*args and **kwargs aren't in the code pad. Pass a list instead");
        const name = this.need("name", undefined, "a parameter is a plain name").v;
        if (params.some((x) => x.name === name)) this.fail(`two parameters are both called ${name}`);
        if (this.isOp(":") && closer === ")") { this.p++; this.expr(); }
        const def = this.take("op", "=") ? this.expr() : null;
        if (!def && params.some((x) => x.def)) this.fail("parameters with a default value come after the ones without");
        params.push({ name, def });
        if (!this.take("op", ",")) break;
      }
      return params;
    }

    // a, b  makes a tuple; a alone stays itself
    exprList() {
      const first = this.expr();
      if (!this.isOp(",")) return first;
      const items = [first];
      while (this.take("op", ",")) { if (this.is("nl") || this.isOp("=") || this.isOp(")") || this.isOp(":")) break; items.push(this.expr()); }
      return { t: "Tuple", items, line: first.line };
    }

    expr() {
      if (this.isKw("lambda")) {
        const line = this.tok.line; this.p++;
        const params = this.params(":");
        this.need("op", ":");
        return { t: "Lambda", params, body: this.expr(), line };
      }
      const a = this.or();
      if (!this.isKw("if")) return a;
      this.p++;
      const c = this.or();
      if (!this.take("kw", "else")) this.fail("a one-line if needs an else: A if CONDITION else B");
      return { t: "IfExp", c, a, b: this.expr(), line: a.line };
    }
    or() { let l = this.and(); if (!this.isKw("or")) return l; const items = [l]; while (this.take("kw", "or")) items.push(this.and()); return { t: "Bool", op: "or", items, line: l.line }; }
    and() { let l = this.not(); if (!this.isKw("and")) return l; const items = [l]; while (this.take("kw", "and")) items.push(this.not()); return { t: "Bool", op: "and", items, line: l.line }; }
    not() { if (this.isKw("not")) { const line = this.tok.line; this.p++; return { t: "Unary", op: "not", e: this.not(), line }; } return this.compare(); }
    compare() {
      const first = this.sum(), ops = [];
      for (;;) {
        const t = this.tok;
        let op = null;
        if (t.k === "op" && COMPARE.has(t.v)) { op = t.v; this.p++; }
        else if (t.k === "kw" && t.v === "in") { op = "in"; this.p++; }
        else if (t.k === "kw" && t.v === "not" && this.t[this.p + 1].k === "kw" && this.t[this.p + 1].v === "in") { op = "not in"; this.p += 2; }
        else if (t.k === "kw" && t.v === "is") { this.p++; op = this.take("kw", "not") ? "is not" : "is"; }
        else break;
        ops.push([op, this.sum()]);
      }
      return ops.length ? { t: "Cmp", first, ops, line: first.line } : first;
    }
    sum() { let l = this.term(); while (this.isOp("+") || this.isOp("-")) { const op = this.t[this.p++].v; l = { t: "Bin", op, l, r: this.term(), line: l.line }; } return l; }
    term() { let l = this.unary(); while (this.isOp("*") || this.isOp("/") || this.isOp("//") || this.isOp("%")) { const op = this.t[this.p++].v; l = { t: "Bin", op, l, r: this.unary(), line: l.line }; } return l; }
    unary() { if (this.isOp("-") || this.isOp("+")) { const t = this.t[this.p++]; return { t: "Unary", op: t.v, e: this.unary(), line: t.line }; } return this.power(); }
    // ** binds tighter than a minus on its left and reads right to left: -2 ** 2 is -4
    power() { const base = this.postfix(); if (!this.isOp("**")) return base; this.p++; return { t: "Bin", op: "**", l: base, r: this.unary(), line: base.line }; }

    // Calls, items, and attributes after a value: f(x)[0].name
    postfix() {
      let e = this.atom();
      for (;;) {
        const line = this.tok.line;
        if (this.take("op", "(")) {
          const args = [], kw = [];
          while (!this.isOp(")")) {
            if (this.is("name") && this.t[this.p + 1].k === "op" && this.t[this.p + 1].v === "=") { const name = this.t[this.p].v; this.p += 2; kw.push([name, this.expr()]); }
            else if (this.isOp("**")) this.fail("**dictionary in a call isn't in the code pad. Name each argument instead");
            else if (this.take("op", "*")) args.push({ t: "Star", e: this.expr(), line });
            else { if (kw.length) this.fail("arguments with a name (like end=\"\") come after the ones without"); args.push(this.expr()); if (this.isKw("for")) { args[args.length - 1] = this.comprehension(args[args.length - 1], line); } }
            if (!this.take("op", ",")) break;
          }
          if (!this.take("op", ")")) this.fail(`expected , or ) in this call but found ${this.seen()}`);
          e = { t: "Call", f: e, args, kw, line: e.line };
        } else if (this.take("op", "[")) {
          const i = this.slice();
          this.need("op", "]");
          e = { t: "Sub", o: e, i, line: e.line };
        } else if (this.take("op", ".")) {
          e = { t: "Attr", o: e, name: (this.take("name") ?? this.fail("after a dot comes a name")).v, line: e.line };
        } else return e;
      }
    }
    slice() {
      const part = () => (this.isOp(":") || this.isOp("]") ? null : this.expr());
      const lo = part();
      if (!this.isOp(":")) return lo ?? this.fail("the square brackets are empty. Put a position inside, like [0]");
      this.p++;
      const hi = part();
      const step = this.take("op", ":") ? part() : null;
      return { t: "Slice", lo, hi, step, line: this.tok.line };
    }
    comprehension(elt, line) {
      this.need("kw", "for");
      const target = this.targetList();
      this.need("kw", "in");
      const iter = this.or(), conds = [];
      while (this.take("kw", "if")) conds.push(this.or());
      if (this.isKw("for")) this.fail("the code pad allows one for inside square brackets. Use loops inside loops instead");
      return { t: "Comp", elt, target, iter, conds, line };
    }

    atom() {
      const t = this.tok, line = t.line;
      if (t.k === "num") { this.p++; return { t: "Num", v: t.v, line }; }
      if (t.k === "str" || t.k === "fstr") {
        // Strings side by side join into one
        const parts = [];
        while (this.is("str") || this.is("fstr")) { const s = this.t[this.p++]; if (s.k === "str") parts.push(s.v); else parts.push(...this.fstring(s)); }
        if (parts.every((x) => typeof x === "string")) return { t: "Str", v: parts.join(""), line };
        return { t: "FStr", parts, line };
      }
      if (t.k === "name") { this.p++; return { t: "Name", id: t.v, line }; }
      if (t.k === "kw" && (t.v === "True" || t.v === "False" || t.v === "None")) { this.p++; return { t: "Const", v: t.v === "None" ? null : t.v === "True", line }; }
      if (this.take("op", "(")) {
        if (this.take("op", ")")) return { t: "Tuple", items: [], line };
        const first = this.expr();
        if (this.isKw("for")) { const c = this.comprehension(first, line); this.need("op", ")"); return c; }
        if (!this.isOp(",")) { if (!this.take("op", ")")) this.fail(`expected ) but found ${this.seen()}`); return first; }
        const items = [first];
        while (this.take("op", ",")) { if (this.isOp(")")) break; items.push(this.expr()); }
        this.need("op", ")");
        return { t: "Tuple", items, line };
      }
      if (this.take("op", "[")) {
        const items = [];
        while (!this.isOp("]")) {
          items.push(this.expr());
          if (items.length === 1 && this.isKw("for")) { const c = this.comprehension(items[0], line); this.need("op", "]"); return c; }
          if (!this.take("op", ",")) break;
        }
        if (!this.take("op", "]")) this.fail(`expected , or ] in this list but found ${this.seen()}`);
        return { t: "List", items, line };
      }
      if (this.take("op", "{")) {
        const pairs = [];
        while (!this.isOp("}")) {
          const k = this.expr();
          if (!this.take("op", ":")) this.fail("inside { } each entry reads KEY: VALUE. (Sets aren't in the code pad)");
          pairs.push([k, this.expr()]);
          if (!this.take("op", ",")) break;
        }
        if (this.isKw("for")) this.fail("dictionary comprehensions aren't in the code pad. Use a for loop");
        if (!this.take("op", "}")) this.fail(`expected , or } in this dictionary but found ${this.seen()}`);
        return { t: "Dict", pairs, line };
      }
      if (t.k === "nl" || t.k === "eof") this.fail("this line stops too soon. Something is missing at its end", this.t[this.p - 1]?.line ?? line);
      if (t.k === "indent") this.fail("this line is indented more than the line above, but that line doesn't end with a colon", line, "IndentationError");
      this.fail(`Python didn't expect ${this.seen()} here`);
    }

    // An f-string is text with {expressions} in it; each expression is parsed like any other
    fstring(tok) {
      const parts = [], s = tok.v, lit = (x) => { if (x) parts.push(tok.raw ? x : unescape(x)); };
      let i = 0, text = "";
      while (i < s.length) {
        const c = s[i];
        if (c === "{" && s[i + 1] === "{") { text += "{"; i += 2; continue; }
        if (c === "}" && s[i + 1] === "}") { text += "}"; i += 2; continue; }
        if (c === "}") throw new PyError("SyntaxError", "this f-string has a } with no { before it", tok.line);
        if (c !== "{") { text += c; i++; continue; }
        lit(text); text = "";
        // Find the matching }, minding brackets and quotes inside the expression
        let depth = 0, j = i + 1, quote = null;
        for (; j < s.length; j++) {
          const d = s[j];
          if (quote) { if (d === quote) quote = null; continue; }
          if (d === "'" || d === '"') quote = d;
          else if ("([{".includes(d)) depth++;
          else if (")]".includes(d)) depth--;
          else if (d === "}" && depth === 0) break;
          else if (d === "}") depth--;
          else if ((d === ":" || (d === "!" && s[j + 1] !== "=")) && depth === 0) break;
        }
        if (j >= s.length) throw new PyError("SyntaxError", "this f-string has a { that never closes", tok.line);
        const source = s.slice(i + 1, j);
        if (!source.trim()) throw new PyError("SyntaxError", "this f-string has empty { }. Put a name or a sum inside", tok.line);
        // {name=} shows the expression's own text, then its value
        const debug = /[^=!<>]=\s*$/.test(source) ? source : null;
        let conv = null, spec = "";
        if (s[j] === "!") { conv = s[j + 1]; j += 2; }
        if (s[j] === ":") { const end = s.indexOf("}", j); if (end < 0) throw new PyError("SyntaxError", "this f-string has a { that never closes", tok.line); spec = s.slice(j + 1, end); j = end; }
        const inner = tokens(debug ? debug.replace(/=\s*$/, "") : source);
        inner.forEach((x) => { x.line = tok.line; });
        const sub = new Parser(inner), e = sub.exprList();
        if (!sub.is("nl")) sub.fail("Python can't read what's inside the { } of this f-string", tok.line);
        if (debug) parts.push(debug);
        parts.push({ e, conv: debug && !conv && !spec ? "r" : conv, spec });
        i = j + 1;
      }
      lit(text);
      return parts.length ? parts : [""];
    }
  }

  // The names a function stores into, which Python treats as the function's own from its first line
  function locals(body, found = new Set()) {
    const name = (e) => { if (e.t === "Name") found.add(e.id); else if (e.t === "Tuple" || e.t === "List") e.items.forEach(name); };
    for (const s of body) {
      if (s.t === "Assign") s.targets.forEach(name);
      else if (s.t === "Aug") name(s.target);
      else if (s.t === "For") { name(s.target); locals(s.body, found); if (s.orelse) locals(s.orelse, found); }
      else if (s.t === "While") { locals(s.body, found); if (s.orelse) locals(s.orelse, found); }
      else if (s.t === "If") { s.tests.forEach(([, b]) => locals(b, found)); if (s.orelse) locals(s.orelse, found); }
      else if (s.t === "Try") { locals(s.body, found); s.handlers.forEach((h) => { if (h.name) found.add(h.name); locals(h.body, found); }); if (s.orelse) locals(s.orelse, found); if (s.final) locals(s.final, found); }
      else if (s.t === "Def" || s.t === "Class") found.add(s.name);
      else if (s.t === "With") { s.items.forEach((i) => { if (i.target) name(i.target); }); locals(s.body, found); }
      else if (s.t === "Import") found.add(s.as);
      else if (s.t === "From" && s.names) s.names.forEach(([, as]) => found.add(as));
    }
    return found;
  }
  function declared(body, kind, found = new Set()) {
    for (const s of body) {
      if (s.t === kind) s.names.forEach((n) => found.add(n));
      else if (s.t === "For" || s.t === "While") { declared(s.body, kind, found); if (s.orelse) declared(s.orelse, kind, found); }
      else if (s.t === "If") { s.tests.forEach(([, b]) => declared(b, kind, found)); if (s.orelse) declared(s.orelse, kind, found); }
      else if (s.t === "With") declared(s.body, kind, found);
      else if (s.t === "Try") { declared(s.body, kind, found); s.handlers.forEach((h) => declared(h.body, kind, found)); if (s.orelse) declared(s.orelse, kind, found); if (s.final) declared(s.final, kind, found); }
    }
    return found;
  }

  function parse(source) { return new Parser(tokens(source)).program(); }

  globalThis.Py = { PyError, parse, tokens, locals, declared };
})();
