---
id: physics.measuring.timing
title: "Timing: you are part of the stopwatch"
summary: "Find your own reaction time with a falling ruler, then time a pendulum so that your thumb's error hardly matters."
level: 2
tags: [physics, measurement, timing, stopwatch, reaction time]
track: physics
unit: measuring
prerequisites: [math.powers-and-roots.square-roots]
sims: [pendulum]
sources: []
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - measure your reaction time with nothing but a ruler
> - say why a stopwatch reading depends on the person holding it
> - time many swings and divide, to shrink the error of a single one

## From earlier lessons

- From [Square roots, cube roots, and irrational numbers](../../math/11-powers-and-roots/03-square-roots.md), unit 10 of Math: a square root is the side of a square with that area.

What is the square root of 49?

<details><summary>Answer</summary>

7.

</details>

## Start here

First, one from daily life. Someone claps, and you clap back as soon as you hear it. Is your clap at the same instant as theirs, or a little after?

<details><summary>Answer</summary>

A little after. You already know this one.

</details>

A weight swings on a string, about once every two seconds. Three people time one swing with phone stopwatches. They get 1.93 s, 2.12 s, and 2.04 s.

The phones are fine. Each shows time to a hundredth of a second, and all three agree with each other when left running side by side. So where did the differences come from, and which answer would you trust?

## The common wrong idea

"The stopwatch shows hundredths, so my time is good to a hundredth."

It feels right because the digits are right there on the screen.

But the stopwatch only knows when it was pressed. It has no idea when the swing really ended. The gap between the two is you: your eye sees, your brain decides, your thumb moves. The display is ten times finer than the person using it.

## The idea

**You have a reaction time.** It is the delay between seeing something and acting on it. For most people it is around a fifth of a second, and it changes a little from one try to the next.

You can measure it with a ruler and a friend. Your friend holds a ruler by its top end so the zero mark hangs between your open finger and thumb. They let go without warning. You pinch. The farther the ruler fell, the slower you were, and since everything falls the same way, the distance tells you the time:

| Ruler fell | Your reaction time |
|---|---|
| 5 cm | 0.10 s |
| 10 cm | 0.14 s |
| 15 cm | 0.17 s |
| 20 cm | 0.20 s |
| 25 cm | 0.23 s |
| 30 cm | 0.25 s |

**Timing something regular is easier than reacting to a surprise.** A swing comes round on a beat, so you can press *with* it. You are still early or late each time, but by less: about 0.07 s for most people.

**That error is the same size however long you time for.** Here is the trick that fixes everything. If your thumb is off by 0.07 s when you time one swing of 2 s, it is still off by only 0.07 s when you time ten swings lasting 20 s. Divide by ten, and each swing carries a tenth of the error.

$$\text{time of one swing} = \frac{\text{time of ten swings}}{10}$$

A **light gate** takes the person out altogether. The swinging weight cuts a beam of light, and a clock starts and stops by itself. Labs use them for anything quick.

## Play with it

[![Pendulum simulation](../../../sims/pendulum/preview.png)](../../../sims/pendulum/index.html)

Open the sim: [Pendulum](../../../sims/pendulum/index.html)

The light gate stays off for now. This part is you against the stopwatch.

1. Press **3**, then **Let go**. Time *one* full swing, over and back, with **Start the stopwatch**. Do it three times. Do your three times agree?
2. Now time *ten* swings in one go, counting them yourself. Do that three times, and divide each by ten.
3. Which set of three agrees better?
4. Press **Everything** and tick **Light gate at the bottom**. How close was your ten-swing answer?
5. Tick **Count the swings for me** and time ten again. Did you lose count the first time? Most people do, once.

Then find your reaction time with a real ruler, five drops, and the table above. Was it the same each time?

## Worked example

One swing at a time, by thumb: 1.93, 2.12, and 2.04 s. They disagree by up to 0.19 s.

Ten swings at a time, by the same thumb: 20.21, 20.09, and 20.18 s.

1. Divide each by 10: 2.021, 2.009, and 2.018 s.
2. They disagree by only 0.012 s.

The thumb didn't get better. Its error was shared among ten swings.

## Your turn (faded example)

This one looks ahead, to a rule that [Speeding up](../01-motion/03-speeding-up.md) explains. Here, only use it. A ruler falls 20 cm before you catch it. Things fall a distance $\tfrac{1}{2} g t^2$, with $g = 9.81$ m/s², so $t = \sqrt{2 \times \text{distance} / g}$.

1. $2 \times 0.20 = \square$
2. $\square / 9.81 \approx \square$
3. $t = \sqrt{\square} \approx \square$ s

<details><summary>Answer</summary>

$2 \times 0.20 = 0.40$, and $0.40 / 9.81 \approx 0.0408$. The square root is about 0.20 s, as in the table.

</details>

## Say why

Why does timing ten swings and dividing by ten help? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Your thumb's error is about the same however long you time.
- Dividing by ten leaves only a tenth of that error on each swing.

</details>

## Practice

1. Twenty swings take 31.4 s. What is the time of one?

<details><summary>Answer</summary>

$31.4 / 20 = 1.57$ s.

</details>

2. Your thumb is off by 0.07 s. How big is that error per swing if you time 1 swing, 10 swings, and 50 swings?

<details><summary>Answer</summary>

0.07 s, 0.007 s, and 0.0014 s. Fifty swings takes a while, though, and it is easy to lose count.

</details>

3. A sprint coach times a 100 m race by hand, starting the watch on the flash of the starting pistol. A runner's real time was 12.50 s. Is the hand time more likely 12.3 s or 12.7 s? Why?

<details><summary>Answer</summary>

12.3 s. The start is a surprise, so the coach presses late by a full reaction time. The finish can be seen coming, so the stop is nearly on time. A late start and an on-time stop make the reading too short.

</details>

4. Why does counting "zero" as you start the watch, and not "one", matter?

<details><summary>Answer</summary>

The first swing hasn't happened yet when you press start. Counting "one" at the start means stopping on "ten" times only nine swings.

</details>

## Check yourself

1. What is reaction time?
2. Why does timing ten swings beat timing one?
3. What does a light gate remove?

<details><summary>Answer</summary>

1. The delay between seeing something and acting on it.
2. The thumb's error is the same size either way, so each of ten swings carries a tenth of it.
3. The person: nobody has to see, decide, and press.

</details>

## Try it outside the lesson

**Keep this:** Write your reaction time in your notebook, and your best time for one swing of the 1 m pendulum. You'll put a doubt on that swing time in the next lesson.

**One thing to do today:** with a clock or phone that counts seconds, time ten calm breaths and divide by ten to get the time for one.

**Worth keeping:** timing many repeats and dividing shrinks the error from your thumb.

## Where this goes next

- [How sure are you?](./03-how-sure.md)
- [Vibrations: back and forth, on time](../04-waves-and-sound/01-vibrations.md), for what sets the time of a swing

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
