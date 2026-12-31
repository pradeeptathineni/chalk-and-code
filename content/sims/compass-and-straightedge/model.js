// content/sims/compass-and-straightedge/model.js - The geometry behind the compass and straightedge: where lines and circles cross, and whether a challenge is solved.
//
// A board holds points (with a letter each) and shapes: a line through two points, or a circle with a center
// and a point it passes through. Those are the only two things the tools can make, as in Euclid's Elements.
// Distances are in board units, with y growing downward as on a screen.
// No drawing here, so it can be tested without a browser (tools/tests/compass.test.mjs).

const GeoModel = (() => {
  const EPS = 1e-6;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const point = (board, label) => board.points.find((q) => q.label === label);
  const radius = (board, circle) => dist(point(board, circle.c), point(board, circle.p));

  // A line as a point and a unit direction
  function along(board, line) {
    const a = point(board, line.a), b = point(board, line.b), d = dist(a, b);
    return { x: a.x, y: a.y, dx: (b.x - a.x) / d, dy: (b.y - a.y) / d };
  }

  // How far a point is from a shape (0 when it lies on it)
  function gap(board, shape, q) {
    if (shape.kind === "circle") return Math.abs(dist(q, point(board, shape.c)) - radius(board, shape));
    const l = along(board, shape);
    return Math.abs((q.x - l.x) * l.dy - (q.y - l.y) * l.dx);
  }

  // The nearest place on a shape to a point
  function nearest(board, shape, q) {
    if (shape.kind === "circle") {
      const c = point(board, shape.c), d = dist(q, c) || 1, r = radius(board, shape);
      return { x: c.x + ((q.x - c.x) / d) * r, y: c.y + ((q.y - c.y) / d) * r };
    }
    const l = along(board, shape), t = (q.x - l.x) * l.dx + (q.y - l.y) * l.dy;
    return { x: l.x + t * l.dx, y: l.y + t * l.dy };
  }

  // Every place two shapes cross: none, one, or two points
  function crossings(board, s, t) {
    if (s.kind === "line" && t.kind === "line") {
      const a = along(board, s), b = along(board, t), det = a.dx * b.dy - a.dy * b.dx;
      if (Math.abs(det) < EPS) return [];
      const k = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / det;
      return [{ x: a.x + k * a.dx, y: a.y + k * a.dy }];
    }
    if (s.kind === "circle" && t.kind === "circle") {
      const a = point(board, s.c), b = point(board, t.c), r = radius(board, s), R = radius(board, t), d = dist(a, b);
      if (d < EPS || d > r + R + EPS || d < Math.abs(r - R) - EPS) return [];
      const k = (d * d + r * r - R * R) / (2 * d), h = Math.sqrt(Math.max(0, r * r - k * k));
      const mx = a.x + (k * (b.x - a.x)) / d, my = a.y + (k * (b.y - a.y)) / d;
      const [ox, oy] = [(-(b.y - a.y) / d) * h, ((b.x - a.x) / d) * h];
      return h < EPS ? [{ x: mx, y: my }] : [{ x: mx + ox, y: my + oy }, { x: mx - ox, y: my - oy }];
    }
    const [line, circle] = s.kind === "line" ? [s, t] : [t, s];
    const l = along(board, line), c = point(board, circle.c), r = radius(board, circle);
    const k = (c.x - l.x) * l.dx + (c.y - l.y) * l.dy;
    const foot = { x: l.x + k * l.dx, y: l.y + k * l.dy }, off = dist(foot, c);
    if (off > r + EPS) return [];
    const h = Math.sqrt(Math.max(0, r * r - off * off));
    return h < EPS ? [foot] : [{ x: foot.x + h * l.dx, y: foot.y + h * l.dy }, { x: foot.x - h * l.dx, y: foot.y - h * l.dy }];
  }

  const nextLabel = (board) => [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].find((c) => !point(board, c)) ?? `P${board.points.length}`;

  // The point at this place, made if it isn't there yet
  function mark(board, q, label) {
    const found = board.points.find((other) => dist(other, q) < EPS);
    if (found) return found;
    const made = { x: q.x, y: q.y, label: label ?? nextLabel(board) };
    board.points.push(made);
    return made;
  }

  function addLine(board, a, b) {
    if (a === b) return null;
    const twin = board.shapes.find((s) => s.kind === "line" && gap(board, s, point(board, a)) < EPS && gap(board, s, point(board, b)) < EPS);
    if (twin) return twin;
    const line = { kind: "line", a, b };
    board.shapes.push(line);
    return line;
  }

  function addCircle(board, c, p) {
    if (c === p) return null;
    const twin = board.shapes.find((s) => s.kind === "circle" && s.c === c && Math.abs(radius(board, s) - dist(point(board, c), point(board, p))) < EPS);
    if (twin) return twin;
    const circle = { kind: "circle", c, p };
    board.shapes.push(circle);
    return circle;
  }

  // Where a tap lands: on a point that is there, else where two shapes cross, else on one shape, else in open space.
  // `reach` is how close counts, in board units.
  function snap(board, q, reach) {
    let best = null;
    const offer = (place, kind, d) => { if (d < reach && (!best || d < best.d)) best = { ...place, kind, d }; };
    for (const other of board.points) offer(other, "point", dist(other, q));
    if (best) return best;
    for (let i = 0; i < board.shapes.length; i++) {
      for (let j = i + 1; j < board.shapes.length; j++) {
        for (const x of crossings(board, board.shapes[i], board.shapes[j])) offer(x, "crossing", dist(x, q));
      }
    }
    if (best) return best;
    for (const shape of board.shapes) { const on = nearest(board, shape, q); offer(on, "shape", dist(on, q)); }
    return best ?? { x: q.x, y: q.y, kind: "free", d: 0 };
  }

  const lineThrough = (board, a, b) => board.shapes.some((s) => s.kind === "line" && gap(board, s, a) < EPS && gap(board, s, b) < EPS);

  // ---------- challenges ----------
  // Each has the points and shapes you are given, a goal, a check, and one way to do it (`steps`),
  // which the "Show the next step" button plays and the tests run.

  const CHALLENGES = {
    triangle: {
      label: "Equal-sided triangle",
      goal: "Build a triangle on AB with all three sides equal.",
      given: { points: [{ x: -13, y: 8, label: "A" }, { x: 13, y: 8, label: "B" }], shapes: [{ kind: "line", a: "A", b: "B" }] },
      steps: [
        { circle: ["A", "B"], say: "Compass point on A, pencil on B: every point on this circle is as far from A as B is." },
        { circle: ["B", "A"], say: "The same from B. Every point on this circle is as far from B as A is." },
        { cross: [1, 2], pick: "upper", name: "C", say: "C is on both circles, so it is the same distance from A and from B: the length AB." },
        { line: ["A", "C"], say: "Join A to C." },
        { line: ["B", "C"], say: "Join B to C. All three sides are radii of equal circles, so they are equal." },
      ],
      solved(board) {
        const a = point(board, "A"), b = point(board, "B"), side = dist(a, b);
        return board.points.some((c) => Math.abs(dist(c, a) - side) < EPS && Math.abs(dist(c, b) - side) < EPS && lineThrough(board, a, c) && lineThrough(board, b, c));
      },
      done: "Solved: three equal sides, with no measuring.",
    },
    halve: {
      label: "Halve a line",
      goal: "Draw the line that cuts AB exactly in half, at a right angle.",
      given: { points: [{ x: -13, y: 0, label: "A" }, { x: 13, y: 0, label: "B" }], shapes: [{ kind: "line", a: "A", b: "B" }] },
      steps: [
        { circle: ["A", "B"], say: "A circle around A, through B." },
        { circle: ["B", "A"], say: "The same size of circle around B." },
        { cross: [1, 2], pick: "upper", name: "C", say: "C is equally far from A and B." },
        { cross: [1, 2], pick: "lower", name: "D", say: "So is D, on the other side." },
        { line: ["C", "D"], say: "Every point on line CD is equally far from A and B, so it crosses AB at its middle, squarely." },
      ],
      solved(board) {
        const a = point(board, "A"), b = point(board, "B"), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        return board.shapes.some((s) => {
          if (s.kind !== "line" || s.given) return false;
          const l = along(board, s);
          return gap(board, s, mid) < EPS && Math.abs(l.dx * (b.x - a.x) + l.dy * (b.y - a.y)) < EPS;
        });
      },
      done: "Solved: that line meets AB at its midpoint and at a right angle.",
    },
    angle: {
      label: "Halve an angle",
      goal: "Draw the line from V that cuts the angle into two equal angles.",
      given: {
        points: [{ x: -22, y: 14, label: "V" }, { x: 20, y: 14, label: "P" }, { x: 12, y: -16, label: "Q" }],
        shapes: [{ kind: "line", a: "V", b: "P" }, { kind: "line", a: "V", b: "Q" }],
      },
      steps: [
        { on: 0, from: "V", toward: "P", far: 18, name: "A", say: "Mark any point A on one arm." },
        { circle: ["V", "A"], say: "A circle around V through A reaches the same distance along both arms." },
        { cross: [1, 2], pick: "near:Q", name: "B", say: "B is where it crosses the other arm. VA and VB are equal." },
        { circle: ["A", "B"], say: "A circle around A, through B." },
        { circle: ["B", "A"], say: "The same size around B." },
        { cross: [3, 4], pick: "far:V", name: "C", say: "C is equally far from A and from B." },
        { line: ["V", "C"], say: "Triangles VAC and VBC have the same three sides, so the angles at V match: the angle is cut in half." },
      ],
      solved(board) {
        const v = point(board, "V"), p = point(board, "P"), q = point(board, "Q");
        const [a, b] = [Math.atan2(p.y - v.y, p.x - v.x), Math.atan2(q.y - v.y, q.x - v.x)];
        const mid = (a + b) / 2;
        return board.shapes.some((s) => {
          if (s.kind !== "line" || s.given) return false;
          const l = along(board, s);
          return gap(board, s, v) < EPS && Math.abs(l.dx * Math.sin(mid) - l.dy * Math.cos(mid)) < EPS;
        });
      },
      done: "Solved: the two angles at V are equal.",
    },
    hexagon: {
      label: "Six around a circle",
      goal: "Mark six points equally spaced around the circle, starting at A.",
      given: { points: [{ x: 0, y: 0, label: "O" }, { x: 20, y: 0, label: "A" }], shapes: [{ kind: "circle", c: "O", p: "A" }] },
      steps: [
        { circle: ["A", "O"], say: "Keep the compass at the circle's own radius. A circle around A through O." },
        { cross: [0, 1], pick: "upper", name: "B", say: "B is one radius from A, measured straight across." },
        { circle: ["B", "O"], say: "Step the compass on to B." },
        { cross: [0, 2], pick: "far:A", name: "C", say: "C is one radius from B." },
        { circle: ["C", "O"], say: "Step on to C." },
        { cross: [0, 3], pick: "far:B", name: "D", say: "D is straight across the circle from A." },
        { circle: ["D", "O"], say: "Step on to D." },
        { cross: [0, 4], pick: "far:C", name: "E", say: "E." },
        { circle: ["E", "O"], say: "Step on to E." },
        { cross: [0, 5], pick: "far:D", name: "F", say: "F. One more step would land back on A: the radius fits around its own circle exactly six times." },
      ],
      solved(board) {
        const o = point(board, "O"), a = point(board, "A");
        for (let k = 1; k < 6; k++) {
          const t = (k * Math.PI) / 3;
          const want = { x: o.x + (a.x - o.x) * Math.cos(t) - (a.y - o.y) * Math.sin(t), y: o.y + (a.x - o.x) * Math.sin(t) + (a.y - o.y) * Math.cos(t) };
          if (!board.points.some((q) => dist(q, want) < EPS)) return false;
        }
        return true;
      },
      done: "Solved: six equal steps around. Join them for a regular hexagon.",
    },
    free: {
      label: "Free play",
      goal: "Draw anything you like. Can you make a square? A flower of six petals?",
      given: { points: [{ x: -10, y: 4, label: "A" }, { x: 10, y: 4, label: "B" }], shapes: [] },
      steps: [],
      solved: () => false,
      done: "",
    },
  };

  function start(name) {
    const given = CHALLENGES[name].given;
    return {
      points: given.points.map((q) => ({ ...q, given: true })),
      shapes: given.shapes.map((s) => ({ ...s, given: true })),
    };
  }

  // Do one written step on a board
  function apply(board, step) {
    if (step.circle) return addCircle(board, ...step.circle);
    if (step.line) return addLine(board, ...step.line);
    if (step.cross) {
      const found = crossings(board, board.shapes[step.cross[0]], board.shapes[step.cross[1]]);
      const [how, ref] = step.pick.split(":");
      const from = ref && point(board, ref);
      const score = { upper: (q) => q.y, lower: (q) => -q.y, far: (q) => -dist(q, from), near: (q) => dist(q, from) }[how];
      // A step that asks for a new point skips the ones already marked
      const fresh = found.filter((q) => !board.points.some((other) => dist(other, q) < EPS));
      return mark(board, (fresh.length ? fresh : found).sort((a, b) => score(a) - score(b))[0], step.name);
    }
    const l = along(board, board.shapes[step.on]);
    return mark(board, { x: l.x + l.dx * step.far, y: l.y + l.dy * step.far }, step.name);
  }

  return { EPS, dist, point, radius, along, gap, nearest, crossings, mark, addLine, addCircle, snap, lineThrough, CHALLENGES, start, apply };
})();

if (typeof globalThis !== "undefined") globalThis.GeoModel = GeoModel;
