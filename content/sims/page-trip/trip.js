// page-trip/trip.js - The page trip on the page: the steps of one page request, who along the way can see where it goes and what is inside, and a router map that finds another way when a router is switched off. The rules are in model.js.

(() => {
  const { h } = SafeKit, T = TripModel;
  const $ = (id) => document.getElementById(id);
  const ask = new URLSearchParams(location.search);
  const TABS = [{ id: "trip", name: "The trip" }, { id: "see", name: "Who can see what" }, { id: "routes", name: "Spare routes" }];
  let tab = TABS.some((t) => t.id === ask.get("mode")) ? ask.get("mode") : "trip";
  // The two switches are shared by the first two tabs
  const settings = { lock: ask.get("https") === "1", vpn: ask.get("vpn") === "1" };
  let step = Math.min(T.STEPS.length - 1, Math.max(0, Number.parseInt(ask.get("step") || "1", 10) - 1 || 0));
  let goal = 0, verdict = "";
  let down = [...(ask.get("down") || "")].map((ch) => (ch === "x" ? "box" : ch)).filter((id) => T.SWITCHABLE.includes(id));

  const flip = (name, label, on, off) => h("button", { type: "button", "aria-pressed": settings[name] ? "true" : "false", onclick: () => { settings[name] = !settings[name]; verdict = ""; draw(); } }, `${label}: ${settings[name] ? on : off}`);
  const switches = () => h("div", { class: "switches", role: "group", "aria-label": "Switches" }, flip("lock", "https", "on", "off"), flip("vpn", "VPN", "on", "off"));

  // ---- The trip: six steps, one at a time, with the packets drawn out at the cutting step
  function drawTrip() {
    const now = T.STEPS[step];
    const inside = settings.lock ? ["x9$Kq2", "Lr7!vB", "p0Zt#4"] : ["send me", "the grad", "es page"];
    return [
      h("div", { class: "row" }, h("p", {}, "The connection is ", h("strong", {}, settings.lock ? "locked (https)" : "open (http)"), "."),
        h("button", { type: "button", onclick: () => { settings.lock = !settings.lock; draw(); } }, settings.lock ? "Switch https off" : "Switch https on")),
      h("ol", { class: "trip" }, T.STEPS.map((s, i) => h("li", { class: i === step ? "now" : i > step ? "later" : "", "aria-current": i === step ? "step" : null },
        h("div", { class: "stack" }, h("h3", {}, s.name), i <= step ? h("p", {}, s.say) : null, i <= step && settings.lock ? h("p", { class: "good" }, s.lock) : null,
          i === step && s.id === "cut" ? h("div", { class: "packets", "aria-label": "Three packets" }, inside.map((text, n) => h("div", { class: "packet" },
            h("span", {}, `to ${T.NUMBER}`), h("span", {}, `from ${T.HOME}`), h("span", {}, `part ${n + 1} of 3`), h("span", { class: "inside" }, settings.lock ? `locked: ${text}` : `"${text}"`)))) : null)))),
      h("div", { class: "row" },
        h("button", { type: "button", disabled: step === 0, onclick: () => { step--; draw(); } }, "Back"),
        h("button", { type: "button", class: "primary", disabled: step === T.STEPS.length - 1, onclick: () => { step++; draw(); } }, "Next step"),
        h("p", { class: "small", id: "at" }, `Step ${step + 1} of ${T.STEPS.length}: ${now.name}`)),
    ];
  }

  // ---- Who can see what: two switches, a list of everyone on the way, and three jobs
  function drawSee() {
    const g = T.GOALS[goal], rows = T.table(settings);
    // The site is the one Dana means to reach, so its Yes is not marked as a leak
    const cell = (yes, off, meant) => h("span", { class: `mark ${off || meant ? "" : yes ? "bad" : "good"}` }, off ? "\u2014" : yes ? "Yes" : "No");
    return [
      h("div", { class: "card" }, h("h2", {}, `Job ${goal + 1} of ${T.GOALS.length}`), h("p", { id: "job" }, g.ask),
        switches(),
        h("div", { class: "row" },
          h("button", { type: "button", class: "primary", onclick: () => { verdict = g.done(settings) ? "yes" : "no"; draw(); } }, "Check"),
          h("button", { type: "button", onclick: () => { goal = (goal + 1) % T.GOALS.length; verdict = ""; draw(); } }, "Next job")),
        verdict ? h("p", { class: verdict === "yes" ? "good" : "warn", id: "verdict" }, g[verdict]) : null),
      h("div", { class: "card", id: "list" }, h("h2", {}, "Everyone on the way"),
        h("div", { class: "heads" }, h("span", { style: "inline-size:auto;text-align:start" }, ""), h("span", {}, "Knows which site"), h("span", {}, "Can read what's sent")),
        rows.map((w) => h("div", { class: `watch${w.on ? "" : " off"}` }, h("strong", {}, w.name), cell(w.where, !w.on, w.id === "site"), cell(w.what, !w.on, w.id === "site"), h("p", { class: "small" }, w.say))),
        h("p", { class: "small" }, "A lock on the connection says nobody on the way can read or change it. It says nothing about whether the site at the far end is honest.")),
    ];
  }

  const flipDown = (id) => { down = down.includes(id) ? down.filter((d) => d !== id) : [...down, id]; draw(); };

  // ---- Spare routes: a map; switching a router off makes the packets find another way, if there is one
  function drawRoutes() {
    const { path, say } = T.report(down), used = path || [];
    const onPath = (a, b) => { const i = used.indexOf(a); return i >= 0 && (used[i + 1] === b || used[i - 1] === b); };
    const at = Object.fromEntries(T.PLACES.map((p) => [p.id, p]));
    const NS = "http://www.w3.org/2000/svg";
    const s = (tag, attrs, ...kids) => { const node = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); node.append(...kids); return node; };
    const map = s("svg", { class: "map", viewBox: "0 0 320 326", role: "img", "aria-label": path ? `The packets go: ${say}` : say },
      ...T.LINKS.map(([a, b]) => s("line", { x1: at[a].x, y1: at[a].y, x2: at[b].x, y2: at[b].y, class: onPath(a, b) ? "used" : down.includes(a) || down.includes(b) ? "dead" : "" })),
      ...T.PLACES.map((p) => {
        const router = T.ROUTERS.includes(p.id), cls = `${down.includes(p.id) ? "off" : used.includes(p.id) ? "used" : ""}`;
        // Routers are circles with a letter; the named places are boxes wide enough for their words
        const tappable = T.SWITCHABLE.includes(p.id);
        const node = router
          ? s("g", { class: cls }, s("circle", { cx: p.x, cy: p.y, r: 17 }), s("text", { x: p.x, y: p.y + 5, "text-anchor": "middle" }, p.name))
          : s("g", { class: cls }, s("rect", { x: p.x - 66, y: p.y - 15, width: 132, height: 30, rx: 8 }), s("text", { x: p.x, y: p.y + 5, "text-anchor": "middle" }, p.name));
        // The switches below do the same for a keyboard or a screen reader
        if (tappable) { node.style.cursor = "pointer"; node.addEventListener("click", () => flipDown(p.id)); }
        return node;
      }));
    if (path && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const way = path.map((id, i) => `${i ? "L" : "M"}${at[id].x} ${at[id].y}`).join(" ");
      // Under the boxes and circles, so it passes behind the names
      map.insertBefore(s("rect", { class: "packet-dot", x: -7, y: -5, width: 14, height: 10, rx: 2 }, s("animateMotion", { dur: `${(path.length - 1) * 0.6}s`, repeatCount: "indefinite", path: way })), map.querySelector("g"));
    }
    const toggle = (id, label) => h("button", { type: "button", "aria-pressed": down.includes(id) ? "true" : "false", onclick: () => flipDown(id) }, `${label}: ${down.includes(id) ? "off" : "on"}`);
    return [
      h("p", {}, "Circles are routers and lines are the cables between them. Tap one to switch it off. The thick line is the way the packets take: the one with the fewest hops."),
      map,
      h("p", { id: "route", class: path ? "" : "warn" }, path ? `The packets go: ${say}` : say),
      h("div", { class: "card" }, h("h2", {}, "Switch one off"),
        h("div", { class: "routers", role: "group", "aria-label": "Routers" }, T.ROUTERS.map((id) => toggle(id, `Router ${id}`)), toggle("box", "Wi-Fi box")),
        h("button", { type: "button", onclick: () => { down = []; draw(); } }, "All back on")),
    ];
  }

  function draw() {
    $("tabs").replaceChildren(...TABS.map((t) => h("button", { type: "button", "aria-pressed": tab === t.id ? "true" : "false", onclick: () => { tab = t.id; draw(); } }, t.name)));
    const held = document.activeElement && document.activeElement.textContent.split(":")[0];
    $("stage").replaceChildren(...(tab === "trip" ? drawTrip() : tab === "see" ? drawSee() : drawRoutes()).filter(Boolean));
    if (held) { const again = [...$("stage").querySelectorAll("button")].find((b) => b.textContent.split(":")[0] === held && !b.disabled); if (again) again.focus({ preventScroll: true }); }
  }
  draw();
})();
