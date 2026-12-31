// memory-lab/lab.js - The memory lab on the page: the review days, the chart, and the two scores. The model is in model.js.

(() => {
  const { h } = SafeKit, M = MemoryModel;
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  let plan = M.clean({ test: query.get("test"), kind: query.get("kind"), days: query.get("days") });
  let tries = 0, top = 0;

  const svg = (tag, attrs = {}, ...kids) => { const node = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); node.append(...kids); return node; };

  function chart() {
    const W = 360, H = 200, left = 34, right = 8, topY = 10, bottom = 28, end = plan.test + M.AFTER;
    const x = (day) => left + ((W - left - right) * day) / end, y = (share) => topY + (H - topY - bottom) * (1 - share);
    const line = (kind) => { const { at } = M.run(plan.days, kind); const pts = []; for (let d = 0; d <= end + 0.001; d += end / 240) pts.push(`${x(d).toFixed(1)},${y(at(d)).toFixed(1)}`); return pts.join(" "); };
    const other = plan.kind === "quiz" ? "reread" : "quiz";
    const ticks = [0, plan.test, end].concat(plan.test >= 14 ? [Math.round(plan.test / 2)] : []);
    return svg("svg", { class: "chart", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Facts recalled from day 0 to day ${end}. Test on day ${plan.test}.` },
      ...[0, 0.5, 1].map((s) => svg("line", { class: "grid", x1: left, x2: W - right, y1: y(s), y2: y(s) })),
      ...[0, 50, 100].map((n) => svg("text", { x: left - 6, y: y(n / 100) + 4, "text-anchor": "end" }, String(n))),
      svg("line", { class: "axis", x1: left, x2: W - right, y1: y(0), y2: y(0) }),
      ...ticks.map((d) => svg("text", { x: x(d), y: H - 12, "text-anchor": d === 0 ? "start" : d === end ? "end" : "middle" }, `day ${d}`)),
      svg("line", { class: "test", x1: x(plan.test), x2: x(plan.test), y1: topY, y2: y(0) }),
      svg("text", { x: x(plan.test) + 4, y: y(0) - 6 }, "test"),
      svg("polyline", { class: "other", points: line(other) }),
      svg("polyline", { class: "curve", points: line(plan.kind) }),
      ...M.run(plan.days, plan.kind).marks.slice(1).map((m) => svg("circle", { class: "dot", cx: x(m.day), cy: y(1), r: 4 })));
  }

  function set(change) { change(); plan.days.sort((a, b) => a - b); tries += 1; draw(); }
  const preset = (name, say) => h("button", { type: "button", id: `plan-${name}`, onclick: () => set(() => { plan.days = M.PLANS[name](plan.test, plan.days.length || 3); }) }, say);

  function draw() {
    const s = M.score(plan.days, plan.kind, plan.test), otherKind = plan.kind === "quiz" ? "reread" : "quiz", o = M.score(plan.days, otherKind, plan.test);
    top = Math.max(top, s.later);
    const move = (i, by) => set(() => { plan.days[i] = Math.min(plan.test - 1, Math.max(1, plan.days[i] + by)); });
    ((...kids) => $("stage").replaceChildren(...kids.flat().filter(Boolean)))(
      h("div", { class: "row" },
        h("label", { class: "field" }, "The test is on", h("select", { id: "test", onchange: (e) => set(() => { const was = plan.test; plan.test = Number(e.target.value); plan.days = plan.days.map((d) => Math.min(plan.test - 1, Math.max(1, Math.round((d * (plan.test - 1)) / (was - 1))))); }) }, M.TESTS.map((t) => h("option", { value: String(t), selected: t === plan.test }, `day ${t}`)))),
        h("label", { class: "field" }, "Each review is", h("select", { id: "kind", onchange: (e) => set(() => { plan.kind = e.target.value; }) }, h("option", { value: "quiz", selected: plan.kind === "quiz" }, "a quiz from memory"), h("option", { value: "reread", selected: plan.kind === "reread" }, "reading it again")))),
      chart(),
      h("p", { class: "key" }, h("span", {}, h("i"), plan.kind === "quiz" ? "quiz from memory" : "reading again"), h("span", {}, h("i", { class: "b" }), plan.kind === "quiz" ? "the same days, reading again" : "the same days, as quizzes"), h("span", {}, "green dots: reviews")),
      h("div", { class: "reads" },
        h("div", { class: "card" }, h("span", { class: "small" }, "On test day"), h("b", { id: "on-test" }, String(s.test)), h("span", { class: "small" }, "of 100 facts")),
        h("div", { class: "card" }, h("span", { class: "small" }, "A month after the test"), h("b", { id: "later" }, String(s.later)), h("span", { class: "small" }, "of 100 facts"))),
      h("p", { class: "small", id: "compare" }, `The same days ${otherKind === "reread" ? "reading again" : "as quizzes"}: ${o.test} on test day, ${o.later} a month after.`),
      h("h2", {}, "Review days"),
      h("div", { class: "stack", id: "reviews" }, plan.days.map((day, i) => h("div", { class: "review" }, h("span", {}, `Review ${i + 1}`),
        h("button", { type: "button", "aria-label": `Review ${i + 1} a day earlier`, disabled: day <= 1, onclick: () => move(i, -1) }, "\u2212"), h("output", { id: `day-${i + 1}` }, `day ${day}`),
        h("button", { type: "button", "aria-label": `Review ${i + 1} a day later`, disabled: day >= plan.test - 1, onclick: () => move(i, 1) }, "+")))),
      h("div", { class: "row" },
        h("button", { type: "button", id: "more", disabled: plan.days.length >= M.MOST, onclick: () => set(() => { plan.days.push(plan.test - 1); }) }, "Add a review"),
        h("button", { type: "button", id: "fewer", disabled: plan.days.length <= 1, onclick: () => set(() => { plan.days.pop(); }) }, "Take one away")),
      h("h2", {}, "Try a plan"),
      h("div", { class: "row" }, preset("cram", "All on the night before"), preset("even", "Evenly spread"), preset("growing", "Gaps that grow")),
      h("p", { class: "small", id: "best" }, tries ? `Your best so far for a month after: ${top} of 100.` : "Move a review and watch both numbers."));
  }
  draw();
})();
