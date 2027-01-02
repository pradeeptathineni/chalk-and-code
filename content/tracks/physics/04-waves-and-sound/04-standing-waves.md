---
id: physics.waves-and-sound.standing-waves
title: "Standing waves: when a string picks its notes"
summary: "Shake a string and find the few rates at which it swings wide, then work out those rates from its length and wave speed."
level: 3
tags: [physics, waves, standing waves, resonance, music]
track: physics
unit: waves-and-sound
prerequisites: [physics.waves-and-sound.making-notes, physics.waves-and-sound.echoes, invisible-world.waves.measuring-waves, invisible-world.waves.waves-meet-and-bounce]
sims: [string-lab]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say why a string held at both ends swings wide only at certain rates
> - predict those rates from the string's length and wave speed
> - explain what a small, well-timed push does that a big, badly timed one can't

## From earlier lessons

- From [Making notes: strings, rulers, and bottles](./02-making-notes.md), unit 7: what vibrates sets the note: shorter, lighter, or tighter usually means higher.
- From [Echoes: timing sound](./03-echoes.md), unit 7: a sound that meets a wall comes back.
- From [Measuring waves: amplitude, wavelength, frequency and speed](../../invisible-world/03-waves/02-measuring-waves.md), unit 11 of Electromagnetism: when the speed stays the same, more waves each second means shorter waves.
- From [Waves meet: adding up and canceling out](../../invisible-world/03-waves/03-waves-meet-and-bounce.md), unit 11 of Electromagnetism: waves pass through each other: they add where they overlap, then carry on.

Two crests meet in the same place. What does the water do there?

<details><summary>Answer</summary>

It rises higher, because the two add.

</details>

## Start here

First, one from daily life. You flick one end of a rope whose other end is tied to a post. Does a bump travel along the rope?

<details><summary>Answer</summary>

Yes. You already know this one.

</details>

Open the simulation before reading any further.

[![String lab simulation](../../../sims/string-lab/preview.png)](../../../sims/string-lab/index.html)

Open the sim: [String lab](../../../sims/string-lab/index.html)

Press **Shake steadily**. The hand moves 3 cm up and down, once a second, and the string does very little.

Now slide **Shakes each second** slowly up toward 1.67, a hundredth at a time near the end, and wait a few seconds at each stop.

The hand is still moving only 3 cm. What is the string doing? And why did a change from 1.50 to 1.67 matter so much, when a change from 1.00 to 1.50 did nothing?

Write down a guess before you go on. Then find one more rate that does it.

## The common wrong idea

"To get a bigger wave, shake harder."

It feels right because effort usually buys results.

But the hand never moved more than 3 cm, and the string swung several times that far. The size came from *when* the pushes arrived, not how big they were. Push a child on a swing at the wrong moments and you get nowhere, however hard you push. Small pushes in step with the swing build it up and up.

## The idea

**The string is carrying two waves.** The hand sends a wave down the string. It reflects off the far end and comes back. So at every moment there are two waves on the string, one going each way, passing through each other and adding.

**At most rates they are out of step.** The returning wave arrives at the hand at some random point in the hand's swing. Sometimes it helps the next push and sometimes it fights it. Nothing builds.

**At a few rates they lock.** The returning wave arrives exactly in step with the next push, every time. Each trip adds a little more. The two waves now add to a pattern that doesn't travel at all: a **standing wave**.

A standing wave has places that never move, called **nodes**, and places that swing widest, halfway between them, called **antinodes**. The string between two nodes swings as one **loop**.

**Which rates?** Each loop is half a wavelength long. A string held at both ends must have a node at each end, so a whole number of loops has to fit:

$$\text{length} = n \times \frac{\text{wavelength}}{2}$$

Wavelength is wave speed divided by frequency. Put that in and turn it round:

$$f_n = n \times \frac{\text{wave speed}}{2 \times \text{length}}$$

The lowest, $f_1$, is called the **fundamental**. The others are 2, 3, 4... times it. That is why a string has a pitch: of all the ways you could shake it, it answers to one family of rates and ignores the rest.

**Resonance** is the general name for this: a thing that has its own rate of vibrating, driven at that rate, builds up a large motion from small pushes.

## Play with it

Back in the [String lab](../../../sims/string-lab/index.html), with **Held fast** chosen and **Tension** at 10 N:

1. Find the one-loop rate, the two-loop rate, and the three-loop rate. Write them down. What is the pattern?
2. At the two-loop rate, where is the node in the middle? Read its place off the ruler.
3. Set **Damping** to 0 and go back to the one-loop rate. What happens to the size, and why would a real string never do that?
4. Raise **Tension** to 20 N. Predict the new one-loop rate before you hunt for it.
5. Choose **Loose ring** and put the tension back to 10 N. Your old rates no longer work. Find the new lowest one. How does it compare with the old lowest?

Sketch each pattern you find on the whiteboard, marking the nodes. A few lines per pattern is enough.

## Worked example

The string is 6 m long. At 10 N, waves cross it at 10 m/s.

1. One loop: $f_1 = 1 \times 10 / (2 \times 6) = 10 / 12 \approx 0.83$ Hz.
2. Two loops: $2 \times 0.83 \approx 1.67$ Hz. That is the rate you found at the start.
3. Three loops: $3 \times 10 / 12 = 2.5$ Hz.

Check one with wavelengths. At 2.5 Hz the wavelength is $10 / 2.5 = 4$ m, so half a wavelength is 2 m, and three of those fill the 6 m string.

**With a loose end** the far end is free to swing, so it becomes an antinode, not a node. Now the string must hold a node at the hand and an antinode at the ring. The simplest fit is half a loop: a quarter of a wavelength. So the wavelength is $4 \times 6 = 24$ m and the lowest rate is $10 / 24 \approx 0.42$ Hz, half what it was. The next fits are three quarters and five quarters: 1.25 Hz and about 2.08 Hz. Only odd multiples appear.

A flute and a clarinet are nearly the same length. One behaves like the string held at both ends and the other like the string with a loose end, which is a large part of why the clarinet plays so much lower.

## Your turn (faded example)

Raise the tension to 20 N. Waves now cross at about 14.1 m/s.

1. $f_1 = \square / (2 \times 6) \approx \square$ Hz
2. $f_2 = 2 \times \square \approx \square$ Hz

Then find both in the simulation.

<details><summary>Answer</summary>

$f_1 = 14.1 / 12 \approx 1.18$ Hz, and $f_2 \approx 2.35$ Hz. Doubling the tension did not double the pitch: the wave speed goes with the square root of the tension.

</details>

## Say why

Why does a string held at both ends swing wide only at certain rates? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The wave reflects from the end and meets the next push.
- The pushes add only when a whole number of half wavelengths fits the string.

</details>

## Practice

1. A guitar string is 0.65 m long and waves cross it at 286 m/s. What is its fundamental?

<details><summary>Answer</summary>

$286 / (2 \times 0.65) = 286 / 1.3 = 220$ Hz, the note A below middle C.

</details>

2. You press that string against a fret, halving the length that vibrates. What is the new fundamental?

<details><summary>Answer</summary>

$286 / (2 \times 0.325) = 440$ Hz. Half the length, twice the frequency: one octave up.

</details>

3. A 6 m string shows four loops at 3.2 Hz. What is the wave speed?

<details><summary>Answer</summary>

Each loop is $6 / 4 = 1.5$ m, so the wavelength is 3 m. Speed $= 3 \times 3.2 = 9.6$ m/s.

</details>

4. Soldiers are sometimes told to break step when crossing a footbridge. Why might that matter?

<details><summary>Answer</summary>

A bridge has its own rates of swaying. Many feet landing together, at a rate that matches one of them, are small pushes in step, and the sway could build. Out of step, the pushes don't add up.

</details>

5. Why does a microwave oven have a turntable?

<details><summary>Answer</summary>

The microwaves reflect off the metal walls and form standing waves, with antinodes where food heats strongly and nodes where it barely heats. Turning the food carries every part through the hot places.

</details>

## Check yourself

1. What two waves make a standing wave?
2. What is a node?
3. Why does a string answer to only certain rates?

<details><summary>Answer</summary>

1. A wave traveling one way and its own reflection traveling back.
2. A place on a standing wave that never moves.
3. Only at those rates does the returning wave arrive in step with the next push, so only then does the motion build.

</details>

## Try it outside the lesson

**Keep this:** Write in your notebook the three rates you found for the string held at both ends, and the rule that connects them. Sketch the two-loop pattern with its nodes marked.

**One thing to do today:** tie a bathrobe belt or cord to a chair leg, shake the free end slowly and then a little faster, watch the shape change, and put the cord away after.

**Worth keeping:** a string held at both ends swings wide only at certain rates.

## Where this goes next

- [Why a swing keeps time](./05-why-a-swing-keeps-time.md), where a mass on a spring shows what sets a thing's own rate
- [Tuning](../../invisible-world/03-waves/05-tuning.md), where a circuit picks one radio station the way a string picks its notes

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
