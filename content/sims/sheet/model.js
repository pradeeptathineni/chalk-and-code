// content/sims/sheet/model.js - A small spreadsheet: cells that hold numbers, words, or formulas that read other cells.
//
// A cell's text is a formula when it starts with "=". A formula may use numbers, cell names (B2), + − × ÷ as + - * /,
<<<<<<< HEAD
// powers as ^, brackets, and SUM, AVERAGE, STDEV, MIN, MAX, COUNT over a block of cells (A1:A5).
=======
// powers as ^, parentheses, and SUM, AVERAGE, MIN, MAX, COUNT over a block of cells (A1:A5).
>>>>>>> origin/feat/courses
// Copying a formula down or across moves its cell names with it, which is what makes one formula do a whole column.
// No drawing here, so it can be tested without a browser (tools/tests/sheet.test.mjs).

const SheetModel = (() => {
  const COLS = "ABCDE";
  const ROWS = 10;
  const FUNCTIONS = {
    SUM: (v) => v.reduce((a, b) => a + b, 0),
    AVERAGE: (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : fail("no numbers to average")),
    MIN: (v) => (v.length ? Math.min(...v) : fail("no numbers")),
    MAX: (v) => (v.length ? Math.max(...v) : fail("no numbers")),
    COUNT: (v) => v.length,
    // The spread of a set of readings: the typical distance of one reading from their average (physics uses it)
    STDEV: (v) => {
      if (v.length < 2) fail("a spread needs two numbers");
      const mean = v.reduce((a, b) => a + b, 0) / v.length;
      return Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1));
    },
  };
  function fail(why) { throw new Error(why); }

  const parseName = (name) => ({ col: COLS.indexOf(name[0]), row: Number(name.slice(1)) - 1 });
  const onSheet = ({ col, row }) => col >= 0 && col < COLS.length && row >= 0 && row < ROWS;

  function tokens(text) {
    const out = [];
    const pattern = /\s*(\d+\.?\d*|\.\d+|[A-Za-z]+\d+|[A-Za-z]+|[-+*/^():,])/y;
    let at = 0;
    while (at < text.length) {
      if (!text.slice(at).trim()) break;
      pattern.lastIndex = at;
      const found = pattern.exec(text);
      if (!found) fail(`can't read "${text.slice(at).trim()[0]}"`);
      out.push(found[1].toUpperCase());
      at = pattern.lastIndex;
    }
    return out;
  }

  // The value of every cell. `cells` maps a name like "B2" to the text typed there.
  // Returns a map from name to { value } for a number, { text } for words, or { error } for a formula that can't be worked out.
  function evaluate(cells) {
    const done = {}, busy = new Set();

    function valueOf(name) {
      if (!onSheet(parseName(name))) fail(`${name} is off the sheet`);
      const result = cell(name);
      if (result.error) fail(result.error === "goes round in a circle" ? result.error : `${name} has a problem`);
      if ("text" in result) return result.text === "" ? 0 : fail(`${name} holds words`);
      return result.value;
    }

    function cell(name) {
      if (done[name]) return done[name];
      const raw = (cells[name] ?? "").trim();
      if (!raw.startsWith("=")) {
        const number = Number(raw.replace(/,/g, ""));
        return (done[name] = raw !== "" && Number.isFinite(number) ? { value: number } : { text: raw });
      }
      if (busy.has(name)) return { error: "goes round in a circle" };
      busy.add(name);
      let result;
      try {
        const list = tokens(raw.slice(1));
        let at = 0;
        const peek = () => list[at], take = () => list[at++];
        const expect = (t) => (take() === t ? t : fail(`expected ${t}`));
        const sum = () => { let v = product(); while (peek() === "+" || peek() === "-") v = take() === "+" ? v + product() : v - product(); return v; };
        const product = () => {
          let v = power();
          while (peek() === "*" || peek() === "/") {
            if (take() === "*") v *= power();
            else { const d = power(); if (d === 0) fail("divides by zero"); v /= d; }
          }
          return v;
        };
        const power = () => { const base = unary(); return peek() === "^" ? (take(), base ** power()) : base; };
        const unary = () => (peek() === "-" ? (take(), -unary()) : atom());
        const atom = () => {
          const t = take();
          if (t === undefined) fail("stops too soon");
          if (t === "(") { const v = sum(); expect(")"); return v; }
          if (/^[\d.]/.test(t)) return Number(t);
          if (/^[A-Z]+\d+$/.test(t)) return valueOf(t);
          if (FUNCTIONS[t]) {
            expect("(");
            const values = [];
            do {
              const from = take();
              if (!/^[A-Z]+\d+$/.test(from ?? "")) fail(`${t} needs cells, like ${t}(A1:A5)`);
              if (peek() === ":") {
                take();
                const a = parseName(from), b = parseName(take() ?? "");
                if (!onSheet(a) || !onSheet(b)) fail("that block is off the sheet");
                for (let r = Math.min(a.row, b.row); r <= Math.max(a.row, b.row); r++) {
                  for (let c = Math.min(a.col, b.col); c <= Math.max(a.col, b.col); c++) {
                    // Empty cells and words are skipped, as in a real spreadsheet
                    const inside = cell(`${COLS[c]}${r + 1}`);
                    if (inside.error) fail(`${COLS[c]}${r + 1} has a problem`);
                    if ("value" in inside) values.push(inside.value);
                  }
                }
              } else values.push(valueOf(from));
            } while (peek() === "," && take());
            expect(")");
            return FUNCTIONS[t](values);
          }
          return fail(`doesn't know "${t}"`);
        };
        const value = sum();
        if (at < list.length) fail(`didn't expect "${list[at]}"`);
        result = Number.isFinite(value) ? { value } : { error: "is too large" };
      } catch (problem) {
        result = { error: problem.message };
      }
      busy.delete(name);
      return (done[name] = result);
    }

    const out = {};
    for (let r = 1; r <= ROWS; r++) for (const c of COLS) out[`${c}${r}`] = cell(`${c}${r}`);
    return out;
  }

  // A formula's text after being copied `down` rows and `across` columns: every cell name moves with it.
  function shift(text, down, across = 0) {
    if (!text.trim().startsWith("=")) return text;
    return text.replace(/([A-Za-z])(\d+)/g, (whole, c, r) => {
      const col = COLS.indexOf(c.toUpperCase()) + across, row = Number(r) + down;
      return col < 0 || col >= COLS.length || row < 1 ? whole : `${COLS[col]}${row}`;
    });
  }

  // Copy one cell's text down its column to the bottom of the sheet (or for `count` rows)
  function fillDown(cells, name, count = ROWS) {
    const { col, row } = parseName(name), out = { ...cells };
    for (let r = row + 1; r < Math.min(ROWS, row + 1 + count); r++) out[`${COLS[col]}${r + 1}`] = shift(cells[name] ?? "", r - row);
    return out;
  }

  const show = (result) => ("error" in result ? "?" : "text" in result ? result.text : `${Math.round(result.value * 100) / 100}`.replace(/\B(?=(\d{3})+(?!\d))/g, (m, _, o, s) => (s.indexOf(".") >= 0 && o > s.indexOf(".") ? "" : ",")));

  return { COLS, ROWS, evaluate, shift, fillDown, show, parseName };
})();

if (typeof globalThis !== "undefined") globalThis.SheetModel = SheetModel;
