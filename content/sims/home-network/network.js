// home-network/network.js - The home network on the page: the Wi-Fi box's settings, who gets in under them, and the list of what to change. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, N = NetModel;
  const $ = (id) => document.getElementById(id);
  const STEPS = [{ id: "box", name: "1. The box" }, { id: "reach", name: "2. Who gets in" }, { id: "todo", name: "3. To do" }];
  const asked = new URLSearchParams(location.search).get("step");
  let step = STEPS.some((s) => s.id === asked) ? asked : "box";
  let plan = N.starter(), actor = "neighbor";

  const keep = keeper({ name: "Home network plan", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { plan = N.unpack(state); draw(); $("status").textContent = "This is your plan from last time."; } });
  let timer = 0;
  function changed() { clearTimeout(timer); timer = setTimeout(() => keep.keep(N.pack(plan), N.words(plan)), 1500); draw(); }
  const meter = () => [h("p", {}, h("b", { id: "covered" }, `${N.covered(plan)}% covered.`), ` ${N.gaps(plan).length} things left to change.`), h("div", { class: "meter", "aria-hidden": "true" }, h("span", { style: `inline-size:${N.covered(plan)}%` }))];

  // ---- Step 1: the settings page of a made-up box
  // Every gadget, and how many of the four outsiders reach it with the settings as they are now
  function house() {
    const reached = N.ACTORS.map((a) => N.reach(plan, a.id).rows);
    return h("ul", { class: "plain house", id: "house", "aria-label": "The house: how many of the four outsiders reach each thing" }, N.DEVICES.map((device, i) => {
      const count = reached.filter((rows) => rows[i].reached).length;
      return h("li", { class: count ? "hit" : "" }, h("b", {}, device.name), h("span", {}, count ? `reached by ${count} of ${N.ACTORS.length}` : "safe"), plan.set.guest === "y" && plan.guest.includes(device.id) ? h("span", { class: "small" }, "guest network") : null);
    }));
  }

  function boxStep() {
    return [
      meter(),
      house(),
      h("div", { class: "screen", id: "box" }, h("p", { class: "bar" }, "The box's settings page"),
        N.SETTINGS.map((setting) => h("label", { class: "field" }, setting.ask,
          h("select", { id: `set-${setting.id}`, onchange: (event) => { plan.set[setting.id] = event.target.value; changed(); $(`set-${setting.id}`)?.focus(); } }, setting.options.map((option) => h("option", { value: option.id, selected: plan.set[setting.id] === option.id }, option.say)))))),
      plan.set.guest === "y" ? h("div", { class: "card", id: "places" }, h("h2", {}, "Which network is each thing on?"), h("p", { class: "small" }, "Laptops, phones, and the printer stay on the main network. Tick the gadgets to move to the guest network."),
        N.DEVICES.filter((device) => device.movable).map((device) => h("label", { class: "tick" }, h("input", { type: "checkbox", id: `guest-${device.id}`, checked: plan.guest.includes(device.id), onchange: (event) => { plan.guest = N.DEVICES.filter((d) => d.movable && (d.id === device.id ? event.target.checked : plan.guest.includes(d.id))).map((d) => d.id); changed(); $(`guest-${device.id}`)?.focus(); } }), h("span", {}, device.name)))) : null,
      h("div", { class: "row" }, h("button", { type: "button", class: "primary", onclick: () => go("reach") }, "Next: who gets in")),
    ];
  }

  // ---- Step 2: what each outsider reaches
  function reachStep() {
    const one = N.ACTORS.find((a) => a.id === actor), result = N.reach(plan, actor), sum = N.tally(plan);
    return [
      h("div", { class: "row", role: "group", "aria-label": "Outsiders" }, N.ACTORS.map((a) => h("button", { type: "button", "aria-pressed": String(actor === a.id), onclick: () => { actor = a.id; draw(); } }, a.name))),
      h("div", { class: "card", id: "result" }, h("p", {}, one.say), h("p", {}, h("span", { class: `mark ${result.on === "main" ? "bad" : result.on === "guest" ? "warn" : result.count ? "bad" : "good"}` }, result.on === "main" ? "On the main network. " : result.on === "guest" ? "On the guest network. " : result.count ? "Reaches in from outside. " : "Kept out. "), result.why),
        h("ul", { class: "plain" }, N.DEVICES.map((device, i) => h("li", {}, h("span", { class: `mark ${result.rows[i].reached ? "bad" : "good"}` }, result.rows[i].reached ? "Reached " : "Safe "), h("b", {}, device.name), `: ${result.rows[i].say}`))),
        h("p", { id: "admin" }, h("span", { class: `mark ${result.admin ? "bad" : "good"}` }, result.admin ? "The box's settings: theirs. " : "The box's settings: safe. "), result.adminWhy, result.admin ? " Whoever runs the settings can send every device in the house to pages of their choosing." : "")),
      h("div", { class: "card", id: "total" }, h("p", {}, h("b", {}, `Across all four: ${sum.reached} of ${sum.of} devices reached.`), ` The box's settings fall to ${sum.boxes} of 4.`),
        h("div", { class: "meter", "aria-hidden": "true" }, h("span", { style: `inline-size:${(100 * (sum.of - sum.reached)) / sum.of}%` }))),
      h("div", { class: "row" }, h("button", { type: "button", onclick: () => go("box") }, "Change a setting"), h("button", { type: "button", class: "primary", onclick: () => go("todo") }, "Next: what to do")),
    ];
  }

  // ---- Step 3: what to change on a real box, heaviest first
  function todoStep() {
    const left = N.gaps(plan);
    return [
      meter(),
      left.length ? h("div", { class: "card", id: "todo" }, h("h2", {}, "Change these, in this order"), h("ol", {}, left.map((gap) => h("li", {}, gap.say))),
        h("p", { class: "small" }, "On a real box these are on its settings page. The address of that page is on the sticker under the box. Ask whoever owns the box before changing anything."))
        : h("div", { class: "card", id: "todo" }, h("p", {}, h("span", { class: "mark good" }, "Nothing left. "), "Visitors and gadgets are walled off, the box keeps itself up to date, and nobody outside gets in by guessing.")),
      h("div", { class: "row" }, h("button", { type: "button", onclick: () => go("box") }, "Back to the box")),
    ];
  }

  function go(to) { step = to; draw(); $("tabs").querySelector('[aria-current="step"]')?.focus(); }
  function draw() {
    $("tabs").replaceChildren(...STEPS.map((s) => h("button", { type: "button", "aria-current": step === s.id ? "step" : false, onclick: () => go(s.id) }, s.name)));
    $("stage").replaceChildren(...(step === "box" ? boxStep() : step === "reach" ? reachStep() : todoStep()).flat(Infinity).filter(Boolean));
  }
  draw();
})();
