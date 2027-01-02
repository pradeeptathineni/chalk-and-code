---
id: physics.measuring.how-sure
title: "How sure are you?"
summary: "Turn repeated readings into one number with a doubt on it, and use the doubt to decide whether two results agree."
level: 3
tags: [physics, measurement, error, uncertainty, average, spreadsheet]
track: physics
unit: measuring
prerequisites: [physics.measuring.timing, math.data-and-chance.averages, math.powers-and-roots.square-roots]
sims: [pendulum, sheet]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - write a measurement as a value, give or take a doubt
> - find the spread of a set of readings, and the doubt of their average
> - decide whether two results agree, and tell bad luck from a real fault

## From earlier lessons

- From [Timing: you are part of the stopwatch](./02-timing.md), unit 1: timing many repeats and dividing shrinks the error from your thumb.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: before you trust an average, ask which kind it is.
- From [Square roots, cube roots, and irrational numbers](../../math/11-powers-and-roots/03-square-roots.md), unit 10 of Math: a square root is the side of a square with that area.

What is the mean of 4, 5, and 6?

<details><summary>Answer</summary>

5.

</details>

## Start here

First, one from daily life. A friend says they will arrive at 3:00, give or take 10 minutes. They arrive at 3:05. Is that inside what they said?

<details><summary>Answer</summary>

Yes. You already know this one.

</details>

Three students each measure how hard gravity pulls, using a pendulum. The accepted value where they live is 9.81 meters per second, each second.

- Ana reports **9.6**.
- Ben reports **9.79**.
- Cal reports **9.48**.

Who did the best work?

You can't say. Not yet. Ben is closest, but he may have been lucky. Ana is farther off, but perhaps her method could never do better than that and she knows it. Something is missing from all three reports, and without it the numbers can't be compared at all.

## The common wrong idea

"A good measurement is one that matches the book."

It feels right because in school the book has the answers.

But scientists measure things that are in no book yet. They need a way to know how far to trust a number *from the measurement itself*. That way is the doubt: an honest statement of how far off you could be. A result with a doubt can be checked. A result without one can only be believed or not.

## The idea

**Every measurement is a value, give or take a doubt.** Written like this: $20.06 \pm 0.03$ s. It means "my best value is 20.06, and I'd be surprised if the truth were much outside 20.03 to 20.09."

**Where the doubt comes from: repeat, and look.** Measure the same thing several times. The readings scatter. Two numbers sum them up:

- the **average**: add them and divide by how many
- the **spread**: how far a single reading usually sits from the average

To find the spread by hand: take each reading's distance from the average, square it, add the squares, divide by one less than the number of readings, and take the square root. A spreadsheet does it in one cell.

**The average is better than any one reading.** High readings and low readings partly cancel. With $n$ readings,

$$\text{doubt of the average} = \frac{\text{spread}}{\sqrt{n}}$$

Four readings halve the doubt. A hundred readings cut it to a tenth. Each extra digit of certainty costs a hundred times the work, which is why nobody takes ten thousand readings.

**Don't write digits you don't have.** Round the doubt to one digit. Then round the value to the same place. Not 20.0600 ± 0.0251, but 20.06 ± 0.03.

**Two results agree when their ranges overlap,** or nearly. If they are more than about two doubts apart, they disagree, and something is really different.

**Some errors don't scatter.** A tape measure that has stretched reads short every single time. Repeating won't show it, and averaging won't remove it. This kind is called a **systematic** error. You find it only by measuring another way, or by thinking hard about the method.

## Play with it

[![Pendulum simulation](../../../sims/pendulum/preview.png)](../../../sims/pendulum/index.html)

Open the sim: [Pendulum](../../../sims/pendulum/index.html)

1. Press **Everything**. Set **String length** to 1.00 m and **Start angle** to 5°. Press **Let go**.
2. Time ten swings with **Start the stopwatch**. Do it five times. The table under the controls keeps your readings.
3. Open the spreadsheet: [Spreadsheet](../../../sims/sheet/index.html), and press **Empty sheet**. Type your five times into A1 to A5.
4. In B1 type `=AVERAGE(A1:A5)`. In B2 type `=STDEV(A1:A5)`. In B3 type `=B2/COUNT(A1:A5)^0.5`. That last one is the doubt of your average.
5. Write your time for ten swings as a value, give or take a doubt. Divide both by ten for one swing.
6. Tick **Light gate at the bottom**. Is the gate's value inside your range?

Now make a systematic error on purpose. Set **Start angle** to 30° and repeat. Your readings will agree with each other, and the gate will agree with them. Yet all of them will be longer than at 5°, by the same share. The formula for working out gravity from a swing time assumes small swings, so gravity worked out from these times would be wrong the same way every time.

## Worked example

Five timings of ten swings: 20.12, 20.03, 20.10, 19.98, and 20.07 s.

1. Sum: 100.30. Average: $100.30 / 5 = 20.06$ s.
2. Distances from the average: 0.06, −0.03, 0.04, −0.08, 0.01.
3. Squares: 0.0036, 0.0009, 0.0016, 0.0064, 0.0001. They add to 0.0126.
4. Divide by one less than five: $0.0126 / 4 = 0.00315$.
5. Square root: about 0.056 s. That is the spread.
6. Doubt of the average: $0.056 / \sqrt{5} \approx 0.025$ s, which rounds to 0.03 s.

Ten swings take $20.06 \pm 0.03$ s, so one swing takes $2.006 \pm 0.003$ s.

**Now the three students.** With doubts, their reports read:

- Ana: $9.6 \pm 0.4$. Her range runs from 9.2 to 10.0, and 9.81 is inside. She agrees with the book, loosely. She timed single swings.
- Ben: $9.79 \pm 0.05$. From 9.74 to 9.84, and 9.81 is inside. He agrees, tightly. He timed ten swings, five times over.
- Cal: $9.48 \pm 0.05$. From 9.43 to 9.53. The book's value is more than six doubts away. He disagrees.

Cal's readings were as tidy as Ben's. His fault doesn't scatter: he let the pendulum swing 30° to each side, and wide swings take longer than the formula he used allows for. More readings would never have shown it.

So the best work was Ben's, Ana's was honest, and Cal's was precise and wrong. None of that was visible in the bare numbers.

## Your turn (faded example)

Four readings of a length: 12.4, 12.7, 12.5, and 12.8 cm.

1. Average $= \square / 4 = \square$ cm
2. Distances: $\square, \square, \square, \square$
3. Squares add to $\square$. Divided by 3: $\square$. Square root: $\square$ cm
4. Doubt of the average $= \square / \sqrt{4} = \square$ cm
5. Result: $\square \pm \square$ cm

<details><summary>Answer</summary>

The sum is 50.4, so the average is 12.6 cm. The distances are −0.2, 0.1, −0.1, and 0.2. Their squares add to 0.10. Divided by 3 that is about 0.033, and the square root is about 0.18 cm. The doubt of the average is $0.18 / 2 = 0.09$ cm. Round the doubt to one digit, 0.09, and the value to the same place. Result: $12.60 \pm 0.09$ cm.

</details>

## Say why

Why do more readings help with one kind of error and not another? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Random errors go both ways, so they partly cancel when averaged.
- An error that always pushes the same way is in every reading, so averaging keeps it.

</details>

## Practice

1. A result is written 3.14159 ± 0.2. Write it properly.

<details><summary>Answer</summary>

$3.1 \pm 0.2$. The doubt is in the first decimal place, so the digits after it mean nothing.

</details>

2. One team measures a table as $152.3 \pm 0.4$ cm and another as $151.8 \pm 0.3$ cm. Do they agree?

<details><summary>Answer</summary>

Yes. The first range is 151.9 to 152.7 and the second is 151.5 to 152.1. They overlap.

</details>

3. The spread of your readings is 0.6 s. How many readings would bring the doubt of the average down to 0.2 s? To 0.1 s?

<details><summary>Answer</summary>

Nine readings, since $0.6 / \sqrt{9} = 0.2$. Thirty-six for 0.1 s, since $0.6 / \sqrt{36} = 0.1$. Halving the doubt took four times the work.

</details>

4. A kitchen scale reads 4 g with nothing on it. You weigh the same apple ten times and get nearly the same reading each time. What kind of error is this, and how do you fix it?

<details><summary>Answer</summary>

Systematic: every reading is 4 g too high. Repeating doesn't help. Take 4 g off each reading, or set the scale to zero first.

</details>

5. Ben's pendulum was $1.000 \pm 0.005$ m long. That is a doubt of 5 parts in 1,000. His swing time was good to 1.5 parts in 1,000. Which should he work on to do better, the ruler or the stopwatch?

<details><summary>Answer</summary>

The ruler. The length is the weaker measurement, so improving the timing further would barely change the result. Always fix the biggest doubt first.

</details>

## Check yourself

1. What two numbers sum up a set of repeated readings?
2. Why is the average trusted more than a single reading?
3. What is a systematic error, and why doesn't repeating reveal it?

<details><summary>Answer</summary>

1. The average and the spread.
2. High and low readings partly cancel, so its doubt is the spread divided by the square root of the number of readings.
3. An error that pushes every reading the same way. The readings still agree with each other, so nothing looks wrong.

</details>

## Try it outside the lesson

**Keep this:** Write in your notebook: your time for one swing of the 1 m pendulum, with its doubt, and one sentence on what happened at 30°. Every measurement you write from here on gets a doubt.

**One thing to do today:** guess how many steps it is across a room as a number give or take a few, then walk it and see whether the count lands inside your range.

**Worth keeping:** a measurement says how much when it also says how far off it could be.

## Where this goes next

- [Where is it? Position and distance](../01-motion/01-where-is-it.md)
- [Land it](../09-land-it/index.md), where a doubt decides whether a prediction held

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
