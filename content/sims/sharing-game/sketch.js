// Share or keep: play a partner and work out their rule, pick a rule of your own, let every rule meet every other, add
// slips, and then let a whole crowd play and copy whoever does best.

(() => {
  const M = SharingModel;
  const { text } = Draw;
  const ROUNDS = 10;
  const MIXES = { even: { sharer: 5, keeper: 5, mirror: 5, grudge: 5, patient: 5 }, kind: { sharer: 15, keeper: 5, mirror: 5, grudge: 0, patient: 0 }, hard: { sharer: 5, keeper: 18, mirror: 2, grudge: 0, patient: 0 } };
  let partner, did, score, guessed, mine, theirs, game, rounds, slip, crowd, table, generation, playing, clock, deal = M.random(Date.now());

  const pick = () => M.NAMES[Math.floor(deal() * M.NAMES.length)];
  const replay = () => { game = M.match(mine, theirs, { rounds: ROUNDS, slip: slip / 100 }, M.random(5)); };

  function newPartner(ui) {
    let next = pick();
    while (next === partner) next = pick();
    partner = next; did = [[], []]; score = [0, 0]; guessed = false;
    ui.say("Share costs you 1 coin and gives them 3. They choose at the same moment.");
  }

  function play(ui, share) {
    if (did[0].length >= ROUNDS) return ui.say("Ten rounds played. Which rule were they following?");
    const back = M.RULES[partner].plays(did[0]);
    did[0].push(share); did[1].push(back);
    score[0] += M.pay(share, back); score[1] += M.pay(back, share);
    ui.say(`Round ${did[0].length}: you ${share ? "shared" : "kept"}, they ${back ? "shared" : "kept"}.${did[0].length === ROUNDS ? " Now guess their rule." : ""}`);
    if (did[0].length === ROUNDS) ui.rebuild();
  }

  function guess(ui, name) {
    guessed = true;
    const alike = (a) => did[0].every((_, n) => M.RULES[a].plays(did[0].slice(0, n)) === did[1][n]);
    ui.say(name === partner ? `Yes: ${M.RULES[partner].name.toLowerCase()}.`
      : alike(name) ? `Your rule fits what you saw, but theirs was "${M.RULES[partner].name.toLowerCase()}". Make moves that tell them apart.`
      : `It was "${M.RULES[partner].name.toLowerCase()}".`);
    ui.done();
    ui.rebuild();
  }

  function weigh(ui) {
    const options = { rounds, slip: slip / 100 };
    table = M.table(options);
    if (ui.step === 4) return;
    const league = M.league(options);
    const best = M.NAMES.reduce((a, b) => (league[b] > league[a] ? b : a));
    ui.say(`With ${rounds} round${rounds === 1 ? "" : "s"}${slip ? ` and ${slip}% slips` : ""}, "${M.RULES[best].name.toLowerCase()}" does best: ${league[best].toFixed(2)} coins a round.`);
    if (ui.step === 2 && best === "keeper") ui.done();
    if (ui.step === 3 && slip > 0) ui.done();
  }

  function next(ui) {
    const after = M.generation(crowd, table);
    const same = M.NAMES.every((a) => after[a] === crowd[a]);
    crowd = after;
    if (same) { playing = false; ui.rebuild(); }
    else generation++;
    const most = M.NAMES.reduce((a, b) => (crowd[b] > crowd[a] ? b : a));
    ui.say(same ? `Settled after ${generation} turn${generation === 1 ? "" : "s"}: ${M.NAMES.filter((a) => crowd[a]).map((a) => `${crowd[a]} ${M.RULES[a].short}`).join(", ")}.`
      : `Turn ${generation}: the two who earned least copy the two who earned most. Most now: ${M.RULES[most].short}.`);
  }

  function start(ui, mix) { crowd = { ...MIXES[mix] }; generation = 0; playing = false; clock = 0; ui.say("25 people. Press Play and see which rules are left."); }

  function chooser(ui, label, value, onChange) {
    const wrap = document.createElement("label");
    wrap.className = "control";
    const name = document.createElement("span");
    name.textContent = label;
    const input = document.createElement("select");
    for (const key of M.NAMES) input.add(new Option(M.RULES[key].name, key, false, key === value));
    input.addEventListener("change", () => onChange(input.value));
    wrap.append(name, input);
    ui.controls.append(wrap);
  }

  // Two rows of squares: what each side did, round by round
  function rows(g, ui, moves, names, coins) {
    for (const side of [0, 1]) {
      const y = 22 + side * 74;
      text(g, `${names[side]}: ${coins[side]} coins`, 10, y, Chalk.chalk, 14, "left");
      for (let n = 0; n < ROUNDS; n++) {
        const x = 10 + n * 32.5;
        const share = moves[side][n];
        if (share === undefined) { g.strokeStyle = Chalk.grid; g.lineWidth = 2; g.strokeRect(x, y + 10, 28, 28); continue; }
        g.fillStyle = share ? Chalk.green : Chalk.pink;
        g.beginPath(); g.roundRect(x, y + 10, 28, 28, 5); g.fill();
        text(g, share ? "S" : "K", x + 14, y + 30, Chalk.board, 15);
      }
    }
    text(g, "S shared, K kept", ui.W / 2, 166, Chalk.dim, 12);
  }

  // One bar for each rule, with its name and number
  function bars(g, ui, values, top, digits) {
    M.NAMES.forEach((a, i) => {
      const y = 8 + i * 32;
      text(g, M.RULES[a].short, 70, y + 17, Chalk.chalk, 13, "right");
      g.fillStyle = a === "keeper" ? Chalk.pink : a === "sharer" ? Chalk.green : Chalk.blue;
      const long = Math.max(0, (values[a] ?? 0) / top) * 210;
      g.fillRect(80, y + 4, long, 18);
      text(g, (values[a] ?? 0).toFixed(digits), 86 + long, y + 18, Chalk.chalk, 13, "left");
    });
  }

  SimSteps({
    about: "A game of share or keep. The picture shows each round's moves, then how much each rule earns, then how many people follow each rule.",
    start: Number(new URLSearchParams(location.search).get("step")) || 0,
    steps: [
      { task: "Play ten rounds. Sharing costs you 1 and gives them 3. Which rule are they following?" },
      { task: "Now you follow a rule too. Find a pair that both do well, and a pair where one is used." },
      { task: "Every rule meets every rule. Change how many rounds they play. When does keeping win?" },
      { task: "Sometimes a share is dropped by accident. Which rule copes best with slips?" },
      { task: "Everything together. A crowd copies whoever earns most. Can you make sharing take over?", name: "Everything", all: true },
    ],
    view: (ui) => [340, ui.step < 2 ? 178 : 172],
    reset(ui) {
      mine = "mirror"; theirs = "keeper"; rounds = 10; slip = 0;
      newPartner(ui);
      replay();
      if (ui.step >= 2) weigh(ui);
      if (ui.step === 4) start(ui, "even");
      if (ui.step === 1) ui.say("Pick a rule for each side.");
    },
    controls(ui) {
      if (ui.step === 0) {
        ui.button("Share", () => play(ui, true), { key: "share" });
        ui.button("Keep", () => play(ui, false), { key: "keep" });
        ui.button("New partner", () => { newPartner(ui); ui.rebuild(); }, { key: "new" });
        if (did[0].length >= ROUNDS && !guessed) for (const a of M.NAMES) ui.button(M.RULES[a].name, () => guess(ui, a), { key: a });
        return;
      }
      if (ui.step === 1) {
        const again = () => {
          replay();
          const [a, b] = game.score;
          ui.say(`You earned ${a} coins and they earned ${b}.`);
          if (a >= 15 && b >= 15) ui.done();
        };
        chooser(ui, "You follow", mine, (v) => { mine = v; again(); });
        chooser(ui, "They follow", theirs, (v) => { theirs = v; again(); });
        return;
      }
      if (ui.step === 4) {
        ui.button(playing ? "Pause" : "Play", () => { playing = !playing; ui.rebuild(); }, { key: "play" });
        ui.button("One turn", () => next(ui), { key: "turn" });
        for (const [mix, label] of [["even", "Even start"], ["kind", "Many sharers"], ["hard", "Many keepers"]]) ui.button(label, () => { start(ui, mix); ui.rebuild(); }, { key: mix });
      }
      SimKit.slider(ui.controls, { label: "Rounds each pair plays", min: 1, max: 20, step: 1, value: rounds, unit: "", digits: 0, onChange: (v) => { rounds = v; weigh(ui); } });
      if (ui.has(3)) SimKit.slider(ui.controls, { label: "Slips", min: 0, max: 20, step: 1, value: slip, unit: "%", digits: 0, onChange: (v) => { slip = v; weigh(ui); } });
    },
    tick(ui, dt) {
      if (ui.step !== 4 || !playing) return;
      clock += dt;
      if (clock < 0.7) return;
      clock = 0;
      next(ui);
      if (crowd.sharer + crowd.mirror + crowd.grudge + crowd.patient === 25) ui.done();
    },
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      if (ui.step === 0) rows(g, ui, did, ["You", guessed ? `Them (${M.RULES[partner].short})` : "Them"], score);
      else if (ui.step === 1) rows(g, ui, game.did, ["You", "Them"], game.score);
      else if (ui.step === 4) bars(g, ui, crowd, 25, 0);
      else bars(g, ui, M.league({ rounds, slip: slip / 100 }), 3, 2);
    },
  });
})();
