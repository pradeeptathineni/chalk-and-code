---
id: math.data-and-chance.charts
title: "Charts that tell the truth"
summary: "Choose, read and question bar charts, dot plots and line graphs."
level: 1
tags: [math, data, charts]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.averages, math.decimals-and-percents.percent, math.fractions.fraction-of-an-amount, math.geometry.angles]
sims: [cut-axis]
sources:
  - { title: "Illustrative Mathematics, Grade 6 Unit 8: Data Sets and Distributions", url: "https://im.kendallhunt.com/MS/teachers/1/8/index.html", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax Introductory Statistics 2e, 2.1 Stem-and-Leaf Graphs, Line Graphs, and Bar Graphs", url: "https://openstax.org/books/introductory-statistics-2e/pages/2-1-stem-and-leaf-graphs-stemplots-line-graphs-and-bar-graphs", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 4–7"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - pick a chart that fits the data
> - read totals and differences from a chart
> - spot an axis that exaggerates

## From earlier lessons


- From [Averages: mean, median and mode](./01-averages.md), unit 11: the mode is the value that turns up most often.
- From [A fraction of an amount: share, then count](../02-fractions/08-a-fraction-of-an-amount.md), unit 3: to take a fraction of an amount, the bottom number shares and the top number counts.
- From [Percent: out of 100](../03-decimals-and-percents/02-percent.md), unit 4: a percent is so many out of every 100.
- From [Angles](../07-geometry/03-angles.md), unit 9: a full turn is 360°.

Before you go on: what is one quarter of 360°?

<details><summary>Answer</summary>

90°. Share 360 into 4 equal parts. If that was new, open the second and fourth lessons above, then come back.

</details>

## Start here

You stack 6 coins next to a stack of 3 coins. Which stack is taller?

<details><summary>Answer</summary>

The stack of 6. You already know this one: more makes a taller stack, and a bar chart uses the same idea.

</details>

A shop's chart shows last year's sales as a short bar and this year's as a bar three times as tall. The labels say 98 and 102. How can that be?

## The common wrong idea

"A bar twice as tall means twice as much."

It feels right because your eye reads the height of a bar as the amount.

Only when the axis (the numbered line up the side) starts at **zero**. If it starts at 96, a value of 98 gets a bar 2 high and 102 gets 6 high. The picture triples while the number grew by about 4 in 100.

## The idea

Pick the chart that fits the data, and check where its axis starts before you believe the picture.

**Why the start matters.** A bar shows an amount by its length. The length you see is the value **minus where the axis starts**. Start at 0, and the lengths are 98 and 102: nearly the same, like the numbers. Start at 96, and they are 98 − 96 = 2 and 102 − 96 = 6: one three times the other, though the numbers are not.

**how many times taller it looks = (bigger − start) ÷ (smaller − start)**

The real comparison is bigger ÷ smaller. The two agree only when the start is 0.

| Data | Good chart |
|---|---|
| Counts in groups (favorite fruit) | bar chart |
| One number from each person (siblings) | dot plot |
| Change over time (temperature) | line graph |

A **dot plot** is a number line with one dot above it for each person.

A **line graph** puts time along the bottom and the amount up the side. Each point is one measurement, and a line joins each point to the next. Say the temperature is 12 °C at 8 a.m., 18 °C at noon, and 15 °C at 4 p.m. The line climbs 6 degrees and then drops 3. The steeper part is where the change was bigger for the same four hours.

Before reading any chart, read the **title**, both **axes** and their **units**, and check where the axis starts. Bar charts should start at zero, because the bar's length is the message.

A **circle chart**, also called a pie chart, shows parts of one whole. The full circle is 360°, so a group that is one quarter of the total gets a slice of $360° \div 4 = 90°$.

## Play with it

[![Where the axis starts simulation](../../../sims/cut-axis/preview.png)](../../../sims/cut-axis/index.html)

Open the sim: [Where the axis starts](../../../sims/cut-axis/index.html)

Two bars show 60 and 66. Try this:
1. The axis starts at 0. Before you move anything, predict: with the start at 54, how many times taller will the second bar look? Then slide **The axis starts at** to 54.
2. Find the start that makes the second bar look three times as tall.
3. Can any start above 0 keep the picture honest? Move the slider and watch both readouts.

Then draw a dot plot. Ask eight people how many siblings they have, or use this set: 0, 1, 1, 1, 2, 2, 3, 5. Draw a number line from 0 to 5 and put one dot above the number for every person.

```text
    •
    •   •
•   •   •   •       •
0   1   2   3   4   5
```

The tallest stack is the mode. Then draw the same data as a bar chart and compare.

## Worked example

A bar chart shows 60 visitors on Saturday and 66 on Sunday. Its axis starts at 54. Is Sunday really twice as busy?

1. Check where the axis starts: 54, not zero. So the bar lengths can mislead.
2. Each bar shows only the part above 54: $60 - 54 = 6$ and $66 - 54 = 12$.
3. So Sunday's bar looks $12 \div 6 = 2$ times as tall.
4. Compare the real numbers: $66 - 60 = 6$ more on 60, which is 10 more for every 100. Sunday is only a little busier.

## Your turn (faded example)

A bar chart shows 40 books lent in May and 44 in June. Its axis starts at 38.

1. Bar heights above the start: $40 - \square = \square$ and $44 - \square = \square$
2. June's bar looks $\square$ times as tall as May's.
3. Real change: $\square$ more on 40, which is $\square$ more for every 100.

<details><summary>Answer</summary>

$40 - 38 = 2$ and $44 - 38 = 6$, so June's bar looks 3 times as tall. The real change is 4 more on 40, which is 10 more for every 100.

</details>

## Say why


Why does cutting the axis make a small difference look big, when every number on the chart is true? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Your eye compares the lengths of the bars.
- Each length is the value minus the start, so the same amount has been cut from both.
- Cutting the same amount from both leaves the gap between them as it was, but the bars are now short, so the same gap is a much bigger part of each bar.

A new case: two phones last 20 hours and 22 hours. An advert wants the second bar to look twice as tall. Where must the axis start? Work it out, then open the next answer.

</details>

<details><summary>The new case</summary>

At 18 hours. The bars are then 20 − 18 = 2 and 22 − 18 = 4, so one looks twice the other. The real gain is 2 hours on 20, which is 10 for every 100.

</details>

## Practice

1. Votes for favorite fruit: apple 8, banana 5, cherry 3. How many voted, and how many more chose apple than cherry?

<details><summary>Answer</summary>

$8 + 5 + 3 = 16$ voters, and $8 - 3 = 5$ more.

</details>

2. You measure a seedling every week for two months. Which chart would you draw?

<details><summary>Answer</summary>

A line graph, with weeks along the bottom, because you want to see change over time.

</details>

3. For the fruit votes, what fraction chose apple? What slice of a circle chart is that?

<details><summary>Answer</summary>

$8$ of $16$ is $\frac{1}{2}$, so half the circle, 180°.

</details>

4. Draw the fruit data as a bar chart with an axis from 0, then from 2. How many times taller than cherry is apple in each?

<details><summary>Answer</summary>

From 0 the heights are 8 and 3, so apple is $\frac{8}{3}$, about 2.7 times as tall. From 2 the heights are 6 and 1, so it looks 6 times as tall.

</details>

5. An advert shows 50 sales last month and 52 this month, with the axis starting at 49. Describe the trick and give the real change.

<details><summary>Answer</summary>

The bars are 1 and 3 high, so sales look tripled. In fact they rose by 2 out of 50, which is 4 out of every 100.

</details>

## Check yourself

1. Which chart suits change over time?
2. Why start a bar chart at zero?
3. What do you read before the bars?

<details><summary>Answer</summary>

1. A line graph.
2. The length of each bar should be in proportion to its value.
3. The title, the axis labels, units and where the axis begins.

</details>

## Try it outside the lesson

**One thing to do today:** Find one chart in the news, on a bill or on a package, and check what number its scale starts at.

**Worth keeping:** Check where the axis starts before you compare the bars.

## Where this goes next

- [Chance with coins and dice](./03-chance.md)

## Sources and credits

The survey and advert figures are made up for practice. See [Credits](../../../credits.md).
