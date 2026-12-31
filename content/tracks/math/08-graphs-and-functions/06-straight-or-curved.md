---
id: math.graphs-and-functions.straight-or-curved
title: "Straight or curved"
summary: "Tell a linear rule from one that isn't, from its table, its graph, or its formula."
level: 3
tags: [math, functions, linear, nonlinear, growth]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.slope-and-lines, math.powers-and-roots.exponents]
sims: [straight-or-curved]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - test whether a table comes from a straight-line rule by looking at its steps
> - tell adding the same amount from multiplying by the same amount
> - sketch the shape of $y = x^2$ and of a doubling rule

## Start here

You're offered a job for 30 days and two ways to be paid:

- **Offer 1:** USD 1,000 every day.
- **Offer 2:** 1 cent on day one, 2 cents on day two, 4 cents on day three, doubling every day.

Choose now, on instinct. Then work out what Offer 2 pays on day 10 alone, and on day 20 alone.

## The common wrong idea

"If it goes up, it goes up in a straight line." Most people picture every growing thing as steady: so much more each step.

Steady growth is one kind. Offer 2 is another kind, and after 10 days it still looks pathetic: USD 5.12 that day. On day 20 it pays about USD 5,243 for the day. On day 30 alone it pays over USD 5 million. Straight-line thinking misses this completely.

## The idea

**The step test.** Make a table where $x$ goes up by 1 each row. Then look at how much $y$ changes from each row to the next.

| $x$ | $y = 3x$ | step | $y = x^2$ | step | $y = 2^x$ | step |
|---|---|---|---|---|---|---|
| 0 | 0 | | 0 | | 1 | |
| 1 | 3 | +3 | 1 | +1 | 2 | +1 |
| 2 | 6 | +3 | 4 | +3 | 4 | +2 |
| 3 | 9 | +3 | 9 | +5 | 8 | +4 |
| 4 | 12 | +3 | 16 | +7 | 16 | +8 |

- **Linear:** the steps are all the same. The graph is a straight line, and the step is its slope. Rules look like $y = mx + b$.
- **Not linear:** the steps change. The graph bends.

Two bending rules worth knowing by sight:

- **Squaring**, $y = x^2$. The steps go up evenly (1, 3, 5, 7). It's the area of a square of side $x$.
- **Doubling**, $y = 2^x$. Each value is the one before **times** 2, so the steps themselves double. Slow at first, then faster than anything.

**Adding or multiplying?** That's the question to ask of any growing thing. Add the same amount each time and you get a line. Multiply by the same amount each time and you get a curve that runs away.

## Play with it

[![Straight or curved simulation](../../../sims/straight-or-curved/preview.png)](../../../sims/straight-or-curved/index.html)

Open the sim: [Straight or curved](../../../sims/straight-or-curved/index.html)

1. Turn on only "Add 3 each step". Read the steps column. What do you notice?
2. Add "Square it". At which $x$ does it pass the line? Could the line ever catch up again?
3. Add "Double each step". For small $x$ it's the lowest of the three. Slide $x$ onward and find where it passes each of the others.
4. Look at the steps for the doubling rule. What rule do the steps themselves follow?
5. Before you move the slider to 10, predict all three values. Then check.

## Worked example

**Is this table linear? If so, write its rule.**

| $x$ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| $y$ | 5 | 9 | 13 | 17 | 21 |

1. Steps: $9 - 5 = 4$, $13 - 9 = 4$, $17 - 13 = 4$, $21 - 17 = 4$. All the same.
2. So it's linear with slope 4.
3. At $x = 0$, $y = 5$, so the line starts at 5.
4. The rule is $y = 4x + 5$. Check with $x = 3$: $12 + 5 = 17$. ✓

## Your turn (faded example)

**Is this table linear?**

| $x$ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| $y$ | 2 | 3 | 6 | 11 | 18 |

1. Steps: $\square$, $\square$, $\square$, $\square$.
2. The steps are $\square$ (the same / different), so the table is $\square$.
3. A rule that fits is $y = x^2 + \square$.

<details><summary>Answer</summary>

Steps: 1, 3, 5, 7. They differ, so the table is not linear. The rule is $y = x^2 + 2$.

</details>

## Practice

**1.** Linear or not: $y = 7x - 2$? $y = x^2 + 1$? $y = 10 - x$?

<details><summary>Answer</summary>

Linear, not linear, linear. The last one has slope −1.

</details>

**2.** A table has $y$ values 20, 17, 14, 11, 8 as $x$ goes 0 to 4. Linear? If so, give the rule.

<details><summary>Answer</summary>

Yes, the step is −3 every time. The rule is $y = -3x + 20$.

</details>

**3.** A table has $y$ values 3, 6, 12, 24, 48. Linear? What is happening each step?

<details><summary>Answer</summary>

Not linear. The steps are 3, 6, 12, 24. Each value is the one before times 2.

</details>

**4.** A square's side is $x$ centimeters. Is its perimeter a linear rule in $x$? Is its area?

<details><summary>Answer</summary>

Perimeter is $4x$, linear. Area is $x^2$, not linear.

</details>

**5.** In the job offer, on which day does Offer 2's pay for that single day first beat USD 1,000?

<details><summary>Answer</summary>

Day 18. Day $n$ pays $2^{n-1}$ cents. Day 17 pays 65,536 cents (USD 655.36) and day 18 pays 131,072 cents (USD 1,310.72).

</details>

**6.** A pond weed doubles the area it covers every day and covers the whole pond on day 30. On which day did it cover half the pond?

<details><summary>Answer</summary>

Day 29. One doubling earlier.

</details>

## Check yourself

1. How do you test a table for a straight-line rule?
2. What is the difference between "add 2 each step" and "times 2 each step"?
3. Why does a doubling rule fool people?

<details><summary>Answer</summary>

1. With $x$ going up in equal steps, check whether $y$ changes by the same amount each time.
2. Adding gives equal steps and a straight line. Multiplying gives steps that keep growing and a curve.
3. It starts slower than a steady rule, so it looks harmless, and then it overtakes everything.

</details>

## Where this goes next

- [Scientific notation](../11-powers-and-roots/02-scientific-notation.md): for the numbers doubling makes.
- [Scatter plots and lines of fit](../09-data-and-chance/05-scatter-plots-and-lines-of-fit.md): real data that is nearly straight.

## Sources and credits

The examples are invented. The doubling pay puzzle is an old one with no known first author. See [Credits](../../../credits.md).
