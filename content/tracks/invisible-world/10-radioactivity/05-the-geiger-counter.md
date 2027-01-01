---
id: invisible-world.radioactivity.the-geiger-counter
title: "The Geiger counter: counting what you can't see"
summary: "Use a count, a background count, distance, and shields to say how much radiation a source gives and of which kind, and say how far to trust a count."
level: 3
tags: [radioactivity, detectors, geiger-counter, measurement]
track: invisible-world
unit: radioactivity
prerequisites: [invisible-world.radioactivity.living-with-radiation]
sims: [geiger-counter]
sources: []
audience: ["grades 6–10"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - explain what one click of a Geiger counter is
> - take the background count away to find what a source adds
> - say how far a count can be trusted from its size
> - use distance and shields to work out which kinds of radiation a source gives out

## Start here

First, one from daily life. A radio is playing and you walk from right beside it to the far end of the room. Does it sound louder or quieter?

<details><summary>Answer</summary>

Quieter. You already know this one: what spreads out from a source is weaker farther away. Here you'll use the same idea on something you can only count.

</details>

Switch on a Geiger counter in an ordinary room, nowhere near anything radioactive. It clicks. Not steadily: two clicks close together, a pause, another click.

Is it broken? And if it clicks with nothing there, how can it tell you anything about a rock?

## The common wrong idea

"A Geiger counter clicking means something dangerous is near."

It feels right because in films the clicking always means trouble.

A counter clicks everywhere on Earth, because a little radiation is always arriving from rocks, the air, and space. A small counter often clicks about 20 to 30 times a minute. Depending on the counter and the place, it can be anywhere from about 5 to 60, or more ([US Nuclear Regulatory Commission](https://www.nrc.gov/reading-rm/basic-ref/students/science-101/what-is-a-geiger-counter.html), checked January 1, 2027). That steady trickle is called the background. The counter tells you something only when you compare a count with the background count.

## The idea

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

**Distance.** From [Living with radiation](./03-living-with-radiation.md), radiation from a small source spreads out: twice as far away, a quarter as much. This is true only of what the source adds. The background is the same wherever the tube is.

**Shields tell the kinds apart.** From [Unstable atoms](./01-unstable-atoms.md), paper stops alpha, a few millimeters of aluminum stops beta, and gamma needs thick lead. Alpha particles are also stopped by a few centimeters of air. So:

- if a sheet of paper cuts the count, the part it removed was alpha
- if aluminum cuts what is left, that part was beta
- whatever still gets through aluminum is gamma

**Lead halves gamma, again and again.** No thickness of lead stops every gamma ray. For the source in this lesson, each centimeter lets half through: 1 cm leaves a half, 2 cm a quarter, 3 cm an eighth. It is the same halving pattern as [half-life](./02-half-life.md), with thickness in place of time.

## Play with it

[![The Geiger counter simulation](../../../sims/geiger-counter/preview.png)](../../../sims/geiger-counter/index.html)

Open the sim: [The Geiger counter](../../../sims/geiger-counter/index.html)

Try this:
1. With **Source** set to nothing, press **Count** three times. Do the three counts agree? This is the background for 30 seconds.
2. Choose the alpha source and set **Distance to the tube** to 2 cm. Count. Then set **In the way** to a sheet of paper and count again. Take the paper away and move the tube to 6 cm. What stopped the alpha particles the second time?
3. Choose the beta source at 5 cm. Count with nothing in the way, with paper, and with aluminum.
4. Choose the gamma source at 5 cm and set **Count for** to 60 s. Count with no lead, then 1 cm, 2 cm, and 4 cm of lead. Take the background away each time. Does each centimeter halve what the source adds?
5. Gamma source, nothing in the way: count at 10 cm and at 20 cm. After taking the background away, is the second about a quarter of the first?
6. Put the banana 2 cm from the tube and count for 100 s. Compare with the empty room for 100 s. Can you tell them apart? Check the reading for the luck in a count that size.
7. Choose the mystery source. Use paper, aluminum, and distance to decide which kinds it gives out, tick them, and press **Check my answer**. Then try **New mystery source**.

**Use the whiteboard:** make a table with a row for each shield and columns for the count, the background, and the difference.

## Worked example

In one minute a counter reads 24 with no source and 204 with a gamma source 10 cm away. What should it read in one minute with the source 20 cm away?

1. What the source adds at 10 cm: $204 - 24 = 180$.
2. Twice as far, a quarter as much: $180 \div 4 = 45$.
3. The background is still there: $45 + 24 = 69$.

It should read about **69**. A real count would land within about 8 of that, because the square root of 69 is a little over 8.

## Your turn (faded example)

The same source and counter: 24 a minute with no source, 204 a minute at 10 cm. Now 2 cm of lead goes in the way, with the source still at 10 cm.

1. What the source adds with no lead: $204 - 24 = \square$.
2. Each centimeter of lead halves it. After 2 cm: $\square \div 4 = \square$.
3. With the background: $\square + 24 = \square$.

<details><summary>Answer</summary>

1. 180.
2. $180 \div 4 = 45$.
3. $45 + 24 = 69$ a minute.

</details>

## Practice

1. A counter reads 26 in a minute near a brick and 23 in a minute far from it. Is the brick radioactive enough to show?

<details><summary>Answer</summary>

Not on this evidence. A count of about 25 usually scatters by about 5 either way, and the two counts differ by only 3. Count each for much longer and compare again.

</details>

2. A source reads far above background at 2 cm. A sheet of paper makes no difference. Aluminum brings the count down to background. What does the source give out?

<details><summary>Answer</summary>

Beta only. Paper removed nothing, so there is no alpha. Aluminum removed everything the source added, so there is beta and no gamma.

</details>

## Check yourself

1. What happens inside the tube to make one click?
2. Why must you count with no source first?
3. About how much does a count of 400 usually scatter?
4. A sheet of paper halves a source's count at 2 cm. What does that tell you?

<details><summary>Answer</summary>

1. A particle knocks electrons off gas atoms, the electrons rush to the wire, and the burst arrives as a pulse of current.
2. The counter clicks all the time from background radiation, so only the difference from the background belongs to the source.
3. About 20 either way, the square root of 400.
4. About half of what reached the tube was alpha, which paper stops. The rest is beta, gamma, or both.

</details>

## Try it outside the lesson

**One thing to do today:** shine a flashlight at a wall from close up, then from twice as far, and watch the lit patch grow wider and dimmer. Don't shine it in anyone's eyes.

**Worth keeping:** a count tells you about a source only when you compare it with the background count.

## Where this goes next

- Where the energy inside the nucleus can be put to work: [Splitting and joining atoms](./06-splitting-and-joining-atoms.md)
- You will use a Geiger counter to find the radioactive rock in the final project, [The evidence file](../13-the-evidence-file/index.md)

## Sources and credits

Written for this course. See [Credits](../../../credits.md).
