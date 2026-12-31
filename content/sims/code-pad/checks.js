// code-pad/checks.js - Decides whether a learner's program does what its lesson asks, and runs the learner's own tests.
// It has no screen of its own, so the same code runs in the pad and in tools/py.test.mjs, which proves that every
// lesson's checks can be passed and that the starting program doesn't already pass them.

(() => {
  const { Py } = globalThis;
  const show = (v) => Py.repr(v);
  function check(c, source, starter = {}) {
    if (c.has) return { pass: new RegExp(c.has, "m").test(source) };
    if (c.lacks) return { pass: !new RegExp(c.lacks, "m").test(source) };
    const r = Py.run(source, { inputs: c.inputs ?? starter.inputs ?? [], seed: c.seed ?? 1, maxSteps: 400000 });
    if (r.error && !(c.call && r.error.type === "EOFError")) return { pass: false, note: `Line ${r.error.line}: ${r.error.type}: ${r.error.message}` };
    if (c.call) {
      const got = Py.callIn(r.machine, c.call, (c.args ?? []).map(Py.toPy));
      if (got.error) return { pass: false, note: `${got.error.type}: ${got.error.message}` };
      return Py.eq(got.value, Py.toPy(c.want)) ? { pass: true } : { pass: false, note: `It gave ${show(got.value)}.` };
    }
    if (c.name) { const v = r.machine.globals.vars.get(c.name); return v !== undefined && Py.eq(v, Py.toPy(c.want)) ? { pass: true } : { pass: false, note: v === undefined ? `There is no name ${c.name}.` : `${c.name} holds ${show(v)}.` }; }
    if (c.tests) { const t = tests(source, starter); return { pass: t.ok && t.rows.length > 0 && t.rows.every((x) => x.pass), note: t.rows.length ? "" : "There are no test_ functions yet." }; }
    const clean = (s) => s.replace(/[ \t]+$/gm, "").trim();
    if (c.out !== undefined) return clean(r.out) === clean(c.out) ? { pass: true } : { pass: false, note: `It printed:\n${clean(r.out) || "(nothing)"}` };
    if (c.prints) return new RegExp(c.prints, "m").test(r.out) ? { pass: true } : { pass: false, note: `It printed:\n${clean(r.out) || "(nothing)"}` };
    return { pass: true };
  }
  // Like pytest: every function whose name starts with test_ is called, and passes if no assert fails
  function tests(source, starter = {}) {
    const r = Py.run(source, { inputs: starter.inputs ?? [], seed: 1, maxSteps: 400000 });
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
