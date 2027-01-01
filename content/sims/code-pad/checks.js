// code-pad/checks.js - Decides whether a learner's program does what its lesson asks, and runs the learner's own tests.
// It has no screen of its own, so the same code runs in the pad and in tools/py.test.mjs, which proves that every
// lesson's checks can be passed and that the starting program doesn't already pass them.

(() => {
  const { Py } = globalThis;
  const show = (v) => Py.repr(v);
  function check(c, source, starter = {}) {
    if (c.has) return { pass: new RegExp(c.has, "m").test(source) };
    if (c.lacks) return { pass: !new RegExp(c.lacks, "m").test(source) };
    // `runs: 2` runs the program again with the files the first run left, to check that it remembers
    let r, files = c.files ?? starter.files;
    for (let n = 0; n < (c.runs ?? 1); n++) {
      r = Py.run(source, { inputs: c.inputs ?? starter.inputs ?? [], seed: c.seed ?? 1, maxSteps: 400000, files });
      if (r.machine) files = Object.fromEntries(r.machine.files);
    }
    // A program that stops to ask, with nothing typed for it, hasn't gone wrong: `asks` and the tests allow for that
    if (r.error && !((c.call || c.asks || c.tests) && r.error.type === "EOFError")) return { pass: false, note: `Line ${r.error.line}: ${r.error.type}: ${r.error.message}` };
    if (c.call) {
      const got = Py.callIn(r.machine, c.call, (c.args ?? []).map(Py.toPy));
      if (got.error) return { pass: false, note: `${got.error.type}: ${got.error.message}` };
      return Py.eq(got.value, Py.toPy(c.want)) ? { pass: true } : { pass: false, note: `It gave ${show(got.value)}.` };
    }
    if (c.name) { const v = r.machine.globals.vars.get(c.name); return v !== undefined && Py.eq(v, Py.toPy(c.want)) ? { pass: true } : { pass: false, note: v === undefined ? `There is no name ${c.name}.` : `${c.name} holds ${show(v)}.` }; }
    if (c.tests) { const t = tests(source, starter); return { pass: t.ok && t.rows.length > 0 && t.rows.every((x) => x.pass), note: t.rows.length ? "" : "There are no test_ functions yet." }; }
    // A key press: the player (the turtle-shaped one) must end higher (rise: 1) or lower (rise: -1) than it was
    if (c.press) {
      const turtles = r.machine.turtle?.turtles ?? [], player = turtles.find((t) => t.shape === "turtle") ?? turtles.find((t) => t.used), before = player?.y;
      const out = Py.turtle.play(r.machine, { ms: 0, keys: [{ at: 0, key: c.press }] });
      if (out.error) return { pass: false, note: `Line ${out.error.line}: ${out.error.type}: ${out.error.message}` };
      return player && Math.sign(player.y - before) === c.rise ? { pass: true } : { pass: false, note: `The player did not move ${c.rise > 0 ? "up" : "down"}.` };
    }
    // A ball in a box: watched over many frames, it reaches the floor and the ceiling and never goes past `walls`
    if (c.walls) {
      const turtles = r.machine.turtle?.turtles ?? [], ball = turtles.find((t) => t.shape === "circle") ?? turtles.find((t) => t.used);
      let low = 0, high = 0;
      for (let n = 0; n < 1000 && ball; n++) {
        const out = Py.turtle.play(r.machine, { ms: 0 });
        if (out.error) return { pass: false, note: `Line ${out.error.line}: ${out.error.type}: ${out.error.message}` };
        low = Math.min(low, ball.y); high = Math.max(high, ball.y);
        if (Math.abs(ball.y) > c.walls) return { pass: false, note: "The ball went off the top or the bottom of the board." };
      }
      return high > 160 && low < -160 ? { pass: true } : { pass: false, note: "The ball never got to both the floor and the ceiling." };
    }
    // A drawing: how many lines, whether the pen came back to where it began, how many filled shapes, how many pen colors
    if (c.drawn) {
      const scene = r.machine.turtle, items = scene?.items ?? [], lines = items.filter((i) => i.k === "line");
      const first = lines[0], last = lines[lines.length - 1], colors = new Set(lines.map((i) => i.color)).size, fills = items.filter((i) => i.k === "fill" && i.done && i.points.length > 2).length;
      const closed = !!first && Math.hypot(last.x2 - first.x1, last.y2 - first.y1) < 1;
      const short = [c.drawn.lines && lines.length < c.drawn.lines && `It drew ${lines.length} ${lines.length === 1 ? "line" : "lines"}.`, c.drawn.most && lines.length > c.drawn.most && `It drew ${lines.length} lines.`,
        c.drawn.closed && !closed && "The pen did not end where it began.", c.drawn.fills && fills < c.drawn.fills && "Nothing is filled in yet.", c.drawn.colors && colors < c.drawn.colors && `It used ${colors} pen ${colors === 1 ? "color" : "colors"}.`].filter(Boolean);
      return short.length ? { pass: false, note: short.join(" ") } : { pass: true };
    }
    // A bar chart: one filled bar for each row, side by side, its height the value's share of `tall`.
    // With `label`, each row's own text is written below the line the bars stand on, under its bar
    if (c.chart) {
      const held = r.machine.globals.vars.get(c.chart.rows);
      const rows = Array.isArray(held) ? held.map((row) => ({ value: Number(row.get?.(c.chart.value)), label: c.chart.label ? String(row.get?.(c.chart.label) ?? "") : "" })) : [];
      if (!rows.length || rows.some((row) => !Number.isFinite(row.value))) return { pass: false, note: `The list ${c.chart.rows} no longer holds the table's rows.` };
      const items = r.machine.turtle?.items ?? [];
      const bars = items.filter((i) => i.k === "fill" && i.done && i.points.length > 2).map((i) => {
        const xs = i.points.map((p) => p[0]), ys = i.points.map((p) => p[1]);
        return { left: Math.min(...xs), right: Math.max(...xs), tall: Math.max(...ys) - Math.min(...ys) };
      });
      if (bars.length !== rows.length) return { pass: false, note: `It filled ${bars.length} ${bars.length === 1 ? "shape" : "shapes"} for ${rows.length} rows.` };
      if (c.chart.label) {
        const texts = items.filter((i) => i.k === "text");
        const missing = rows.find((row, n) => !texts.some((t) => t.text.includes(row.label) && t.y < c.chart.base && t.x > bars[n].left - 15 && t.x < bars[n].right + 15));
        return missing ? { pass: false, note: `${missing.label} is not written under its bar.` } : { pass: true };
      }
      if (bars.some((a, n) => bars.some((b, m) => m > n && a.left < b.right - 1 && b.left < a.right - 1))) return { pass: false, note: "Some bars are drawn over each other." };
      const most = Math.max(...rows.map((row) => row.value));
      const off = rows.findIndex((row, n) => Math.abs(bars[n].tall - (row.value * c.chart.tall) / most) > 1);
      return off < 0 ? { pass: true } : { pass: false, note: `Bar ${off + 1} is ${Math.round(bars[off].tall)} steps tall.` };
    }
    const clean = (s) => s.replace(/[ \t]+$/gm, "").trim();
    // A file the program should leave behind: its whole text, or a pattern in it
    if (c.file) {
      const text = r.machine.files.get(c.file);
      if (text === undefined) return { pass: false, note: `There is no file called ${c.file}.` };
      const ok = c.holds !== undefined ? clean(text) === clean(c.holds) : new RegExp(c.matches, "m").test(text);
      return ok ? { pass: true } : { pass: false, note: `${c.file} holds:\n${clean(text) || "(nothing)"}` };
    }
    if (c.out !== undefined) return clean(r.out) === clean(c.out) ? { pass: true } : { pass: false, note: `It printed:\n${clean(r.out) || "(nothing)"}` };
    if (c.prints) return new RegExp(c.prints, "m").test(r.out) ? { pass: true } : { pass: false, note: `It printed:\n${clean(r.out) || "(nothing)"}` };
    return { pass: true };
  }
  // Like pytest: every function whose name starts with test_ is called, and passes if no assert fails
  function tests(source, starter = {}) {
    const r = Py.run(source, { inputs: starter.inputs ?? [], seed: 1, maxSteps: 400000, files: starter.files });
    if (r.error && r.error.type !== "EOFError") return { ok: false, error: r.error, rows: [] };
    const lines = source.split("\n");
    const rows = r.machine.names().functions.filter((n) => n.startsWith("test_")).map((name) => {
      const got = Py.callIn(r.machine, name, []);
      return got.error ? { name, pass: false, note: `line ${got.error.line}: ${(lines[got.error.line - 1] ?? "").trim()}${got.error.type === "AssertionError" ? (got.error.message ? ` (${got.error.message})` : "") : `: ${got.error.type}: ${got.error.message}`}` } : { name, pass: true };
    });
    return { ok: true, rows };
  }

  globalThis.PadChecks = { check, tests };
})();
