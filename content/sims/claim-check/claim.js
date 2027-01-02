// claim-check/claim.js - The claim check on the page: a made-up feed where each post is checked four ways before it is judged. The rules are in model.js.

(() => {
  const { h } = SafeKit, C = ClaimModel;
  const $ = (id) => document.getElementById(id);
  const ask = new URLSearchParams(location.search);
  // marks: how each judged post went. open: the post on show, the checks run on it, and the verdict given.
  const marks = {};
  const guts = {}; // first verdicts, given before any check
  let open = null;
  const openPost = (id, ran = []) => { open = { id, ran: ran.filter((c) => C.CHECKS.some((k) => k.id === c)), given: "" }; };
  if (C.byId[ask.get("post")]) openPost(ask.get("post"), (ask.get("checks") || "").split(",").filter(Boolean));

  // The chart post's two bars. from is where the scale starts: 480 as posted, 0 for the honest one.
  function chart(from) {
    const NS = "http://www.w3.org/2000/svg", [a, b] = C.bars(from);
    const s = (tag, attrs, text) => { const node = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); if (text) node.textContent = text; return node; };
    const svg = s("svg", { class: "bars", viewBox: "0 0 300 170", role: "img", "aria-label": `A bar chart of bike thefts with a scale that starts at ${from}: 492 last year, 503 this year` });
    svg.append(s("line", { x1: 52, y1: 20, x2: 52, y2: 130 }), s("line", { x1: 52, y1: 130, x2: 290, y2: 130 }),
      s("text", { x: 46, y: 134, "text-anchor": "end" }, String(from)), s("text", { x: 46, y: 28, "text-anchor": "end" }, "510"),
      s("rect", { x: 90, y: 130 - a, width: 60, height: a }), s("rect", { x: 190, y: 130 - b, width: 60, height: b }),
      s("text", { x: 120, y: 152, "text-anchor": "middle" }, "Last year"), s("text", { x: 220, y: 152, "text-anchor": "middle" }, "This year"));
    return svg;
  }

  function drawFeed() {
    const s = C.score(marks);
    return [
      h("p", { id: "score" }, s.done ? `${s.right} of ${s.done} judged right. ${s.of - s.done} to go.` : "Eight posts are waiting. Some hold up, and some don't. Open one."),
      h("ul", { class: "plain feed" }, C.POSTS.map((post) => h("li", {}, h("button", { type: "button", onclick: () => { openPost(post.id); draw(); } },
        h("strong", {}, post.from), h("span", { class: "small" }, post.says.length > 62 ? `${post.says.slice(0, 60)}\u2026` : post.says),
        post.id in marks ? h("span", { class: `mark ${marks[post.id] ? "good" : "warn"}` }, marks[post.id] ? "Right" : "Missed") : null)))),
      turned() ? h("p", { id: "gut-score" }, turned()) : null,
      s.done === s.of ? h("p", { class: "good" }, "That's all eight. The habit to keep: before you pass anything on, run one check away from the post itself.") : null,
    ];
  }
  // How often checking changed a first feeling, and which way
  function turned() {
    const judged = Object.keys(guts).filter((id) => id in marks);
    if (!judged.length) return "";
    const before = judged.filter((id) => guts[id] === C.byId[id].verdict).length, after = judged.filter((id) => marks[id]).length;
    return `Where you gave a first feeling: ${before} of ${judged.length} right before checking, ${after} of ${judged.length} right after.`;
  }
  function gutCard(post) {
    if (guts[post.id]) return h("p", { class: "small", id: "gut" }, `Your first feeling: ${C.VERDICTS.find((v) => v.id === guts[post.id]).name}.`);
    if (open.ran.length || open.given) return null;
    return h("div", { class: "card" }, h("h2", {}, "First feeling"), h("p", { class: "small" }, "Before you check anything, what does your gut say? You can skip this."),
      h("div", { class: "verdicts", role: "group", "aria-label": "First feeling" }, C.VERDICTS.map((v) => h("button", { type: "button", onclick: () => { guts[post.id] = v.id; draw(); } }, v.name))));
  }
  function drawPost() {
    const post = C.byId[open.id], result = open.given ? C.judge(post, open.given, open.ran) : null;
    return [
      h("button", { type: "button", onclick: () => { open = null; draw(); } }, "Back to the feed"),
      h("div", { class: "screen" }, h("p", {}, h("span", { class: "from" }, post.from), h("span", { class: "small" }, ` \u00b7 ${post.when}`)), h("p", {}, post.says),
        post.picture === "chart" ? chart(480) : post.picture ? h("p", { class: "pic" }, post.picture) : null),
      gutCard(post),
      h("div", { class: "card" }, h("h2", {}, "Check it"), h("p", { class: "small" }, "Run as many checks as you like, and at least one before you judge."),
        h("div", { class: "checks" }, C.CHECKS.map((check) => (open.ran.includes(check.id)
          ? h("div", { class: "found" }, h("h3", {}, check.name), h("p", {}, post.finds[check.id]), post.picture === "chart" && check.id === "first" ? [h("p", { class: "small" }, "The same numbers on a scale that starts at 0:"), chart(0)] : null)
          : h("button", { type: "button", disabled: Boolean(open.given), onclick: () => { open.ran.push(check.id); draw(); } }, h("strong", {}, check.name), h("span", { class: "small" }, check.how)))))),
      h("div", { class: "card" }, h("h2", {}, "Your verdict"),
        h("div", { class: "verdicts", role: "group", "aria-label": "Your verdict" }, C.VERDICTS.map((v) => h("button", { type: "button", "aria-pressed": open.given === v.id ? "true" : "false", disabled: !open.ran.length || Boolean(open.given),
          onclick: () => { open.given = v.id; marks[post.id] = v.id === post.verdict; draw(); } }, v.name))),
        result && guts[post.id] ? h("p", { id: "gut-compare" }, guts[post.id] === open.given ? "Checking left your first feeling where it was." : `Checking moved you from "${C.VERDICTS.find((v) => v.id === guts[post.id]).name}".`) : null,
        result ? h("div", { class: "stack", id: "why" }, result.lines.map((line, i) => h("p", { class: i === 0 ? (result.right ? "good" : "warn") : "" }, line))) : null,
        result ? h("button", { type: "button", class: "primary", onclick: () => { open = null; draw(); } }, "Next post") : null),
    ];
  }
  function draw() {
    $("stage").replaceChildren(...(open ? drawPost() : drawFeed()).flat().filter(Boolean));
    const first = $("stage").querySelector("button:not(:disabled)");
    if (document.activeElement === document.body || !document.activeElement) return;
    if (first && !$("stage").contains(document.activeElement)) first.focus({ preventScroll: true });
  }
  draw();
})();
