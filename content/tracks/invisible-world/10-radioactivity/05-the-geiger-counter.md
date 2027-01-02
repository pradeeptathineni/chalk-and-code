---
id: invisible-world.radioactivity.the-geiger-counter
title: "The Geiger counter: clicks, background and luck"
summary: "Use a count and a background count to say what a source adds, and say how far to trust a count."
level: 3
tags: [radioactivity, detectors, geiger-counter, measurement]
track: invisible-world
unit: radioactivity
prerequisites: [invisible-world.radioactivity.time-distance-and-shielding, invisible-world.radioactivity.the-cloud-chamber, math.powers-and-roots.square-roots]
sims: [geiger-counter]
sources:
  - { title: "US Nuclear Regulatory Commission, What is a Geiger Counter? (checked January 1, 2027)", url: "https://www.nrc.gov/reading-rm/basic-ref/students/science-101/what-is-a-geiger-counter.html", license: "public domain (US government work)", use: reference }
audience: ["grades 6–10"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - say what makes one click
> - take the background away from a count
> - say how much a count is likely to differ next time, by luck

## From earlier lessons

- From [Time, distance and shielding: staying safe near radiation](./03b-time-distance-and-shielding.md), unit 6: less time, more distance, and more shielding cut what reaches you.
- From [The cloud chamber: the trail a single particle leaves](./04-the-cloud-chamber.md), unit 6: trails appear even with no source, from radiation that is always around.
- From [Square roots, cube roots, and irrational numbers](../../math/11-powers-and-roots/03-square-roots.md), unit 10 of Math: a square root is the side of a square with that area.

Would a detector far from any source read nothing at all?

<details><summary>Answer</summary>

No. There is always some background radiation.

</details>

## Start here

First, one from daily life. You count the cars passing your window for one minute, then for another minute. Will you get exactly the same number both times?

<details><summary>Answer</summary>

Probably not. You already know this one: things that arrive at random don't come in tidy amounts. Clicks from radiation are like that.

</details>

Switch on a Geiger counter in an ordinary room, nowhere near anything radioactive. It clicks. Not steadily: two clicks close together, a pause, another click.

Is it broken? And if it clicks with nothing there, how can it tell you anything about a rock?

## The common wrong idea

"A Geiger counter clicking means something dangerous is near."

It feels right because in films the clicking always means trouble.

A counter clicks everywhere on Earth, because a little radiation is always arriving from rocks, the air, and space. Depending on the counter and the place, it can be anywhere from about 5 to 60 times a minute, or more ([US Nuclear Regulatory Commission](https://www.nrc.gov/reading-rm/basic-ref/students/science-101/what-is-a-geiger-counter.html), checked January 1, 2027). That steady trickle is called the background. The counter tells you something only when you compare a count with the background count.

## The idea

**A count tells you about a source only after you take away the background, and allow for luck.**

**One click, one particle.** The counter's tube holds a gas and a thin wire kept at a high voltage. When an alpha particle, a beta particle, or a gamma ray gets into the tube, it knocks electrons off atoms of the gas. Those electrons rush to the wire, knocking more loose on the way, and the burst reaches the wire as a pulse of current. The counter turns each pulse into a click and adds one to the count. Hans Geiger built the first counter of this kind in 1908, and the tube used today dates from 1928.

**A click doesn't say what caused it.** Alpha, beta, gamma, from the source or from space: every click sounds the same. Everything else in this lesson is a way of finding out more with a counter that can only count.

**Take the background away.** Count for a minute with no source. Then count for a minute with the source. The difference is what the source added.

**Counts are a matter of luck.** Atoms break at random moments, so two counts of the same thing never quite agree. There is a rule for how much they differ: a count of about $N$ usually lands within about the square root of $N$ of its average.

| Count | Usual scatter | As a share |
|---|---|---|
| 100 | about 10 either way | 10% |
| 400 | about 20 either way | 5% |
| 10,000 | about 100 either way | 1% |

So to know a rate better, count for longer. And a difference smaller than the scatter can't be told from luck.

## Play with it

[![The Geiger counter simulation](../../../sims/geiger-counter/preview.png)](../../../sims/geiger-counter/index.html)

Open the sim: [The Geiger counter](../../../sims/geiger-counter/index.html)

Try this:
1. With **Source** set to nothing, press **Count** three times. Do the three counts agree? This is the background for 30 seconds.
2. Put the banana 2 cm from the tube and count for 100 s. Compare with the empty room for 100 s. Can you tell them apart? Check the reading for the luck in a count that size.
3. Choose the gamma source at 5 cm. Count it. How much bigger is the count than the background?

**Use the whiteboard:** make a table with columns for the count, the background, and the difference.

## Worked example

A counter reads 25 in a minute with no source, and 125 in a minute beside a rock.

1. What the rock adds: $125 - 25 = 100$ a minute.
2. Luck in a count of about 125: the square root is about 11.
3. The rock's 100 is far bigger than that scatter, so the rock really is adding something.

## Your turn (faded example)

A counter reads 100 in a minute beside a tile, and 96 in a minute across the room.

1. The difference is $100 - 96 = \square$.
2. A count of about 100 scatters by about $\square$ either way.
3. So the difference is $\square$ (well over / not well over) the scatter. A difference of two counts scatters more than one count, so ask for at least twice the scatter.

<details><summary>Answer</summary>

4; 10; within. You can't yet say the tile adds anything.

</details>

## Say why

Why must a count be compared with the background before it says anything? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Some clicks come with no source there.
- Only a gain bigger than the usual scatter shows the source.

</details>

## Practice

1. A counter reads 26 in a minute near a brick and 23 in a minute far from it. Is the brick radioactive enough to show?

<details><summary>Answer</summary>

Not on this evidence. A count of about 25 usually scatters by about 5 either way, and the two counts differ by only 3. Count each for much longer and compare again.

</details>

2. A count of about 400 is repeated. Roughly how far from 400 is the next one likely to be?

<details><summary>Answer</summary>

About 20 either way, the square root of 400.

</details>

## Check yourself

1. What happens inside the tube to make one click?
2. Why must you count with no source first?
3. About how much does a count of 400 usually scatter?

<details><summary>Answer</summary>

1. A particle knocks electrons off gas atoms, the electrons rush to the wire, and the burst arrives as a pulse of current.
2. The counter clicks all the time from background radiation, so only the difference from the background belongs to the source.
3. About 20 either way.

</details>

## Try it outside the lesson

**One thing to do today:** flip a coin 20 times, count the heads, and do it again. Notice how much the two counts differ by luck alone.

**Worth keeping:** a count tells you about a source only when you compare it with the background count.

## Where this goes next

- [What is the source giving out?](./05b-distance-and-shields.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
