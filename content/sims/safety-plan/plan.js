// safety-plan/plan.js - The safety plan's three steps on the page: what matters, the plan itself, and the drill. The rules are in model.js.

(() => {
  const { h, shuffled, keeper } = SafeKit, P = PlanModel;
  const $ = (id) => document.getElementById(id);
  const STEPS = [{ id: "list", name: "1. What matters" }, { id: "plan", name: "2. The plan" }, { id: "drill", name: "3. The drill" }];
  const asked = new URLSearchParams(location.search).get("step");
  let step = STEPS.some((s) => s.id === asked) ? asked : "list";
  let plan = P.starter(), start = "email", scene = null, focus = "";

  // ---- Keeping: the page hands back the last kept plan once, and after that each change is sent on
  const keep = keeper({ name: "Safety plan", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { const kept = P.unpack(state); if (Object.keys(kept.things).length) { plan = kept; draw(); $("status").textContent = "This is your plan from last time."; } } });
  let timer = 0;
  function changed(redraw = true) {
    clearTimeout(timer);
    timer = setTimeout(() => keep.keep(P.pack(plan), P.words(plan)), 1500);
    if (redraw) draw();
  }

  // ---- Small pieces
  const nameOf = (id) => (id ? P.byId[id].name : plan.home === "team" ? "The team" : "The household");
  const pick = (label, value, options, onPick, blank = "Choose\u2026") => h("label", { class: "field" }, label,
    h("select", { onchange: (event) => onPick(event.target.value) }, h("option", { value: "", selected: value === "" }, blank), options.map(([id, say]) => h("option", { value: id, selected: String(value) === String(id) }, say))));
  const people = () => plan.people.map((name, i) => [String(i), name]);
  const whoPick = (label, value, onPick) => (plan.people.length ? pick(label, value, people(), onPick, "Nobody yet") : h("p", { class: "small" }, `${label}: add a name in step 1 first.`));

  // What falls when one thing is in a stranger's hands
  function fallsCard() {
    const ids = Object.keys(plan.things);
    if (!ids.includes(start)) start = ids[0] ?? "";
    if (!start) return h("section", { class: "card" }, h("h2", {}, "What falls?"), h("p", { class: "small" }, "Tick at least one thing above first."));
    const chain = P.falls(plan, start), total = ids.length;
    const line = (mark, tone, id, why) => h("li", {}, h("span", { class: `mark ${tone}` }, mark), " ", h("b", {}, P.byId[id].name), why ? `: ${why}` : "");
    return h("section", { class: "card", "aria-label": "What falls" },
      h("h2", {}, "What falls?"),
      pick("Put one thing in a stranger's hands", start, ids.map((id) => [id, P.byId[id].name]), (id) => { start = id || start; draw(); }),
      h("p", { id: "fall-count" }, h("b", {}, `${chain.fallen.length} of ${total} fall.`), chain.weak.length ? ` ${chain.weak.length} left weaker.` : ""),
      h("ul", { class: "plain" }, chain.fallen.map(({ id, why }) => line("Falls", "bad", id, why)), chain.weak.map(({ id, why }) => line("Weaker", "warn", id, why)), chain.held.map((id) => line("Holds", "good", id, ""))),
      h("p", { class: "small" }, "Where the plan has no answer yet, this assumes the weakest: one shared password, no second step, no lock."));
  }

  // ---- Step 1: who, what, and how much each thing matters
  function listStep() {
    const input = h("input", { type: "text", id: "name", maxlength: "16", autocomplete: "off", autocapitalize: "words", spellcheck: "false", "aria-label": "A first name" });
    const addName = () => { const name = P.cleanName(input.value); if (name && plan.people.length < 6 && !plan.people.includes(name)) { plan.people.push(name); changed(); $("name")?.focus(); } };
    input.addEventListener("keydown", (event) => { if (event.key === "Enter") addName(); });
    const drop = (i) => {
      plan.people.splice(i, 1);
      const shift = (mark) => (mark === "" ? "" : Number(mark) === i ? "" : Number(mark) > i ? String(Number(mark) - 1) : mark);
      for (const row of Object.values(plan.things)) row.who = shift(row.who);
      plan.first = shift(plan.first);
      changed();
    };
    return [
      h("section", { class: "card" }, h("h2", {}, "Who is this plan for?"),
        h("div", { class: "row" }, [["family", "A home"], ["team", "A small team"]].map(([id, say]) => h("button", { type: "button", "aria-pressed": String(plan.home === id), onclick: () => { plan.home = id; changed(); } }, say))),
        h("p", { class: "small" }, "First names only, up to six. Letters are all a name can hold here."),
        h("div", { class: "row" }, input, h("button", { type: "button", id: "add-name", onclick: addName, disabled: plan.people.length >= 6 }, "Add")),
        h("ul", { class: "plain", id: "people" }, plan.people.map((name, i) => h("li", { class: "row" }, h("b", {}, name), h("button", { type: "button", "aria-label": `Take ${name} off the plan`, onclick: () => drop(i) }, "Remove"))))),
      h("section", { class: "stack", "aria-label": "What you have" }, h("h2", {}, "What do you have, and what would losing it cost?"),
        P.THINGS.map((thing) => {
          const row = plan.things[thing.id];
          return h("div", { class: "card", id: `have-${thing.id}` },
            h("label", { class: "tick" }, h("input", { type: "checkbox", checked: Boolean(row), onchange: (event) => { if (event.target.checked) P.add(plan, thing.id); else delete plan.things[thing.id]; changed(); } }), h("span", {}, h("b", {}, thing.name), h("br"), h("span", { class: "small" }, thing.note))),
            row && pick("If it were lost or taken", row.weight, [[1, "A nuisance"], [2, "Costly, or days of work"], [3, "Can't be replaced, or opens the rest"]], (value) => { row.weight = Number(value) || row.weight; changed(); }, "Choose\u2026"));
        })),
      fallsCard(),
      h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: () => go("plan") }, "Next: the plan")),
    ];
  }

  // ---- Step 2: the plan
  function planStep() {
    const gaps = P.gaps(plan), percent = P.covered(plan);
    const jump = (gap) => { focus = gap.thing ? `row-${gap.thing}` : gap.field === "rules" ? "rules" : "badday"; draw(); };
    const page = h("pre", { class: "page printable", id: "page", tabindex: "0", "aria-label": "The plan as a page" }, P.words(plan));
    return [
      h("section", { class: "card", "aria-label": "How much is covered" },
        h("h2", { id: "covered" }, `Gaps closed: ${percent}%`),
        h("div", { class: "meter", role: "img", "aria-label": `${percent} percent of gaps closed` }, h("span", { style: `inline-size:${percent}%` })),
        gaps.length ? h("p", {}, "Weakest first. Fix the top one, then look again.") : h("p", {}, "No gaps left on the page. The drill is the next test."),
        h("ul", { class: "plain", id: "gaps" }, gaps.slice(0, 3).map((gap) => h("li", {}, h("button", { type: "button", onclick: () => jump(gap) }, h("b", {}, nameOf(gap.thing)), `: ${gap.say}`))))),
      Object.entries(plan.things).map(([id, row]) => h("section", { class: "card", id: `row-${id}`, tabindex: "-1", "aria-label": P.byId[id].name },
        h("h3", {}, P.byId[id].name),
        P.fieldsOf(id).map((field) => pick(field.ask, row.answers[field.id], field.options.map((option) => [option.id, option.say]), (value) => { row.answers[field.id] = value; changed(); })),
        whoPick("Looked after by", row.who, (value) => { row.who = value; changed(); }))),
      h("section", { class: "card", id: "rules", tabindex: "-1", "aria-label": "Our rules" }, h("h3", {}, "Our rules"),
        P.RULES.map((rule) => h("label", { class: "tick" }, h("input", { type: "checkbox", checked: plan.rules.includes(rule.id), onchange: (event) => { plan.rules = P.RULES.map((r) => r.id).filter((r) => (r === rule.id ? event.target.checked : plan.rules.includes(r))); changed(); } }), h("span", {}, rule.say)))),
      h("section", { class: "card", id: "badday", tabindex: "-1", "aria-label": "On a bad day" }, h("h3", {}, "On a bad day"),
        whoPick("Tell first", plan.first, (value) => { plan.first = value; changed(); }),
        pick("The bank's and phone company's real numbers", plan.numbers, P.NUMBERS.map((option) => [option.id, option.say]), (value) => { plan.numbers = value; changed(); }),
        pick("We look at this plan again every", plan.review, P.MONTHS.map((say, i) => [String(i), say]), (value) => { plan.review = value; changed(); }),
        h("p", { class: "small" }, "Write the numbers themselves by hand on the paper card. They don't go in here.")),
      fallsCard(),
      h("section", { class: "stack", "aria-label": "The page" }, h("h2", {}, "The page"), page,
        h("div", { class: "row" },
          h("button", { type: "button", id: "copy", onclick: () => {
            if (keep.framed) keep.keep(P.pack(plan), P.words(plan), true);
            else { const a = h("a", { href: URL.createObjectURL(new Blob([P.words(plan) + "\n"], { type: "text/plain" })), download: "safety-plan.txt" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $("status").textContent = "Look for safety-plan.txt in your downloads."; }
          } }, "Keep a copy"),
          !keep.framed && h("button", { type: "button", onclick: () => window.print() }, "Print"),
          h("button", { type: "button", class: "primary", onclick: () => go("drill") }, "Next: the drill"))),
    ];
  }

  // ---- Step 3: the drill
  function drillStep() {
    const empty = !Object.values(plan.things).some((row) => Object.values(row.answers).some(Boolean));
    if (!scene) {
      const done = Object.keys(plan.drills).length;
      return [
        h("section", { class: "card" }, h("h2", {}, "Six bad days"), h("p", {}, "Each one asks three things, then shows how this plan would have held. Nothing here is timed, and a wrong choice costs nothing."),
          empty && h("p", { class: "warn", id: "empty" }, "This plan has no answers yet, so every drill will assume the weakest. That's a fair first run: it shows what the plan is for."),
          h("p", { id: "drills-done" }, h("b", {}, `Drills run: ${done} of ${P.SCENES.length}.`))),
        h("ul", { class: "plain", id: "scenes" }, P.SCENES.map((s, i) => h("li", {}, h("button", { type: "button", style: "inline-size:100%", onclick: () => { scene = { at: i, move: 0, picked: [], right: 0, slips: false }; draw(); $("stage").scrollIntoView({ block: "start" }); } },
          h("b", {}, s.title), h("br"), h("span", { class: "small" }, s.id in plan.drills ? `Run. ${plan.drills[s.id]} of 3 right on the first try.` : "Not run yet"))))),
        h("div", { class: "row" }, h("button", { type: "button", onclick: () => go("plan") }, "Back to the plan")),
      ];
    }
    const s = P.SCENES[scene.at];
    const out = [h("section", { class: "card" }, h("h2", { id: "scene-title" }, s.title), h("p", {}, s.open[plan.home]))];
    s.moves.slice(0, scene.move + 1).forEach((move, m) => {
      const live = m === scene.move, tried = scene.picked[m] ?? [];
      out.push(h("section", { class: "card", "aria-label": `Choice ${m + 1} of 3` }, h("h3", {}, `${m + 1} of 3. ${move.ask}`),
        h("div", { class: "stack" }, shuffled(move.options, scene.at * 7 + m + 1).map(({ item: [say, why], at }) => {
          const seen = tried.includes(at);
          return h("div", { class: "stack" },
            h("button", { type: "button", "aria-pressed": String(seen), disabled: !live || seen, onclick: () => {
              scene.picked[m] = [...tried, at];
              if (at === 0) { if (tried.length === 0) scene.right += 1; scene.move += 1; if (scene.move === 3) { plan.drills[s.id] = scene.right; focus = "ending"; } changed(false); }
              draw();
            } }, say),
            seen && h("p", { class: at === 0 ? "good" : "warn", role: at === 0 ? null : "alert" }, at === 0 ? why : `Not this one. ${why}`));
        }))));
    });
    if (scene.move === 3) {
      const end = s.end(plan), missed = end.filter((line) => !line.held);
      const weakest = missed.find((line) => line.id && plan.things[line.id]);
      out.push(h("section", { class: "card", id: "ending", tabindex: "-1", "aria-label": "How the plan held up" }, h("h2", {}, "How the plan held up"),
        h("p", { id: "held-count" }, h("b", {}, `${end.length - missed.length} of ${end.length} held.`), ` You chose ${scene.right} of 3 right on the first try.`),
        h("ul", { class: "plain" }, end.map((line) => h("li", {}, h("span", { class: `mark ${line.held ? "good" : "bad"}` }, line.held ? "Held" : "Didn't hold"), " ", h("b", {}, nameOf(line.id)), `: ${line.say}`))),
        h("div", { class: "row" },
          missed.length ? h("button", { type: "button", class: "primary", id: "fix", onclick: () => { focus = weakest ? `row-${weakest.id}` : missed.some((line) => /number/.test(line.say)) ? "badday" : "rules"; scene = null; go("plan"); } }, "Fix the plan") : null,
          h("button", { type: "button", onclick: () => { scene = { at: scene.at, move: 0, picked: [], right: 0 }; draw(); } }, "Run it again"),
          h("button", { type: "button", id: "other", onclick: () => { scene = null; draw(); } }, "Another bad day"))));
    }
    return out;
  }

  // ---- Drawing
  function go(next) { step = next; if (next !== "drill") scene = null; draw(); $("steps").scrollIntoView({ block: "start" }); }
  function draw() {
    // Drawing again replaces every piece, so the place the learner was working is found again by its position
    const parts = () => [...$("stage").querySelectorAll("select, input, button")];
    const was = step + (scene ? scene.at : ""), at = parts().indexOf(document.activeElement);
    $("steps").replaceChildren(...STEPS.map((s) => h("button", { type: "button", id: `step-${s.id}`, "aria-current": s.id === step ? "step" : null, onclick: () => go(s.id) }, s.name)));
    $("stage").replaceChildren(...(step === "list" ? listStep() : step === "plan" ? planStep() : drillStep()).flat().filter(Boolean));
    $("title").textContent = plan.home === "team" ? "Our team's safety plan" : "Our safety plan";
    const target = focus && $(focus);
    if (target) { focus = ""; target.scrollIntoView({ block: "start" }); target.focus({ preventScroll: true }); }
    else if (at >= 0 && was === drawn) parts()[Math.min(at, parts().length - 1)]?.focus({ preventScroll: true });
    drawn = was;
  }
  let drawn = "";
  draw();
})();
