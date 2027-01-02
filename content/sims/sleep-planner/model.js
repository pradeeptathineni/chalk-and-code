// Plan back from morning: bedtime from a wake-up time and the hours needed, and what the evening does to it.
// No drawing in here. Hours by age are the lesson's (sleep medicine groups and CDC). Times are minutes after noon.

(() => {
  const AGES = [
    { id: "child", name: "Age 6 to 12", low: 9, high: 12 },
    { id: "teen", name: "Age 13 to 18", low: 8, high: 10 },
    { id: "adult", name: "Adult", low: 7, high: 9 },
  ];
  const DAY = 1440;
  // A clock hour (24-hour, may be fractional) as minutes after noon
  const at = (hour) => (((hour - 12) * 60) % DAY + DAY) % DAY;
  function clock(min) {
    const t = ((Math.round(min) + 720) % DAY + DAY) % DAY;
    const h = Math.floor(t / 60), m = t % 60;
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
  }
  const bedtime = (wake, hours) => at(wake) - hours * 60;
  const hours = (wake, bed) => (at(wake) - bed) / 60;
  // caffeine: clock hour of the last one; screens: minutes off before bed; review: minutes after noon it ends
  function problems({ age, wake, bed, caffeine, screens, review, weekend }) {
    const a = AGES.find((x) => x.id === age), got = hours(wake, bed), out = [];
    if (got < a.low) out.push(`${got} hours is short of ${a.low}.`);
    if (caffeine >= 12) out.push("Caffeine in the afternoon or evening can cost sleep you don't notice.");
    if (screens < 30) out.push("Put screens away for at least the last half hour.");
    if (review > bed) out.push("The review runs past bedtime.");
    if (weekend > 1) out.push("The weekend moves your clock by more than an hour.");
    return out;
  }
  globalThis.SleepModel = { AGES, at, clock, bedtime, hours, problems };
})();
