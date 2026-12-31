// content/sims/park-planner/model.js - The arithmetic behind the park planner: scale, area, cost, and lines of fit.
//
// Everything on the plot is stored in grid squares. One square stands for `scale` meters, so
//     a real length = squares × scale          a real area = squares² × scale²
// which is why doubling the scale makes every area four times as large.
// No drawing happens here, so the numbers can be tested without a browser (tools/tests/park-model.test.mjs).

const ParkModel = (() => {
  const COLS = 24;
  const ROWS = 16;

  // Invented prices in USD, chosen to be easy to work with by hand.
  // `by` says what is counted: square meters, meters of edge, or the number of things.
  const KINDS = {
    lawn: { label: "Lawn", shape: "rect", by: "area", price: 8, w: 6, h: 4 },
    path: { label: "Path", shape: "rect", by: "area", price: 40, w: 6, h: 1 },
    play: { label: "Playground", shape: "rect", by: "area", price: 90, w: 4, h: 3 },
    flowers: { label: "Flower bed", shape: "rect", by: "area", price: 25, w: 3, h: 2 },
    pond: { label: "Pond", shape: "circle", by: "area", price: 110, edge: 30, r: 2 },
    tree: { label: "Tree", shape: "spot", by: "each", price: 180 },
    bench: { label: "Bench", shape: "spot", by: "each", price: 350 },
  };
  const FENCE_PRICE = 28; // for each meter around the plot

  const shapeOf = (item) => KINDS[item.kind].shape;

  // Real area in square meters. Trees and benches are counted, not measured.
  function area(item, scale) {
    const shape = shapeOf(item);
    if (shape === "rect") return item.w * item.h * scale * scale;
    if (shape === "circle") return Math.PI * item.r * item.r * scale * scale;
    return 0;
  }

  // Real distance around the outside, in meters.
  function edge(item, scale) {
    const shape = shapeOf(item);
    if (shape === "rect") return 2 * (item.w + item.h) * scale;
    if (shape === "circle") return 2 * Math.PI * item.r * scale;
    return 0;
  }

  // One or two priced lines for an item: what is counted, how much of it, the price of one, and the cost.
  function lines(item, scale) {
    const kind = KINDS[item.kind];
    if (kind.by === "each") return [{ label: kind.label, amount: 1, unit: "each", price: kind.price, cost: kind.price }];
    const a = area(item, scale);
    const out = [{ label: kind.label, amount: a, unit: "m²", price: kind.price, cost: a * kind.price }];
    if (kind.edge) {
      const e = edge(item, scale);
      out.push({ label: `${kind.label} edging`, amount: e, unit: "m", price: kind.edge, cost: e * kind.edge });
    }
    return out;
  }

  // The whole bill: like parts added together, the fence if there is one, and the total.
  function bill(items, scale, fenced) {
    const rows = new Map();
    for (const item of items) {
      for (const line of lines(item, scale)) {
        const row = rows.get(line.label) ?? { ...line, amount: 0, cost: 0 };
        row.amount += line.amount;
        row.cost += line.cost;
        rows.set(line.label, row);
      }
    }
    const list = [...rows.values()];
    if (fenced) {
      const around = 2 * (COLS + ROWS) * scale;
      list.push({ label: "Fence", amount: around, unit: "m", price: FENCE_PRICE, cost: around * FENCE_PRICE });
    }
    return { rows: list, total: list.reduce((sum, row) => sum + row.cost, 0) };
  }

  // The box an item takes up, in squares: left, top, right, bottom.
  function box(item) {
    const shape = shapeOf(item);
    if (shape === "rect") return [item.x, item.y, item.x + item.w, item.y + item.h];
    if (shape === "circle") return [item.x - item.r, item.y - item.r, item.x + item.r, item.y + item.r];
    return [item.x, item.y, item.x + 1, item.y + 1];
  }

  function inside(item) {
    const [l, t, r, b] = box(item);
    if (shapeOf(item) !== "spot" && (r - l < 1 || b - t < 1)) return false;
    return l >= 0 && t >= 0 && r <= COLS && b <= ROWS;
  }

  // Do two items share ground? Edges that only touch don't count.
  function overlap(a, b) {
    const [sa, sb] = [shapeOf(a), shapeOf(b)];
    if (sa === "circle" && sb === "circle") return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r - 1e-9;
    if (sa === "circle" || sb === "circle") {
      const [circle, other] = sa === "circle" ? [a, b] : [b, a];
      const [l, t, r, bt] = box(other);
      const nx = Math.max(l, Math.min(circle.x, r));
      const ny = Math.max(t, Math.min(circle.y, bt));
      return Math.hypot(circle.x - nx, circle.y - ny) < circle.r - 1e-9;
    }
    const [al, at, ar, ab] = box(a);
    const [bl, bt, br, bb] = box(b);
    return al < br && bl < ar && at < bb && bt < ab;
  }

  // Ground can only be one thing. A tree or bench may stand on anything but the pond, and not on each other.
  function clash(a, b) {
    const [sa, sb] = [shapeOf(a), shapeOf(b)];
    if (sa === "spot" && sb === "spot") return a.x === b.x && a.y === b.y;
    if (sa === "spot" || sb === "spot") {
      const other = sa === "spot" ? b : a;
      return other.kind === "pond" && overlap(a, b);
    }
    return overlap(a, b);
  }

  // Can `item` go here, given everything else on the plot?
  function allowed(items, item) {
    return inside(item) && items.every((other) => other === item || !clash(other, item));
  }

  // A new item of this kind in the first free place, reading the plot like a page. Null when the plot is full.
  function place(items, kind) {
    const k = KINDS[kind];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const item = k.shape === "rect" ? { kind, x, y, w: k.w, h: k.h } : k.shape === "circle" ? { kind, x, y, r: k.r } : { kind, x, y };
        if (allowed(items, item)) return item;
      }
    }
    return null;
  }

  // Share of the plot each kind of ground covers, as a fraction from 0 to 1.
  function cover(items) {
    const plot = COLS * ROWS;
    const out = {};
    for (const item of items) out[item.kind] = (out[item.kind] ?? 0) + area(item, 1) / plot;
    return out;
  }

  // Length of a walking route through grid corners, in meters. A slanted step uses the Pythagorean theorem.
  function routeLength(points, scale) {
    let squares = 0;
    for (let i = 1; i < points.length; i++) squares += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    return squares * scale;
  }

  // The same numbers every time for the same seed, so a test can be repeated.
  function random(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // One person timed over a distance. People walk at about 1.1 to 1.6 meters a second,
  // and a stopwatch is pressed a little early or late.
  function timedWalk(meters, rnd) {
    const speed = 1.1 + 0.5 * (rnd() + rnd()) / 2 + 0.25 * (rnd() - 0.5);
    const thumb = (rnd() - 0.5) * 3;
    return Math.max(1, meters / speed + thumb);
  }

  // The line through the origin that best fits the points: time = slope × distance.
  // It makes the squares of the misses as small as they can be.
  function bestSlope(points) {
    let top = 0, bottom = 0;
    for (const { x, y } of points) { top += x * y; bottom += x * x; }
    return bottom ? top / bottom : 0;
  }

  // The usual line of best fit, y = slope × x + start.
  function bestLine(points) {
    const n = points.length;
    if (n < 2) return { slope: 0, start: n ? points[0].y : 0 };
    const mx = points.reduce((s, q) => s + q.x, 0) / n;
    const my = points.reduce((s, q) => s + q.y, 0) / n;
    let top = 0, bottom = 0;
    for (const { x, y } of points) { top += (x - mx) * (y - my); bottom += (x - mx) ** 2; }
    const slope = bottom ? top / bottom : 0;
    return { slope, start: my - slope * mx };
  }

  // How far the points sit from the line time = slope × distance, on average, in seconds.
  function typicalMiss(points, slope) {
    if (!points.length) return 0;
    return points.reduce((s, { x, y }) => s + Math.abs(y - slope * x), 0) / points.length;
  }

  // The same misses as a share of the predicted times: all the seconds missed over all the seconds predicted.
  // A slow walker is slow the whole way, so misses grow with distance, and a share fits a route of any length.
  function missShare(points, slope) {
    const predicted = points.reduce((s, { x }) => s + slope * x, 0);
    return predicted > 0 ? points.reduce((s, { x, y }) => s + Math.abs(y - slope * x), 0) / predicted : 0;
  }
  // An honest give or take for a predicted time: twice the typical miss. The typical miss is an average,
  // so about half of all walks miss by more than it; most land inside twice it.
  const giveOrTake = (points, slope, predicted) => 2 * missShare(points, slope) * predicted;

  // ---------- keeping a park ----------
  // A park as a few short values, small enough to be kept beside a notebook entry, and back again.
  // One part is a letter for its kind, then its place and size as single characters (0-9, a-z for 10 to 35).
  const LETTERS = { lawn: "l", path: "p", play: "y", flowers: "f", pond: "o", tree: "t", bench: "b" };
  const KIND_OF = Object.fromEntries(Object.entries(LETTERS).map(([kind, letter]) => [letter, kind]));
  const digit = (n) => Math.max(0, Math.min(35, Math.round(n))).toString(36);

  function pack(park) {
    const parts = park.items.map((item) => {
      const shape = KINDS[item.kind].shape;
      return LETTERS[item.kind] + digit(item.x) + digit(item.y) + (shape === "rect" ? digit(item.w) + digit(item.h) : shape === "circle" ? digit(item.r) : "");
    });
    const out = { scale: park.scale, fenced: !!park.fenced, budget: park.budget, slope: park.slope, route: park.route.slice(0, 100).map((q) => digit(q.x) + digit(q.y)).join("") };
    // Up to eight values of at most 200 characters each: about 280 parts, more than the plot can hold
    let line = "", n = 1;
    for (const part of parts) {
      if (line.length + part.length + 1 > 200) { if (n < 8) out[`parts${n++}`] = line; line = ""; }
      line += (line ? "." : "") + part;
    }
    if (n <= 8) out[`parts${n}`] = line;
    return out;
  }

  // Anything can arrive here, so every value is checked and a part that doesn't fit is left out
  function unpack(kept) {
    const park = { scale: 2, fenced: false, budget: 40000, slope: 1, items: [], route: [] };
    if (!kept || typeof kept !== "object") return park;
    if ([1, 2, 5].includes(Number(kept.scale))) park.scale = Number(kept.scale);
    park.fenced = kept.fenced === true;
    const budget = Number(kept.budget), slope = Number(kept.slope);
    if (budget >= 10000 && budget <= 150000) park.budget = Math.round(budget / 5000) * 5000;
    if (slope >= 0.3 && slope <= 1.5) park.slope = Math.round(slope * 100) / 100;
    const num = (ch) => (/^[0-9a-z]$/.test(ch ?? "") ? parseInt(ch, 36) : NaN);
    for (let n = 1; n <= 8; n++) {
      const line = kept[`parts${n}`];
      if (typeof line !== "string") continue;
      for (const part of line.split(".")) {
        const kind = KIND_OF[part[0]];
        if (!kind) continue;
        const shape = KINDS[kind].shape, [x, y, a, b] = [1, 2, 3, 4].map((i) => num(part[i]));
        const item = shape === "rect" ? { kind, x, y, w: a, h: b } : shape === "circle" ? { kind, x, y, r: a } : { kind, x, y };
        if (Object.values(item).some((v) => typeof v === "number" && !Number.isFinite(v))) continue;
        if ((shape === "rect" && (a < 1 || b < 1)) || (shape === "circle" && a < 1)) continue;
        if (allowed(park.items, item)) park.items.push(item);
      }
    }
    if (typeof kept.route === "string") {
      for (let i = 0; i + 1 < kept.route.length && park.route.length < 100; i += 2) {
        const x = num(kept.route[i]), y = num(kept.route[i + 1]);
        if (x >= 0 && x <= COLS && y >= 0 && y <= ROWS) park.route.push({ x, y });
      }
    }
    return park;
  }

  return {
    pack, unpack,
    COLS, ROWS, KINDS, FENCE_PRICE,
    shapeOf, area, edge, lines, bill, box, inside, overlap, clash, allowed, place, cover,
    routeLength, random, timedWalk, bestSlope, bestLine, typicalMiss, missShare, giveOrTake,
  };
})();

if (typeof globalThis !== "undefined") globalThis.ParkModel = ParkModel;
