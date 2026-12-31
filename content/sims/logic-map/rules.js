// logic-map/rules.js - From a truth table to a circuit, the rules of logic, and the map that makes a circuit smaller.
//
// The rules live here, apart from the drawing, so they can be tested in Node (tools/logic-map.test.mjs).
//   A table of n inputs has 2^n rows. Row number r holds the inputs as the bits of r, A first (A changes slowest).
//   A row whose output is 1 gets one AND gate: each input goes in straight if it is 1 in that row, through a NOT if 0.
//   One OR gate joins every AND. That circuit matches the table, whatever the table is.
//   A block on the map is a set of rows that agree on some inputs and run through every mix of the others.
//   Its AND keeps only the inputs that stay the same. Bigger blocks give smaller ANDs.

const NAMES = ["A", "B", "C", "D"];
// The order of rows and columns on the map: one bit changes at each step, and the last step wraps to the first
const GRAY = [0, 1, 3, 2];

// How many rows a table of n inputs has
const rowsOf = (n) => 1 << n;
// The value of input i (0 is A) in row r of a table with n inputs
const bitOf = (r, i, n) => (r >> (n - 1 - i)) & 1;
// A row's inputs as a string, such as "101"
const rowText = (r, n) => r.toString(2).padStart(n, "0");

// A term is one AND gate: for each input, 1 means straight in, 0 means through a NOT, null means not used.
// The term that is 1 for row r alone
const termOfRow = (r, n) => NAMES.slice(0, n).map((_, i) => bitOf(r, i, n));
// Whether a term is 1 in row r
const termIs = (term, r, n) => term.every((want, i) => want === null || want === bitOf(r, i, n));
// The rows a term covers
const rowsOfTerm = (term, n) => [...Array(rowsOf(n)).keys()].filter((r) => termIs(term, r, n));
// How many inputs a term uses
const sizeOf = (term) => term.filter((want) => want !== null).length;

// A term in words: "A AND NOT B". A term that uses no input is always 1.
function termText(term) {
  const parts = [];
  term.forEach((want, i) => {
    if (want !== null) parts.push(want ? NAMES[i] : `NOT ${NAMES[i]}`);
  });
  return parts.length ? parts.join(" AND ") : "1";
}
// A whole circuit in words: its terms joined by OR. No terms at all is the circuit that is always 0.
function circuitText(terms) {
  if (!terms.length) return "0";
  if (terms.length === 1) return termText(terms[0]);
  return terms.map((t) => (sizeOf(t) > 1 ? `(${termText(t)})` : termText(t))).join(" OR ");
}

// The circuit read straight off a table: one term for each row whose output is 1
const termsOfTable = (outputs, n) => [...Array(rowsOf(n)).keys()].filter((r) => outputs[r]).map((r) => termOfRow(r, n));
// What a list of terms gives in row r
const circuitIs = (terms, r, n) => (terms.some((t) => termIs(t, r, n)) ? 1 : 0);

// The gates a list of terms needs: one NOT for each input used flipped (shared by every AND that wants it),
// one AND for each term of two or more inputs, and one OR when there are two or more terms.
function gatesOf(terms) {
  const flipped = new Set();
  let ands = 0;
  for (const t of terms) {
    t.forEach((want, i) => want === 0 && flipped.add(i));
    if (sizeOf(t) > 1) ands++;
  }
  const or = terms.length > 1 ? 1 : 0;
  return { not: flipped.size, and: ands, or, all: flipped.size + ands + or };
}

// The map. Its cells are the table's rows laid out so that neighbors differ in one input.
//   2 inputs: A down the side, B along the top.     3 inputs: A down the side, BC along the top.
//   4 inputs: AB down the side, CD along the top.
function mapShape(n) {
  const side = n === 4 ? 2 : 1; // inputs named down the side
  const top = n - side;
  return { side, top, rows: 1 << side, cols: 1 << top };
}
// The table row that sits in the map's cell at row y, column x
function rowAt(y, x, n) {
  const { side, top } = mapShape(n);
  const up = side === 2 ? GRAY[y] : y;
  const along = top === 2 ? GRAY[x] : x;
  return (up << top) | along;
}
// Where table row r sits on the map
function cellOf(r, n) {
  const { rows, cols } = mapShape(n);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (rowAt(y, x, n) === r) return { y, x };
  return null;
}
// The labels down the side and along the top, such as ["00", "01", "11", "10"]
function mapLabels(n) {
  const { side, top, rows, cols } = mapShape(n);
  const text = (k, bits) => (bits === 2 ? GRAY[k] : k).toString(2).padStart(bits, "0");
  return { side: [...Array(rows).keys()].map((y) => text(y, side)), top: [...Array(cols).keys()].map((x) => text(x, top)) };
}

// The term for a set of rows, when the set is a block: 1, 2, 4, 8 or 16 rows that agree on some inputs and
// run through every mix of the rest. On the map that is a rectangle, which may wrap around an edge.
// Returns null when the rows are not a block.
function blockTerm(rows, n) {
  const set = [...new Set(rows)];
  if (!set.length) return null;
  const term = NAMES.slice(0, n).map((_, i) => {
    const first = bitOf(set[0], i, n);
    return set.every((r) => bitOf(r, i, n) === first) ? first : null;
  });
  const free = n - sizeOf(term);
  return set.length === 1 << free ? term : null;
}

// Why a set of rows can or can't be circled on a table. Returns { ok, term } or { ok: false, why }.
function judgeBlock(rows, outputs, n) {
  const set = [...new Set(rows)];
  if (!set.length) return { ok: false, why: "Pick some cells first." };
  if (set.some((r) => !outputs[r])) return { ok: false, why: "A circle may hold only 1s. This one holds a 0." };
  if (![1, 2, 4, 8, 16].includes(set.length)) return { ok: false, why: `A circle holds 1, 2, 4, 8 or 16 cells. This one holds ${set.length}.` };
  const term = blockTerm(set, n);
  if (!term) return { ok: false, why: "These cells don't make a rectangle. A circle is a rectangle, and it may wrap around an edge." };
  return { ok: true, term };
}

// Every block of 1s that can't be made bigger (the largest circles that can be drawn on this table)
function largestBlocks(outputs, n) {
  const total = rowsOf(n);
  const blocks = [];
  // Each input is 0, 1 or unused: 3^n candidate terms, at most 81
  const walk = (term) => {
    if (term.length === n) {
      if (rowsOfTerm(term, n).every((r) => outputs[r])) blocks.push(term);
      return;
    }
    for (const want of [0, 1, null]) walk([...term, want]);
  };
  walk([]);
  if (!blocks.length || total === 0) return [];
  const inside = (small, big) => big.every((want, i) => want === null || want === small[i]);
  return blocks.filter((b) => !blocks.some((other) => other !== b && inside(b, other)));
}

// The smallest circuit of this kind for a table: the fewest terms, and among those the fewest inputs into ANDs.
// Tries every choice of largest blocks; a table of four inputs has few enough for that.
function smallest(outputs, n) {
  const ones = [...Array(rowsOf(n)).keys()].filter((r) => outputs[r]);
  if (!ones.length) return [];
  const blocks = largestBlocks(outputs, n).map((term) => ({ term, rows: new Set(rowsOfTerm(term, n)), size: sizeOf(term) }));
  let best = null;
  const cost = (pick) => [pick.length, pick.reduce((sum, b) => sum + b.size, 0)];
  const better = (a, b) => !b || a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  const search = (pick, left) => {
    if (best && pick.length > cost(best)[0]) return;
    if (!left.length) {
      if (better(cost(pick), best && cost(best))) best = [...pick];
      return;
    }
    // Some block must cover the first row still uncovered
    for (const b of blocks) {
      if (!b.rows.has(left[0])) continue;
      pick.push(b);
      search(pick, left.filter((r) => !b.rows.has(r)));
      pick.pop();
    }
  };
  search([], ones);
  // In a steady order for reading: terms that use A first, straight before flipped
  const key = (term) => term.map((want) => (want === 1 ? 0 : want === 0 ? 1 : 2)).join("");
  return best.map((b) => b.term).sort((a, b) => key(a).localeCompare(key(b)));
}

// How a learner's circles stand against the table. terms are the circles drawn so far.
function judgeMap(terms, outputs, n) {
  const ones = [...Array(rowsOf(n)).keys()].filter((r) => outputs[r]);
  const missed = ones.filter((r) => !terms.some((t) => termIs(t, r, n)));
  const best = smallest(outputs, n);
  const [mine, least] = [gatesOf(terms), gatesOf(best)];
  const inputs = (list) => list.reduce((sum, t) => sum + sizeOf(t), 0);
  const done = ones.length > 0 && missed.length === 0;
  const smallestYet = done && terms.length === best.length && inputs(terms) === inputs(best);
  let say;
  if (!ones.length) say = "This table has no 1s, so there is nothing to circle. The output is tied to 0.";
  else if (!terms.length) say = "Circle every 1. Bigger circles make smaller AND gates.";
  else if (!done) say = `${missed.length === 1 ? "One 1 is" : `${missed.length} 1s are`} still outside every circle.`;
  else if (smallestYet) say = `Every 1 is circled, and no circuit of this kind is smaller: ${mine.all} ${mine.all === 1 ? "gate" : "gates"}.`;
  else if (terms.length > best.length) say = `Every 1 is circled, so this circuit is right. It can be done with ${best.length} ${best.length === 1 ? "circle" : "circles"}; you used ${terms.length}.`;
  else if (terms.some((t) => !largestBlocks(outputs, n).some((b) => b.join() === t.join()))) say = "Every 1 is circled, so this circuit is right. One of your circles can grow: a bigger circle drops an input.";
  // Every circle is as big as it can be, but a different choice has bigger ones
  else say = "Every 1 is circled, so this circuit is right. None of your circles can grow, but a different choice of circles makes smaller AND gates.";
  return { missed, done, smallest: smallestYet, gates: mine, least, best, say };
}

// Pairs of circuits for the rules lesson. Each side is a function of the inputs; same says what the tables show.
const not = (x) => (x ? 0 : 1);
const RULES = [
  { id: "demorgan-and", name: "Break the bar over AND", inputs: 2, left: "NOT (A AND B)", right: "NOT A OR NOT B", f: (a, b) => not(a & b), g: (a, b) => not(a) | not(b) },
  { id: "demorgan-or", name: "Break the bar over OR", inputs: 2, left: "NOT (A OR B)", right: "NOT A AND NOT B", f: (a, b) => not(a | b), g: (a, b) => not(a) & not(b) },
  { id: "tempting", name: "A tempting shortcut", inputs: 2, left: "NOT (A AND B)", right: "NOT A AND NOT B", f: (a, b) => not(a & b), g: (a, b) => not(a) & not(b) },
  { id: "double-not", name: "Two NOTs", inputs: 1, left: "NOT (NOT A)", right: "A", f: (a) => not(not(a)), g: (a) => a },
  { id: "swallow", name: "The bigger one swallows", inputs: 2, left: "A OR (A AND B)", right: "A", f: (a, b) => a | (a & b), g: (a) => a },
  { id: "share", name: "Share the AND", inputs: 3, left: "A AND (B OR C)", right: "(A AND B) OR (A AND C)", f: (a, b, c) => a & (b | c), g: (a, b, c) => (a & b) | (a & c) },
  { id: "either-way", name: "Either way", inputs: 2, left: "(A AND B) OR (A AND NOT B)", right: "A", f: (a, b) => (a & b) | (a & not(b)), g: (a) => a },
  { id: "wrong-share", name: "Another tempting one", inputs: 3, left: "A OR (B AND C)", right: "(A OR B) AND C", f: (a, b, c) => a | (b & c), g: (a, b, c) => (a | b) & c },
];
// Both sides of a rule in row r, and whether they agree there
function ruleRow(rule, r) {
  const ins = NAMES.slice(0, rule.inputs).map((_, i) => bitOf(r, i, rule.inputs));
  const [left, right] = [rule.f(...ins), rule.g(...ins)];
  return { ins, left, right, same: left === right };
}
// The rows where a rule's two sides differ. An empty list means the two circuits are the same circuit.
const ruleBreaks = (rule) => [...Array(rowsOf(rule.inputs)).keys()].filter((r) => !ruleRow(rule, r).same);

// Tables to start from. Each is a list of outputs in row order.
const TABLES = {
  // Lit when at least two of three judges say yes
  vote: { name: "Two of three", inputs: 3, outputs: [0, 0, 0, 1, 0, 1, 1, 1] },
  // A car's chime: the key is in (A) and either the door is open (B) or the belt is off (C is 1 when buckled)
  chime: { name: "Car chime", inputs: 3, outputs: [0, 0, 0, 0, 1, 0, 1, 1] },
  // Lit when exactly one input is on
  one: { name: "Only one", inputs: 3, outputs: [0, 1, 1, 0, 1, 0, 0, 0] },
  // A greenhouse fan with four sensors
  fan: { name: "Greenhouse fan", inputs: 4, outputs: [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1] },
  // Four corners of the map: the circle that wraps both ways
  corners: { name: "Four corners", inputs: 4, outputs: [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0] },
  // A checkerboard: nothing can be joined
  checker: { name: "Odd count", inputs: 3, outputs: [0, 1, 1, 0, 1, 0, 0, 1] },
};

// One name for the page and for the test (which loads this file with vm, as a page would)
const LogicMap = { NAMES, GRAY, RULES, TABLES, rowsOf, bitOf, rowText, termOfRow, termIs, rowsOfTerm, sizeOf, termText, circuitText, termsOfTable, circuitIs, gatesOf, mapShape, rowAt, cellOf, mapLabels, blockTerm, judgeBlock, largestBlocks, smallest, judgeMap, ruleRow, ruleBreaks };
