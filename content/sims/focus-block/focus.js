// focus-block/focus.js - A focus block on the page: plan it, run the clock, say how it went. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, F = FocusModel;
  const $ = (id) => document.getElementById(id);
  let stage = "plan", p = F.plan("", "", F.CUES[0], 1), began = 0, drifts = 0, tick = 0, log = [], note = "", over = false, used = 0, guess = "", paused = 0;

  const keep = keeper({ name: "Focus blocks", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state, text) => { const kept = F.cleanLog(text); if (kept.length) { log = kept; if (stage === "plan") draw(); } } });

  function start() {
    p = F.plan($("task").value, $("step").value, $("cue").value, $("minutes").value);
    note = F.missing(p);
    if (note) { draw(); return; }
    stage = "run"; began = Date.now(); drifts = 0; over = false; paused = 0;
    clearInterval(tick);
    tick = setInterval(beat, 250);
    draw();
    $("drift")?.focus();
  }
  function beat() {
    if (paused) return;
    const seconds = F.left(began, Date.now(), p.minutes);
    if ($("clock")) $("clock").textContent = F.face(seconds);
    if ($("bar")) $("bar").style.inlineSize = `${100 - (100 * seconds) / (p.minutes * 60)}%`;
    if (seconds === 0 && !over) { over = true; stop(); }
  }
  function stop() { clearInterval(tick); if (paused) { began += Date.now() - paused; paused = 0; } used = over ? p.minutes : F.spent(began, Date.now(), p.minutes); stage = "end"; draw(); $("end-done")?.focus(); }
  function finish(end) {
    log = [...log, F.line(log.length + 1, p, used, drifts, end)].slice(-F.MOST);
    keep.keep({ blocks: log.length }, log.join("\n"));
    stage = "plan"; note = "";
    draw();
    $("log")?.focus();
  }

  function draw() {
    const stageEl = $("stage");
    const put = (...kids) => stageEl.replaceChildren(...kids.flat().filter(Boolean)); // a missing part is left out, never printed as "null"
    if (stage === "plan") {
      const s = F.sum(log);
      put(
        h("label", { class: "field" }, "The task", h("input", { type: "text", id: "task", maxlength: String(F.LONG), autocomplete: "off", value: p.task, placeholder: "History essay" })),
        h("label", { class: "field" }, "The first step, small enough to start in two minutes", h("input", { type: "text", id: "step", maxlength: String(F.LONG), autocomplete: "off", value: p.step, placeholder: "Write the title and three headings" })),
        h("label", { class: "field" }, "When", h("select", { id: "cue" }, F.CUES.map((c) => h("option", { value: c, selected: c === p.cue }, c)))),
        h("label", { class: "field" }, "For how long", h("select", { id: "minutes" }, F.LENGTHS.map((l) => h("option", { value: String(l.id), selected: l.id === p.minutes }, l.name)))),
        h("p", { class: "small" }, "Press Start the clock when that moment comes: the clock runs from the press. Before you start: phone out of reach and out of sight, and only what the task needs on the desk."),
        h("label", { class: "field" }, "How many times will you drift? A guess, if you like", h("input", { type: "number", id: "guess", min: "0", max: "99", inputmode: "numeric", value: guess, oninput: (e) => { guess = e.target.value; } })),
        note ? h("p", { class: "warn", id: "note", role: "alert" }, note) : null,
        h("button", { type: "button", class: "primary", id: "start", onclick: start }, "Start the clock"),
        log.length ? h("div", { class: "card", id: "log", tabindex: "-1" }, h("h3", {}, "Your blocks"), h("p", { id: "sum" }, `${s.blocks} block${s.blocks === 1 ? "" : "s"}, ${s.minutes} minute${s.minutes === 1 ? "" : "s"} on task, ${s.drifts} drift${s.drifts === 1 ? "" : "s"}, ${s.finished} first step${s.finished === 1 ? "" : "s"} finished.`),
          h("ul", { class: "plain log" }, [...log].reverse().map((l) => h("li", { class: "small" }, l)))) : null);
      return;
    }
    if (stage === "run") {
      put(h("p", { class: "doing", id: "doing" }, h("b", {}, p.task), h("br"), F.sentence(p)),
        h("p", { class: "clock", id: "clock", role: "timer" }, F.face(F.left(began, Date.now(), p.minutes))),
        h("div", { class: "meter time", "aria-hidden": "true" }, h("span", { id: "bar", style: "inline-size:0%" })),
        h("button", { type: "button", class: "drift", id: "drift", onclick: () => { drifts += 1; $("drifts").textContent = `Drifted ${drifts} time${drifts === 1 ? "" : "s"}. Back to it.`; } }, "I drifted. Back to the task."),
        h("p", { class: "small", id: "drifts", role: "status" }, "Press it whenever you notice you've left the task, even for a moment."),
        h("button", { type: "button", id: "pause", onclick: (e) => {
          // A pause moves the start time on by as long as it lasted
          if (paused) { began += Date.now() - paused; paused = 0; } else paused = Date.now();
          e.target.textContent = paused ? "Carry on" : "Pause the clock";
          $("drift").disabled = Boolean(paused);
        } }, "Pause the clock"),
        h("button", { type: "button", id: "stop", onclick: stop }, "Stop early"));
      return;
    }
    put(h("h2", {}, over ? "Time." : "Stopped."),
      h("p", { id: "ended" }, `${used} minute${used === 1 ? "" : "s"} on ${p.task}. You noticed yourself drifting ${drifts} time${drifts === 1 ? "" : "s"}.`),
      guess !== "" ? h("p", { id: "guessed" }, `You guessed ${Number(guess)}. ${Number(guess) === drifts ? "Spot on." : drifts > Number(guess) ? "You drifted more than you expected, which is common." : "Fewer than you expected."}`) : null,
      h("p", {}, `The first step was: ${p.step}. How far did you get?`),
      h("div", { class: "stack" }, F.ENDS.map((e) => h("button", { type: "button", id: `end-${e.id}`, onclick: () => finish(e.id) }, e.say))),
      h("p", { class: "small" }, "If you're in the middle of something, write it in after you keep going. Stand up and move before the next block."));
  }
  draw();
})();
