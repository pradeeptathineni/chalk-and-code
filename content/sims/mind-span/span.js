// mind-span/span.js - "Hold it in mind" on the page: showing digits, the keypad, and the results. The digits and rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, S = SpanModel;
  const $ = (id) => document.getElementById(id);
  const asked = new URLSearchParams(location.search);
  let seed = Number(asked.get("seed")) || (Date.now() % 100000) + 1;
  const quick = asked.get("quick") === "1"; // for checks: digits flash by
  let stage = "ready", test = "span", span = S.start(), shown = "", groups = [], pressed = "", showing = "", timer = 0, last = null, log = [];
  const got = { span: null, plain: null, known: null };

  const keep = keeper({ name: "Hold it in mind", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state, text) => { const kept = S.cleanLog(text); if (kept.length) { log = kept; if (stage === "ready") draw(); } } });
  const record = (what, n) => { got[what] = n; log = [...log, S.line(log.length + 1, what, n)].slice(-S.MOST); keep.keep({ rounds: log.length }, log.join("\n")); };

  let mine = "";
  function begin(which) {
    test = which; pressed = ""; last = null; seed += 1; clearTimeout(timer);
    if (which === "span") { if (span.done) span = S.start(); shown = S.digits(seed, span.len); playOne(0); return; }
    groups = which === "own" ? mine.match(/\d{4}/g) : which === "known" ? S.known(seed) : S.digits(seed, S.TWELVE).match(/\d{4}/g);
    shown = groups.join(""); showing = groups.join(" "); stage = "showAll"; draw();
    timer = setTimeout(() => { stage = "enter"; draw(); $("key-1")?.focus(); }, quick ? 300 : 8000);
  }
  // One digit a second: on for most of it, then a short blank so a repeat of the look is seen as a new digit
  function playOne(at) {
    if (at >= shown.length) { stage = "enter"; draw(); $("key-1")?.focus(); return; }
    stage = "showOne"; showing = shown[at]; draw();
    timer = setTimeout(() => { showing = ""; draw(); timer = setTimeout(() => playOne(at + 1), quick ? 20 : 200); }, quick ? 60 : 800);
  }
  function press(d) { if (pressed.length < shown.length) { pressed += d; draw(); (pressed.length === shown.length ? $("check") : $(`key-${d}`))?.focus(); } }
  function check() {
    const right = S.score(shown, pressed) === shown.length;
    last = { shown, pressed, right, test };
    if (test === "span") { span = S.step(span, right); if (span.done) record("span", span.best); }
    else if (test === "own") got.own = S.score(shown, pressed); // never kept: what a learner types stays on the page
    else record(test, S.score(shown, pressed));
    stage = "result"; draw(); $("next")?.focus();
  }
  // The twelve-digit tests show fours, so their rows are drawn in fours too: what was shown and what was pressed then line up, and a four never splits across lines
  const slots = (id, digitsShown, marks, fours) => {
    const cells = [...digitsShown].map((d, i) => h("span", { class: marks ? (marks[i] ? "right" : "miss") : "" }, d));
    const kids = fours ? [0, 4, 8].map((at) => cells.slice(at, at + 4)).filter((g) => g.length).map((g) => h("div", { class: "four" }, g)) : cells;
    return h("div", { class: "slots", id, role: "img", "aria-label": digitsShown ? `${[...digitsShown].join(" ")}` : "nothing yet" }, kids);
  };

  function draw() {
    const put = (...kids) => $("stage").replaceChildren(...kids.flat().filter(Boolean)); // a missing part is left out, never printed as "null"
    if (stage === "ready") {
      put(h("div", { class: "tests" },
          h("button", { type: "button", class: "primary", id: "go-span", onclick: () => begin("span") }, "Find my span"),
          h("button", { type: "button", id: "go-plain", onclick: () => begin("plain") }, "Twelve with no pattern"),
          h("button", { type: "button", id: "go-known", onclick: () => begin("known") }, "Twelve as numbers you know")),
        h("p", { class: "small" }, "Find my span shows one digit a second, starting with three. Each twelve-digit test stays up for eight seconds. Watch without saying the digits aloud or writing them down."),
        h("div", { class: "card" }, h("h3", {}, "Your own chunks"), h("p", { class: "small" }, "Type twelve digits you would find easy to hold, such as three years that matter to you. Don't use a PIN, a password, or a phone number. Nothing typed here is kept."),
          h("input", { id: "mine", type: "text", inputmode: "numeric", autocomplete: "off", "aria-label": "Twelve digits of your own", value: mine, placeholder: "1969 2000 1492", oninput: (e) => { mine = e.target.value.replace(/\D/g, "").slice(0, 12); $("go-own").disabled = mine.length !== 12; } }),
          h("button", { type: "button", id: "go-own", disabled: mine.length !== 12, onclick: () => begin("own") }, "Test these twelve")),
        got.own !== undefined ? h("p", { id: "own-says" }, `Your own chunks: ${got.own} of 12 in place.${got.plain === null ? " Do the twelve with no pattern to compare." : ` No pattern: ${got.plain} of 12.`}`) : null,
        got.span !== null ? h("p", { id: "span-says" }, S.spanSays(got.span)) : null,
        got.plain !== null || got.known !== null ? h("p", { id: "twelve-says" }, S.twelveSays(got.plain, got.known)) : null,
        log.length ? h("div", { class: "card" }, h("h3", {}, "Your rounds so far"), h("ul", { class: "plain", id: "log" }, log.map((l) => h("li", { class: "small" }, l)))) : null);
      return;
    }
    if (stage === "showOne" || stage === "showAll") {
      put(h("p", { class: "small", id: "count" }, test === "span" ? `${shown.length} digits. Watch.` : "Twelve digits. They stay for eight seconds."),
        h("div", { class: stage === "showAll" ? "show all" : "show", id: "show", "aria-live": "off" }, showing || "\u00a0"));
      return;
    }
    if (stage === "enter") {
      put(h("p", { id: "ask" }, `Press the ${shown.length} digits in order.`), slots("pressed", pressed, null, test !== "span"),
        h("div", { class: "pad", role: "group", "aria-label": "Digits" }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => h("button", { type: "button", id: `key-${d}`, disabled: pressed.length >= shown.length, onclick: () => press(String(d)) }, String(d)))),
        h("div", { class: "two" }, h("button", { type: "button", id: "undo", disabled: !pressed.length, onclick: () => { pressed = pressed.slice(0, -1); draw(); $("undo")?.focus(); } }, "Undo"),
          h("button", { type: "button", class: "primary", id: "check", disabled: pressed.length < shown.length, onclick: check }, "Check")),
        h("p", { class: "small", id: "left" }, `${pressed.length} of ${shown.length} pressed.`));
      return;
    }
    const n = S.score(last.shown, last.pressed), spanTest = last.test === "span";
    put(h("h2", { id: "verdict" }, last.right ? "All in order." : spanTest ? "Not quite." : `${n} of 12 in place.`),
      h("p", { class: "small" }, "It was"), slots("was", last.shown, null, !spanTest),
      h("p", { class: "small" }, "You pressed"), slots("you", last.pressed, S.marks(last.shown, last.pressed), !spanTest),
      spanTest ? h("p", { id: "span-next" }, span.done ? S.spanSays(span.best) : last.right ? `Next: ${span.len} digits.` : `One more try at ${span.len} digits. A second miss ends the test.`) : null,
      last.test === "own" ? h("p", { id: "own-says" }, `Your own chunks: ${n} of 12.${got.plain === null ? " Do the twelve with no pattern to compare." : ` No pattern: ${got.plain} of 12.`}`) : !spanTest ? h("p", { id: "twelve-says" }, S.twelveSays(got.plain, got.known)) : null,
      h("div", { class: "two" },
        spanTest && !span.done ? h("button", { type: "button", class: "primary", id: "next", onclick: () => begin("span") }, "Go on") : h("button", { type: "button", class: "primary", id: "next", onclick: () => { stage = "ready"; draw(); $("go-span")?.focus(); } }, "Back to the tests"),
        spanTest && !span.done ? h("button", { type: "button", id: "stop", onclick: () => { clearTimeout(timer); span = S.start(); stage = "ready"; draw(); $("go-span")?.focus(); } }, "Stop here") : h("button", { type: "button", id: "again", onclick: () => begin(last.test) }, "This test again")));
  }
  draw();
})();
