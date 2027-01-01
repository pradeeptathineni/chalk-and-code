---
id: math.graphs-and-functions.two-equations-at-once
title: "Two equations at once"
summary: "Find the one point that makes two line rules true together, by graph and by algebra."
level: 3
tags: [math, systems-of-equations, graphs, algebra]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.slope-and-lines, math.expressions-and-equations.solving-for-x]
sims: [two-lines]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - find where two lines cross on a graph and say what the crossing means
> - find the same point with algebra, by setting two rules equal
> - tell when two lines never meet, or are the same line

## Start here

A bus ride costs 2 dollars. What do 3 rides cost?

<details><summary>Answer</summary>

6 dollars. You already know this one: the total grows by 2 with every ride, which is a rule like the ones below.

</details>

Two phone plans:

- **Plan A:** USD 10 a month, plus USD 2 for each gigabyte of data.
- **Plan B:** USD 25 a month, plus USD 0.50 for each gigabyte.

Which is cheaper? Before you answer: cheaper for whom? Work out both bills for someone who uses 2 gigabytes, then for someone who uses 20.

There must be some amount of data where the two bills are exactly the same. Guess it.

## The common wrong idea

"One of the plans is just the better one." People pick the low monthly price, or the low price per gigabyte, and stop.

Neither number decides it alone. Plan A wins for light use and Plan B wins for heavy use. The whole answer hangs on **where they swap**, and that's a point you can find exactly.

## The idea

The point where two lines cross is where both of their rules are true at once.

Write each plan as a rule, with $x$ for gigabytes and $y$ for the bill:

$$\text{Plan A: } y = 2x + 10 \qquad \text{Plan B: } y = 0.5x + 25$$

Each rule is a line. A point on a line is a pair $(x, y)$ that makes its rule true. So a point on **both** lines makes both rules true together. That's the crossing.

**By graph.** Draw both lines and read the crossing. Quick, and you can see the whole story, but only as exact as your drawing.

**By algebra.** At the crossing the two $y$ values are equal, so set the right-hand sides equal and solve:

$$2x + 10 = 0.5x + 25$$

$$1.5x = 15$$

$$x = 10$$

Then put $x = 10$ into either rule: $y = 2 \times 10 + 10 = 30$. The crossing is $(10, 30)$: at 10 gigabytes, both plans cost USD 30.

**Check in the other rule.** $0.5 \times 10 + 25 = 30$. It agrees, so the point is right.

A **solution** is a pair $(x, y)$ that makes both rules true. **Three things can happen:**

| The lines | Slopes | Solutions |
|---|---|---|
| cross | different | exactly one |
| are parallel (side by side, never meeting) | same slope, different start | none |
| are the same line | same slope, same start | every point on the line |

## Play with it

[![Two lines simulation](../../../sims/two-lines/preview.png)](../../../sims/two-lines/index.html?mode=plans)

Open the sim: [Two lines](../../../sims/two-lines/index.html?mode=plans)

1. The sim opens on the two phone plans. Read the crossing. Does it match your guess?
2. Left of the crossing, which line is lower? Right of it? Say what that means for someone choosing a plan.
3. Plan B is the pink line. Raise **Plan B: monthly price**. Which way does the crossing move, and why?
4. Make the two prices for each GB equal. What happens to the crossing? What does the sim say?
5. Now make the monthly prices equal too. How many points do the lines share?

## Worked example

**Find where $y = 3x - 2$ and $y = x + 4$ cross.**

1. At the crossing the $y$ values match: $3x - 2 = x + 4$.
2. Take $x$ from both sides: $2x - 2 = 4$.
3. Add 2 to both sides: $2x = 6$, so $x = 3$.
4. Put it into the second rule: $y = 3 + 4 = 7$.
5. Check in the first rule: $3 \times 3 - 2 = 7$. ✓

The lines cross at $(3, 7)$.

## Your turn (faded example)

**Find where $y = 2x + 1$ and $y = -x + 7$ cross.**

1. Set them equal: $2x + 1 = \square$.
2. Add $x$ to both sides: $\square x + 1 = 7$.
3. So $x = \square$.
4. Then $y = 2 \times \square + 1 = \square$.

<details><summary>Answer</summary>

$2x + 1 = -x + 7$, so $3x + 1 = 7$, so $x = 2$. Then $y = 2 \times 2 + 1 = 5$. The crossing is $(2, 5)$. Check: $-2 + 7 = 5$. ✓

</details>

## Practice

**1.** Is $(1, 5)$ on both $y = 2x + 3$ and $y = 4x + 1$?

<details><summary>Answer</summary>

Yes. $2 \times 1 + 3 = 5$ and $4 \times 1 + 1 = 5$.

</details>

**2.** Find where $y = x + 6$ and $y = 3x$ cross.

<details><summary>Answer</summary>

$x + 6 = 3x$, so $6 = 2x$, so $x = 3$ and $y = 9$. The point is $(3, 9)$.

</details>

**3.** Find where $y = 4x - 5$ and $y = 2x + 1$ cross.

<details><summary>Answer</summary>

$4x - 5 = 2x + 1$, so $2x = 6$, so $x = 3$ and $y = 7$. The point is $(3, 7)$.

</details>

**4.** How many solutions do $y = 2x + 1$ and $y = 2x + 5$ have together? How can you tell without drawing?

<details><summary>Answer</summary>

None. The slopes are both 2, so the lines are parallel, and they start at different heights. Algebra agrees: $2x + 1 = 2x + 5$ would need $1 = 5$.

</details>

**5.** A pool has 600 liters and drains 20 liters a minute. A second pool has 100 liters and fills 30 liters a minute. When do they hold the same amount, and how much?

<details><summary>Answer</summary>

$600 - 20x = 100 + 30x$, so $500 = 50x$, so $x = 10$ minutes. Each holds $100 + 300 = 400$ liters.

</details>

**6.** Gym A charges USD 40 to join and USD 5 a visit. Gym B charges nothing to join and USD 9 a visit. For how many visits is Gym A the cheaper one?

<details><summary>Answer</summary>

Equal when $40 + 5x = 9x$, so $x = 10$. For more than 10 visits, Gym A is cheaper.

</details>

## Check yourself

1. What does the crossing point of two lines mean?
2. Why can you set the two right-hand sides equal?
3. Two lines have the same slope. What are the two things that can be true of them?

<details><summary>Answer</summary>

1. It's the one pair $(x, y)$ that makes both rules true.
2. At the crossing both rules give the same $y$, so the two expressions for $y$ are equal there.
3. They're parallel and never meet, or they're the same line and share every point.

</details>

## Try it outside the lesson

**One thing to do today:** Find two ways to pay for the same thing, such as a single ticket and a pass. Work out the number of uses where they cost the same.

**Worth keeping:** The crossing point makes both rules true.

## Where this goes next

- [Straight or curved](./06-straight-or-curved.md)
- [Scatter plots and lines of fit](../09-data-and-chance/05-scatter-plots-and-lines-of-fit.md)

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
