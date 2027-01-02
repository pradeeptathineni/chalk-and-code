// terminal/term.js - The practice terminal's screen: a command line over shell.js, a small editor, the lesson's steps ticking
// off as they are done, and a picture of the folders that follows where you are.

(() => {
  const { Shell } = globalThis.Term, TASKS = globalThis.TERM_TASKS;
  const $ = (id) => document.getElementById(id);
  const task = TASKS[new URLSearchParams(location.search).get("mode")] ?? TASKS.free;
  const screen = $("screen"), command = $("command"), editor = $("editor"), text = $("text");
  let shell, at = 0, editing = "";

  function print(lines) {
    for (const l of lines) { const row = document.createElement("span"); if (l.c) row.className = l.c; row.textContent = l.t + "\n"; screen.append(row); }
    screen.scrollTop = screen.scrollHeight;
  }
  let was = []; // the folder picture's rows after the last command
  function show() {
    $("prompt").textContent = `${shell.shown()} $`;
    const tree = $("tree"); tree.replaceChildren();
    // Rows that were not there a moment ago light up, and ones that have gone stay a moment, struck through
    const rows = shell.tree();
    const add = (text, cls) => { const el = document.createElement("span"); el.className = cls; el.textContent = text + "\n"; tree.append(el); };
    const left = [...was];
    for (const row of rows) {
      const i = left.indexOf(row.text);
      if (i >= 0) left.splice(i, 1);
      add(row.text + (row.here ? "   (you are here)" : ""), `${row.here ? "here" : ""}${i < 0 && was.length ? " new" : ""}`);
    }
    for (const text of left) add(text, "gone");
    was = rows.map((row) => row.text);
    const steps = $("steps"); let all = task.steps.length > 0;
    [...steps.children].forEach((li, i) => { const ok = task.steps[i].ok(shell); li.classList.toggle("ok", ok); li.setAttribute("aria-label", `${ok ? "Done" : "To do"}: ${li.textContent}`); all &&= ok; });
    $("done").textContent = all ? task.done ?? "" : "";
  }
  function start() {
    was = [];
    shell = new Shell(task.files);
    if (task.start) { shell.run(`cd ${task.start}`); shell.history.length = 0; shell.trail.length = 0; }
    screen.replaceChildren(); editor.hidden = true; at = 0;
    print([{ t: "Type a command and press Enter. Try: pwd" }]);
    show();
  }
  function enter() {
    const typed = command.value;
    command.value = "";
    const said = document.createElement("span"); said.className = "typed"; said.textContent = `${shell.shown()} $ ${typed}\n`; screen.append(said);
    const result = shell.run(typed);
    at = shell.history.length;
    if (result.clear) screen.replaceChildren();
    print(result.lines);
    if (result.edit) { editing = result.edit; $("editing").textContent = `Editing ${editing}`; text.value = shell.read(editing) ?? ""; editor.hidden = false; text.focus(); }
    show();
  }

  // Earlier commands, newest first, and the one being typed after the last of them
  const back = (step) => { at = Math.max(0, Math.min(shell.history.length, at + step)); command.value = shell.history[at] ?? ""; };
  // Finish the name being typed when exactly one file or folder here starts with it
  const finish = () => {
    const parts = command.value.split(" "), last = parts.at(-1), cut = last.lastIndexOf("/") + 1, dir = last.slice(0, cut) || ".", stem = last.slice(cut);
    const fits = shell.names(dir).filter((n) => n.startsWith(stem) && (stem || !n.startsWith(".")));
    if (!stem || fits.length !== 1) return false;
    parts[parts.length - 1] = last.slice(0, cut) + fits[0] + (shell.isDir(last.slice(0, cut) + fits[0]) ? "/" : "");
    command.value = parts.join(" ");
    return true;
  };
  $("enter").addEventListener("click", () => { enter(); command.focus(); });
  // The same two keys as buttons, for keyboards that have no Tab or arrows
  $("last").addEventListener("click", () => { back(-1); command.focus(); });
  $("tab").addEventListener("click", () => { finish(); command.focus(); });
  command.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); enter(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); back(e.key === "ArrowUp" ? -1 : 1); }
    else if (e.key === "Tab" && command.value.trim() && finish()) e.preventDefault();
  });

  // Tab in the editor types four spaces, as Python wants; Esc then Tab leaves it by keyboard
  let leaving = false;
  text.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { leaving = true; return; }
    if (e.key === "Tab" && !leaving && !e.shiftKey) { e.preventDefault(); text.setRangeText("    ", text.selectionStart, text.selectionEnd, "end"); }
    leaving = false;
  });
  const close = (saved) => { editor.hidden = true; print([{ t: saved ? `Saved ${editing}.` : `Closed ${editing} without saving.` }]); show(); command.focus(); };
  $("save").addEventListener("click", () => { shell.save(editing, text.value); close(true); });
  $("cancel").addEventListener("click", () => close(false));
  $("reset").addEventListener("click", start);

  $("title").textContent = task.title;
  $("task").textContent = task.task;
  document.title = task.title;
  for (const step of task.steps) { const li = document.createElement("li"); li.innerHTML = step.say; $("steps").append(li); }
  if (!task.steps.length) { $("steps").hidden = true; $("steps").previousElementSibling.hidden = true; }
  start();
})();
