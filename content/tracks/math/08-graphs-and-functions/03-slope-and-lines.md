---
id: math.graphs-and-functions.slope-and-lines
title: "Slope and straight lines"
summary: "Find the slope of a line and read y = mx + b as a story."
level: 2
tags: [math, graphs, slope]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.rules-tables-graphs]
sims: [line-plotter]
sources:
  - { title: "Illustrative Mathematics, Grade 8 Unit 3: Linear Relationships", url: "https://im.kendallhunt.com/MS/teachers/3/3/index.html", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax Prealgebra 2e, 11.4 Understand Slope of a Line", url: "https://openstax.org/books/prealgebra-2e/pages/11-4-understand-slope-of-a-line", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grade 8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - find slope from a graph or two points
> - write a line as $y = mx + b$
> - explain slope and starting value in a story

## Start here

Two ramps cover the same stretch of ground. One ends as high as your knee, the other as high as your shoulder. Which is steeper?

<details><summary>Answer</summary>

The one that ends at your shoulder. You already know this one: it climbs more over the same ground.

</details>

One ramp climbs 1 m over 2 m of ground. Another climbs 2 m over 6 m. The second is higher. Is it steeper?

## The common wrong idea

"The line that's higher up is steeper."

It feels right because higher on the page looks like more.

Height tells you **where** the line is. Steepness is how much it rises **for each step across**. The first ramp rises $1 \div 2 = 0.5$ per meter, the second $2 \div 6 \approx 0.33$, so the first is steeper.

## The idea

**Slope** is how steep a line is: how much it goes up or down for each step across.

$$\text{slope} = \frac{\text{change in } y}{\text{change in } x}$$

People say **rise over run**. A positive slope climbs to the right, a negative one falls, and a slope of 0 is flat.

Every line except a vertical one, which goes straight up and down, can be written $y = mx + b$:

- $m$ is the slope, the change in $y$ for each 1 in $x$
- $b$ is the **y-intercept**, the value of $y$ when $x = 0$

Any two points on a line give the same slope. A vertical line has no slope, because its run is 0.

## Play with it

[![Line plotter simulation](../../../sims/line-plotter/preview.png)](../../../sims/line-plotter/index.html?mode=stars)

Open the sim: [Line plotter](../../../sims/line-plotter/index.html?mode=stars)

Try this:
1. Thread both stars. Before moving a slider, work out the slope between them on paper.
2. Press **New pair of stars** and choose $m$ first, then $b$.
3. Press **Lines** and set slope $-2$. Read the run and rise labels. Why is the rise negative?

At home: lean a ruler against a stack of books. Measure rise and run, find the slope, then add a book and measure again.

## Worked example

Find the line through $(1, 3)$ and $(4, 9)$.

1. Change in $y$: $9 - 3 = 6$. Change in $x$: $4 - 1 = 3$.
2. Slope: $6 \div 3 = 2$.
3. $y = 2x + b$. Put in $(1, 3)$: $3 = 2 + b$, so $b = 1$.
4. $y = 2x + 1$. Check the other point: $2 \times 4 + 1 = 9$.

## Your turn (faded example)

Find the line through $(0, 5)$ and $(2, 1)$.

1. Slope: $(1 - \square) \div (2 - \square) = \square$
2. $b = \square$, because one point is on the y-axis.
3. $y = \square x + \square$

<details><summary>Answer</summary>

Slope $(1 - 5) \div (2 - 0) = -2$. The point $(0, 5)$ gives $b = 5$. So $y = -2x + 5$.

</details>

## Practice

1. Find the slope through $(2, 1)$ and $(5, 7)$.

<details><summary>Answer</summary>

$(7 - 1) \div (5 - 2) = 2$.

</details>

2. For $y = -3x + 4$, give the slope and the y-intercept.

<details><summary>Answer</summary>

Slope $-3$, y-intercept 4. It falls 3 for each step right.

</details>

3. A line has slope $\frac{1}{2}$ and passes through $(0, -1)$. What is $y$ at $x = 6$?

<details><summary>Answer</summary>

$y = \frac{1}{2} \times 6 - 1 = 2$.

</details>

4. Do $y = 2x + 1$ and $y = 2x - 3$ ever meet?

<details><summary>Answer</summary>

No. They rise at the same rate and start 4 apart, so they stay 4 apart. They're parallel.

</details>

5. A 20 cm candle burns down 2 cm each hour. Write its height after $t$ hours and say when it's gone. What do the slope and intercept mean?

<details><summary>Answer</summary>

$h = 20 - 2t$. The slope $-2$ is 2 cm lost each hour, and 20 is the starting height. It's gone when $20 - 2t = 0$, at $t = 10$ hours. This is a paper problem, so don't light one to check.

</details>

## Check yourself

1. What does a negative slope look like?
2. In $y = mx + b$, what is $b$?
3. Why is a flat line's slope 0?

<details><summary>Answer</summary>

1. The line goes down as you move right.
2. The value of $y$ when $x = 0$, where the line crosses the y-axis.
3. The rise is 0 for any run, and 0 divided by the run is 0.

</details>

## Try it outside the lesson

**One thing to do today:** Look at a ramp or a flight of stairs. Estimate how much it goes up and how far it goes across, then divide.

**Worth keeping:** Slope is the change up or down for each step across.

## Where this goes next

- [How fast? Speed, velocity and slope](../../physics/01-motion/02-how-fast.md) reads slope as velocity.
- [Averages](../09-data-and-chance/01-averages.md) begins the next unit.

## Sources and credits

The ramps and candle are invented problems. See [Credits](../../../credits.md).
