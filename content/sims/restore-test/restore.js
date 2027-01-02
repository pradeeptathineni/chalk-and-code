// restore-test/restore.js - The restore test on the page: choose where copies live, test a restore from each, then run six bad days against the plan. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, R = RestoreModel;
  const $ = (id) => document.getElementById(id);
  const STEPS = [{ id: "copies", name: "1. Copies" }, { id: "test", name: "2. Test" }, { id: "day", name: "3. Bad days" }];
  const asked = new URLSearchParams(location.search).get("step");
  let step = STEPS.some((s) => s.id === asked) ? asked : "copies";
  let plan = R.starter(), day = "delete", shown = {};

  const keep = keeper({ name: "Backup plan", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { const back = R.unpack(state); if (Object.keys(back.places).length) { plan = back; draw(); $("status").textContent = "This is your plan from last time."; } } });
  let timer = 0;
  function changed() { clearTimeout(timer); timer = setTimeout(() => keep.keep(R.pack(plan), R.words(plan)), 1500); draw(); }
  const days = (n) => (n === 0 ? "today's" : n === 1 ? "1 day old" : `${n} days old`);
  const tick = (ok, say) => h("li", {}, h("span", { class: `mark ${ok ? "good" : "bad"}` }, ok ? "Yes " : "Not yet "), say);

  // ---- Step 1: where copies live and how often they are made
  function copiesStep() {
    const check = R.rule(plan);
    return [
      h("p", {}, h("b", {}, "On the family laptop: "), R.FILES.map((file) => file.name.toLowerCase()).join(", "), ". Where else do copies live?"),
      R.PLACES.map((place) => {
        const every = plan.places[place.id] ?? 0, options = R.allowed(place.id);
        return h("div", { class: "card", id: `place-${place.id}` }, h("h3", {}, place.name), h("p", { class: "small" }, place.note),
          h("label", { class: "field" }, place.mirror ? "Use it?" : "How often is the backup made?",
            h("select", { id: `every-${place.id}`, onchange: (event) => { const value = Number(event.target.value); if (value) plan.places[place.id] = value; else { delete plan.places[place.id]; plan.tested = plan.tested.filter((id) => id !== place.id); plan.fixed = plan.fixed.filter((id) => id !== place.id); delete shown[place.id]; } changed(); } },
              h("option", { value: "0", selected: !every }, "Not used"), options.map((n) => h("option", { value: String(n), selected: every === n }, place.mirror ? "Yes, always in step" : place.id === "away" ? "Swapped about once a month" : R.everyOf(n).say)))));
      }),
      h("div", { class: "card", id: "rule" }, h("h2", {}, "The 3-2-1 rule"), h("ul", { class: "plain" },
        tick(check.ok.copies, `3 copies: the one in use and two backups. You have ${check.copies}.`),
        tick(check.ok.kinds, `2 kinds of storage. You have ${check.kinds}.`),
        tick(check.ok.away, `1 backup away from home. You have ${check.away}.`)),
        check.sync ? h("p", { class: "small" }, "The synced folder isn't counted. It keeps files the same everywhere, so a mistake or a scrambled file is copied too.") : null),
      h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: () => go("test") }, "Next: test a restore")),
    ];
  }

  // ---- Step 2: a test restore from each place
  function testStep() {
    const used = R.PLACES.filter((place) => plan.places[place.id]);
    if (!used.length) return [h("p", {}, "There is nowhere to restore from yet. Choose at least one place in step 1.")];
    return [
      h("p", {}, h("b", { id: "tested" }, `${plan.tested.length} of ${used.length} tested.`), " A test restore means getting one file back out and opening it."),
      used.map((place) => {
        const result = shown[place.id] || plan.tested.includes(place.id) ? R.test(plan, place.id) : null;
        return h("div", { class: "card", id: `test-${place.id}` }, h("h3", {}, place.name),
          result ? h("p", { id: `result-${place.id}` }, h("span", { class: `mark ${result.ok ? "good" : "bad"}` }, result.ok ? "Came back. " : "Found a fault. "), result.say) : h("p", { class: "small" }, "Never tested. It is believed to work."),
          h("div", { class: "row" },
            !result ? h("button", { type: "button", id: `run-${place.id}`, onclick: () => { shown[place.id] = true; if (!plan.tested.includes(place.id)) plan.tested.push(place.id); changed(); } }, "Restore one file from here") : null,
            result && !result.ok ? h("button", { type: "button", class: "primary", id: `fix-${place.id}`, onclick: () => { plan.fixed.push(place.id); changed(); } }, result.fix) : null));
      }),
      h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: () => go("day") }, "Next: the bad days")),
    ];
  }

  // The laptop and every place in use, each showing what the chosen day does to it
  const HARM = { delete: "a file deleted", theft: "taken", fire: "burned", ransom: "scrambled", disk: "won't start", rot: "photos gone gray" };
  function picture(one) {
    const box = (name, harm) => h("li", { class: `where${harm ? " hit" : ""}` }, h("b", {}, name), h("span", {}, harm || "unharmed"));
    return h("ul", { class: "plain places", "aria-label": "What the day does to each copy" }, box("Family laptop", HARM[one.id]),
      R.PLACES.filter((place) => plan.places[place.id]).map((place) => box(place.name, one.hits.includes(place.id) ? HARM[one.id] : one.mirror && place.mirror ? "copied the damage" : "")));
  }

  // ---- Step 3: six bad days
  function dayStep() {
    const one = R.dayById[day], result = R.after(plan, day), sum = R.total(plan);
    const hidden = Object.keys(plan.places).filter((id) => R.faultOf(plan, id) && !plan.tested.includes(id)).length;
    return [
      h("div", { class: "row", role: "group", "aria-label": "Bad days" }, R.DAYS.map((d) => h("button", { type: "button", "aria-pressed": String(day === d.id), onclick: () => { day = d.id; if (!plan.ran.includes(d.id)) plan.ran.push(d.id); changed(); } }, d.name))),
      picture(one),
      h("div", { class: "card", id: "result" }, h("p", {}, one.say),
        h("ul", { class: "plain" }, result.rows.map((row) => { const file = R.FILES.find((f) => f.id === row.file);
          return h("li", {}, h("span", { class: `mark ${row.back ? "good" : "bad"}` }, row.untouched ? "Unharmed " : row.back ? "Back " : "Lost "), h("b", {}, file.name), row.untouched ? "" : row.back ? `: ${days(row.age)}, from the ${R.placeById[row.from].name.toLowerCase()}.` : ": no good copy anywhere."); })),
        result.lost ? h("p", { class: "small" }, "Go back to step 1 or step 2 and change one thing, then look again.") : result.worst > 7 ? h("p", { class: "small" }, `Everything is back, but ${result.worst} days of changes are gone from the oldest copy.`) : null),
      h("div", { class: "card", id: "total" }, h("p", {}, h("b", {}, `Across all six days: ${sum.back} of ${sum.of} files come back.`), sum.lost ? "" : ` The oldest copy you would fall back on is ${days(sum.stale)}.`),
        h("div", { class: "meter", "aria-hidden": "true" }, h("span", { style: `inline-size:${(100 * sum.back) / sum.of}%` })),
        hidden ? h("p", { class: "small", id: "untested" }, `${hidden === 1 ? "One place has" : `${hidden} places have`} never been tested. These results are what would really happen, faults included: a bad day is the wrong time to find them.`) : null),
    ];
  }

  function go(to) { step = to; if (to === "day" && !plan.ran.includes(day)) { plan.ran.push(day); changed(); } else draw(); $("tabs").querySelector('[aria-current="step"]')?.focus(); }
  function draw() {
    $("tabs").replaceChildren(...STEPS.map((s) => h("button", { type: "button", "aria-current": step === s.id ? "step" : false, onclick: () => go(s.id) }, s.name)));
    $("stage").replaceChildren(...(step === "copies" ? copiesStep() : step === "test" ? testStep() : dayStep()).flat(Infinity).filter(Boolean));
  }
  draw();
})();
