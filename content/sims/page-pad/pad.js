// page-pad/pad.js - The page pad's screen: an editor, a preview of the page, lesson checks, and keeping the work.
// The preview is a second frame inside this one with every permission off (sandbox="" in index.html): no script runs in
// it and it can't reach this pad, the lesson, an account, or the network. It only ever shows what page-read.js wrote.

(() => {
  const { PagePad, PAGE_STARTERS, checkPage } = globalThis;
  const $ = (id) => document.getElementById(id);
  const code = $("code"), view = $("view"), status = $("status");
  const starter = PAGE_STARTERS[new URLSearchParams(location.search).get("mode")] ?? PAGE_STARTERS.free;
  const item = (list, text) => { const li = document.createElement("li"); li.textContent = text; list.append(li); return li; };

  let shown = null, wait = 0;
  function draw() {
    const built = PagePad.build(code.value);
    if (built.page !== shown) view.srcdoc = shown = built.page;
    $("tabname").textContent = built.title || "Untitled page";
    $("notes").replaceChildren(); for (const n of built.notes) item($("notes"), n);
    $("notes-box").hidden = !built.notes.length;
    $("links").replaceChildren(); for (const l of built.links) item($("links"), `"${l.words || "(no words)"}" goes to ${l.to || "(no address)"}`);
    $("links-box").hidden = !built.links.length;
  }
  // A phone keyboard hides < and >, so the common tags can be tapped in
  const chips = document.createElement("div");
  chips.className = "buttons chips";
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Write a tag");
  // Each lesson brings the tags its own task uses; "More tags" brings the rest
  const mine = { tags: ["h1", "p"], links: ["h1", "p", "a"], style: ["h1", "p"] }[new URLSearchParams(location.search).get("mode")];
  for (const tag of ["h1", "h2", "p", "ul", "li", "a", "strong", "button"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = `<${tag}>`;
    b.setAttribute("aria-label", `Write a ${tag} tag`);
    b.addEventListener("click", () => {
      // Whatever is selected ends up inside the tag, and the cursor waits between the two halves
      const from = code.selectionStart, to = code.selectionEnd, inner = code.value.slice(from, to);
      const open = tag === "a" ? '<a href="">' : `<${tag}>`;
      code.setRangeText(`${open}${inner}</${tag}>`, from, to, "end");
      code.focus();
      const at = from + open.length + inner.length;
      code.setSelectionRange(at, at);
      code.dispatchEvent(new Event("input"));
    });
    b.hidden = !!mine && !mine.includes(tag);
    chips.append(b);
  }
  if (mine) {
    const more = document.createElement("button");
    more.type = "button";
    more.textContent = "More tags";
    more.addEventListener("click", () => { const first = [...chips.children].find((b) => b.hidden); for (const b of chips.children) b.hidden = false; more.remove(); first?.focus(); });
    chips.append(more);
  }
  code.before(chips);
  code.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(() => { draw(); autosave(); }, 300); });

  $("check").addEventListener("click", () => {
    draw();
    const rows = starter.checks.map((c) => ({ say: c.say, ...checkPage(c, code.value) })), all = rows.every((r) => r.pass), box = $("results");
    box.replaceChildren();
    const head = document.createElement("p"), list = document.createElement("ul");
    head.textContent = all ? `Every check passes. ${starter.done ?? ""}` : `${rows.filter((r) => r.pass).length} of ${rows.length} checks pass.`;
    for (const r of rows) {
      const li = item(list, ""), mark = document.createElement("b");
      li.className = r.pass ? "pass" : "fail"; mark.textContent = r.pass ? "Yes: " : "Not yet: ";
      li.append(mark, r.say + (r.note && !r.pass ? `. ${r.note}` : ""));
    }
    box.append(head, list); box.hidden = false; box.scrollIntoView({ block: "nearest" });
  });

  // ---- Start over, copying, and keeping
  let aside = null;
  $("reset").addEventListener("click", () => {
    const swap = aside ?? starter.code;
    aside = aside === null && code.value !== starter.code ? code.value : null;
    code.value = swap; draw(); $("results").hidden = true;
    $("reset").textContent = aside === null ? "Start over" : "Bring mine back";
    status.textContent = aside === null ? "" : "Back to the starting page. \"Bring mine back\" undoes this.";
  });
  $("copy").addEventListener("click", async () => {
    let copied = false;
    try { await navigator.clipboard.writeText(code.value); copied = true; } catch { code.focus(); code.select(); try { copied = document.execCommand("copy"); } catch { copied = false; } }
    status.textContent = copied ? "Copied. Paste it into a new file in a text editor." : "Your text is selected. Copy it with your device's Copy command.";
  });

  // Inside a lesson the frame can save nothing and hand over no file, so it asks the page (bright's "keep this" messages).
  // The page gives text files only, so the copy ends in .txt there. Opened by itself, the pad hands over an .html file.
  const framed = window.parent !== window, stem = starter.file ?? "my_page";
  let sent = null, asked = false;
  const ask = (more) => window.parent.postMessage({ sim: "keep", name: `${stem}.txt`, ...more }, location.origin);
  function autosave() {
    const text = code.value;
    if (!framed || text === sent || text === starter.code || !text.trim() || text.length > 8000) return;
    sent = text; ask({ text });
  }
  $("keep").addEventListener("click", () => {
    if (!code.value.trim()) return;
    if (framed) {
      if (code.value.length > 8000) { status.textContent = "This page is too long to save here. Press Copy all instead."; return; }
      asked = true; sent = code.value; ask({ text: code.value, download: true });
      status.textContent = `Look for ${stem}.txt in your downloads.`;
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([code.value], { type: "text/plain" })); a.download = `${stem}.html`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      status.textContent = `Look for ${stem}.html in your downloads.`;
    }
  });
  // Only the page that holds this frame is listened to, and what it sends is used as text and nothing else
  window.addEventListener("message", ({ source, data }) => {
    if (source !== window.parent || !framed || !data || typeof data !== "object") return;
    if (data.sim === "restore" && typeof data.text === "string" && data.text.length <= 8000 && data.text.trim() && code.value === starter.code) {
      sent = data.text; aside = null; code.value = data.text; draw();
      status.textContent = "This is your page from last time. \"Start over\" brings back the starting one.";
    } else if (data.sim === "kept" && asked) {
      asked = false;
      if (data.handed === false) status.textContent = "No file was saved this time. Press Keep a copy again in a moment.";
      if (data.saved === true) status.textContent += " Your page is in your notebook.";
    }
  });

  $("title").textContent = starter.title;
  $("task").textContent = starter.task;
  document.title = starter.title;
  $("check").hidden = !starter.checks?.length;
  code.value = starter.code;
  // Tall enough for the starting page and a few lines more, so the preview is near on a phone
  code.rows = Math.min(15, Math.max(8, starter.code.split("\n").length + 4));
  draw();
})();
