---
id: math.data-and-chance.histograms
title: "Histograms and the shape of data"
summary: "Group numbers into equal bins, draw a histogram, and say what shape the data makes."
level: 2
tags: [math, data, histogram, distribution, skew]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.charts, math.data-and-chance.median-spread-and-box-plots]
sims: [histogram]
sources: []
audience: ["grades 6-7"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - sort values into equal bins and draw a histogram
> - read how many values fall in a range
> - say whether data is symmetric, skewed, or has two peaks

## Start here

Six people in a room are 4, 5, 5, 6, 12 and 13 years old. How many of them are under 10?

<details><summary>Answer</summary>

Four of them. You already know this one: you picked a range and counted who falls in it. A histogram does that for one range after another.

</details>

A clinic writes down how long each of 18 people waited, in minutes:

2, 4, 5, 7, 8, 9, 10, 12, 13, 14, 16, 18, 21, 24, 27, 33, 38, 46

A new patient asks, "How long do people usually wait?" Try to answer from the list alone.

## The common wrong idea

"The tallest bar shows the biggest values."

It feels right because on many bar charts a taller bar means more of the thing being measured, such as more rain.

In a histogram the height counts **people or things**, not minutes. The size of the values is read along the bottom. A tall bar at the left means that many values are small.

## The idea

A **histogram** shows how many values fall in each of a row of equal ranges, and its outline shows the shape of the data.

Each range is called a **bin**. For the waiting times, use bins 10 minutes wide. A value on an edge goes into the bin that starts there, so 10 belongs with "10 to under 20".

| Minutes waited | How many |
|---|---|
| 0 to under 10 | 6 |
| 10 to under 20 | 6 |
| 20 to under 30 | 3 |
| 30 to under 40 | 2 |
| 40 to under 50 | 1 |

Draw one bar for each bin, as tall as its count. The bars touch, because one bin ends where the next begins. An empty bin keeps its place and has no bar.

Now look at the outline:

- **Symmetric:** the left and right halves look much like mirror images.
- **Skewed:** one side trails off in a long, thin tail. If the tail reaches toward the large values, the data is skewed right. If it reaches toward the small values, it is skewed left.
- **Two peaks:** two separate humps. This often means two different groups are mixed together.

The waiting times are skewed right: most waits are short, and a few are long.

A long tail usually pulls the mean toward it more than it pulls the median.

Unlike a bar chart of favorite fruits, a histogram's bars can't be put in another order. The number line along the bottom fixes where each one goes.

## Play with it

[![Histogram builder simulation](../../../sims/histogram/preview.png)](../../../sims/histogram/index.html?set=trips&hide=1)

Open the sim: [Histogram builder](../../../sims/histogram/index.html?set=trips&hide=1)

Try this:
1. The board opens on 28 trips to school, with the bars hidden. Each dot is one trip. With bins 10 minutes wide, predict which bin is tallest. Then untick **Hide the bars**.
2. Slide **Bin width** to 2, then to 20. Which one looks jagged, and which hides most of the detail?
3. Set **Bin width** back to 10. On which side is the long tail? Predict whether the mean or the median is larger, then tick **Show the mean and the median**.
4. Press **Heights** and slide **Bin width** to 5. Describe the outline. How far apart are the mean and the median now?
5. Untick **Show the mean and the median**. Press **Quiz scores**. Name the shape, predict which is larger, the mean or the median, then tick the box to check.
6. Press **Ages at a pool** with **Bin width** at 5. What might the two humps be? Slide the width to 20 and see what is lost.

## Worked example

**Draw a histogram of the waiting times with bins of 10 minutes, and describe it.**

1. Find the smallest and largest values, 2 and 46. Bins from 0 to 50 hold them all.
2. Count each bin. From 0 to under 10 there are 2, 4, 5, 7, 8 and 9: that is 6.
3. From 10 to under 20 there are 10, 12, 13, 14, 16 and 18: also 6. The 10 goes here.
4. The rest give 3, 2 and 1.
5. Check the counts: $6 + 6 + 3 + 2 + 1 = 18$, one for every person.
6. Draw the bars. The outline is high on the left and trails off to the right, so it is skewed right.

Now the new patient has an answer: 12 of the 18 waited less than 20 minutes, and a few waited much longer.

## Your turn (faded example)

Fourteen people in a walking group give their ages: 6, 7, 8, 8, 9, 11, 12, 13, 13, 14, 14, 16, 19, 22. Use bins 5 years wide, starting at 5.

1. 5 to under 10: $\square$
2. 10 to under 15: $\square$
3. 15 to under 20: $\square$
4. 20 to under 25: $\square$
5. The four counts add to $\square$.
6. The longer tail is on the $\square$.

<details><summary>Answer</summary>

The counts are 5, 6, 2 and 1, which add to 14. The longer tail is on the right.

</details>

## Practice

1. A histogram of plant heights has bars of 3, 7, 12, 7 and 3. What shape is it?

<details><summary>Answer</summary>

Symmetric, with one peak in the middle.

</details>

2. Bins of 5 points have counts 1, 2, 3, 8 and 11, from the lowest scores to the highest. Which side is the tail on?

<details><summary>Answer</summary>

The thin end is on the left, toward the low scores, so the data is skewed left.

</details>

3. In the clinic's histogram, how many people waited 20 minutes or more?

<details><summary>Answer</summary>

$3 + 2 + 1 = 6$ people.

</details>

4. A histogram has the bin "20 to under 30". Where does a value of exactly 30 go?

<details><summary>Answer</summary>

Into the next bin, the one that starts at 30.

</details>

5. From the clinic's histogram alone, can you tell the longest wait?

<details><summary>Answer</summary>

No. It is somewhere from 40 to under 50. Grouping keeps the shape and drops the exact values.

</details>

## Check yourself

1. What does the height of a bar count?
2. Why do the bars touch?
3. A histogram has a long tail toward the large values. What is that called?

<details><summary>Answer</summary>

1. How many values fall in that bin.
2. One bin ends where the next one begins.
3. Skewed right.

</details>

## Try it outside the lesson

**One thing to do today:** Count the letters in each of 20 words from anything near you. Sort the counts into bins 2 letters wide (1 and 2, 3 and 4, and so on) and draw the bars.

**Worth keeping:** A histogram's height says how many, and its outline says what shape.

## Where this goes next

- [Scatter plots and lines of fit](./05-scatter-plots-and-lines-of-fit.md)

## Sources and credits

The data is invented. See [Credits](../../../credits.md).
