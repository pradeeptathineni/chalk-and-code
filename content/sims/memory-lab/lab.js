// memory-lab/lab.js - The memory lab on the page: the review days, the chart, and the two scores. The model is in model.js.

(() => {
  const { h } = SafeKit, M = MemoryModel;
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  let plan = M.clean({ test: query.get("test"), kind: query.get("kind"), days: query.get("days") });
  let tries = 0, top = 0, why = "";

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
      ...M.run(plan.days, plan.kind).marks.slice(1).map((m) => svg("circle", { class: "dot", cx: x(m.day), cy: y(1), r: 6 })),
      ...plan.days.map((day, i) => svg("circle", { class: "grab", "data-i": i, cx: x(day), cy: y(1), r: 16, fill: "transparent" })));
  }
  // Drag a green dot along the line to move that review, or tap the line to add one
  function hands(node) {
    const end = plan.test + M.AFTER;
    const dayAt = (e) => { const box = node.getBoundingClientRect(); const vx = ((e.clientX - box.left) * 360) / box.width; return Math.min(plan.test - 1, Math.max(1, Math.round(((vx - 34) * end) / (360 - 34 - 8)))); };
    node.addEventListener("touchstart", (e) => { if (e.target.classList.contains("grab")) e.preventDefault(); }, { passive: false });
    node.addEventListener("pointerdown", (e) => {
      const dot = e.target.closest(".grab");
      if (!dot || e.button > 0) return;
      e.preventDefault();
      node.setPointerCapture(e.pointerId);
      const i = Number(dot.dataset.i);
      let day = plan.days[i];
      const move = (ev) => { day = dayAt(ev); dot.setAttribute("cx", 34 + ((360 - 34 - 8) * day) / end); $("status").textContent = `Review ${i + 1}: day ${day}`; };
      const lift = () => { node.removeEventListener("pointermove", move); node.removeEventListener("pointerup", lift); node.removeEventListener("pointercancel", lift); $("status").textContent = ""; if (day !== plan.days[i]) set(() => { plan.days[i] = day; }, day); };
      node.addEventListener("pointermove", move);
      node.addEventListener("pointerup", lift);
      node.addEventListener("pointercancel", lift);
    });
    node.addEventListener("click", (e) => {
      if (e.target.closest(".grab") || plan.days.length >= M.MOST) return;
      const box = node.getBoundingClientRect(), vx = ((e.clientX - box.left) * 360) / box.width;
      const day = Math.round(((vx - 34) * end) / (360 - 34 - 8));
      if (day >= 1 && day < plan.test) set(() => { plan.days.push(day); }, day);
    });
    return node;
  }
  // In words, what the last change did. moved is the day a review was put on, when one was
  function explain(was, moved) {
    const now = M.score(plan.days, plan.kind, plan.test).later;
    const change = now > was ? `Up ${now - was} a month after.` : now < was ? `Down ${was - now} a month after.` : "No change a month after.";
    const mark = moved && M.run(plan.days, plan.kind).marks.find((m) => Math.floor(m.day) === moved);
    if (!mark) return change;
    const had = Math.round(100 * mark.before);
    return `${change} By day ${moved} you still have ${had}% of it: ${had > 80 ? "so little has slipped that the review adds little." : had < 35 ? "so much has slipped that you are partly learning it again." : "enough to pull it back, and slipped enough to be worth the effort."}`;
  }

  function set(change, moved) { const was = M.score(plan.days, plan.kind, plan.test).later; change(); plan.days.sort((a, b) => a - b); tries += 1; why = explain(was, moved); draw(); }
  const preset = (name, say) => h("button", { type: "button", id: `plan-${name}`, onclick: () => set(() => { plan.days = M.PLANS[name](plan.test, plan.days.length || 3); }) }, say);

  function draw() {
    const s = M.score(plan.days, plan.kind, plan.test), otherKind = plan.kind === "quiz" ? "reread" : "quiz", o = M.score(plan.days, otherKind, plan.test);
    top = Math.max(top, s.later);
    const move = (i, by) => { const day = Math.min(plan.test - 1, Math.max(1, plan.days[i] + by)); set(() => { plan.days[i] = day; }, day); };
    ((...kids) => $("stage").replaceChildren(...kids.flat().filter(Boolean)))(
      h("div", { class: "row" },
        h("label", { class: "field" }, "The test is on", h("select", { id: "test", onchange: (e) => set(() => { const was = plan.test; plan.test = Number(e.target.value); plan.days = plan.days.map((d) => Math.min(plan.test - 1, Math.max(1, Math.round((d * (plan.test - 1)) / (was - 1))))); }) }, M.TESTS.map((t) => h("option", { value: String(t), selected: t === plan.test }, `day ${t}`)))),
        h("label", { class: "field" }, "Each review is", h("select", { id: "kind", onchange: (e) => set(() => { plan.kind = e.target.value; }) }, h("option", { value: "quiz", selected: plan.kind === "quiz" }, "a quiz from memory"), h("option", { value: "reread", selected: plan.kind === "reread" }, "reading it again")))),
      hands(chart()),
      h("p", { class: "small", id: "why", role: "status" }, why || "Drag a green dot to move a review, or tap the chart to add one."),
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
