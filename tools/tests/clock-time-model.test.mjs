// tools/tests/clock-time-model.test.mjs - Clock and time shows only what its model works out: every number the two lessons quote is checked here.
import test from "node:test"
import assert from "node:assert/strict"
import "../../content/sims/clock-time/model.js"
const M = globalThis.ClockTime
const span = (fromHour, fromMinute, toHour, toMinute) => ({ fromHour, fromMinute, toHour, toMinute })

test("the minute hand turns 6 degrees a minute and the hour hand half a degree", () => {
  for (let hour = 1; hour <= 12; hour++) for (let minute = 0; minute < 60; minute++) {
    const h = M.hands(hour, minute)
    assert.equal(h.minuteTurn, minute * 6)
    assert.equal(h.hourTurn, (hour % 12) * 30 + minute / 2)
    assert.ok(h.hourTurn < 360 && h.minuteTurn < 360)
  }
  // At 3:50 the hour hand is 25 of the 30 degrees from the 3 to the 4: nearly at the 4, and the hour is still 3
  assert.equal(M.hands(3, 50).hourTurn, 115)
  assert.equal(M.hourHand(3, 50), "nearly at the 4, so the hour is still 3")
  assert.equal(M.hourHand(12, 55), "nearly at the 1, so the hour is still 12")
  assert.equal(M.hourHand(7, 0), "on the 7")
})

test("the number under the minute hand counts in fives", () => {
  for (let minute = 0; minute < 60; minute++) {
    const m = M.minuteMark(minute)
    assert.equal(m.counts + m.extra, minute)
    assert.ok(m.extra < 5 && m.number >= 1 && m.number <= 12)
  }
  assert.equal(M.minuteHand(35), "on the 7: 7 fives, 35 minutes")
  assert.equal(M.minuteHand(50), "on the 10: 10 fives, 50 minutes")
  assert.equal(M.minuteHand(23), "3 small marks past the 4: 20 + 3 = 23 minutes")
  assert.equal(M.minuteHand(5), "on the 1: 1 five, 5 minutes")
  assert.equal(M.minuteHand(1), "1 small mark past the 12: 1 minute")
  assert.equal(M.minuteHand(0), "on the 12: 0 minutes")
})

test("a time is said the way people say it", () => {
  assert.equal(M.digital(3, 5), "3:05")
  assert.equal(M.spoken(3, 0), "3 o'clock")
  assert.equal(M.spoken(3, 15), "quarter past 3")
  assert.equal(M.spoken(3, 30), "half past 3")
  assert.equal(M.spoken(3, 45), "quarter to 4")
  assert.equal(M.spoken(3, 50), "10 minutes to 4")
  assert.equal(M.spoken(12, 40), "20 minutes to 1")
  assert.equal(M.spoken(8, 1), "1 minute past 8")
  assert.equal(M.spoken(6, 20), "20 minutes past 6")
  // "to" and "past" always name the same moment
  for (let hour = 1; hour <= 12; hour++) for (let minute = 31; minute < 60; minute++) {
    if (minute === 45) continue
    assert.equal(M.spoken(hour, minute), `${60 - minute} minute${60 - minute === 1 ? "" : "s"} to ${hour === 12 ? 1 : hour + 1}`)
  }
})

test("the 12-hour and the 24-hour clock name the same moment", () => {
  assert.equal(M.twelve(0, 5), "12:05 a.m.")
  assert.equal(M.twelve(12, 0), "12:00 p.m.")
  assert.equal(M.twelve(13, 15), "1:15 p.m.")
  assert.equal(M.twelve(9, 40), "9:40 a.m.")
  assert.equal(M.twelve(23, 59), "11:59 p.m.")
  assert.equal(M.twentyFour(7, 5), "07:05")
  assert.equal(M.twentyFour(16, 30), "16:30")
  for (let hour = 0; hour < 24; hour++) assert.equal(M.twelve(hour, 0).endsWith(hour < 12 ? "a.m." : "p.m."), true)
})

test("every stretch between two moments of a day agrees with counting minutes, and the hops add up to it", () => {
  for (let a = 0; a < 1440; a += 7) for (let b = 0; b < 1440; b += 11) {
    const done = M.between(span(Math.floor(a / 60), a % 60, Math.floor(b / 60), b % 60))
    if (b <= a) { assert.equal(done, null); continue }
    assert.equal(done.total, b - a)
    assert.equal(done.hops.reduce((sum, hop) => sum + hop.minutes, 0), b - a)
    assert.ok(done.hops.length >= 1 && done.hops.length <= 3)
    // Each hop starts where the one before ended
    done.hops.forEach((hop, i) => assert.equal(hop.from, i === 0 ? a : done.hops[i - 1].to))
    // The middle hop is whole hours, and the first one stops on a whole hour
    for (const hop of done.hops) if (hop.kind === "hours") assert.equal(hop.minutes % 60, 0)
    for (const hop of done.hops) if (hop.kind === "to the hour") assert.equal(hop.to % 60, 0)
  }
})

test("the numbers the lessons and the questions quote", () => {
  assert.equal(M.working(span(9, 40, 13, 15)), "20 minutes + 3 hours + 15 minutes = 3 hours 35 minutes")
  assert.equal(M.working(span(14, 50, 16, 15)), "10 minutes + 1 hour + 15 minutes = 1 hour 25 minutes")
  assert.equal(M.working(span(10, 45, 11, 20)), "15 minutes + 20 minutes = 35 minutes")
  assert.equal(M.working(span(8, 0, 15, 30)), "7 hours + 30 minutes = 7 hours 30 minutes")
  assert.equal(M.working(span(7, 10, 7, 55)), "45 minutes")
  assert.equal(M.working(span(6, 25, 9, 0)), "35 minutes + 2 hours = 2 hours 35 minutes")
  assert.equal(M.working(span(9, 0, 9, 0)), "–")
  assert.equal(M.working(span(18, 0, 7, 0)), "–")
  assert.equal(M.length(60), "1 hour")
  assert.equal(M.length(215), "3 hours 35 minutes")
  assert.equal(M.clockOf(795), "1:15 p.m.")
})
