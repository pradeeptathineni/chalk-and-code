---
id: math.data-and-chance.average-gap
title: "How spread out? Find the average gap"
summary: "Measure how spread out a set of numbers is by finding how far each one sits from the mean, then averaging those distances."
level: 2
tags: [math, data, mean, spread, mean-absolute-deviation]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.averages]
sims: [mean-gaps]
sources: []
audience: ["grade 6"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - find how far each number is from the mean
> - find the average of those distances
> - say which of two sets is more spread out

## Start here

Your house is in the middle of a street. One friend lives 3 doors to your left. Another lives 3 doors to your right. Which friend lives farther from you?

<details><summary>Answer</summary>

Neither one. Both are 3 doors away. You already know this one: a distance is how far, whichever side it is on.

</details>

Mia walks to school. Here is how long it took on four days.

| Day | Monday | Tuesday | Wednesday | Thursday |
|---|---|---|---|---|
| Minutes | 6 | 9 | 11 | 14 |

The times are not all the same. How spread out are they?

## The common wrong idea

"To see how spread out numbers are, take each one minus the mean, and add up what you get."

Let's try it. The **mean** is the total shared out equally. Add Mia's four times: 6 + 9 + 11 + 14 = 40 minutes. Share that over 4 days: 40 ÷ 4 = 10. The mean is 10 minutes.

Now take the mean away from each time.

| Time | Time minus 10 |
|---|---|
| 6 | −4 |
| 9 | −1 |
| 11 | +1 |
| 14 | +4 |

Add the right-hand column: −4 − 1 + 1 + 4 = 0. So the spread is 0 minutes. Mia's times are not spread out at all.

Stop here. Think for a few seconds. Something is wrong with that answer. What is it?

<details><summary>A hint</summary>

Look at the four times. Did every day take the same number of minutes? Then look at the signs in the right-hand column. What do they do when you add?

</details>

<details><summary>What went wrong, and the right way</summary>

A spread of 0 would mean every day took the same time. The table shows four different times. The minus numbers cancelled the plus numbers.

A day 4 minutes under the mean is as far from it as a day 4 minutes over. So write each gap as a distance, with no sign.

| Time | Distance from 10 |
|---|---|
| 6 | 4 |
| 9 | 1 |
| 11 | 1 |
| 14 | 4 |

Add the distances: 4 + 1 + 1 + 4 = 10. Share that over 4 days: 10 ÷ 4 = 2.5 minutes.

Now check it. The times differ, and 2.5 is not 0. An average also sits between the smallest distance and the largest. The smallest is 1 and the largest is 4, so 2.5 fits.

</details>

## The idea

The **mean absolute deviation** is the average distance of the numbers from their mean. In this lesson we call it the **average gap**.

"Absolute" means the sign is dropped. "Deviation" is the gap between one number and the mean.

Four steps, always in this order:

1. **Mean.** Add the numbers. Divide by how many there are.
2. **Gaps.** For each number, find how far it is from the mean. Take the bigger one minus the smaller one, so a gap is never negative.
3. **Add the gaps.**
4. **Share.** Divide by how many numbers there are.

A number that sits right on the mean has a gap of 0. Write the 0 down and count it. It is still one of the numbers.

A small average gap means the numbers crowd around the mean. A large one means they sit far from it.

The [box plot lesson](./04-median-spread-and-box-plots.md) measures spread another way, around the median.

## Play with it

[![Gaps from the mean simulation](../../../sims/mean-gaps/preview.png)](../../../sims/mean-gaps/index.html)

Open the sim: [Gaps from the mean](../../../sims/mean-gaps/index.html)

The sim opens on Mia's four times as four dots. Take the controls one at a time.

1. Press **Show the mean**. A line appears. Is it in the middle of the dots?
2. Press **Show the gaps**. Each dot gets a bar back to the line. Which two bars are longest?
3. Move the slider **Fourth number** to the right, one step at a time. Watch the mean line move, and watch the average gap.
4. Now you will set **First number** to 9 and **Fourth number** to 11. Will the average gap grow or shrink? Say it, then move the sliders.
5. Now use all four sliders. Make the average gap 0. Where are the dots?
6. Last, choose your own. Make two different pictures that have the same mean, one with a small average gap and one with a large one.

## Worked example

**Four bean plants are measured. Find the average gap of their heights.**

| Plant | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Height in cm | 12 | 15 | 15 | 18 |

1. Add the heights: 12 + 15 + 15 + 18 = 60 cm.
2. Divide by 4 plants: 60 ÷ 4 = 15. The mean is 15 cm.
3. Find each gap from 15. Plants 1 and 4 are 3 cm away. Plants 2 and 3 are right on the mean, so their gap is 0.
4. Add the gaps: 3 + 0 + 0 + 3 = 6 cm.
5. Divide by 4 plants: 6 ÷ 4 = 1.5. The average gap is 1.5 cm.

So on average, a plant in this group is 1.5 cm from the mean.

## Your turn (faded example)

**Three jumps, in feet: 4, 5 and 9. Find the average gap.**

1. The jumps add to $\square$ feet.
2. Divided by 3 jumps, the mean is $\square$ feet.
3. The gaps from the mean are $\square$, $\square$ and $\square$.
4. The gaps add to $\square$ feet.
5. Divided by 3, the average gap is $\square$ feet.

<details><summary>Answer</summary>

The total is 18 and the mean is 6. The gaps are 2, 1 and 3. They add to 6, so the average gap is 2 feet.

</details>

## Practice

1. Find the average gap of 7 and 13.

<details><summary>Answer</summary>

The mean is 10. Each number is 3 away, so the average gap is 3.

</details>

2. Four numbers are all 5. Find the average gap.

<details><summary>Answer</summary>

The mean is 5 and every gap is 0. The average gap is 0.

</details>

3. Find the average gap of this set.

| Number | 2 | 6 | 6 | 10 |
|---|---|---|---|---|

<details><summary>Answer</summary>

The mean is 6. The two 6s have no gap. The other two numbers are each 4 away. The gaps add to 8. Shared over the four numbers, that is 2.

</details>

## Check yourself

1. Why do we drop the minus sign from a gap?
2. Two sets have the same mean. What does a larger average gap tell you?
3. Can an average gap be larger than the largest gap?

<details><summary>Answer</summary>

1. Otherwise the gaps below the mean cancel the gaps above it.
2. Its numbers usually sit farther from the mean.
3. No. An average sits between the smallest and the largest.

</details>

## Try it outside the lesson

**One thing to do today:** Time something you do more than once, such as tying your shoes, four times. Find the mean and the average gap.

**Worth keeping:** Spread is how far, so count every gap as a distance.

## Where this goes next

- [Comparing two groups](./11-comparing-two-groups.md)

## Sources and credits

The times and heights are made up for this lesson. See [Credits](../../../credits.md).
