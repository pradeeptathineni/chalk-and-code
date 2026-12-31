// Reading a ruler and a vernier caliper. No drawing in here. Millimeters throughout.

function vernierModel() {
  // A vernier is a second, sliding scale whose ten divisions span nine millimeters of the main scale.
  // Each of its lines therefore falls a tenth of a millimeter further behind the main scale's lines,
  // so exactly one of them lines up, and which one it is counts the tenths
  const DIVISIONS = 10;
  const STEP = 0.9; // millimeters between the vernier's lines

  // What a perfect reader gets from the caliper: the width to the nearest tenth of a millimeter
  const reading = (width) => Math.round(width * DIVISIONS) / DIVISIONS;

  // The two parts of that reading: whole millimeters on the main scale before the vernier's zero,
  // and which vernier line (0 to 9) sits on a main-scale line
  const parts = (width) => {
    const tenths = Math.round(width * DIVISIONS);
    return { whole: Math.floor(tenths / DIVISIONS), line: tenths % DIVISIONS };
  };

  // Where vernier line i sits along the main scale when the jaws are `width` apart
  const lineAt = (width, i) => width + i * STEP;

  // How far vernier line i is from the nearest main-scale line. The smallest of these marks the match
  const miss = (width, i) => {
    const at = lineAt(width, i);
    return Math.abs(at - Math.round(at));
  };
  const bestLine = (width) => {
    let best = 0;
    for (let i = 1; i < DIVISIONS; i++) if (miss(width, i) < miss(width, best) - 1e-9) best = i;
    return best;
  };

  // How close a reading has to be to count: half a millimeter by eye on a ruler, half a tenth on the caliper
  const allowed = { ruler: 0.5, caliper: 0.05 };
  const judge = (guess, width, tool) => {
    const target = tool === "caliper" ? reading(width) : width;
    const off = guess - target;
    return { ok: Math.abs(off) <= allowed[tool] + 1e-9, off, target };
  };

  // Things to measure, each with the range its width is drawn from
  const things = [
    { name: "a coin", from: 17, to: 30 },
    { name: "a marble", from: 12, to: 25 },
    { name: "a bolt", from: 5, to: 14 },
    { name: "a pencil", from: 6.5, to: 8 },
    { name: "a bottle cap", from: 26, to: 40 },
  ];
  // Pick a thing and a width to the hundredth of a millimeter, from a number between 0 and 1 for each
  const pick = (a, b) => {
    const thing = things[Math.min(things.length - 1, Math.floor(a * things.length))];
    return { name: thing.name, width: Math.round((thing.from + b * (thing.to - thing.from)) * 100) / 100 };
  };

  return { DIVISIONS, STEP, reading, parts, lineAt, miss, bestLine, allowed, judge, things, pick };
}

globalThis.VernierModel = vernierModel();
