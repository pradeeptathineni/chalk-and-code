// code-pad/pad.js - The code pad's screen: an editor, Run and Step, what the program prints, what its names hold,
// a drawing board for turtle programs, lesson checks, and the learner's own tests. The Python itself is in py-read.js,
// py-run.js, and turtle.js; the lesson programs are in starters.js, picked by ?mode= in the address.

(() => {
  const { Py, PAD_STARTERS } = globalThis;
  const $ = (id) => document.getElementById(id);
  const code = $("code"), paint = $("paint"), gutter = $("gutter"), output = $("output"), errorBox = $("error"), status = $("status");
  const starter = PAD_STARTERS[new URLSearchParams(location.search).get("mode")] ?? PAD_STARTERS.free;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  // ---- The editor: a text box over a colored copy of its own text
  const WORDS = "False|None|True|and|as|assert|break|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while";
  const PAINT = new RegExp(`(#.*$)|((?:[rRfF]{1,2})?(?:"(?:\\\\.|[^"\\\\])*"?|'(?:\\\\.|[^'\\\\])*'?))|\\b(\\d+(?:\\.\\d*)?)\\b|\\b(def)(\\s+)([A-Za-z_]\\w*)|\\b(${WORDS})\\b`, "g");
  let nowLine = 0, badLine = 0;
  function color(line) {
    let out = "", at = 0;
    for (const m of line.matchAll(PAINT)) {
      out += esc(line.slice(at, m.index));
      const [all, com, str, num, def, gap, name, kw] = m;
      out += com ? `<span class="com">${esc(com)}</span>` : str ? `<span class="str">${esc(str)}</span>` : num ? `<span class="num">${num}</span>`
        : def ? `<span class="kw">def</span>${gap}<span class="def">${esc(name)}</span>` : `<span class="kw">${kw}</span>`;
      at = m.index + all.length;
    }
    return out + esc(line.slice(at));
  }
  function repaint() {
    const lines = code.value.split("\n");
    paint.innerHTML = lines.map((l, i) => `<span class="row${i + 1 === nowLine ? " now" : i + 1 === badLine ? " bad" : ""}">${color(l) || " "}</span>`).join("\n") + "\n";
    gutter.innerHTML = lines.map((_, i) => `<span${i + 1 === nowLine ? ' class="now"' : i + 1 === badLine ? ' class="bad"' : ""}>${i + 1}</span>`).join("");
    const shown = Math.max(8, Math.min(26, lines.length + 1));
    $("editor").style.height = `calc(${shown} * var(--line) * var(--code-size) + 22px)`;
    paint.scrollTop = gutter.scrollTop = code.scrollTop; paint.scrollLeft = code.scrollLeft;
    $("tests").hidden = !/^def test_\w+\s*\(/m.test(code.value);
  }
  function mark(now, bad = 0) {
    nowLine = now; badLine = bad; repaint();
    const line = now || bad;
    if (line) { const h = parseFloat(getComputedStyle(code).lineHeight), top = (line - 1) * h; if (top < code.scrollTop || top > code.scrollTop + code.clientHeight - 2 * h) code.scrollTop = Math.max(0, top - 2 * h); }
  }
  code.addEventListener("scroll", () => { paint.scrollTop = gutter.scrollTop = code.scrollTop; paint.scrollLeft = code.scrollLeft; });
  code.addEventListener("input", () => { nowLine = badLine = 0; repaint(); });

  // Typing help: Tab indents, Enter keeps the indentation and adds a level after a colon, Backspace removes a level
  const insert = (text) => { if (!document.execCommand("insertText", false, text)) { code.setRangeText(text, code.selectionStart, code.selectionEnd, "end"); code.dispatchEvent(new Event("input")); } };
  let leaving = false;
  code.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { leaving = true; status.textContent = "Tab now moves on from the editor."; return; }
    const { selectionStart: a, selectionEnd: b, value } = code, lineStart = value.lastIndexOf("\n", a - 1) + 1, before = value.slice(lineStart, a);
    if (e.key === "Tab" && !leaving && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (a !== b && value.slice(a, b).includes("\n")) {
        // Several lines selected: move them all in or out
        const end = value.indexOf("\n", b - 1) < 0 ? value.length : value.indexOf("\n", b - 1), block = value.slice(lineStart, end);
        const moved = e.shiftKey ? block.replace(/^ {1,4}/gm, "") : block.replace(/^(?=.)/gm, "    ");
        code.setSelectionRange(lineStart, end); insert(moved); code.setSelectionRange(lineStart, lineStart + moved.length);
      } else if (e.shiftKey) { const cut = Math.min(4, /^ */.exec(value.slice(lineStart))[0].length); if (cut) { code.setSelectionRange(lineStart, lineStart + cut); insert(""); code.setSelectionRange(Math.max(lineStart, a - cut), Math.max(lineStart, a - cut)); } }
      else insert(" ".repeat(4 - (before.length % 4)));
    } else if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const indent = /^ */.exec(before)[0];
      insert("\n" + indent + (/:\s*(#.*)?$/.test(before) ? "    " : ""));
    } else if (e.key === "Backspace" && a === b && before.length && /^ +$/.test(before)) {
      e.preventDefault();
      const cut = before.length % 4 || 4;
      code.setSelectionRange(a - cut, a); insert("");
    }
    if (e.key !== "Shift") leaving = false;
  });

  // ---- What the program prints
  let printed = 0;
  function print(text, typed = false) {
    printed += text.length;
    if (printed > 60000) { if (printed - text.length <= 60000) output.append("\n[The program printed a great deal. The rest is left out.]\n"); return; }
    if (typed) { const s = document.createElement("span"); s.className = "typed"; s.textContent = text; output.append(s); } else output.append(text);
    output.scrollTop = output.scrollHeight;
  }

  // An error in plain words, under Python's own name for it
  const HINTS = [
    [/^NameError/, "Python doesn't know this name yet. Check the spelling and the capital letters, and that the line that makes it runs first. Words meant as text need quotes."],
    [/^UnboundLocalError/, ""],
    [/can only concatenate str|unsupported operand.*'str'/, "Text and numbers don't join or add by themselves. Turn the number into text with str(), turn the text into a number with int(), or use an f-string."],
    [/^TypeError.*not callable/, "Brackets right after a name mean \"call this function\". This name holds a value, not a function."],
    [/^TypeError.*missing|^TypeError.*positional argument/, "The call and the def line disagree about how many values go in. Count the parameters on the def line."],
    [/^TypeError.*not iterable/, "A for loop walks through a list, a string, or a range. For a number n, write range(n)."],
    [/^TypeError.*not subscriptable/, "Square brackets pick an item from a list, a string, or a dictionary. This value is none of those."],
    [/^ValueError.*int\(\)/, "int() only reads text that looks like a whole number, such as \"42\". Check what was typed."],
    [/^ValueError.*float/, "float() only reads text that looks like a number, such as \"2.5\"."],
    [/^IndexError/, "That position doesn't exist. Positions start at 0, so the last one is the length minus 1."],
    [/^KeyError/, "The dictionary has no such key. Ask first with in, or use .get(key) to get None when it's missing."],
    [/^ZeroDivisionError/, "Dividing by zero has no answer. Check the value on the right of the / before dividing."],
    [/^AttributeError/, "The value before the dot has nothing by that name. Check the spelling, and what kind of value it is."],
    [/^AssertionError/, "An assert claimed something that turned out False. Either the code is wrong, or the claim is."],
    [/^ModuleNotFoundError/, "On your own computer Python has many more modules. The code pad carries these."],
    [/^RecursionError|^StepLimit/, ""],
    [/^IndentationError/, "Python reads the spaces at the start of a line. Lines in the same block need exactly the same number."],
    [/^EOFError/, "Run the program and type an answer when it asks."],
  ];
  function showError(e) {
    const name = e.type === "StepLimit" ? "Stopped" : e.type === "NotInCodePad" ? "Not in the code pad" : e.type;
    const text = `${e.type}: ${e.message}`, hint = HINTS.find(([re]) => re.test(text))?.[1] ?? "";
    const where = (e.trace ?? []).filter((t) => t.name !== "<lambda>").map((t) => `${esc(t.name)}(), called on line ${t.line}`).reverse();
    errorBox.innerHTML = `<b>Line ${e.line}: ${esc(name)}</b><p>${esc(e.message || "(no message)")}</p>` + (hint ? `<p>${esc(hint)}</p>` : "") + (where.length ? `<p class="small">Inside ${where.join(", inside ")}.</p>` : "");
    errorBox.hidden = false;
    mark(0, e.line);
    names(true);
  }

  // ---- What the names hold, with the ones that just changed picked out
  let before = new Map();
  function names(show) {
    const box = $("names");
    if (!m || !show) { box.hidden = true; return; }
    const n = m.names(), seen = new Map();
    const table = (rows, scope) => rows.length ? `<table><tr><th>Name</th><th>Value</th><th>Kind</th></tr>${rows.map((r) => { const k = scope + r.name; seen.set(k, r.value); return `<tr${before.has(k) && before.get(k) === r.value ? "" : ' class="changed"'}><td><code>${esc(r.name)}</code></td><td class="value"><code>${esc(r.value)}</code></td><td class="kind">${r.type}</td></tr>`; }).join("")}</table>` : `<p class="small">No names yet.</p>`;
    $("names-body").innerHTML = (n.function ? `<p class="where">Inside ${esc(n.function)}():</p>${table(n.locals, n.function + ":")}` + (n.waiting.length ? `<p class="where">Waiting for it to finish (${n.waiting.length}):</p><ol class="waiting">${n.waiting.slice(0, 8).map((w) => `<li><code>${esc(w.name)}()</code> ${w.locals.map((r) => `<code>${esc(r.name)} = ${esc(r.value)}</code>`).join(", ")}</li>`).join("")}</ol>${n.waiting.length > 8 ? `<p class="small">and ${n.waiting.length - 8} more under those.</p>` : ""}` : "") + `<p class="where">The whole program's names:</p>` : "") + table(n.globals, "") +
      (n.functions.length ? `<p class="where">Functions: ${n.functions.map((f) => `<code>${esc(f)}()</code>`).join(", ")}</p>` : "") +
      (n.classes.length ? `<p class="where">Classes: ${n.classes.map((c) => `<code>${esc(c)}</code>`).join(", ")}</p>` : "");
    before = seen;
    box.hidden = false;
  }

  // ---- The drawing board
  const canvas = $("canvas"), board = $("board"), keypad = $("keypad"), ctx = canvas.getContext("2d");
  const ARROWS = { Up: "↑", Down: "↓", Left: "←", Right: "→", space: "space", Return: "Enter" };
  let padKeys = "";
  function shape(t) {
    const s = t.shape;
    ctx.beginPath();
    if (s === "circle") ctx.arc(0, 0, 10, 0, 2 * Math.PI);
    else if (s === "square") ctx.rect(-10, -10, 20, 20);
    else if (s === "turtle") { for (const [x, y, r] of [[0, 0, 8], [10, 0, 4], [5, 8, 3], [5, -8, 3], [-6, 7, 3], [-6, -7, 3]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 2 * Math.PI); } }
    else { const p = s === "triangle" ? [[11.5, 0], [-5.8, -10], [-5.8, 10]] : s === "arrow" ? [[10, 0], [0, -10], [0, 10]] : [[0, 0], [-9, -5], [-7, 0], [-9, 5]]; p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  }
  function draw() {
    const scene = m?.turtle;
    if (!scene) { board.hidden = true; return; }
    board.hidden = false;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (canvas.width !== 400 * dpr) canvas.width = canvas.height = 400 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = scene.bg; ctx.fillRect(0, 0, 400, 400);
    ctx.lineCap = ctx.lineJoin = "round";
    const X = (x) => 200 + x, Y = (y) => 200 - y;
    const stamp = (t, x, y, heading, fill, line) => { ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate((-heading * Math.PI) / 180); ctx.scale(t.sx, t.sy); shape(t); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke(); };
    for (const i of scene.items) {
      if (i.k === "line") { ctx.strokeStyle = i.color; ctx.lineWidth = Math.max(1, i.width); ctx.beginPath(); ctx.moveTo(X(i.x1), Y(i.y1)); ctx.lineTo(X(i.x2), Y(i.y2)); ctx.stroke(); }
      else if (i.k === "dot") { ctx.fillStyle = i.color; ctx.beginPath(); ctx.arc(X(i.x), Y(i.y), i.size / 2, 0, 2 * Math.PI); ctx.fill(); }
      else if (i.k === "fill" && i.done && i.points.length > 2) { ctx.fillStyle = i.color; ctx.beginPath(); i.points.forEach(([x, y], n) => (n ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.fill(); }
      else if (i.k === "text") { ctx.fillStyle = i.color; ctx.font = `${i.bold ? "bold " : ""}${Math.round(i.size * 1.33)}px sans-serif`; ctx.textAlign = i.align === "center" ? "center" : i.align === "right" ? "right" : "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(i.text, X(i.x), Y(i.y)); }
      else if (i.k === "stamp") stamp(i, i.x, i.y, i.heading, i.color, i.outline);
    }
    for (const t of scene.turtles) if (t.visible && t.used) stamp(t, t.x, t.y, t.heading, t.fill, t.pen);
    canvas.setAttribute("aria-label", `Drawing board${scene.title ? ": " + scene.title : ""}. ${scene.items.length} marks, ${scene.turtles.filter((t) => t.visible && t.used).length} shapes showing.`);
    // Buttons for the keys the program listens to, for phones and for anyone who would rather press than type
    const want = scene.listening ? [...new Set([...scene.keys.keys(), ...scene.releases.keys()])].join(" ") : "";
    if (want !== padKeys) {
      padKeys = want; keypad.textContent = ""; keypad.hidden = !want;
      for (const k of want ? want.split(" ").sort((a, b) => "Left Up Down Right".indexOf(a) - "Left Up Down Right".indexOf(b)) : []) {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = ARROWS[k] ?? k; b.setAttribute("aria-label", `${k} key`);
        // A held button repeats, as a held key does
        let held = 0;
        const let_go = () => { if (held) { clearTimeout(held); clearInterval(held); held = 0; Py.turtle.key(scene, k, true); } };
        b.addEventListener("pointerdown", (e) => {
          e.preventDefault(); let_go(); Py.turtle.key(scene, k);
          held = setTimeout(() => { held = setInterval(() => Py.turtle.key(scene, k), 70); }, 350);
        });
        for (const how of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(how, let_go);
        b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) { Py.turtle.key(scene, k); Py.turtle.key(scene, k, true); } } });
        keypad.append(b);
      }
    }
  }
  const keyName = (e) => ({ ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right", " ": "space", Enter: "Return" })[e.key] ?? (e.key.length === 1 ? e.key : null);
  canvas.addEventListener("keydown", (e) => { const k = keyName(e), scene = m?.turtle; if (!k || !scene || mode === "idle") return; if (Py.turtle.key(scene, k) || scene.releases.has(k)) e.preventDefault(); });
  canvas.addEventListener("keyup", (e) => { const k = keyName(e), scene = m?.turtle; if (k && scene && mode !== "idle") Py.turtle.key(scene, k, true); });
  canvas.addEventListener("pointerdown", (e) => { const scene = m?.turtle, r = canvas.getBoundingClientRect(); if (scene && mode !== "idle") Py.turtle.click(scene, ((e.clientX - r.left) / r.width) * 400 - 200, 200 - ((e.clientY - r.top) / r.height) * 400); });

  // ---- Running. mode: idle, running, paused (stepping), typing (waiting for input), events (a turtle program waiting for keys and timers)
  let m = null, mode = "idle", timer = 0, sinceWait = 0, resume = "running", lastTick = 0;
  // ---- The pad's files. They are text kept on this page, so a second run finds what the first run wrote
  let store = new Map(Object.entries(starter.files ?? {}));
  function files() {
    if (m) store = new Map(m.files);
    const box = $("files");
    box.hidden = !starter.files && !store.size && !/\bopen\(/.test(code.value);
    if (box.hidden) return;
    $("files-body").innerHTML = store.size ? [...store.entries()].map(([name, text]) => {
      const lines = text === "" ? 0 : text.replace(/\n$/, "").split("\n").length;
      return `<details open><summary><code>${esc(name)}</code> <span class="count">${lines === 0 ? "empty" : lines === 1 ? "1 line" : lines + " lines"}</span></summary><pre tabindex="0">${esc(text)}</pre></details>`;
    }).join("") : `<p class="small none">No files yet. A program makes one with <code>open(name, "w")</code>.</p>`;
  }
  $("files-reset").addEventListener("click", () => { stop(""); m = null; store = new Map(Object.entries(starter.files ?? {})); files(); status.textContent = starter.files ? "The files are back to how the lesson began." : "The files are gone."; });
  const typing = $("typing"), typed = $("typed");

  // Stepping on a phone puts the output and the names far below the code, so the newest of each is repeated beside it
  function glance() {
    const last = output.textContent.replace(/\n$/, "").split("\n").pop();
    const changed = [...$("names-body").querySelectorAll("tr.changed")].slice(-3).map((row) => `${row.cells[0].textContent} = ${row.cells[1].textContent}`);
    $("glance").textContent = `Next: line ${m.line}. ${changed.length ? `Changed: ${changed.join(", ")}. ` : ""}${output.textContent ? `Last printed: ${last}` : "Nothing printed yet."}`;
    $("glance").hidden = false;
  }

  // Guessing is there for whoever asks for it, and never holds Run back
  let guessing = false;
  $("guess-first").addEventListener("click", () => {
    guessing = !guessing;
    $("guess-first").setAttribute("aria-pressed", String(guessing));
    $("guess-row").hidden = !guessing;
    if (guessing) $("guess").focus();
  });
  const plain = (text) => text.split("\n").map((line) => line.trim()).join("\n").trim();
  function verdict() {
    const said = plain($("guess").value);
    if (!guessing || !said) return "";
    if (said === plain(output.textContent)) return " Your guess matched what it printed.";
    const guessed = said.split("\n"), got = plain(output.textContent).split("\n");
    const at = got.findIndex((line, i) => line !== guessed[i]);
    return at < 0 ? " It printed less than you guessed." : ` Line ${at + 1} of the output differs from your guess.`;
  }
  function set(next, note = "") {
    mode = next;
    if (mode !== "paused") $("glance").hidden = true;
    files();
    $("stop").disabled = mode === "idle";
    $("run").textContent = mode === "paused" ? "Run on" : "Run";
    $("run").disabled = mode === "running" || mode === "events" || mode === "typing";
    $("step").disabled = mode === "events" || mode === "typing";
    typing.hidden = mode !== "typing";
    status.textContent = note;
  }
  function begin() {
    clearTimeout(timer); cancelAnimationFrame(timer);
    output.textContent = ""; printed = 0; errorBox.hidden = true; $("results").hidden = true; before = new Map(); padKeys = "-";
    let tree;
    try { tree = Py.parse(code.value); } catch (e) { if (!(e instanceof Py.PyError)) throw e; m = null; draw(); showError(e); set("idle"); return false; }
    m = new Py.Machine(tree, { out: print, files: Object.fromEntries(store) });
    autosave();
    sinceWait = 0;
    mark(0);
    draw();
    return true;
  }
  function stop(note = "Stopped.") { clearTimeout(timer); cancelAnimationFrame(timer); if (mode !== "idle") set("idle", note); mark(0); }
  function ended() {
    draw();
    const scene = m.turtle;
    if (scene && Py.turtle.alive(scene)) {
      set("events", scene.listening && (scene.keys.size || scene.releases.size) ? "Running. Click the board, then use the keys, or press the buttons under it. Stop ends it." : "Running. Stop ends it.");
      mark(0); names(false);
      lastTick = performance.now();
      if (scene.listening && document.activeElement !== code) canvas.focus({ preventScroll: true });
      timer = requestAnimationFrame(events);
    } else { set("idle", `Finished.${verdict()}`); mark(0); names($("names").hidden === false || resume === "paused"); }
  }
  // Run for a few milliseconds, then let the page breathe, so Stop always works and a drawing shows as it grows
  function pump(sent) {
    const until = performance.now() + 12;
    for (;;) {
      const r = m.advance(sent); sent = undefined;
      if (r.state === "line") {
        if (mode === "paused") { mark(m.line); names(true); files(); draw(); glance(); return; }
        if (++sinceWait > 3000000) { draw(); set("idle", ""); showError(new Py.PyError("StepLimit", "this program has run three million lines without stopping to wait for anything. Look for a loop whose condition never becomes False", m.line)); return; }
        if (performance.now() > until) { draw(); timer = setTimeout(pump, 0); return; }
      } else if (r.state === "sleep") {
        sinceWait = 0; draw();
        if (m.turtle) m.turtle.clock += r.ms;
        if (mode === "paused") continue;
        timer = setTimeout(pump, r.ms); return;
      } else if (r.state === "frame") {
        sinceWait = 0; draw();
        if (mode === "paused") continue;
        timer = requestAnimationFrame(() => pump()); return;
      } else if (r.state === "input") {
        sinceWait = 0; draw(); resume = mode; mark(mode === "paused" ? m.line : 0);
        set("typing", "");
        $("typed-label").textContent = r.prompt.trim() ? `The program asks: ${r.prompt.trim()}` : "The program is waiting for you to type:";
        typed.value = ""; typed.focus({ preventScroll: true });
        return;
      } else if (r.state === "error") { draw(); set("idle", ""); showError(r.error); return; }
      else return ended();
    }
  }
  // A turtle program that has reached its end stays alive for its timers, keys, and clicks
  function events(now) {
    const scene = m.turtle;
    Py.turtle.tick(scene, Math.min(100, now - lastTick)); lastTick = now;
    let lines = 0;
    while (scene.queue.length) {
      const { f, args } = scene.queue.shift();
      m.spawn(f, args);
      for (;;) {
        const r = m.advance(r0());
        if (r.state === "done") break;
        if (r.state === "error") { draw(); set("idle", ""); showError(r.error); return; }
        if (++lines > 400000) { draw(); set("idle", ""); showError(new Py.PyError("StepLimit", "one key press or timer ran for a very long time. Look for a loop inside it that never ends", m.line)); return; }
      }
    }
    draw();
    if (!Py.turtle.alive(scene)) { set("idle", "Finished."); return; }
    timer = requestAnimationFrame(events);
  }
  const r0 = () => undefined;

  $("run").addEventListener("click", () => { if (mode === "paused") { set("running", "Running."); mark(0); pump(); } else if (begin()) { resume = "running"; set("running", "Running."); pump(); } });
  $("step").addEventListener("click", () => {
    if (mode === "running") { clearTimeout(timer); cancelAnimationFrame(timer); set("paused", "Paused. Step runs one line. Run on lets it go."); pump(); return; }
    if (mode === "idle") { if (!begin()) return; resume = "paused"; }
    set("paused", "The marked line runs next. Step runs it. Run on lets the program go.");
    pump();
  });
  $("stop").addEventListener("click", () => stop());
  // Not a form: the frame the pad runs in doesn't allow forms to be sent
  const enter = () => { if (mode !== "typing") return; print(typed.value + "\n", true); set(resume, resume === "paused" ? "The marked line runs next." : "Running."); pump(typed.value); };
  $("enter").addEventListener("click", enter);
  typed.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); enter(); } });

  // ---- Lesson checks, and the learner's own tests
  const { check, tests } = globalThis.PadChecks;
  function report(title, rows, done) {
    const box = $("results");
    box.innerHTML = `<b>${esc(title)}</b><ul>${rows.map((r) => `<li class="${r.pass ? "pass" : "fail"}"><b>${r.pass ? "Passed" : "Not yet"}:</b> ${r.code ? `<code>${esc(r.say)}</code>` : esc(r.say)}${r.note ? `<br><code>${esc(r.note).replace(/\n/g, "<br>")}</code>` : ""}</li>`).join("")}</ul>${done ? `<p>${esc(done)}</p>` : ""}`;
    box.hidden = false;
    box.scrollIntoView({ block: "nearest" });
  }
  $("check").addEventListener("click", () => {
    stop(""); errorBox.hidden = true;
    const rows = starter.checks.map((c) => ({ say: c.say, ...check(c, code.value, starter) })), all = rows.every((r) => r.pass);
    report(all ? "Every check passes." : `${rows.filter((r) => r.pass).length} of ${rows.length} checks pass.`, rows, all ? starter.done ?? "" : "");
  });
  $("tests").addEventListener("click", () => {
    stop(""); errorBox.hidden = true;
    const t = tests(code.value, starter);
    if (!t.ok) { showError(t.error); $("results").hidden = true; return; }
    const failed = t.rows.filter((r) => !r.pass).length;
    report(`${t.rows.length - failed} passed${failed ? `, ${failed} failed` : ""}`, t.rows.map((r) => ({ say: r.name, code: true, pass: r.pass, note: r.note })));
  });

  // ---- Start over, and keeping a copy to run in Python on the learner's own computer
  let set_aside = null;
  $("reset").addEventListener("click", () => {
    stop("");
    const swap = set_aside ?? starter.code;
    set_aside = set_aside === null && code.value !== starter.code ? code.value : null;
    code.value = swap; repaint(); errorBox.hidden = true; $("results").hidden = true;
    $("reset").textContent = set_aside === null ? "Start over" : "Bring mine back";
    status.textContent = set_aside === null ? "" : "Back to the starting program. \"Bring mine back\" undoes this.";
  });
  // Inside a lesson the frame can save nothing and hand over no file, so it asks the page (bright's "keep this" messages).
  // Opened by itself, the pad hands the file over directly.
  const framed = window.parent !== window, fileOf = () => (starter.file ?? "my_program") + ".py";
  let sent = null, asked = false;
  const ask = (more) => window.parent.postMessage({ sim: "keep", name: fileOf(), ...more }, location.origin);
  function autosave() {
    const text = code.value;
    if (!framed || text === sent || text === starter.code || !text.trim() || text.length > 8000) return;
    sent = text; ask({ text });
  }
  function give(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("keep").addEventListener("click", async () => {
    const name = fileOf(), text = code.value.endsWith("\n") ? code.value : code.value + "\n";
    if (!text.trim()) return;
    let copied = false;
    if (!framed) try { await navigator.clipboard.writeText(text); copied = true; } catch { code.select(); try { copied = document.execCommand("copy"); } catch { copied = false; } }
    if (framed && text.length <= 8000) { asked = true; sent = code.value; ask({ text: code.value, download: true }); }
    else if (!framed) give(new Blob([text], { type: "text/x-python" }), name);
    else { status.textContent = `This program is too long to save here. Select all of it, copy it, and paste it into a new file named ${name}.`; return; }
    status.textContent = copied ? `Copied. If no file named ${name} was saved, paste the program into a new file with that name. It runs with: python3 ${name}` : `Look for ${name} in your downloads. It runs with: python3 ${name}`;
  });
  $("picture").addEventListener("click", () => {
    // A copy at one size on every screen, small enough to send
    const copy = document.createElement("canvas"); copy.width = copy.height = 800;
    copy.getContext("2d").drawImage(canvas, 0, 0, 800, 800);
    const picture = copy.toDataURL("image/png"), name = fileOf().replace(/\.py$/, "");
    if (framed && picture.length <= 300000) ask({ picture });
    else if (!framed) copy.toBlob((blob) => blob && give(blob, name + ".png"));
    else { status.textContent = "This drawing is too big to save as a picture."; return; }
    status.textContent = `Look for ${name}.png in your downloads.`;
  });
  // Only the page that holds this frame is listened to, and what it sends is used as text and nothing else
  window.addEventListener("message", ({ source, data }) => {
    if (source !== window.parent || !framed || !data || typeof data !== "object") return;
    if (data.sim === "restore" && typeof data.text === "string" && data.text.length <= 8000 && data.text.trim() && code.value === starter.code && mode === "idle") {
      sent = data.text; set_aside = null; code.value = data.text; repaint();
      status.textContent = "This is your program from last time. \"Start over\" brings back the starting one.";
    } else if (data.sim === "kept" && asked) {
      asked = false;
      if (data.handed === false) status.textContent = "No file was saved this time. Press Keep a copy again in a moment.";
      if (data.saved === true) status.textContent += " Your program is in your notebook.";
    }
  });

  // ---- Start
  $("title").textContent = starter.title;
  $("task").textContent = starter.task;
  document.title = starter.title;
  $("check").hidden = !starter.checks?.length;
  code.value = starter.code;
  repaint();
  set("idle");
  window.addEventListener("chalk-theme-change", repaint);
})();
