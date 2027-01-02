---
id: robots.hello-robot.beeps
title: "Beep: time and pitch"
summary: "Choose how long and how high a beep is, and work out how long a tune lasts."
level: 1
tags: [robots, python]
track: robots
unit: hello-robot
prerequisites: [robots.hello-robot.wake-it-up, invisible-world.sound-you-cant-hear.sound-is-a-wave]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - say what each number in `beep(seconds, frequency)` does
> - make a sound higher or lower on purpose
> - add up the length of a tune

## From earlier lessons

- From [Wake the robot up](./01-wake-it-up.md), unit 1: a program runs one command at a time, from top to bottom.
- From [Sound is a wave: pitch, loudness and the edges of hearing](../../invisible-world/06-sound-you-cant-hear/01-sound-is-a-wave.md), unit 1 of The invisible world: sound is a squeeze passed along through air, and more squeezes each second sound higher.

A program has two commands. Which runs first?

<details><summary>Answer</summary>

The one on top.

</details>

## Start here

First, one from daily life. A small bird chirps and a big truck honks. Which of the two sounds is higher?

<details><summary>Answer</summary>

The bird's chirp. You already know this one. Here you'll choose how high with a number.

</details>

In `beep(0.5, 880)` there are two numbers. One is about time and one is about how high the sound is. Which is which? Guess, then change one at a time and listen.

## The common wrong idea

"A bigger second number makes the beep longer." Bigger numbers often mean more of something, so it sounds fair. But the **first** number is the time in seconds. The **second** number is the pitch.

## The idea

```text
beep(seconds, frequency)
```

**Frequency** is how many times the air shakes each second, measured in **hertz** (Hz). A higher frequency sounds higher. 880 Hz shakes the air 880 times each second.

Doubling the frequency gives the same musical note one **octave** up. So 440 Hz and 880 Hz sound like a low and a high version of one note.

You can give two frequencies at once and hear them mixed: `beep(1, 440, 660)`.

The beep comes out of the **robot's** own speaker. You can learn more about sounds you can and can't hear in [The invisible world](../../invisible-world/index.md).

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=hello)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=hello)

Tick **Play sounds**, then press **Run**.

Try this:
1. Keep the time at 0.5 and try 200, 400, 800 and 1600. What do you notice each time it doubles?
2. Make one very short beep, 0.1 seconds. Can you still tell how high it is?
3. Write three beeps that climb up, then three that come down.

## Worked example

How long is this tune?

```python
beep(0.25, 440)
beep(0.25, 440)
beep(0.25, 440)
beep(0.75, 660)
```

1. The first three beeps are the same: $3 \times 0.25 = 0.75$ seconds.
2. The last is 0.75 seconds.
3. Total: $0.75 + 0.75 = 1.5$ seconds.

The last note is higher (660 is more than 440) and three times as long as each of the others.

## Your turn (faded example)

You want a tune that lasts exactly 2 seconds: two short beeps of 0.3 seconds and one long one.

```text
beep(0.3, 500)
beep(0.3, 500)
beep(____, 700)
```

<details><summary>Answer</summary>

The short beeps use $0.3 + 0.3 = 0.6$ seconds. The long one is $2 - 0.6 = 1.4$ seconds: `beep(1.4, 700)`.

</details>

## Say why

Why does the second number change how high the beep is? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It sets how many times a second the air is shaken.
- We hear more shakes a second as a higher pitch.

</details>

## Practice

1. Which is higher, `beep(2, 300)` or `beep(1, 600)`? Which is longer?

<details><summary>Answer</summary>

`beep(1, 600)` is higher, since 600 Hz is more than 300 Hz. `beep(2, 300)` is longer: 2 seconds.

</details>

2. What frequency is one octave above 330 Hz?

<details><summary>Answer</summary>

$2 \times 330 = 660$ Hz.

</details>

3. A tune is `beep(0.2, 500)` five times with `wait(0.1)` between beeps. How long is it?

<details><summary>Answer</summary>

Five beeps take $5 \times 0.2 = 1$ second. There are four gaps between five beeps, so $4 \times 0.1 = 0.4$ seconds. Total 1.4 seconds.

</details>

4. Design a doorbell: a high note then a lower one, 1.2 seconds in all, with the second note twice as long as the first.

<details><summary>Answer</summary>

Split 1.2 seconds into three equal parts of 0.4. For example `beep(0.4, 660)` then `beep(0.8, 520)`. Any higher-then-lower pair works.

</details>

## Check yourself

1. In `beep(2, 400)`, what is the 2?
2. What unit is frequency measured in?
3. What happens to the sound when the frequency doubles?

<details><summary>Answer</summary>

1. The time, 2 seconds.
2. Hertz (Hz), which means times per second.
3. It goes up one octave: the same note, higher.

</details>

## Try it outside the lesson

**One thing to do today:** listen for two beeps or chimes at home, and say which one is higher and which one lasts longer.

**Worth keeping:** in beep, the first number is how long and the second is how high.

## Where this goes next

- [Make it say your name](./03-say-your-name.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
