// Plan back from morning: set when you wake, drag bedtime on the evening's line, and move the evening around it.

(() => {
  const M = SleepModel;
  const { text } = Draw;
  let plan, dragging = false;
  const START = M.at(18), END = M.at(10), SPAN = END - START;
  const X = (min) => 16 + ((min - START) / SPAN) * 308;
  const age = () => M.AGES.find((a) => a.id === plan.age);

  function tell(ui) {
    const got = M.hours(plan.wake, plan.bed), found = M.problems(ui.step >= 2 && ui.has(2) ? plan : { ...plan, caffeine: 9, screens: 30, review: 0, weekend: 0 });
    const shown = ui.step === 3 ? found : found.filter((f) => ui.step === 2 || f.includes("short"));
    ui.say(shown[0] ?? `In bed by ${M.clock(plan.bed)} for ${got} hours.`);
  }
  function setBed(ui, min) {
    plan.bed = Math.round(Math.min(M.at(2), Math.max(M.at(19), min)) / 15) * 15;
    tell(ui);
    if (ui.step === 1 && M.hours(plan.wake, plan.bed) >= age().low) ui.done();
  }
  const nearBed = (point) => Math.abs(point.x - X(plan.bed)) < 24 && point.y > 60 && point.y < 150;

  SimSteps({
    about: "An evening and a night on one line, with bedtime to drag, the hours of sleep it gives, and the evening's last caffeine, screens, and review.",
    steps: [
      { task: "Set your age and wake-up time. Where does bedtime land?" },
      { task: "Drag bedtime on the line. When is it too late?" },
      { task: "Fix the evening: caffeine, screens, and review." },
      { task: "Everything, weekend included. Make a week you could keep.", name: "Everything", all: true },
    ],
    view: () => [340, 230],
    reset(ui) {
      plan = { age: "teen", wake: 7, bed: M.bedtime(7, 8), caffeine: ui.step >= 2 ? 16 : 9, screens: ui.step >= 2 ? 0 : 30, review: M.at(ui.step >= 2 ? 23.5 : 20), weekend: ui.step === 3 ? 3 : 0 };
      if (ui.step >= 1) plan.bed = M.at(0);
      tell(ui);
    },
    controls(ui) {
      // SimKit shows a bare number; a time of day is written as one
      const slider = (label, key, min, max, step, value, word, set) => {
        const made = SimKit.slider(ui.controls, { label, min, max, step, value, digits: 0, onChange: (v) => { set(v); tell(ui); } });
        const out = made.input.closest("label").querySelector("output");
        const show = () => (out.textContent = word(made.value()));
        made.input.addEventListener("input", show);
        show();
      };
      const time = (v) => M.clock(v), hour = (v) => M.clock(M.at(v));
      if (ui.step !== 2) {
        M.AGES.forEach((a) => ui.button(a.name, () => { plan.age = a.id; if (ui.step === 0) plan.bed = M.bedtime(plan.wake, a.low); tell(ui); ui.rebuild(); }, { on: plan.age === a.id, key: a.id }));
        slider("Wake up", "wake", 5, 10, 0.25, plan.wake, hour, (v) => { plan.wake = v; if (ui.step === 0) { plan.bed = M.bedtime(v, age().low); ui.done(); } });
      }
      if (ui.has(1) && ui.step !== 2) slider("Bedtime", "bed", M.at(19), M.at(2), 15, plan.bed, time, (v) => setBed(ui, v));
      if (ui.step >= 2) {
        slider("Last caffeine", "caffeine", 7, 22, 1, plan.caffeine, hour, (v) => (plan.caffeine = v));
        slider("Screens off before bed", "screens", 0, 90, 15, plan.screens, (v) => `${v} min`, (v) => { plan.screens = v; if (ui.step === 2 && !M.problems(plan).length) ui.done(); });
        slider("Review ends", "review", M.at(17), M.at(1), 30, plan.review, time, (v) => (plan.review = v));
      }
      if (ui.step === 3) slider("Weekend sleep-in", "weekend", 0, 4, 0.5, plan.weekend, (v) => `${v} h`, (v) => (plan.weekend = v));
    },
    tick() {},
    draw(ui, g) {
      g.fillStyle = Chalk.board;
      g.fillRect(0, 0, ui.W, ui.H);
      const wake = M.at(plan.wake), got = M.hours(plan.wake, plan.bed), ok = got >= age().low;
      text(g, `${got} hours of sleep`, 170, 28, ok ? Chalk.green : Chalk.pink, 20);
      text(g, `${age().name} needs ${age().low} or more`, 170, 48, Chalk.dim, 12);
      g.fillStyle = Chalk.grid;
      g.fillRect(16, 96, 308, 24);
      g.fillStyle = ok ? Chalk.green : Chalk.pink;
      g.fillRect(X(plan.bed), 96, X(wake) - X(plan.bed), 24);
      // The latest bedtime that still gives enough
      g.fillStyle = Chalk.yellow;
      g.fillRect(X(M.bedtime(plan.wake, age().low)) - 1, 88, 3, 40);
      Draw.dot(g, X(plan.bed), 108, 13, Chalk.chalk);
      text(g, "bed", X(plan.bed), 80, Chalk.chalk, 12);
      text(g, M.clock(plan.bed), Math.max(36, X(plan.bed)), 146, Chalk.chalk, 12);
      text(g, M.clock(wake), Math.min(300, X(wake)), 146, Chalk.chalk, 12);
      if (ui.step >= 2) {
        const marks = [
          [plan.caffeine < 12 ? "caffeine before noon" : `last caffeine ${M.clock(M.at(plan.caffeine))}`, plan.caffeine >= 12],
          [`screens off ${M.clock(plan.bed - plan.screens)}`, plan.screens < 30],
          [`review ends ${M.clock(plan.review)}`, plan.review > plan.bed],
        ];
        if (ui.step === 3) marks.push([`weekend wake ${M.clock(wake + plan.weekend * 60)}`, plan.weekend > 1]);
        marks.forEach(([words, bad], i) => text(g, `${bad ? "✗" : "✓"} ${words}`, 24, 170 + i * 18, bad ? Chalk.pink : Chalk.green, 12, "left"));
      }
    },
    hit: (ui, point) => ui.has(1) && ui.step !== 2 && nearBed(point),
    down: () => (dragging = true),
    move: (ui, point) => { if (dragging) { setBed(ui, START + ((point.x - 16) / 308) * SPAN); } },
    up: (ui) => { dragging = false; ui.rebuild(); },
    key(ui, key) {
      if (!ui.has(1) || ui.step === 2 || !["ArrowLeft", "ArrowRight"].includes(key)) return false;
      setBed(ui, plan.bed + (key === "ArrowLeft" ? -15 : 15));
      ui.rebuild();
      return true;
    },
  });
})();
