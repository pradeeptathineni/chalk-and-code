// focus-block/model.js - The rules of a focus block: the plan made before it, the clock, and the line kept after it.

(() => {
  const LENGTHS = [{ id: 1, name: "1 minute (a trial run)" }, { id: 10, name: "10 minutes" }, { id: 15, name: "15 minutes" }, { id: 25, name: "25 minutes" }];
  const CUES = ["Right now", "When I sit down at my desk", "When I finish eating", "When I get home", "At 4:00", "At 7:00"];
  const ENDS = [{ id: "done", say: "Finished the step" }, { id: "part", say: "Got part of the way" }, { id: "none", say: "Didn't get going" }];
  const LONG = 60, MOST = 20;

  // Words a learner typed, or handed back by the page: one line, cut to length. A full stop inside would split the kept line, so it becomes a comma.
  const clean = (words) => String(words ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/[.:]+/g, ",").replace(/\s+/g, " ").replace(/^[, ]+|[, ]+$/g, "").slice(0, LONG).trim();
  const plan = (task, step, cue, minutes) => ({ task: clean(task), step: clean(step), cue: CUES.includes(cue) ? cue : CUES[0], minutes: LENGTHS.some((l) => l.id === Number(minutes)) ? Number(minutes) : 10 });
  // What is missing from a plan, in the order to fix it
  const missing = (p) => (!p.task ? "Name the task." : !p.step ? "Name a first step small enough to start in two minutes." : "");
  const sentence = (p) => `${p.cue === "Right now" ? "Right now" : p.cue}, I will ${p.step.charAt(0).toLowerCase()}${p.step.slice(1)}.`;

  // Seconds left, from the clock times, so a sleeping tab can't stretch a block
  const left = (began, now, minutes) => Math.max(0, Math.ceil(minutes * 60 - (now - began) / 1000));
  const face = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  // The minutes really spent, to the nearest one, never more than the block
  const spent = (began, now, minutes) => Math.min(minutes, Math.max(0, Math.round((now - began) / 60000)));

  const line = (n, p, minutes, drifts, end) => `Block ${n}: ${minutes} min on ${p.task}. First step: ${p.step}. Drifted ${drifts} time${drifts === 1 ? "" : "s"}. ${(ENDS.find((e) => e.id === end) ?? ENDS[1]).say}.`;
  const SHAPE = /^Block (\d{1,3}): (\d{1,2}) min on ([^.:\n]{1,60})\. First step: ([^.:\n]{1,60})\. Drifted (\d{1,3}) times?\. (Finished the step|Got part of the way|Didn't get going)\.$/;
  const cleanLog = (text) => String(text ?? "").split("\n").filter((l) => SHAPE.test(l)).slice(-MOST);
  // What the log adds up to
  function sum(log) {
    const rows = log.map((l) => SHAPE.exec(l)).filter(Boolean).map((m) => ({ minutes: Number(m[2]), drifts: Number(m[5]), end: m[6] }));
    return { blocks: rows.length, minutes: rows.reduce((t, r) => t + r.minutes, 0), drifts: rows.reduce((t, r) => t + r.drifts, 0), finished: rows.filter((r) => r.end === ENDS[0].say).length };
  }
  globalThis.FocusModel = { LENGTHS, CUES, ENDS, LONG, MOST, clean, plan, missing, sentence, left, face, spent, line, cleanLog, sum };
})();
