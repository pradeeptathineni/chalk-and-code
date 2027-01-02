// inspector/inspector.js - The practice inspector's screen: the made-up page drawn from its data, the Elements tab that edits
// it, the Console tab over page.js, and the lesson's steps ticking off as they are done.

(() => {
  const { Page, safe } = globalThis.Inspector, TASKS = globalThis.INSPECTOR_TASKS;
  const $ = (id) => document.getElementById(id);
  const task = TASKS[new URLSearchParams(location.search).get("mode")] ?? TASKS.free;
  const page = new Page();
  // What the learner has done, kept apart from the page so that a reload doesn't forget it
  const log = { page, picked: new Set(), text: 0, style: 0, off: 0, undone: 0, presses: 0, said: [], errors: [] };
  let picked = null, tab = task.tab, past = [], at = 0;

  const make = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  const key = (el) => el.id ?? `${el.tag}:${el.text}`;

  // ---- The page itself, drawn from the data. Text goes in as text and styles one checked value at a time.
  function piece(el) {
    const node = make(el.tag === "button" ? "button" : el.tag, el.children ? undefined : el.text, el.tag === "button" ? "page-button" : "");
    if (el.tag === "button") node.type = "button";
    for (const [name, value, on] of el.styles) if (on && safe(value)) node.style.setProperty(name, value);
    if (picked === el) node.classList.add("lit");
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      if (el.tag === "button") press(el); else pick(el);
    });
    for (const child of el.children ?? []) node.append(piece(child));
    return node;
  }
  function press(el) {
    log.presses++;
    const out = page.press(el);
    if (out?.error) { log.errors.push(out.error); print(out.error, "bad"); print(out.where, "bad"); }
    if (picked !== el) pick(el); else draw();
  }
  function pick(el) { picked = el; log.picked.add(key(el)); if (tab !== "elements" && task !== TASKS.fix) show("elements"); draw(); }

  // ---- Elements
  function lines() {
    const list = $("lines"); list.replaceChildren();
    for (const el of page.all()) {
      const b = make("button", page.line(el), el.children || page.tree.includes(el) ? "" : "deep");
      b.type = "button"; b.setAttribute("aria-pressed", String(picked === el));
      b.addEventListener("click", () => pick(el));
      const li = make("li"); li.append(b); list.append(li);
    }
  }
  function detail() {
    // Before anything is inspected the panel still shows where the editing will happen
    $("text").disabled = !picked; $("text").placeholder = picked ? "" : "Tap a piece of the page first";
    if (!picked) { $("picked").textContent = "Nothing inspected yet"; $("text").value = ""; $("text-row").hidden = false; $("attr-row").hidden = true; $("rules").replaceChildren(); $("norules").hidden = true; return; }
    $("picked").textContent = `<${picked.tag}>${picked.id ? `, id "${picked.id}"` : ""}`;
    $("text-row").hidden = Boolean(picked.children);
    if (document.activeElement !== $("text")) $("text").value = picked.text ?? "";
    $("attr-row").hidden = !picked.attrs;
    if (picked.attrs && document.activeElement !== $("attr")) $("attr").value = picked.attrs.onclick;
    const rules = $("rules"); rules.replaceChildren();
    $("norules").hidden = picked.styles.length > 0;
    for (const rule of picked.styles) {
      const [name, value, on] = rule, li = make("li", undefined, on ? "" : "off");
      const box = make("input"); box.type = "checkbox"; box.checked = on; box.setAttribute("aria-label", `${name} rule on`);
      box.addEventListener("change", () => { page.toggle(picked, name); log.off++; draw(); });
      const field = make("input"); field.type = "text"; field.value = value; field.spellcheck = false; field.setAttribute("aria-label", `${name} value`);
      field.addEventListener("change", () => {
        const typed = field.value.trim();
        if (field.value === value) return;
        // A browser drops a line it can't read; this page also turns away anything long or that points elsewhere
        const read = !window.CSS?.supports || CSS.supports(name, typed);
        const took = read && page.setStyle(picked, name, typed);
        if (took) log.style++;
        draw();
        $("why-not").textContent = took ? "" : !typed ? `An empty value says nothing, so ${name} keeps its old one.` : !read ? `“${typed.slice(0, 30)}” is not a value ${name} understands, so the browser would ignore the line. The old value stays.` : `This practice page only takes short, plain values: letters, numbers, #, %, and brackets. The old value stays.`;
      });
      li.append(box, make("span", name), field); rules.append(li);
    }
  }
  $("text").addEventListener("input", () => { if (picked && !picked.children) { page.setText(picked, $("text").value); log.text++; draw(); } });
  $("attr").addEventListener("input", () => { if (picked?.attrs) { page.setAttr(picked, "onclick", $("attr").value); draw(); } });

  // ---- Console
  function print(text, cls) { const row = make("span", text + "\n", cls); $("screen").append(row); $("screen").scrollTop = $("screen").scrollHeight; }
  function enter() {
    const typed = $("command").value.trim();
    if (!typed) return;
    $("command").value = ""; past.push(typed); at = past.length; log.said.push(typed);
    print(`> ${typed}`, "typed");
    const before = [page.edits.text, page.edits.style];
    const out = page.run(typed);
    if (out.error) { log.errors.push(out.error); print(out.error, "bad"); if (/is not defined/.test(out.error) && /^(alert|console|window|fetch|prompt|confirm)\b/.test(typed)) print("A real browser knows that name. This practice console doesn't."); }
    else print(out.value);
    if (page.edits.text > before[0]) log.text++;
    if (page.edits.style > before[1]) log.style++;
    draw();
  }
  $("enter").addEventListener("click", () => { enter(); $("command").focus(); });
  $("command").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); enter(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1))); $("command").value = past[at] ?? ""; }
  });

  // ---- Tabs, reload, and the steps
  function show(name) {
    tab = name;
    for (const n of ["elements", "console"]) { $(n).hidden = n !== name; $(`tab-${n}`).setAttribute("aria-selected", String(n === name)); }
    if (name === "console") { seen = log.errors.length; draw(); }
  }
  let seen = 0;
  $("tab-elements").addEventListener("click", () => show("elements"));
  $("tab-console").addEventListener("click", () => show("console"));
  $("reload").addEventListener("click", () => {
    if (log.text + log.style + log.off + page.edits.attr > 0 || page.title !== "Bake sale" || page.background) log.undone++;
    const was = picked && key(picked);
    page.reload(); picked = page.all().find((el) => key(el) === was) ?? null;
    $("screen").replaceChildren(); print("The page was loaded again from the site.");
    draw();
  });

  function draw() {
    $("tabname").textContent = page.title;
    const site = $("site"); site.replaceChildren(...page.tree.map(piece));
    site.style.background = page.background && safe(page.background) ? page.background : "";
    lines(); detail();
    if (tab === "console") seen = log.errors.length;
    const fresh = log.errors.length - seen;
    $("errors").hidden = fresh < 1; $("errors").textContent = String(fresh); $("errors").setAttribute("aria-label", `${fresh} new error${fresh === 1 ? "" : "s"}`);
    let all = task.steps.length > 0;
    [...$("steps").children].forEach((li, i) => { const ok = Boolean(task.steps[i].ok(log)); li.classList.toggle("ok", ok); li.setAttribute("aria-label", `${ok ? "Done" : "To do"}: ${li.textContent}`); all &&= ok; });
    $("done").textContent = all ? task.done ?? "" : "";
  }

  $("title").textContent = task.title;
  $("task").textContent = task.task;
  document.title = task.title;
  for (const step of task.steps) { const li = document.createElement("li"); li.innerHTML = step.say; $("steps").append(li); }
  $("todo").hidden = !task.steps.length;
  print("Type a line of JavaScript and press Enter. Try: 2 + 2");
  show(tab);
  draw();
})();
