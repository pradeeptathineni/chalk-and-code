// What can it work out?: switch a made-up app's permissions and settings, and see what it can do, work out, and let through.

(() => {
  const M = PermissionModel;
  const { text } = Draw;
  let app = "map", on = [], open = [];
  const flip = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const list = (words) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

  function tellJob(ui) {
    const a = M.app(app), more = M.extra(app, on).length;
    if (!M.works(app, on)) return ui.say(`The ${a.name.toLowerCase()} can't ${a.job} yet. It is missing something it needs.`);
    ui.say(more ? `It works, but ${more} of the switches on ${more === 1 ? "is" : "are"} more than the job needs.` : `It can ${a.job}, and has nothing it doesn't need.`);
    if (!more && ui.step === 0) ui.done();
  }
  function tellReach(ui) {
    const risks = M.strangers(open);
    ui.say(risks.length ? `A stranger can ${list(risks)}.` : "Strangers are shut out. Anyone you let in can still take a screenshot.");
    if (!risks.length && ui.step === 2) ui.done();
  }

  SimSteps({
    about: "A made-up app with its permission switches, the things it can work out about you, and what a stranger can do.",
    steps: [
      { task: "Give the app only what it needs to do its job." },
      { task: "Switch more on. What can it work out about you?" },
      { task: "These are the opening settings. Shut strangers out." },
      { task: "Everything together: permissions, and who can reach you.", name: "Everything", all: true },
    ],
    view: (ui) => [340, ui.step === 2 ? 150 : ui.step === 3 ? 344 : 240],
    reset(ui) {
      app = "map"; on = []; open = ui.step >= 2 ? M.REACH.map((r) => r.id) : [];
      if (ui.step === 2) tellReach(ui); else tellJob(ui);
    },
    controls(ui) {
      if (ui.step !== 2) {
        M.APPS.forEach((a) => ui.button(a.name, () => { app = a.id; on = []; tellJob(ui); ui.rebuild(); }, { on: app === a.id, key: `app-${a.id}` }));
        M.PERMS.forEach((p) => ui.button(p.name, () => {
          on = flip(on, p.id);
          tellJob(ui);
          ui.rebuild();
          if (ui.step === 1 && on.length >= 2) ui.done();
        }, { on: on.includes(p.id), key: p.id }));
      }
      if (ui.step >= 2) M.REACH.forEach((r) => ui.button(`${r.short}: ${open.includes(r.id) ? r.open : r.safer}`, () => {
        open = flip(open, r.id);
        tellReach(ui);
        ui.rebuild();
      }, { key: r.id }));
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      let y = 22;
      if (ui.step !== 2) {
        const a = M.app(app), works = M.works(app, on);
        text(g, works ? `✓ ${a.name} can ${a.job}` : `✗ ${a.name} can't ${a.job}`, 170, y, works ? Chalk.green : Chalk.pink, 14);
        y += 24;
        text(g, "It could work out:", 12, y, Chalk.dim, 12, "left");
        const extra = M.extra(app, on);
        for (const f of M.finds(on)) {
          y += 17;
          text(g, f.text, 20, y, f.needs.some((n) => extra.includes(n)) ? Chalk.yellow : Chalk.chalk, 13, "left");
        }
        y += 28;
      }
      if (ui.step >= 2) {
        text(g, "A stranger can:", 12, y, Chalk.dim, 12, "left");
        M.REACH.forEach((r, i) => {
          const can = open.includes(r.id);
          text(g, `${can ? "✗" : "✓"} ${can ? r.risk : `not ${r.risk}`}`, 20, y + 19 + i * 19, can ? Chalk.pink : Chalk.green, 13, "left");
        });
      }
    },
  });
})();
