// restore-test/model.js - The rules behind the restore test: where copies of a family's files live, what a test restore finds, and what comes back after each of six bad days.
// The home, the files, and the faults are made up. Nothing here takes in anything typed: a plan is a set of choices.

const RestoreModel = (() => {
  const FILES = [
    { id: "photos", name: "Family photos", note: "Ten years of them. Can't be made again." },
    { id: "project", name: "School project", note: "Worked on every day this month." },
    { id: "budget", name: "Household budget", note: "Changed about once a week." },
  ];
  // Where a copy can live. away: not in the home. attached: reachable from the laptop all the time. versions: keeps older copies, not only the newest.
  const PLACES = [
    { id: "sync", name: "Synced cloud folder", kind: "cloud", away: true, attached: true, mirror: true, versions: false, note: "The same files on every device, kept the same. A change or a deletion copies everywhere within seconds." },
    { id: "plugged", name: "USB drive, left plugged in", kind: "drive", away: false, attached: true, versions: false, note: "Easy, because it runs by itself. It sits beside the laptop and is always connected to it." },
    { id: "drawer", name: "USB drive, unplugged and put in a drawer", kind: "drive", away: false, attached: false, versions: false, note: "Somebody has to plug it in, run the backup, and put it away again." },
    { id: "cloud", name: "Cloud backup that keeps old versions", kind: "cloud", away: true, attached: false, versions: true, note: "Runs by itself and keeps earlier copies of each file for three months." },
    { id: "away", name: "Drive kept at a relative's house", kind: "drive", away: true, attached: false, versions: false, note: "Swapped on visits, so it is never very fresh." },
  ];
  const placeById = Object.fromEntries(PLACES.map((place) => [place.id, place]));
  // How often a backup runs, and how old its newest copy is on a typical day
  const EVERY = [{ days: 1, say: "Every day", age: 1 }, { days: 7, say: "Every week", age: 4 }, { days: 30, say: "Every month", age: 20 }];
  const everyOf = (days) => EVERY.find((one) => one.days === days);
  const allowed = (id) => (id === "sync" ? [1] : id === "away" ? [30] : [1, 7, 30]);
  // What only a test restore finds. Each stays hidden, and keeps doing harm, until that place is tested and then fixed.
  const FAULTS = {
    drawer: { say: "The newest copy here is five weeks old. The drive filled up, the backup stopped, and nothing said so.", fix: "Clear space on the drive and run the backup", age: 35 },
    cloud: { say: "The project and the budget came back. The photos folder was never included in this backup.", fix: "Add the photos folder to the backup", missing: "photos" },
  };

  const blank = () => ({ places: {}, tested: [], fixed: [], ran: [] });
  const starter = () => ({ places: { sync: 1, plugged: 1 }, tested: [], fixed: [], ran: [] });
  const faultOf = (plan, id) => (FAULTS[id] && !plan.fixed.includes(id) ? FAULTS[id] : null);

  // The ages, in days, of the copies of one file that one place holds today
  function copies(plan, id, file) {
    const days = plan.places[id], place = placeById[id];
    if (!days) return [];
    if (place.mirror) return [0];
    const fault = faultOf(plan, id);
    if (fault?.missing === file) return [];
    const first = fault?.age ?? everyOf(days).age;
    if (!place.versions) return [first];
    const ages = [];
    for (let age = first; age <= 90; age += days) ages.push(age);
    return ages;
  }

  // ---- The 3-2-1 rule, counted. A synced folder is a copy but not a backup, so it doesn't count.
  function rule(plan) {
    const backups = PLACES.filter((place) => plan.places[place.id] && !place.mirror);
    const kinds = new Set(["computer", ...backups.map((place) => place.kind)]);
    return { copies: 1 + backups.length, kinds: kinds.size, away: backups.filter((place) => place.away).length,
      ok: { copies: backups.length >= 2, kinds: kinds.size >= 2, away: backups.some((place) => place.away) }, sync: Boolean(plan.places.sync) };
  }

  // ---- Six bad days. gone: places destroyed. since: the harm happened this many days ago, so only an older copy is good. only: the files it touched.
  const DAYS = [
    { id: "delete", name: "Deleted by mistake", say: "The project folder was deleted three days ago. Nobody noticed until today.", since: 3, only: ["project"], mirror: true, hits: [] },
    { id: "theft", name: "The bag is stolen", say: "The laptop bag is taken from a car, with everything that was plugged into the laptop.", hits: ["plugged"] },
    { id: "fire", name: "A fire at home", say: "Everyone is safe. Nothing that was in the house can be used again.", hits: ["plugged", "drawer"] },
    { id: "ransom", name: "Files scrambled", say: "A harmful program scrambles every file on the laptop this morning, and on everything connected to it.", since: 0, mirror: true, hits: ["plugged"] },
    { id: "disk", name: "The laptop won't start", say: "The laptop's own storage has failed. Nothing else is harmed.", hits: [] },
    { id: "rot", name: "Quiet damage", say: "Two weeks ago a faulty program damaged the photos. They open as gray squares, and every backup since has copied the damage.", since: 14, only: ["photos"], mirror: true, hits: [] },
  ];
  const dayById = Object.fromEntries(DAYS.map((day) => [day.id, day]));

  // What comes back after one bad day: for each file, the freshest good copy and where it came from, or nothing
  function after(plan, dayId) {
    const day = dayById[dayId];
    const rows = FILES.map((file) => {
      const touched = !day.only || day.only.includes(file.id);
      // A slow harm leaves the laptop's own copy of an untouched file as it was
      if (!touched) return { file: file.id, back: true, age: 0, from: "", untouched: true };
      let best = null;
      for (const place of PLACES) {
        if (!plan.places[place.id] || day.hits.includes(place.id)) continue;
        if (place.mirror && day.mirror) continue;
        for (const age of copies(plan, place.id, file.id)) {
          if (day.since !== undefined && age <= day.since) continue;
          if (!best || age < best.age) best = { age, from: place.id };
          break;
        }
      }
      return best ? { file: file.id, back: true, age: best.age, from: best.from } : { file: file.id, back: false, age: null, from: "" };
    });
    return { day: day.id, rows, back: rows.filter((row) => row.back).length, lost: rows.filter((row) => !row.back).length, worst: Math.max(0, ...rows.map((row) => row.age ?? 0)) };
  }
  function total(plan) {
    const all = DAYS.map((day) => after(plan, day.id));
    return { back: all.reduce((sum, one) => sum + one.back, 0), of: DAYS.length * FILES.length, lost: all.reduce((sum, one) => sum + one.lost, 0), stale: Math.max(...all.map((one) => one.worst)) };
  }

  // ---- A test restore from one place: what it shows
  function test(plan, id) {
    const fault = faultOf(plan, id), place = placeById[id];
    if (fault) return { ok: false, say: fault.say, fix: fault.fix };
    if (place.mirror) return { ok: true, say: "Today's files opened fine. There is nothing older here to go back to: this folder only ever holds the files as they are now." };
    const age = copies(plan, id, "project")[0];
    return { ok: true, say: `All three files came back and opened. The newest copy is ${age} ${age === 1 ? "day" : "days"} old${place.versions ? ", and older ones are kept too" : ""}.` };
  }

  // ---- What is kept: choices only
  const pack = (plan) => ({ places: PLACES.filter((place) => plan.places[place.id]).map((place) => `${place.id}${plan.places[place.id]}`).join(","), tested: plan.tested.join(","), fixed: plan.fixed.join(","), ran: plan.ran.join(",") });
  function unpack(state) {
    const plan = blank();
    if (!state || typeof state !== "object") return plan;
    const list = (value, ids) => (typeof value === "string" ? [...new Set(value.split(","))].filter((id) => ids.includes(id)) : []);
    for (const part of typeof state.places === "string" ? state.places.split(",") : []) {
      const found = part.match(/^([a-z]+)(\d{1,2})$/);
      if (found && placeById[found[1]] && allowed(found[1]).includes(Number(found[2]))) plan.places[found[1]] = Number(found[2]);
    }
    const used = Object.keys(plan.places);
    plan.tested = list(state.tested, used);
    plan.fixed = list(state.fixed, plan.tested.filter((id) => FAULTS[id]));
    plan.ran = list(state.ran, DAYS.map((day) => day.id));
    return plan;
  }
  function words(plan) {
    const check = rule(plan), sum = total(plan);
    const lines = ["Backup plan", "", "Copies:", "- The laptop"];
    for (const place of PLACES) if (plan.places[place.id]) lines.push(`- ${place.name}${place.mirror ? " (not a backup)" : `, ${everyOf(plan.places[place.id]).say.toLowerCase()}`}${plan.tested.includes(place.id) ? ", restore tested" : ", never tested"}`);
    lines.push("", `3-2-1: ${check.copies} copies, ${check.kinds} kinds of storage, ${check.away} away from home.`, `Across six bad days: ${sum.back} of ${sum.of} files come back.`);
    if (plan.ran.length) lines.push(`Bad days run: ${plan.ran.length} of ${DAYS.length}.`);
    return lines.join("\n");
  }

  return { FILES, PLACES, placeById, EVERY, everyOf, allowed, FAULTS, DAYS, dayById, blank, starter, faultOf, copies, rule, after, total, test, pack, unpack, words };
})();

globalThis.RestoreModel = RestoreModel;
