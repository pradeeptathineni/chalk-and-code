---
id: invisible-world.signals-through-the-air.gps
title: "GPS: finding yourself with clocks in space"
summary: "See how your phone works out exactly where you are by timing signals from satellites 20,000 km up."
level: 2
tags: [gps, satellites, radio, signals]
track: invisible-world
unit: signals-through-the-air
prerequisites: [invisible-world.signals-through-the-air.a-message-on-a-wave, invisible-world.waves.shake-a-charge, math.ratios-and-rates.unit-rates-and-speed]
sims: [gps]
sources:
  - { title: "OpenStax College Physics 2e, chapter 24 (Electromagnetic Waves)", url: "https://openstax.org/details/books/college-physics-2e", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "GPS.gov, How GPS Works", url: "https://www.gps.gov/systems/gps/", license: "public domain (US government work)", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain how timing a signal tells you a distance
> - explain why one or two satellites aren't enough, and three (on a flat map) are
> - explain why GPS needs incredibly accurate clocks

## From earlier lessons

- From [A message on a wave: on-off, AM and FM](./01-a-message-on-a-wave.md), unit 13: a wave carries a message when something about it is changed.
- From [Shake a charge, make a wave](../03-waves/06-shake-a-charge.md), unit 11: radio waves travel at the speed of light.
- From [Unit rates and speed](../../math/05-ratios-and-rates/02-unit-rates-and-speed.md), unit 6 of Math: distance is speed times time.

Light goes 300,000 km each second. How far does it go in 2 seconds?

<details><summary>Answer</summary>

600,000 km.

</details>

## Start here

First, one from daily life. You see lightning, and the thunder arrives a long time later. Is the storm close or far away?

<details><summary>Answer</summary>

Far. You already know this one: a longer wait means a longer trip. Here you'll find out how a phone uses waiting times to find where it is.

</details>

Your phone knows where you are to within a few meters, anywhere on Earth, even in the middle of the ocean. It isn't sending anything to do it. It's only *listening*. How can listening tell you where you are?

## The common wrong idea

"GPS satellites watch you and tell your phone where you are."

It feels right because a map app shows your dot, as if someone above were watching.

The satellites have no idea where you are. They just keep announcing, over and over: "This is satellite number 12, here is where I am, and the time is exactly ..." Your phone does all the working out.

## The idea

About 30 GPS satellites circle the Earth, roughly **20,000 km up**. Each carries an **atomic clock**, a clock that keeps time by counting the steady vibrations of atoms. Atoms of one kind all vibrate at the same rate, so the count is very steady. It is so accurate it would take hundreds of thousands of years to drift by a single second.

1. Each satellite sends a radio signal saying where the satellite is and when the signal was sent.
2. Your phone notes when the signal arrives. The signal travels at the speed of light, so the delay tells your phone the distance: **distance = speed of light × time taken**. A delay of 0.067 seconds means about 20,000 km.
3. Knowing you're 20,000 km from satellite A puts you somewhere on a big circle around it. That's not enough!
4. Add satellite B: now you're where the two circles cross, which is one of **two** places.
5. Add satellite C: only **one** place is on all three circles. That's you.

(Real GPS works in three dimensions, so the circles are really spheres. It also uses a **fourth** satellite to correct your phone's clock, which is nowhere near as good as an atomic clock. Every distance is timed with your phone's clock, so if that clock is wrong, all the distances are off together and the circles miss each other. The fourth signal lets your phone find the one clock correction that makes them all meet.)

Here's the "wait, really?" part: light travels 300 km in a single millisecond. If your phone's timing were off by just **one thousandth of a second**, your position would be off by 300 km. GPS works because it measures time to within a few **billionths** of a second.

## Play with it

[![GPS simulation](../../../sims/gps/preview.png)](../../../sims/gps/index.html)

Open the sim: [GPS](../../../sims/gps/index.html)

Try this:
1. Press **Show the next circle** once. Drag the phone along circle A. Does the time from satellite A change?
2. Drag the phone up until it is just below satellites A and B, then show two circles. Find the second place where they cross. Could the phone be there instead?
3. Show all three circles, then set the clock error to 3 ms. What happens to where the circles meet?

## Worked example

A signal from a satellite takes 0.07 seconds to arrive. How far away is the satellite?

1. Light travels 300,000 km every second.
2. Distance is speed times time: $300{,}000 \times 0.07 = 21{,}000$ km.
3. The satellite is about **21,000 km** away.

## Your turn (faded example)

A signal takes 0.075 seconds.

1. distance = 300,000 × ___
2. distance = ___ km

<details><summary>Answer</summary>

$300{,}000 \times 0.075 = 22{,}500$ km.

</details>

## Say why

Why does a small error in timing put you in the wrong place? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Distance is the travel time times the speed of light.
- Light is so fast that a tiny time is a long way.

</details>

## Practice

1. On a flat map, you know you're exactly 100 km from Town A and 100 km from Town B, which are 150 km apart. How many places could you be?

<details><summary>Answer</summary>

Two: the two points where the circles around A and B cross, one on each side of the road between the towns. You'd need a third town to choose.

</details>

2. **Stretch (grades 7–8):** why would a clock error of a millionth of a second (0.000001 s) matter to GPS?

<details><summary>Answer</summary>

Light travels $300{,}000{,}000 \times 0.000001 = 300$ m in that time. Your map would put you 300 m away, maybe on the wrong street.

</details>

## Check yourself

1. Does your phone send anything to the GPS satellites?
2. How does a time delay tell you a distance?
3. Why does one satellite only put you "somewhere on a circle"?

<details><summary>Answer</summary>

1. No. GPS satellites send timed signals, and your phone only receives them. The phone calculates its position from those signals.
2. The signal travels at a known speed, so distance equals speed times travel time. A longer delay means a farther satellite.
3. A known distance from one satellite places you somewhere on a sphere around it, which meets the ground in a circle. More satellite distances narrow down your location.

</details>

## Try it outside the lesson

**One thing to do today:** while sitting or standing somewhere safe, open a map app and find your dot. If there is a shaded circle around it, compare its size indoors and outdoors.

**Worth keeping:** a phone works out where it is from how long signals from several satellites took to arrive.

## Where this goes next

- [Sound you can't hear](../06-sound-you-cant-hear/index.md), where bats use the same timing trick with sound

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
