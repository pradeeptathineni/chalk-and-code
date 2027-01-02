// Certificate check: walk the chain of trust one check at a time, then try slips that should fail, and one that passes and should not reassure you.

(() => {
  const M = CertModel;
  const { text, arrow } = Draw;
  let shown = 0, done = 0, address = "school.example", added = false;
  const cert = () => M.SHOWN[shown];
  const results = () => M.check(cert(), address, added ? [...M.ROOTS, "Helper Root"] : M.ROOTS);

  function finish(ui) {
    const all = results(), bad = all.find((r) => !r.ok);
    if (bad) ui.say(`Warning: ${bad.why} Stop here and do not type a password.`);
    else if (cert().id === "alike") ui.say("No warning. The connection is locked to school-login.example, which is not your school. Read the address.");
    else if (cert().id === "added") ui.say("No warning, because this device was told to trust Helper Root. Whoever holds it can vouch for any name.");
    else ui.say("All four checks pass: the traffic is private and you reached the holder of this name.");
  }

  SimSteps({
    about: "A chain from a trusted root to an intermediate authority to a site's certificate, and the four checks a browser makes, each marked pass or fail.",
    steps: [
      { task: "Press Check next, and follow the browser down its four checks." },
      { task: "A pretender hands over their own slip. Where does it fail?" },
      { task: "Try a slip that is out of date, then one with a letter changed." },
      { task: "Visit the look-alike site. Does the browser warn you?" },
      { task: "Everything together. Add a root to the device and see what it lets through.", name: "Everything", all: true },
    ],
    view: () => [340, 306],
    reset(ui) {
      shown = [0, 1, 2, 4, 0][ui.step] ?? 0;
      done = 0; added = false;
      address = shown === 4 ? "school-login.example" : "school.example";
      ui.say(`You typed ${address}.`);
    },
    controls(ui) {
      const show = (i) => { shown = i; done = 0; address = i === 4 ? "school-login.example" : "school.example"; ui.say(`You typed ${address}. The site shows a certificate.`); ui.rebuild(); };
      ui.button("Check next", () => {
        if (done < 4) done++;
        const r = results()[done - 1];
        ui.say(`${r.ok ? "Passes" : "Fails"}: ${r.label}. ${r.why}`);
        if (done === 4) { finish(ui); if (ui.step < 4 && (ui.step !== 2 || cert().id === "changed")) ui.done(); }
      }, { key: "next" }).classList.add("primary");
      ui.button("Check all", () => { done = 4; finish(ui); if (ui.step < 4 && (ui.step !== 2 || cert().id === "changed")) ui.done(); });
      const open = [[0], [0, 1], [0, 1, 2, 3], [0, 4], [0, 1, 2, 3, 4, 5]][Math.min(ui.step, 4)];
      if (open.length > 1) for (const i of open) ui.button(M.SHOWN[i].button, () => show(i), { on: shown === i, key: M.SHOWN[i].id });
      if (ui.has(4)) ui.button("Add Helper Root to the device", () => { added = !added; done = 0; ui.say(added ? "Helper Root is now trusted by this device." : "Helper Root is removed."); ui.rebuild(); }, { on: added, key: "root" });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const c = cert(), own = c.root === "themselves";
      const chain = own ? [["signed by themselves", c.name]] : [["trusted list", c.root], ["signed by it", c.signer], [`signed by ${c.signer}`, c.name]];
      chain.forEach(([who, name], i) => {
        const y = 8 + (own ? 2 : i) * 52;
        g.strokeStyle = i === chain.length - 1 ? Chalk.blue : Chalk.dim;
        g.lineWidth = 2;
        g.beginPath(); g.roundRect(60, y, 220, 40, 8); g.stroke();
        text(g, name, 170, y + 18, Chalk.chalk, 14);
        text(g, who, 170, y + 33, Chalk.dim, 11);
        if (i < chain.length - 1) arrow(g, 170, y + 41, 170, y + 51, Chalk.dim, 2);
      });
      results().forEach((r, i) => {
        const y = 182 + i * 24, seen = i < done;
        text(g, seen ? (r.ok ? "✓" : "✗") : "·", 34, y, seen ? (r.ok ? Chalk.green : Chalk.pink) : Chalk.dim, 16);
        text(g, r.label, 52, y, seen ? Chalk.chalk : Chalk.dim, 13, "left");
      });
      text(g, `address: ${address}`, 170, 290, Chalk.yellow, 13);
    },
  });
})();
