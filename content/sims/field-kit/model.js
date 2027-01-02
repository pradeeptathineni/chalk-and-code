// The field kit: one room, six things nobody can see, six instruments. No drawing in here.
// A room is made from a seed, so the same seed is always the same room. Every reading has honest scatter,
// and a finding is judged on the readings in the logbook, never on what the room really holds.

function fieldKitModel() {
  // A small repeatable source of numbers from 0 up to 1
  function dice(seed) {
    let a = (seed >>> 0) || 1;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Bright lines of five lamp gases, in nanometers, strongest first. Measured values anyone can check.
  const gases = {
    hydrogen: { name: "Hydrogen", lines: [656, 486, 434, 410] },
    helium: { name: "Helium", lines: [588, 668, 502, 447, 471, 707] },
    neon: { name: "Neon", lines: [640, 585, 614, 633, 651, 603, 693] },
    sodium: { name: "Sodium", lines: [589] },
    mercury: { name: "Mercury", lines: [546, 436, 405, 578] },
  };

  // Each instrument: what it reads, the control that shows what "nothing there" looks like, the suspects,
  // and how far a suspect must stand from the control before the gap means anything.
  const stations = {
    geiger: { name: "Geiger counter", unseen: "Radiation", unit: "counts in 30 s", digits: 0, control: "Far from the shelf", suspects: ["Rock A", "Rock B", "Rock C"], gap: 25,
      ask: "Three rocks sit on a shelf. One sends out radiation. Which?" },
    scope: { name: "Spectroscope", unseen: "A gas", unit: "nm", digits: 0, control: "Filament bulb", suspects: Object.values(gases).map((g) => g.name),
      ask: "A tube glows on the desk. Which gas is inside?" },
    mic: { name: "Ultrasonic microphone", unseen: "Sound too high to hear", unit: "dB above 20 kHz", digits: 0, control: "Out in the hallway", suspects: ["Socket 1", "Socket 2", "Socket 3"], gap: 15,
      ask: "Something plugged into one socket shrieks above the range of human hearing. Which socket?" },
    heat: { name: "Thermal camera", unseen: "Heat left behind", unit: "°C", digits: 1, control: "The wall", suspects: ["Chair 1", "Chair 2", "Chair 3"], gap: 1.2,
      ask: "Someone sat here until a minute ago. Which chair?" },
    micro: { name: "Microscope", unseen: "Living things", unit: "moving things in view", digits: 0, control: "A clean slide", suspects: ["Jar 1", "Jar 2", "Jar 3"], gap: 4,
      ask: "Three jars of clear water. One came from a pond. Which?" },
    gauge: { name: "Pressure gauge", unseen: "Air pressure", unit: "kPa", digits: 1, control: "The open air", suspects: ["Can 1", "Can 2", "Can 3"], gap: 3,
      ask: "Three sealed cans. One was sealed high on a mountain. Which?" },
  };
  const order = Object.keys(stations);

  // What a seed hides: one suspect at each station, and how strong each hidden thing is
  function room(seed) {
    const r = dice(seed);
    const pick = (n) => Math.floor(r() * n);
    return {
      seed,
      geiger: { hot: pick(3), background: 9 + pick(7), strength: 70 + pick(90) },
      scope: { gas: Object.keys(gases)[pick(5)] },
      mic: { hot: pick(3), pitch: 24 + pick(20), level: 58 + pick(10) },
      heat: { hot: pick(3), room: 19.5 + pick(30) / 10, extra: 2.4 + pick(20) / 10 },
      micro: { hot: pick(3), crowd: 14 + pick(10) },
      gauge: { hot: pick(3), air: 100.4 + pick(18) / 10, low: 68 + pick(16) },
    };
  }

  // A count of things that happen at random, on average `mean` times (Knuth's method; a bell curve for big means)
  function poisson(mean, r) {
    if (mean > 60) return Math.max(0, Math.round(mean + Math.sqrt(mean) * bell(r)));
    const limit = Math.exp(-mean);
    let k = 0, product = r();
    while (product > limit) { k += 1; product *= r(); }
    return k;
  }
  // Scatter shaped like a bell, never more than two and a half typical steps from the middle
  const bell = (r) => Math.max(-2.5, Math.min(2.5, Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())));

  // One reading. target is -1 for the control, or the suspect's number. r is the source of scatter.
  // The Geiger counter and the microphone can be held further off. Counts from a small source fall with the square of
  // the distance, and a sound drops about 6 dB each time the distance doubles
  const DISTANCES = [{ name: "Held close", share: 1, less: 0 }, { name: "Twice as far", share: 1 / 4, less: 6 }, { name: "Four times as far", share: 1 / 16, less: 12 }];

  function read(place, station, target, r = Math.random, far = 0) {
    const here = place[station];
    const hot = target === here.hot;
    if (station === "geiger") return { value: poisson(here.background + (hot ? here.strength * DISTANCES[far].share : 0), r) };
    if (station === "mic") {
      const level = hot ? here.level - DISTANCES[far].less + 2 * bell(r) : 14 + 3 * bell(r);
      return { value: Math.round(level), pitch: hot ? here.pitch : Math.round(21 + r() * 40) };
    }
    if (station === "heat") return { value: Math.round((here.room + (hot ? here.extra : 0) + 0.25 * bell(r)) * 10) / 10 };
    if (station === "micro") return { value: poisson(hot ? here.crowd : 0.4, r) };
    if (station === "gauge") return { value: Math.round(((hot ? here.low : here.air) + 0.2 * bell(r)) * 10) / 10 };
    // The spectroscope: the mystery tube is target 99, the filament bulb is the control, a suspect is a labeled lamp
    if (target === -1) return { value: 0, lines: [], rainbow: true };
    const gas = target === 99 ? here.gas : Object.keys(gases)[target];
    return { value: gases[gas].lines[0], lines: gases[gas].lines.slice() };
  }

  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  // Does the logbook back the claim? log is a list of { target, value, lines? }; claim is a suspect's number.
  // Returns { grade: "none" | "holds" | "strong", why }.
  function judge(station, log, claim) {
    const s = stations[station];
    const of = (t) => log.filter((x) => x.target === t);
    const control = of(-1), claimed = of(claim);
    const name = s.suspects[claim];
    if (claim === null || claim === undefined || !name) return { grade: "none", why: "Choose what you think it is first." };
    if (station === "scope") {
      const tube = of(99);
      if (!tube.length) return { grade: "none", why: "You haven't looked at the glowing tube yet." };
      if (!claimed.length) return { grade: "none", why: `You haven't looked at a labeled ${name.toLowerCase()} lamp, so there is nothing to compare the tube with.` };
      if (!same(tube[0].lines, claimed[0].lines)) return { grade: "none", why: `The tube's lines don't sit where ${name.toLowerCase()}'s do. Compare them line by line.` };
      const others = new Set(log.filter((x) => x.target >= 0 && x.target < 99 && x.target !== claim).map((x) => x.target)).size;
      if (control.length && others >= 2) return { grade: "strong", why: `Every line of the tube matches ${name.toLowerCase()}, a filament bulb shows what light with no gaps looks like, and ${others} other gases were checked and don't match.` };
      return { grade: "holds", why: `Every line of the tube matches the labeled ${name.toLowerCase()} lamp. To make it strong, look at the filament bulb and rule out two other gases.` };
    }
    if (!control.length) return { grade: "none", why: `No control yet. Without a reading from "${s.control}" nobody can tell what an ordinary reading looks like.` };
    if (!claimed.length) return { grade: "none", why: `You haven't measured ${name}.` };
    const gap = Math.abs(mean(claimed.map((x) => x.value)) - mean(control.map((x) => x.value)));
    if (gap < s.gap) return { grade: "none", why: `${name} reads about the same as the control. A gap that small is ordinary scatter.` };
    const rivals = s.suspects.map((_, i) => i).filter((i) => i !== claim);
    const ruledOut = rivals.every((i) => of(i).length && Math.abs(mean(of(i).map((x) => x.value)) - mean(control.map((x) => x.value))) < s.gap);
    if (control.length >= 2 && claimed.length >= 2 && ruledOut) return { grade: "strong", why: `${name} stands well clear of the control, both were measured more than once, and the other two were measured and read like the control.` };
    return { grade: "holds", why: `${name} stands well clear of the control. To make it strong, repeat both readings and measure the other two as well.` };
  }

  // Is the claim what the room really holds? Used only by the checks, never shown to the learner.
  const truth = (place, station) => (station === "scope" ? Object.keys(gases).indexOf(place.scope.gas) : place[station].hot);

  // The logbook, packed into one short line for keeping, and unpacked again. The logbook holds three readings for each place, so all of them fit.
  function pack(log, claim) {
    const rows = log.slice(-21).map((x) => `${x.target}:${x.value}${x.pitch ? `@${x.pitch}` : ""}`).join(",");
    return `${claim === null || claim === undefined ? "" : claim}|${rows}`.slice(0, 200);
  }
  function unpack(station, text) {
    const [head, rows = ""] = String(text || "").slice(0, 200).split("|");
    const s = stations[station];
    const claim = /^\d$/.test(head) && Number(head) < s.suspects.length ? Number(head) : null;
    const log = [];
    for (const row of rows.split(",")) {
      const found = /^(-1|\d{1,2}):(-?\d{1,4}(?:\.\d)?)(?:@(\d{2}))?$/.exec(row);
      if (!found) continue;
      const target = Number(found[1]);
      if (!(target === -1 || target < s.suspects.length || (station === "scope" && target === 99))) continue;
      const entry = { target, value: Number(found[2]) };
      if (station === "mic" && found[3]) entry.pitch = Number(found[3]);
      if (station === "scope") {
        const gas = Object.values(gases).find((g) => g.lines[0] === entry.value);
        entry.lines = target === -1 || !gas ? [] : gas.lines.slice();
        if (target === -1) entry.rainbow = true;
      }
      log.push(entry);
    }
    return { claim, log };
  }

  return { dice, gases, stations, order, DISTANCES, room, read, judge, truth, pack, unpack, poisson };
}

globalThis.FieldKitModel = fieldKitModel();
