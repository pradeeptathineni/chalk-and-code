// Where copies go: send a photo, watch it passed on, delete yours, and count what is left. Then take the clues out before you send.

(() => {
  const M = CopiesModel;
  const { dot, text } = Draw;
  let friends = 3, rounds = 0, sent = false, deleted = false, company = false, open = false, clues = ["uniform", "sign", "time"];
  const have = () => (sent ? M.spread(friends, open ? 0.75 : 0.45, rounds) : []);
  const place = (i) => [30 + (i % 8) * 40, 100 + Math.floor(i / 8) * 30];

  function tell(ui) {
    const n = have().length;
    if (!sent) return ui.say(`Not sent yet. A stranger who saw it could work out ${M.worked(clues)}.`);
    const others = `${n} ${n === 1 ? "person has" : "people have"} a copy.`;
    ui.say(deleted ? `You deleted yours. ${others} The company's computers may keep it for a while.` : `${others} You can reach yours, not theirs.`);
  }

  SimSteps({
    about: "You, the people a photo reaches as it is passed on, and the company's computer, with a mark on each that still holds a copy.",
    steps: [
      { task: "Send the photo to a few friends. Who has it now?" },
      { task: "Let time pass. Where does it get to?" },
      { task: "Delete your post. How many copies are left?" },
      { task: "Take clues out of the photo before you send. What can a stranger still learn?" },
      { task: "Everything together. Friends only, or anyone? Compare how far it goes.", name: "Everything", all: true },
    ],
    view: () => [340, 268],
    reset(ui) {
      friends = 3; rounds = 0; sent = deleted = company = open = false;
      clues = ["uniform", "sign", "time"];
      tell(ui);
    },
    controls(ui) {
      const again = () => { tell(ui); ui.rebuild(); };
      ui.button("Send it", () => { sent = true; company = true; deleted = false; rounds = 0; again(); if (ui.step === 0) ui.done(); }, { key: "send" }).classList.add("primary");
      if (ui.has(1)) ui.button("A day passes", () => { if (!sent) return ui.say("Send it first."); rounds = Math.min(8, rounds + 1); again(); if (ui.step === 1 && rounds >= 3) ui.done(); }, { key: "day" });
      if (ui.has(2)) ui.button("Delete my post", () => { if (!sent) return ui.say("Send it first."); deleted = true; again(); if (ui.step === 2) ui.done(); }, { key: "delete" });
      if (ui.has(3)) M.CLUES.forEach((c) => ui.button(c.name, () => {
        if (sent) return ui.say("It is already out. Start over to change the photo.");
        clues = clues.includes(c.id) ? clues.filter((x) => x !== c.id) : [...clues, c.id];
        again();
        if (ui.step === 3 && !clues.length) ui.done();
      }, { on: clues.includes(c.id), key: c.id }));
      if (ui.has(4)) ui.button("Anyone can see it", () => { open = !open; again(); }, { on: open, key: "open" });
      ui.button("Start over", () => { sent = deleted = company = false; rounds = 0; again(); });
      if (ui.has(0) && !sent) SimKit.slider(ui.controls, { label: "Friends you send it to", min: 1, max: 8, step: 1, value: friends, digits: 0, onChange: (v) => { friends = v; tell(ui); } });
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const list = have();
      text(g, deleted ? "your post: deleted" : sent ? "your post" : "your photo", 62, 22, deleted ? Chalk.dim : Chalk.yellow, 13);
      text(g, clues.length ? `shows ${M.worked(clues)}` : "no clues left in", 170, 48, clues.length ? Chalk.pink : Chalk.green, 12);
      text(g, company ? "company's computers: copy" : "company's computers: none", 250, 22, company ? Chalk.pink : Chalk.dim, 12);
      text(g, sent ? `${list.length} with a copy` : "nobody else has it", 170, 74, Chalk.chalk, 13);
      for (let i = 0; i < M.PEOPLE; i++) {
        const [x, y] = place(i), holder = list[i];
        if (holder && holder.from >= 0) { g.strokeStyle = Chalk.grid; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...place(holder.from)); g.lineTo(x, y); g.stroke(); }
      }
      for (let i = 0; i < M.PEOPLE; i++) {
        const [x, y] = place(i), holder = list[i];
        dot(g, x, y, holder ? 8 : 4, holder ? (holder.round === 0 ? Chalk.blue : Chalk.pink) : Chalk.grid);
      }
      text(g, "blue: your friends   pink: passed on", 170, 262, Chalk.dim, 11);
    },
  });
})();
