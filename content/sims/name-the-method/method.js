// name-the-method/method.js - "Name the method" on the page: two rounds, then the comparison. The problems are in model.js.

(() => {
  const { h } = SafeKit, M = MethodModel;
  const $ = (id) => document.getElementById(id);
  const ORDER = ["blocked", "mixed"], NAME = { blocked: "Round 1: in blocks", mixed: "Round 2: mixed" };
  let seed = (Date.now() % 100000) + 1, set = M.rounds(seed), round = 0, at = 0, began = 0, said = null, results = { blocked: [], mixed: [] }, stage = "ready";

  const again = () => { seed += 1; set = M.rounds(seed); round = 0; at = 0; said = null; results = { blocked: [], mixed: [] }; stage = "ready"; draw(); };
  const problems = () => set[ORDER[round]];
  function choose(method) {
    if (said) return;
    const p = problems()[at];
    said = { right: method === p.method, ms: Math.min(60000, performance.now() - began) };
    results[ORDER[round]].push(said);
    draw();
    $("go")?.focus();
  }
  function go() {
    said = null;
    at += 1;
    if (at >= problems().length) { at = 0; round += 1; stage = round >= ORDER.length ? "done" : "ready"; }
    else began = performance.now();
    draw();
  }

  function draw() {
    const stageEl = $("stage");
    const put = (...kids) => stageEl.replaceChildren(...kids.flat().filter(Boolean)); // a missing part is left out, never printed as "null"
    if (stage === "ready") {
      put(h("h2", {}, NAME[ORDER[round]]),
        h("p", {}, round === 0 ? `${M.EACH * 3} problems, four of one kind, then four of the next. Choose the method for each.` : `${M.EACH * 3} new problems, in a shuffled order. Choose the method for each.`),
        h("ul", { class: "plain" }, M.METHODS.map((m) => h("li", {}, h("b", {}, m.name), `: ${m.say}`))),
        h("button", { type: "button", class: "primary", id: "start", onclick: () => { stage = "play"; began = performance.now(); draw(); $("stage").querySelector(".methods button")?.focus(); } }, round === 0 ? "Start round 1" : "Start round 2"));
      return;
    }
    if (stage === "play") {
      const p = problems()[at], right = M.METHODS.find((m) => m.id === p.method);
      put(h("p", { class: "small", id: "count" }, `${NAME[ORDER[round]]}. Problem ${at + 1} of ${problems().length}.`),
        h("p", { class: "ask", id: "problem" }, p.words),
        h("div", { class: "methods", role: "group", "aria-label": "The method" }, M.METHODS.map((m) => h("button", { type: "button", id: `pick-${m.id}`, disabled: Boolean(said), "aria-pressed": said && m.id === p.method ? "true" : null, onclick: () => choose(m.id) }, m.name))),
        said ? h("p", { id: "said" }, h("span", { class: `mark ${said.right ? "good" : "bad"}` }, said.right ? "Yes." : `No: ${right.name.toLowerCase()}.`), ` ${p.why}`) : h("p", { class: "small" }, "Area covers a surface. Perimeter goes around an edge. Volume fills a space."),
        said ? h("button", { type: "button", class: "primary", id: "go", onclick: go }, at + 1 < problems().length ? "Next problem" : round === 0 ? "On to round 2" : "Compare the rounds") : null);
      return;
    }
    const b = M.sum(results.blocked), m = M.sum(results.mixed);
    put(h("h2", {}, "The two rounds"),
      h("table", { class: "compare", id: "compare" }, h("thead", {}, h("tr", {}, h("th", {}, ""), h("th", {}, "In blocks"), h("th", {}, "Mixed"))),
        h("tbody", {}, h("tr", {}, h("th", {}, "Right"), h("td", { id: "b-right" }, `${b.right} of ${b.of}`), h("td", { id: "m-right" }, `${m.right} of ${m.of}`)),
          h("tr", {}, h("th", {}, "Seconds a problem"), h("td", { id: "b-sec" }, String(b.seconds)), h("td", { id: "m-sec" }, String(m.seconds))))),
      h("p", { id: "verdict" }, M.verdict(b, m)),
      h("p", { class: "small" }, "In the blocks, the problem before told you the method. After the first of each four you didn't have to choose at all."),
      h("button", { type: "button", id: "again", onclick: again }, "Two new rounds"));
  }
  draw();
})();
