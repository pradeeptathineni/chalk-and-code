// vault/vault.js - The practice vault on the page: six missions with a made-up browser on top and Dana's vault underneath. The rules are in model.js.

(() => {
  const { h, keeper } = SafeKit, V = VaultModel;
  const $ = (id) => document.getElementById(id);
  const fresh = () => crypto.getRandomValues(new Uint32Array(1))[0] || 1;
  let kept = V.blank();
  // This visit's vault. It starts as Dana's and is never kept: every password and code in it is made again next time.
  const vault = V.starter();
  const secrets = { mail: fresh() };
  const asked = new URLSearchParams(location.search).get("mission");
  let at = Math.max(0, V.MISSIONS.findIndex((mission) => mission.id === asked));
  // What has happened inside the mission that is open
  let s = {};

  const keep = keeper({ name: "Practice vault", onStatus: (say) => { $("status").textContent = say; },
    onRestore: (state) => { const back = V.unpack(state); if (back.done.length) { kept = back; draw(); $("status").textContent = "The ticks are from last time. Passwords and codes are made new each visit."; } } });
  let timer = 0;
  function finish(id) {
    if (!kept.done.includes(id)) kept.done.push(id);
    clearTimeout(timer);
    timer = setTimeout(() => keep.keep(V.pack(kept), V.words(kept)), 1500);
  }

  // ---- Pieces
  const dots = (length) => "\u2022".repeat(length);
  const browser = (address, ...body) => h("div", { class: "screen", id: "browser" }, h("p", { class: "bar", "aria-label": `Address: ${address}` }, address), body);
  const slot = (label, value) => h("div", { class: "slot" }, h("span", {}, label), h("span", {}, value || "\u00a0"));
  const vaultCard = (...body) => h("div", { class: "card", id: "vault" }, h("h2", {}, "Dana's vault"), body);
  // A row of choices. Wrong ones stay marked with their reason; the right one runs onRight.
  function choices(key, list, onRight) {
    const tried = (s[key] ??= {});
    return h("div", { class: "stack", role: "group", "aria-label": "Choices" }, list.map(([say, right, why], i) => h("div", { class: "stack" },
      h("button", { type: "button", "aria-pressed": String(Boolean(tried[i])), disabled: Boolean(tried.right), onclick: () => { tried[i] = true; if (right) { tried.right = true; onRight?.(); } draw(); } }, say),
      tried[i] ? h("p", { class: "small" }, h("span", { class: `mark ${right ? "good" : "bad"}` }, right ? "Right. " : "Not this one. "), why.replace(/^Right\. /, "")) : null)));
  }
  const done = (id, say) => h("div", { class: "card", id: "done" }, h("p", {}, h("span", { class: "mark good" }, "Mission done. "), say),
    h("div", { class: "row" }, at < V.MISSIONS.length - 1 ? h("button", { type: "button", class: "primary", id: "next", onclick: () => go(at + 1) }, "Next mission") : h("p", { class: "small" }, "That was the last one. Any mission can be run again.")));
  const ensureGames = () => { if (!V.entryFor(vault, "games")) V.save(vault, "games", V.password(fresh())); };

  // ---- 1. Make and save
  function make() {
    const page = "https://brickgames.example/join", saved = s.saved;
    return [
      browser(page, h("p", {}, h("b", {}, "Brick Games: create your account")), slot("Name", "dana"), slot("Password", s.pw ? dots(s.pw.length) : ""),
        saved ? h("p", { class: "good" }, h("b", {}, "Account made. Welcome, dana.")) : h("p", { class: "small" }, "The page is waiting for a password.")),
      !s.pw ? h("div", { class: "card" }, h("h2", {}, "Where does the password come from?"), choices("signup", V.CHOICES.signup, () => { s.pw = V.password(fresh()); })) : null,
      s.pw ? vaultCard(
        h("p", {}, "Made for ", h("b", {}, V.siteOf(page)), ": ", h("span", { class: "secret", id: "made" }, s.show ? s.pw.text : dots(s.pw.length)), ` (${s.pw.length} characters)`),
        h("div", { class: "row" }, h("button", { type: "button", "aria-pressed": String(Boolean(s.show)), onclick: () => { s.show = !s.show; draw(); } }, s.show ? "Hide it" : "Show it"),
          !saved ? h("button", { type: "button", onclick: () => { s.pw = V.password(fresh()); draw(); } }, "Make another") : null,
          !saved ? h("button", { type: "button", class: "primary", id: "save", onclick: () => { V.save(vault, "games", s.pw); s.saved = true; finish("m"); draw(); $("next")?.focus(); } }, `Save and fill for ${V.siteOf(page)}`) : null),
        h("p", { class: "small" }, `Guessing it by machine would take about 1 followed by ${V.guesses(s.pw.length)} zeros tries. Dana never has to read it, remember it, or type it.`)) : null,
      saved ? done("m", "The vault saved the password together with the site it belongs to. That pairing is what the next two missions are about.") : null,
    ];
  }

  // ---- 2. Fill
  function fillMission() {
    ensureGames();
    const page = "https://accounts.brickgames.example/sign-in", match = V.fill(vault, page);
    return [
      browser(page, h("p", {}, h("b", {}, "Brick Games: sign in")), slot("Name", s.filled ? match.entry.user : ""), slot("Password", s.filled ? dots(match.entry.pw.length) : ""),
        s.filled ? h("p", { class: "good" }, h("b", {}, "Signed in.")) : null),
      vaultCard(h("p", {}, h("span", { class: "mark good" }, "Match. "), match.say),
        !s.filled ? h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "fill", onclick: () => { s.filled = true; finish("f"); draw(); $("next")?.focus(); } }, `Fill the login for ${match.site}`)) : null,
        h("p", { class: "small" }, "The page's address starts with \"accounts.\", a room inside the same site. The vault looks at the name and its ending, and those match.")),
      s.filled ? done("f", "Nobody typed anything, so nothing could be watched or mistyped, and the password never had to be known.") : null,
    ];
  }

  // ---- 3. The look-alike
  function lookalike() {
    ensureGames();
    const page = "https://brickgames-rewards.example/sign-in", match = V.fill(vault, page);
    if (!s.opened) return [
      h("div", { class: "screen", id: "browser" }, h("p", {}, h("span", { class: "small" }, "From "), h("b", {}, "Brick Games Prizes")), h("p", {}, h("b", {}, "You've won 500 bricks!")),
        h("p", {}, "Sign in within the hour to claim your prize."), h("button", { type: "button", id: "open-link", onclick: () => { s.opened = true; draw(); $("try-fill")?.focus(); } }, "Open the link")),
      h("p", { class: "small" }, "In real life you would look at the link first. Here, open it and watch the vault.")];
    return [
      browser(page, h("p", {}, h("b", {}, "Brick Games: sign in to claim your prize")), slot("Name", ""), slot("Password", ""), h("p", { class: "small" }, "The page looks exactly like the real one.")),
      vaultCard(!s.tried ? h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "try-fill", onclick: () => { s.tried = true; draw(); } }, "Fill")) : h("p", { id: "refused" }, h("span", { class: "mark bad" }, "Won't fill. "), match.say)),
      s.tried ? h("div", { class: "card" }, h("h2", {}, "The vault won't fill. What now?"), choices("lookalike", V.CHOICES.lookalike, () => finish("l"))) : null,
      s.lookalike?.right ? done("l", "A person can be fooled by a page that looks right. The vault doesn't look at the page at all, only at the address.") : null,
    ];
  }

  // ---- 4. A second step
  function codeNow() { return V.code(secrets.mail, V.stepAt(Date.now())); }
  function second() {
    const page = "https://pinemail.example/settings/security";
    const square = h("div", { class: "square", "aria-hidden": "true" }, Array.from({ length: 81 }, (_, i) => h("i", { class: (secrets.mail >>> (i % 31)) & 1 || i % 10 === 0 ? "" : "off" })));
    const body = [h("p", {}, h("b", {}, "Pine Mail: two-step sign-in"))];
    if (!s.started) body.push(h("p", {}, "Off. Anyone with the password can get in."), h("button", { type: "button", id: "turn-on", onclick: () => { s.started = true; draw(); } }, "Turn it on"));
    else if (!s.added) body.push(h("p", {}, "Scan this square with your vault or authenticator app. It holds a secret that this site and your app will share."), square);
    else if (!s.accepted) body.push(h("p", {}, "Enter the six-digit code from your app to finish."), slot("Code", s.given ?? ""), s.refused ? h("p", { class: "bad" }, h("b", {}, "That code has run out.")) : null);
    else body.push(h("p", { class: "good" }, h("b", {}, "Two-step sign-in is on.")), h("p", {}, "Spare codes, for the day your phone is lost. Each works once."), h("div", { class: "spare", id: "spare" }, (s.codes ??= V.recovery(fresh())).map((one) => h("span", {}, one))));
    const clock = s.added ? [h("p", {}, "Pine Mail: ", h("span", { class: "code", id: "code" }, codeNow())), h("div", { class: "meter", "aria-hidden": "true" }, h("span", { id: "clock", style: `inline-size:${(100 * V.left(Date.now())) / 30}%` })),
      h("p", { class: "small", id: "left" }, `A new code in ${V.left(Date.now())} seconds. The site works out the same six digits from the shared secret and the time.`)] : [];
    return [
      browser(page, body),
      s.started ? vaultCard(
        !s.added ? h("div", { class: "row" }, h("button", { type: "button", class: "primary", id: "add-code", onclick: () => { s.added = true; draw(); } }, "Scan the square and add Pine Mail's code")) : clock,
        s.added && !s.accepted ? h("div", { class: "row" },
          h("button", { type: "button", class: "primary", id: "fill-code", onclick: () => { s.given = codeNow(); s.accepted = V.accepts(secrets.mail, s.given, Date.now()); s.refused = !s.accepted; draw(); } }, "Fill this code"),
          h("button", { type: "button", id: "old-code", onclick: () => { s.given = V.code(secrets.mail, V.stepAt(Date.now()) - 2); s.refused = !V.accepts(secrets.mail, s.given, Date.now()); draw(); } }, "Try the code from a minute ago")) : null,
        s.refused ? h("p", { class: "small" }, "Each code works for about half a minute, and many sites also take the one just before it. One that was seen or stolen a minute ago is already useless.") : null) : null,
      s.accepted ? h("div", { class: "card" }, h("h2", {}, "Where do the spare codes go?"), choices("spare", V.CHOICES.spare, () => finish("c"))) : null,
      s.spare?.right ? done("c", "A fresh code can still be typed into a fake page while it lasts. The vault won't fill it there, the same as a password, so let the vault do the filling.") : null,
    ];
  }

  // ---- 5. Health check
  function healthMission() {
    const check = V.health(vault);
    if (check.percent === 100 && !kept.done.includes("h")) finish("h");
    const nameOf = (id) => V.SITES[id].name;
    return [
      vaultCard(h("p", {}, h("b", { id: "percent" }, `${check.percent}% healthy.`), check.flagged.length ? ` ${check.flagged.length} of ${check.rows.length} logins need a new password.` : " Every login has its own long password."),
        h("div", { class: "meter", "aria-hidden": "true" }, h("span", { style: `inline-size:${check.percent}%` })),
        s.note ? h("p", { class: "small", id: "note" }, s.note) : null,
        check.rows.map((row) => { const entry = V.entryFor(vault, row.id); return h("div", { class: "flagged", id: `row-${row.id}` },
          h("p", {}, h("b", {}, nameOf(row.id)), h("span", { class: "small" }, `  ${row.site}  `), h("span", { class: "secret" }, dots(entry.pw.length))),
          h("div", { class: "row" }, h("button", { type: "button", id: `attack-${row.id}`, onclick: () => { s.attack = { id: row.id, ...attack(row.id) }; draw(); $("attack")?.scrollIntoView({ block: "nearest" }); } }, "Try an attack: this one leaks")),
            s.attack?.id === row.id ? h("p", { id: "attack", role: "status" }, h("span", { class: `mark ${s.attack.bad ? "bad" : "good"}` }, s.attack.bad ? "Attack spreads. " : "Attack stops. "), s.attack.say) : null,
            row.flags.length ? [h("ul", { class: "plain" }, row.flags.map((flag) => h("li", {}, h("span", { class: "mark bad" }, "! "), flag.say))),
            h("div", { class: "row" }, h("button", { type: "button", id: `fix-${row.id}`, onclick: () => {
              s.note = row.id === check.first ? "" : `Done. ${nameOf(check.first)} was the more urgent one: ${check.first === "mail" ? "reset links for the others arrive there" : "it carries the most risk"}. Do it next.`;
              V.save(vault, row.id, V.password(fresh())); draw(); $(`fix-${V.health(vault).first}`)?.focus(); } }, `Change it at ${row.site} to a made password`)) ] : h("p", { class: "small" }, h("span", { class: "mark good" }, "Fine. "), `${entry.pw.length} characters, used nowhere else.`)); })),
      check.percent === 100 ? done("h", "On real accounts the change is made on each site's own password page, reached by the saved address. The vault then saves the new one over the old.") : h("p", { class: "small" }, "Start with the login that could reset the others."),
    ];
  }

  // What an attacker gets from one leaked password: every login that shares it, and through the mail, every reset link
  function attack(id) {
    const word = (entry) => entry.pw.old ?? entry.pw.text;
    const first = V.entryFor(vault, id);
    const same = vault.entries.filter((entry) => word(entry) === word(first));
    const names = (list) => list.map((entry) => V.SITES[entry.id].name).join(", ");
    const rest = vault.entries.filter((entry) => !same.includes(entry));
    if (same.some((entry) => entry.id === "mail"))
      return { bad: true, say: `The password opens ${names(same)}. With the mail open, the attacker asks ${rest.length ? names(rest) : "every other site"} for a reset link and reads it there. Everything falls.` };
    if (same.length > 1) return { bad: true, say: `The same password opens ${names(same)}. The others hold.` };
    return { bad: false, say: `Only ${names(same)} is opened. No other login uses that password.` };
  }

  // ---- 6. The key to the vault
  function key() {
    return [
      h("div", { class: "card" }, h("h2", {}, "What opens Dana's vault?"), choices("key", V.CHOICES.key)),
      s.key?.right ? h("div", { class: "card" }, h("h2", {}, "What if she forgets it?"), choices("lost", V.CHOICES.lost, () => finish("k"))) : null,
      s.lost?.right ? done("k", "One passphrase to remember, a second step, and a sheet of paper at home. Everything else is the vault's job.") : null,
    ];
  }

  const VIEWS = { m: make, f: fillMission, l: lookalike, c: second, h: healthMission, k: key };
  function go(to) { at = to; s = {}; draw(); $("goal")?.focus(); }
  function draw() {
    const mission = V.MISSIONS[at];
    $("tabs").replaceChildren(...V.MISSIONS.map((one, i) => h("button", { type: "button", "aria-current": i === at ? "step" : false, "aria-label": `Mission ${i + 1}: ${one.name}${kept.done.includes(one.id) ? ", done" : ""}`, onclick: () => go(i) }, `${i + 1}${kept.done.includes(one.id) ? " \u2713" : ""}`)));
    $("stage").replaceChildren(h("p", { id: "goal", tabindex: "-1" }, h("b", {}, `Mission ${at + 1} of ${V.MISSIONS.length}: ${mission.name}. `), mission.goal), ...VIEWS[mission.id]().flat(Infinity).filter(Boolean));
  }
  // The code clock ticks without redrawing the page, so nothing a learner is reading or pressing moves
  setInterval(() => {
    const code = $("code");
    if (!code) return;
    code.textContent = codeNow();
    $("clock").style.inlineSize = `${(100 * V.left(Date.now())) / 30}%`;
    $("left").textContent = `A new code in ${V.left(Date.now())} seconds. The site works out the same six digits from the shared secret and the time.`;
  }, 1000);
  draw();
})();
