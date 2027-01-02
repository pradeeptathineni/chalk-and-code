---
id: math.data-and-chance.scatter-plots-and-lines-of-fit
title: "Scatter plots and lines of fit"
summary: "Plot two measurements against each other, fit a line by eye, and use it to predict."
level: 3
tags: [math, data, scatter-plot, line-of-fit, prediction]
track: math
unit: data-and-chance
prerequisites: [math.graphs-and-functions.slope-and-lines, math.data-and-chance.charts, math.data-and-chance.average-gap, math.graphs-and-functions.the-coordinate-plane]
sims: [scatter-fit]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - draw a scatter plot and say whether it shows a link, and which way it goes
> - place a line of fit and say what its slope means
> - predict with the line, and say how far to trust the prediction

## From earlier lessons

- From [Slope and straight lines](../08-graphs-and-functions/03-slope-and-lines.md), unit 8: slope is the change up or down for each step across.
- From [Charts that tell the truth](./02-charts.md), unit 11: check where the axis starts before you compare.
- From [How spread out? Find the average gap](./10-average-gap.md), unit 11: spread is how far the values sit from the middle, counting every gap as a distance.
- From [The coordinate plane](../08-graphs-and-functions/01-the-coordinate-plane.md), unit 8: a point is read across first, then up.

A line goes up 6 when it goes 3 across. What is its slope?

<details><summary>Answer</summary>

2.

</details>

## Start here

Who would you expect to need longer sleeves, a tall adult or a small child?

<details><summary>Answer</summary>

The tall adult. You already know this one: taller people tend to have longer arms.

</details>

Stand against a wall and have someone measure your height. Then stretch your arms out sideways and have them measure fingertip to fingertip.

Do it for four or five people. Write each person as a pair: (height, arm span).

Now someone you haven't measured tells you they're 150 cm tall. How wide is their arm span? You can't know. But you can make a good guess, and say how good.

## The common wrong idea

"The line of fit should go through the points." A line of fit is a straight line drawn to follow the dots on a graph. The mistake is to force it through them, so people join the first dot to the last, or bend the line through every dot in turn.

Real measurements wobble. A line of fit goes through the **middle of the cloud**, with about as many points above as below, and it may touch no point at all. It describes the trend (the general direction of the dots), not any one person.

A second wrong idea, and a more dangerous one: "If two things rise together, one causes the other." Taller children read better. Height doesn't teach reading. Both come with age.

## The idea

When two measurements move together, a straight line through the middle of the dots can help you guess one from the other.

**Scatter plot.** Each thing you measured twice becomes one dot: one measurement along, the other up. Don't join the dots.

**Read the cloud.**

| The dots | Called | Example |
|---|---|---|
| rise from left to right | positive link, called a **positive association** | height and arm span |
| fall from left to right | negative link, a **negative association** | a car's age and its price |
| form a shapeless blob | no link, **no association** | shoe size and test score |

A thin cloud is a **strong** link. A fat one is **weak**.

**Line of fit.** A straight line through the middle of the cloud. It has a rule, $y = mx + b$, like any line.

- The **slope** says how much $y$ changes, on average, for one more of $x$. For a car plot with price in thousands of dollars, a slope of −1.5 means about USD 1,500 lost per year of age.
- A **miss** is how far a dot sits above or below the line. A good line keeps the misses small and balanced.

**Predict.** Put a new $x$ into the rule. The typical miss tells you how far off to expect to be.

**Stay inside the data.** A line fitted to people 125 to 185 cm tall says nothing reliable about a baby or a giraffe. Predicting between your points is reasonable. Predicting far beyond them is a guess.

## Play with it

[![Scatter and fit simulation](../../../sims/scatter-fit/preview.png)](../../../sims/scatter-fit/index.html)

Open the sim: [Scatter and fit](../../../sims/scatter-fit/index.html)

1. The sim opens on height and arm span. Before touching anything: which way does the cloud lean? Thin or fat?
2. Move the line with the slope and height sliders until it sits in the middle of the cloud. Watch the typical miss shrink.
3. Show the best line. How close were you?
4. Use the line to predict the arm span of someone 150 cm tall. How far off might you be?
5. Choose **Car age and price**. What sign does the slope have? Say what it means in dollars per year.
6. Choose **Shoe size and test score**. Try to fit a line. What does the typical miss tell you about how useful it is?

## Worked example

**One class's line of fit for study time and test score is $y = 0.45x + 38$, where $x$ is minutes studied. The typical miss is 7 points. (This is a different class from the one in the sim, so its line is different.)**

**What does it predict for 60 minutes?**

1. Put in $x = 60$: $y = 0.45 \times 60 + 38 = 27 + 38 = 65$.
2. With a typical miss of 7, a fair answer is "about 65, give or take 7."

**What do the two numbers in the rule mean?**

3. The slope 0.45: each extra minute goes with about 0.45 more points, so 20 more minutes goes with about 9 points.
4. The 38: the line's value at zero minutes. If the data reach down near zero minutes, someone who doesn't study still scores something.

## Your turn (faded example)

**A line of fit for car age and price at one dealer is $y = -1.5x + 24$, with $y$ in thousands of dollars. (The sim's cars are a different set.)**

1. For a 6-year-old car: $y = -1.5 \times \square + 24 = \square$ thousand dollars.
2. The slope means each year of age goes with about $\square$ dollars $\square$ (more / less).
3. The rule gives $y = 0$ when $x = \square$. Should you trust the line there?

<details><summary>Answer</summary>

$-1.5 \times 6 + 24 = 15$ thousand dollars. Each year goes with about 1,500 dollars less. The rule hits zero at $x = 16$, but that's beyond the data, and old cars don't become free. Don't trust it there.

</details>

## Say why

Why should you trust a line of fit only inside the data? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The line was drawn through what was measured.
- Outside that range nothing shows the two still move the same way.

</details>

## Practice

**1.** Positive, negative, or no link: hours of daylight and month's heating bill? A child's age and height? House number and number of pets?

<details><summary>Answer</summary>

Negative, positive, none.

</details>

**2.** A line of fit is $y = 2x + 10$. Predict $y$ for $x = 15$.

<details><summary>Answer</summary>

40.

</details>

**3.** A dot sits at $(10, 36)$ and the line is $y = 2x + 10$. How far does the line miss it, and is the dot above or below?

<details><summary>Answer</summary>

The line gives 30 at $x = 10$. The dot is 6 above.

</details>

**4.** Someone draws a line with every dot above it. What's wrong, and how would you fix it?

<details><summary>Answer</summary>

The line is too low: all its misses are on one side. Raise it until about as many dots are below as above.

</details>

**5.** Towns with more ice cream sales have more sunburn. Does ice cream cause sunburn? What's going on?

<details><summary>Answer</summary>

No. Hot sunny weather raises both. Two things that move together can share a cause.

</details>

**6.** A plant's height was measured each week for weeks 1 to 8 and fits $y = 3x + 4$ centimeters. Predict week 5. Predict week 100. Which do you trust?

<details><summary>Answer</summary>

Week 5: 19 cm, inside the data, reasonable. Week 100: 304 cm, far beyond the data. Plants stop growing; don't trust it.

</details>

## Check yourself

1. Where should a line of fit go?
2. What does its slope tell you?
3. Give two reasons a prediction from the line could be wrong.

<details><summary>Answer</summary>

1. Through the middle of the cloud, with misses that are small and balanced above and below.
2. How much $y$ changes, on average, when $x$ goes up by one.
3. Single points wobble around the line by about the typical miss, and beyond the range of the data the trend may not hold.

</details>

## Try it outside the lesson

**One thing to do today:** Name two things you think rise together, then ask what else could be raising both.

**Worth keeping:** Two things can move together without one causing the other.

## Where this goes next

- [Test a prediction](../12-build-a-park/03-test-a-prediction.md): fit a line to your own walkers.
- [Chance with coins and dice](./03-chance.md): where the wobble comes from.

## Sources and credits

The data is invented. See [Credits](../../../credits.md).
