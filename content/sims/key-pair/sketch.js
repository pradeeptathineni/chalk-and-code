// Two keys: lock a number with a public key, open it with the private one, then try to break the pair, sign a note, and swap the padlock.

(() => {
  const M = KeyModel;
  const { text, arrow } = Draw;
  let secret = 4, size = 0, sent = null, opened = null, wrong = null, guess = 1, found = false, mark = null, shown = 4, swapped = false;
  const key = () => M.KEYS[size];

  const clear = () => { sent = opened = wrong = mark = null; shown = secret; };

  function box(g, x, y, w, title, lines, color) {
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath(); g.roundRect(x, y, w, 30 + lines.length * 18, 8); g.stroke();
    text(g, title, x + w / 2, y + 18, color, 13);
    lines.forEach((line, i) => text(g, line, x + w / 2, y + 38 + i * 18, Chalk.chalk, 13));
  }

  SimSteps({
    about: "Two people and the numbers that travel between them: a number locked with a public key, opened with a private one, and what someone listening in can see.",
    steps: [
      { task: "Choose a secret number and lock it with Ben's public key. What travels?" },
      { task: "Open it. Try the public key first, then Ben's private key." },
      { task: "You are listening in. Find two numbers that multiply to Ben's public number." },
      { task: "Ben signs a number with the private key. Check it, then change the number." },
      { task: "Everything together. Let Eve swap Ben's padlock for another one. Who notices?", name: "Everything", all: true },
    ],
    view: () => [340, 270],
    reset(ui) {
      secret = shown = 4;
      size = 0;
      guess = 1;
      found = swapped = false;
      clear();
      ui.say(`Ben's public key is (${key().e}, ${key().n}). Anyone may have it.`);
    },
    controls(ui) {
      const k = key(), again = () => ui.rebuild();
      SimKit.slider(ui.controls, { label: "Secret number", min: 2, max: 32, step: 1, value: secret, digits: 0, onChange: (v) => { secret = v; clear(); } });
      ui.button("Lock and send", () => {
        const used = swapped ? M.EVE : k;
        sent = M.lock(secret, used); opened = wrong = null;
        ui.say(swapped
          ? `You locked with Eve's padlock, thinking it was Ben's. Eve opens it, reads ${M.unlock(sent, M.EVE)}, and locks it again for Ben.`
          : `${secret} to the power ${k.e}, remainder by ${k.n}, is ${sent}. Only ${sent} travels.`);
        if (ui.step === 0) ui.done();
        again();
      }, { key: "lock" }).classList.add("primary");
      if (ui.has(1)) {
        ui.button("Open with public key", () => {
          if (sent === null) return ui.say("Lock and send a number first.");
          wrong = M.lock(sent, k); opened = null;
          ui.say(wrong === secret ? `By chance this number comes back. Try another: the public key does not undo itself in general.` : `The public key gives ${wrong}, not ${secret}. Locking again does not unlock.`);
        });
        ui.button("Open with private key", () => {
          if (sent === null) return ui.say("Lock and send a number first.");
          const here = swapped ? M.lock(M.unlock(sent, M.EVE), k) : sent;
          opened = M.unlock(here, k); wrong = null;
          ui.say(swapped ? `Ben opens it and reads ${opened}. Ben sees nothing wrong, and Eve read it on the way.` : `Ben's private number is ${k.d}. ${sent} to the power ${k.d}, remainder by ${k.n}, is ${opened}.`);
          if (ui.step === 1) ui.done();
        });
      }
      if (ui.has(2)) {
        ui.button("Try the next number", () => {
          if (found) return ui.say("Found already.");
          guess++;
          if (k.n % guess === 0) { found = true; ui.say(`${guess} × ${k.n / guess} = ${k.n}. With those two numbers the private key can be worked out.`); if (ui.step === 2) ui.done(); }
          else ui.say(`${guess} does not divide ${k.n}.`);
        }, { key: "try" });
        ui.button("Let a computer finish", () => { const t = M.tries(k.n); guess = t.found; found = true; ui.say(`${t.count.toLocaleString("en-US")} numbers tried to break ${k.n}. A real key has hundreds of digits, and nobody knows a practical way.`); if (ui.step === 2) ui.done(); });
        M.KEYS.forEach((other, i) => ui.button(`${other.name} key`, () => { size = i; guess = 1; found = false; clear(); ui.say(`Ben's public key is now (${other.e}, ${other.n}).`); again(); }, { on: size === i, key: other.name }));
      }
      if (ui.has(3)) {
        ui.button("Ben signs it", () => { mark = M.sign(secret, k); shown = secret; ui.say(`Ben sends ${secret} with the mark ${mark}, made with the private key.`); }, { key: "sign" });
        ui.button("Change the number", () => { if (mark === null) return ui.say("Sign a number first."); shown = shown === 32 ? 2 : shown + 1; ui.say(`Someone changed the number to ${shown}. Check the mark.`); });
        ui.button("Check the mark", () => {
          if (mark === null) return ui.say("Sign a number first.");
          const ok = M.checks(shown, mark, k);
          ui.say(ok ? `The mark opens with the public key to ${shown}. It matches: Ben made it, and it was not changed.` : `The mark opens to ${M.lock(mark, k)}, not ${shown}. Something was changed.`);
          if (ui.step === 3) ui.done();
        });
      }
      if (ui.has(4)) ui.button("Eve swaps the padlock", () => { swapped = !swapped; size = 0; clear(); ui.say(swapped ? "Eve hands you a different public key and says it is Ben's. Lock and send." : "You have Ben's real padlock again."); again(); }, { on: swapped, key: "eve" });
    },
    tick() {},
    draw(ui, g) {
      const k = key();
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      box(g, 8, 8, 110, "You", [`secret ${secret}`, `lock (${swapped ? M.EVE.e : k.e}, ${swapped ? M.EVE.n : k.n})`], Chalk.blue);
      box(g, 222, 8, 110, "Ben", [`private ${k.d}`, opened === null ? "waiting" : `reads ${opened}`], Chalk.green);
      arrow(g, 122, 40, 218, 40, sent === null ? Chalk.grid : Chalk.yellow);
      text(g, sent === null ? "nothing sent" : `${sent}`, 170, 30, sent === null ? Chalk.dim : Chalk.yellow, sent === null ? 12 : 16);
      if (wrong !== null) text(g, `public key gives ${wrong}`, 170, 100, Chalk.pink, 14);
      if (ui.has(2)) {
        const seen = [`sees ${sent === null ? "nothing yet" : sent}`, `public (${k.e}, ${k.n})`, found ? `${k.n} = ${guess} × ${k.n / guess}` : `tried up to ${guess}`];
        if (swapped && sent !== null) seen[0] = `reads ${M.unlock(sent, M.EVE)}`;
        box(g, 85, 112, 170, swapped ? "Eve, in the middle" : "Someone listening", seen, Chalk.pink);
      }
      if (ui.has(3) && mark !== null) {
        text(g, `signed note: ${shown}   mark: ${mark}`, 170, 226, Chalk.chalk, 14);
        text(g, M.checks(shown, mark, k) ? "the mark fits" : "the mark does not fit", 170, 248, M.checks(shown, mark, k) ? Chalk.green : Chalk.pink, 14);
      }
    },
  });
})();
