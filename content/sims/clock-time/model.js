// clock-time/model.js - A clock with two hands read as a time, and the time between two moments of one day
// found by hopping to the next whole hour, then by whole hours, then by the minutes that are left.
// No drawing in here, so every number can be tested in Node (tools/tests/clock-time-model.test.mjs).

function clockTimeModel() {
  const START = { hour: 3, minute: 50 };
  const START_BETWEEN = { fromHour: 9, fromMinute: 40, toHour: 13, toMinute: 15 };

  const two = (count) => String(count).padStart(2, "0");
  // 3:05, the way a clock with digits shows it
  const digital = (hour, minute) => `${hour}:${two(minute)}`;
  const next = (hour) => (hour === 12 ? 1 : hour + 1);

  // Where the hands point, in degrees turned clockwise from the 12. The minute hand turns 6 degrees a minute.
  // The hour hand turns 30 degrees an hour, so half a degree a minute: it creeps on while the minute hand goes round
  const hands = (hour, minute) => ({ minuteTurn: minute * 6, hourTurn: (hour % 12) * 30 + minute * 0.5 });

  // The number the minute hand is at or has just passed, and the minutes that number stands for
  const minuteMark = (minute) => ({ number: Math.floor(minute / 5) === 0 ? 12 : Math.floor(minute / 5), counts: Math.floor(minute / 5) * 5, extra: minute % 5 });

  const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
  // The time in words, the way people say it
  function spoken(hour, minute) {
    if (minute === 0) return `${hour} o'clock`;
    if (minute === 15) return `quarter past ${hour}`;
    if (minute === 30) return `half past ${hour}`;
    if (minute === 45) return `quarter to ${next(hour)}`;
    return minute < 30 ? `${plural(minute, "minute")} past ${hour}` : `${plural(60 - minute, "minute")} to ${next(hour)}`;
  }

  // What the hour hand is doing: on a number only at o'clock, otherwise between two numbers
  function hourHand(hour, minute) {
    if (minute === 0) return `on the ${hour}`;
    const where = minute <= 10 ? `just past the ${hour}` : minute >= 50 ? `nearly on the ${next(hour)}` : `between the ${hour} and the ${next(hour)}`;
    return `${where}, so the hour is still ${hour}`;
  }
  function minuteHand(minute) {
    const m = minuteMark(minute);
    if (minute === 0) return "on the 12: 0 minutes";
    if (m.extra === 0) return `on the ${m.number}: ${plural(m.number, "five")}, ${minute} minutes`;
    if (m.counts === 0) return `${plural(m.extra, "small mark")} past the 12: ${plural(minute, "minute")}`;
    return `${plural(m.extra, "small mark")} past the ${m.number}: ${m.counts} + ${m.extra} = ${minute} minutes`;
  }

  // A moment of the day as minutes after midnight, from an hour on the 24-hour clock (0 to 23)
  const ofDay = (hour24, minute) => hour24 * 60 + minute;
  // The 12-hour clock: 0:05 is 12:05 a.m., 13:15 is 1:15 p.m., 12:00 is 12:00 p.m. (noon)
  function twelve(hour24, minute) {
    const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${digital(hour, minute)} ${hour24 < 12 ? "a.m." : "p.m."}`;
  }
  const twentyFour = (hour24, minute) => `${two(hour24)}:${two(minute)}`;

  // A stretch of time in words: 215 minutes is "3 hours 35 minutes"
  function length(minutes) {
    const [h, m] = [Math.floor(minutes / 60), minutes % 60];
    if (h === 0) return plural(m, "minute");
    return m === 0 ? plural(h, "hour") : `${plural(h, "hour")} ${plural(m, "minute")}`;
  }

  // From one moment to a later one in the same day, in hops. Nothing comes back when the end is not later
  function between(set) {
    const [from, to] = [ofDay(set.fromHour, set.fromMinute), ofDay(set.toHour, set.toMinute)];
    if (to <= from) return null;
    const total = to - from;
    const hops = [];
    // Up to the next whole hour, unless the start is on the hour already or the end comes first
    const nextHour = set.fromMinute === 0 ? from : (set.fromHour + 1) * 60;
    if (nextHour > to) {
      hops.push({ from, to, minutes: total, kind: "minutes" });
      return { total, hops, from, to };
    }
    if (nextHour > from) hops.push({ from, to: nextHour, minutes: nextHour - from, kind: "to the hour" });
    const lastHour = set.toHour * 60;
    if (lastHour > nextHour) hops.push({ from: nextHour, to: lastHour, minutes: lastHour - nextHour, kind: "hours" });
    if (to > lastHour) hops.push({ from: lastHour, to, minutes: to - lastHour, kind: "minutes" });
    return { total, hops, from, to };
  }
  const clockOf = (moment) => twelve(Math.floor(moment / 60), moment % 60);
  // The hops as one sum: 20 minutes + 3 hours + 15 minutes = 3 hours 35 minutes
  function working(set) {
    const done = between(set);
    if (!done) return "–";
    const parts = done.hops.map((hop) => length(hop.minutes));
    return parts.length === 1 ? parts[0] : `${parts.join(" + ")} = ${length(done.total)}`;
  }

  return { START, START_BETWEEN, two, digital, next, hands, minuteMark, spoken, hourHand, minuteHand, ofDay, twelve, twentyFour, length, between, clockOf, working };
}

// One name for the page and for the test
if (typeof globalThis !== "undefined") globalThis.ClockTime = clockTimeModel();
