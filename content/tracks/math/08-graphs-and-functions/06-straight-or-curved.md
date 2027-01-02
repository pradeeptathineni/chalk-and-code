---
id: math.graphs-and-functions.straight-or-curved
title: "Straight or curved"
summary: "Tell a linear rule from one that isn't, from its table, its graph, or its formula."
level: 3
tags: [math, functions, linear, nonlinear, growth]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.slope-and-lines]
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

You save 2 coins every day. How many coins do you have after 3 days?

<details><summary>Answer</summary>

6 coins. You already know this one: you added the same amount each day.

</details>

Two piles of paper grow for 20 steps:

- **Pile 1:** add 1,000 sheets at every step.
- **Pile 2:** start with one sheet. At every step, cut the pile in half and stack the halves, so it's twice as thick.

Choose which pile ends up taller, on instinct. Then work out how many sheets thick Pile 2 is after step 10, and after step 20.

## The common wrong idea

"If it goes up, it goes up in a straight line." Most people picture every growing thing as steady: so much more each step.

Steady growth is one kind. Pile 2 is another kind, and after 10 steps it still looks hopeless: 1,024 sheets against 10,000. After 20 steps it's 1,048,576 sheets against 20,000. At a tenth of a millimeter a sheet, that's about 105 meters of paper beside a pile 2 meters tall. Straight-line thinking misses this completely.

## The idea

Adding the same amount at each step makes a straight line, and a rule whose steps change makes a bend.

**The step test.** Make a table where $x$ goes up by 1 each row. Then look at how much $y$ changes from each row to the next.

Two of the rules below use a small raised number. $x^2$ means $x \times x$. $2^x$ means $x$ twos multiplied together, so $2^3 = 2 \times 2 \times 2 = 8$.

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
- **Doubling**, $y = 2^x$. Each value is the one before **times** 2, so the steps themselves double. Slow at first, then faster than either of the others.

**Adding or multiplying?** That's the question to ask of any growing thing. Add the same amount each time and you get a line. Multiply by the same number bigger than 1 each time and you get a curve that runs away.

## Play with it

[![Straight or curved simulation](../../../sims/straight-or-curved/preview.png)](../../../sims/straight-or-curved/index.html)

Open the sim: [Straight or curved](../../../sims/straight-or-curved/index.html)

1. Turn on only "Add 3 each step". Read the steps column. What do you notice?
2. Add "Square it". At which $x$ does it pass the line? Could the line ever catch up again?
3. Add "Double each step" and slide $x$ from 1 onward. At which $x$ is doubling the lowest of the three? Where does it pass each of the others for good?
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

**4.** A square's side is $x$ centimeters. Is the distance all the way around it a linear rule in $x$? Is its area?

<details><summary>Answer</summary>

The distance around is $4x$, linear. Area is $x^2$, not linear.

</details>

**5.** In the two paper piles, after which step is Pile 2 first the taller one?

<details><summary>Answer</summary>

Step 14. After step $n$, Pile 1 has $1{,}000n$ sheets and Pile 2 has $2^n$. After step 13 that's 13,000 against 8,192. After step 14 it's 14,000 against 16,384.

</details>

**6.** One jar holds 5, 10, 20, then 40 coins in weeks 1 to 4. Another holds 5, 20, 35, then 50. Which jar grows by adding and which by multiplying? If each carries on the same way, what does it hold in week 7?

<details><summary>Answer</summary>

The first multiplies by 2 each week: 80, 160, then 320 in week 7. The second adds 15 each week: 65, 80, then 95 in week 7.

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

## Try it outside the lesson

**One thing to do today:** Pick something that grows, such as savings or a stack of chairs. Write three steps of it and check whether the same amount is added each time.

**Worth keeping:** Adding the same amount at each step makes a straight line.

## Where this goes next

- [Scientific notation](../11-powers-and-roots/02-scientific-notation.md): for the numbers doubling makes.
- [Scatter plots and lines of fit](../09-data-and-chance/05-scatter-plots-and-lines-of-fit.md): real data that is nearly straight.

## Sources and credits

The examples are invented. The doubling pay puzzle is an old one with no known first author. See [Credits](../../../credits.md).
