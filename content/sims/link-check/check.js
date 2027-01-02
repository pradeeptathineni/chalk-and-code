// link-check/check.js - The link check on the page: a made-up inbox where each address is taken apart by pressing its pieces, and a quick practice of one address after another. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, L = LinkModel;
  const $ = (id) => document.getElementById(id);
  const TABS = [{ id: "inbox", name: "Inbox" }, { id: "practice", name: "Quick practice" }, { id: "make", name: "Make a fake" }];
  const asked = new URLSearchParams(location.search).get("step");
  let tab = TABS.some((t) => t.id === asked) ? asked : "inbox";
  let kept = L.blank();
  // The message that is open: which pieces have been found, what was said on the way, and the verdict given
  let open = null;
  // Quick practice: the address on show, the run so far, and what was answered
  let drill = { seed: 1 + Math.floor(Math.random() * 100000), run: 0, found: false, missed: {}, said: "", verdict: "", slipped: false };

  // ---- Keeping: marks and the best run, sent on a little after each change
  const keep = keeper({ name: "Link check", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { const back = L.unpack(state); if (L.score(back).done || back.best) { kept = back; draw(); $("status").textContent = "These are your marks from last time."; } } });
  let timer = 0;
  function changed() { clearTimeout(timer); timer = setTimeout(() => keep.keep(L.pack(kept), L.words(kept)), 1500); }

  // ---- An address as pieces to press. found is whether the site piece has been pressed; missed holds the wrong pieces pressed so far.
  function strip(list, label, state, onPress) {
    return h("div", { class: "pieces", role: "group", "aria-label": label }, list.map((part, i) => h("button", {
      type: "button", class: part.kind === "site" && state.found ? "hit" : state.missed[i] ? "miss" : "", disabled: state.found,
      "aria-label": `${part.text}${part.kind === "site" && state.found ? ", the part that decides" : ""}`, onclick: () => onPress(part, i) }, part.text)));
  }
  const savedList = () => h("div", { class: "card" }, h("h2", {}, "Dana's saved addresses"), h("p", { class: "small" }, "Dana typed these herself once and saved them. They are the real ones."),
    h("div", { class: "saved" }, L.SITES.map((site) => h("div", {}, `${site.name}: `, h("span", {}, site.site)))));
  const verdictRow = (given, right, onPick) => h("div", { class: "stack", role: "group", "aria-label": "Your verdict" }, L.VERDICTS.map(([id, say]) => h("button", {
    type: "button", "aria-pressed": String(given === id), disabled: given === right, onclick: () => onPick(id) }, say, given === id ? h("span", { class: `mark ${id === right ? "good" : "bad"}` }, id === right ? "  Right" : "  Not this one") : null)));

  // ---- The inbox
  function inbox() {
    const { right, done, of } = L.score(kept);
    return [
      h("p", {}, h("b", { id: "count" }, `${done} of ${of} judged.`), done ? ` ${right} right the first time.` : " Open one and take its addresses apart."),
      h("ul", { class: "plain inbox", id: "inbox" }, L.MESSAGES.map((message) => {
        const mark = kept.marks[message.id];
        return h("li", {}, h("button", { type: "button", id: `open-${message.id}`, onclick: () => { open = { id: message.id, sender: { shown: false, found: false, missed: {} }, link: { shown: false, found: false, missed: {} }, said: "", verdict: "", slipped: false }; draw(); $("back")?.focus(); } },
          h("b", {}, message.from), h("span", { class: `mark ${mark === "r" ? "good" : mark === "w" ? "warn" : ""}` }, mark === "r" ? "Right first time" : mark === "w" ? "Judged" : ""),
          h("span", { class: "small" }, message.kind === "email" ? message.subject : message.body.slice(0, 44) + "\u2026")));
      })),
      savedList(),
    ];
  }

  function message() {
    const m = L.messageById[open.id], real = L.byId[m.claims], verdict = L.judge(m);
    const email = m.kind === "email";
    const press = (which, list) => (part, i) => {
      const state = open[which];
      if (part.kind === "site") { state.found = true; open.said = `Yes. ${part.text} decides ${which === "sender" ? "where this mail came from" : "where this goes"}. Now compare it, letter by letter, with ${real.site}.`; }
      else { state.missed[i] = true; open.said = L.NOT_IT[part.kind]; }
      draw();
    };
    const ready = open.link.found && (!email || open.sender.found);
    const give = (id) => {
      if (id !== verdict.verdict) { open.slipped = true; open.verdict = id; open.said = id === "unsure" ? "It can be told here: both addresses are in view. Compare the parts you found with the saved address." : verdict.verdict === "unsure" ? "The part that decides belongs to a link shortener, so the real address is still hidden." : "Look again at the parts you found, one letter at a time, against the saved address."; draw(); return; }
      open.verdict = id; open.said = "";
      if (kept.marks[m.id] !== "r") kept.marks[m.id] = open.slipped ? "w" : "r";
      changed(); draw(); $("why")?.focus();
    };
    const at = L.MESSAGES.indexOf(m), following = L.MESSAGES[(at + 1) % L.MESSAGES.length];
    return [
      h("div", { class: "row" }, h("button", { type: "button", id: "back", onclick: () => { open = null; draw(); $(`open-${m.id}`)?.focus(); } }, "\u2190 Inbox"), h("span", { class: "small" }, `Saved address for ${real.name}: `, h("b", {}, real.site))),
      h("div", { class: "screen", id: "message" },
        h("p", {}, h("span", { class: "small" }, email ? "From " : "Text from "), h("span", { class: "from" }, m.from)),
        email ? (open.sender.shown ? [h("p", { class: "small" }, "The full sender. Press the part that decides where it came from."), strip(L.senderParts(m.sender), "The sender's address, in pieces", open.sender, press("sender"))]
          : h("button", { type: "button", id: "show-sender", onclick: () => { open.sender.shown = true; open.said = ""; draw(); } }, "Show the full sender")) : h("p", { class: "small" }, "A text shows a number and nothing more."),
        m.subject ? h("p", {}, h("b", {}, m.subject)) : null,
        h("p", {}, m.body),
        h("p", {}, h("span", { class: "link" }, m.shows)),
        open.link.shown ? [h("p", { class: "small" }, "Where the link goes. Press the part that decides."), strip(L.parts(m.goes), "Where the link goes, in pieces", open.link, press("link"))]
          : h("button", { type: "button", id: "show-link", onclick: () => { open.link.shown = true; open.said = ""; draw(); } }, "Look first: where does it go?")),
      h("p", { id: "said", role: "status" }, open.said),
      h("div", { class: "card" }, h("h2", {}, `Is this really from ${real.name}?`),
        ready ? verdictRow(open.verdict, verdict.verdict, give) : h("p", { class: "small" }, email ? "First find the part that decides in the sender and in the link." : "First find the part that decides in the link.")),
      open.verdict === verdict.verdict ? h("div", { class: "card", id: "why", tabindex: "-1" }, h("h2", {}, "Why"),
        h("ul", { class: "plain" }, verdict.lines.map((line) => h("li", {}, h("span", { class: `mark ${line.ok === true ? "good" : line.ok === false ? "bad" : "warn"}` }, line.about === "sender" ? "Sender" : line.about === "link" ? "Link" : line.about === "words" ? "Words" : "Then"), ` ${line.say}`))),
        h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "next", onclick: () => { open = { id: following.id, sender: { shown: false, found: false, missed: {} }, link: { shown: false, found: false, missed: {} }, said: "", verdict: "", slipped: false }; draw(); $("back")?.focus(); } }, "Next message"))) : null,
    ];
  }

  // ---- Quick practice: one address, press the part that decides, then say what it is
  function practice() {
    const made = L.make(drill.seed), read = L.classify(made.address, made.real.site), right = L.verdictOf(read.ok);
    const press = (part, i) => {
      if (part.kind === "site") { drill.found = true; drill.said = `Yes: ${part.text}. Is that ${made.real.site}?`; }
      else { drill.missed[i] = true; drill.slipped = true; drill.said = L.NOT_IT[part.kind]; }
      draw();
    };
    const give = (id) => {
      drill.verdict = id;
      if (id !== right) { drill.slipped = true; drill.said = "Not this one. Compare the part you found with the saved address, one letter at a time."; draw(); return; }
      drill.run = drill.slipped ? 0 : drill.run + 1;
      if (drill.run > kept.best) { kept.best = drill.run; changed(); }
      drill.said = ""; draw(); $("again")?.focus();
    };
    return [
      h("p", {}, h("b", { id: "run" }, `${drill.run} in a row.`), kept.best ? ` Best: ${kept.best}.` : " A run counts answers with no wrong press."),
      h("div", { class: "screen", id: "drill" },
        h("p", {}, "Dana means to reach ", h("b", {}, made.real.name), ". Her saved address is ", h("b", {}, made.real.site), "."),
        h("p", { class: "small" }, "A link goes here. Press the part that decides."),
        strip(L.parts(made.address), "The address, in pieces", drill, press)),
      h("p", { id: "said", role: "status" }, drill.said),
      drill.found ? h("div", { class: "card" }, h("h2", {}, `Is this really ${made.real.name}?`), verdictRow(drill.verdict, right, give)) : null,
      drill.verdict === right ? h("div", { class: "card", id: "why" }, h("p", {}, h("b", {}, `${L.TRICKS[read.trick].name}. `), read.say),
        h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "again", onclick: () => { drill = { ...drill, seed: drill.seed + 1, found: false, missed: {}, said: "", verdict: "", slipped: false }; draw(); } }, "Another address"))) : null,
    ];
  }

  // ---- Make a fake: choose the pieces of an address aimed at Lake Bank and see what it counts as
  const PIECES = [
    ["front", "In front", [["", "nothing"], ["secure.", "secure."], ["lakebank.example.", "lakebank.example."], ["lakebank.example@", "lakebank.example@"]]],
    ["name", "Name", [["lakebank", "lakebank"], ["1akebank", "1akebank"], ["lakebannk", "lakebannk"], ["lakebank-help", "lakebank-help"], ["sign-in-check", "sign-in-check"], ["short", "short"]]],
    ["ending", "Ending", [[".example", ".example"], [".test", ".test"]]],
    ["path", "After the slash", [["", "nothing"], ["/sign-in", "/sign-in"], ["/lakebank.example", "/lakebank.example"]]],
  ];
  const chosen = { front: "", name: "lakebank", ending: ".example", path: "" };
  function make() {
    const address = `https://${chosen.front}${chosen.name}${chosen.ending}${chosen.path}`, read = L.classify(address, L.byId.bank.site);
    return [
      h("p", {}, "You are the faker. Build an address that looks like ", h("b", {}, L.byId.bank.name), "'s, ", h("b", {}, L.byId.bank.site), ", and see what gives it away."),
      h("div", { class: "card" }, PIECES.map(([key, name, options]) => h("label", { class: "row" }, h("span", {}, name),
        h("select", { id: `piece-${key}`, onchange: (e) => { chosen[key] = e.target.value; draw(); $(`piece-${key}`).focus(); } }, options.map(([value, say]) => h("option", { value, selected: value === chosen[key] ? "" : null }, say)))))),
      h("div", { class: "screen" }, h("p", { id: "made", style: "overflow-wrap:anywhere" }, h("b", {}, address))),
      h("div", { class: "card", role: "status" }, h("p", {}, h("b", {}, `${L.TRICKS[read.trick].name}. `), read.say)),
    ];
  }

  function draw() {
    $("tabs").replaceChildren(...TABS.map((t) => h("button", { type: "button", "aria-pressed": String(tab === t.id), onclick: () => { tab = t.id; open = null; draw(); } }, t.name)));
    $("stage").replaceChildren(...(tab === "practice" ? practice() : tab === "make" ? make() : open ? message() : inbox()).flat(Infinity).filter(Boolean));
  }
  draw();
})();
