---
id: math.graphs-and-functions.rules-tables-graphs
title: "Functions: rules, tables and graphs"
summary: "Describe a function with a rule, a table and a graph, and move between them."
level: 2
tags: [math, functions, graphs]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.the-coordinate-plane, math.expressions-and-equations.letters-for-numbers]
sims: [line-plotter]
sources:
  - { title: "Illustrative Mathematics, Grade 8 Unit 5: Functions and Volume", url: "https://im.kendallhunt.com/MS/teachers/3/5/index.html", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax Prealgebra 2e, 11.2 Graphing Linear Equations", url: "https://openstax.org/books/prealgebra-2e/pages/11-2-graphing-linear-equations", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - say what makes a rule a function
> - fill a table from a rule and find a rule from a table
> - draw the graph of a rule

## Start here

Tickets cost 5 dollars each. What do 2 tickets cost?

<details><summary>Answer</summary>

10 dollars. You already know this one: you put in the number of tickets and got out one price.

</details>

A number machine turns 1 into 5, 2 into 8 and 3 into 11. What would it make of 10? Try to answer without listing every number up to 10.

## The common wrong idea

"The rule is **add 3**."

It feels right because the +3 is the first thing you notice along 5, 8, 11.

The outputs go up by 3, but that describes how to get from one **output**, a number that comes out of the machine, to the next. It doesn't take 10 straight to its answer. The machine multiplies by 3 and adds 2: $y = 3x + 2$, so 10 becomes 32.

## The idea

A **function** is a rule giving **exactly one** output for each input, the number you put in. The same input can't give two different answers. Two different inputs may give the same output.

Three views of one function, $y = 3x + 2$:

| $x$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $y$ | 2 | 5 | 8 | 11 |

The table is a list of points. Plot them and they fall on a straight line, because $y$ rises by the same amount for every step of 1 in $x$. Not every function is straight: $y = x^2$ gives 0, 1, 4, 9, rising faster and faster.

## Play with it

[![Line plotter simulation](../../../sims/line-plotter/preview.png)](../../../sims/line-plotter/index.html?mode=line)

Open the sim: [Line plotter](../../../sims/line-plotter/index.html?mode=line)

Try this:
1. Set **slope** (how much y goes up for each 1 that x goes up) to 3, and the starting value to 2. The pairs listed under the graph include $(0, 2)$, $(1, 5)$ and $(2, 8)$, the same as in the table.
2. Change only the starting value. What happens to the line?
3. Ask a partner to tick **Hide the answers** and move both sliders while you look away. Write the rule you think the line shows, then untick to check.

At home: play "guess my rule". A partner thinks of a rule, you give inputs, they give outputs. Write a table, then guess.

## Worked example

Draw $y = 2x + 1$.

1. Choose small inputs: $x = 0, 1, 2$.
2. Put each input into the rule, times 2 then add 1. The outputs are $1, 3, 5$.
3. Plot $(0, 1)$, $(1, 3)$ and $(2, 5)$.
4. Join them with a straight line and continue it both ways. Check a fourth point: $x = -1$ gives $-1$, on the line.

## Your turn (faded example)

Draw $y = 2x - 1$.

1. Outputs for $x = 0, 1, 2, 3$: $\square, \square, \square, \square$
2. Plot $(0, \square)$, $(1, \square)$, $(2, \square)$ and $(3, \square)$, then join them.
3. Check another point: $x = -1$ gives $y = \square$. Is it on your line?

<details><summary>Answer</summary>

The outputs are $-1, 1, 3, 5$, so plot $(0, -1)$, $(1, 1)$, $(2, 3)$ and $(3, 5)$. At $x = -1$, $y = -3$, which is on the same straight line.

</details>

## Practice

1. For $y = x + 4$, find $y$ when $x = 6$.

<details><summary>Answer</summary>

$y = 10$.

</details>

2. A table has $x = 0, 1, 2, 3$ and $y = 1, 3, 5, 7$. Write the rule.

<details><summary>Answer</summary>

$y$ rises by 2 each step and starts at 1, so $y = 2x + 1$.

</details>

3. Is $(3, 10)$ on the graph of $y = 4x - 2$?

<details><summary>Answer</summary>

$4 \times 3 - 2 = 10$, so yes.

</details>

4. A list has the pairs $(1, 2)$ and $(1, 5)$. Can it be a function of $x$?

<details><summary>Answer</summary>

No. The input 1 has two outputs. On a graph the two points sit on one vertical line.

</details>

5. A taxi fare is $y = 2d + 4$ dollars for $d$ km. You have USD 20. How far can you go?

<details><summary>Answer</summary>

$2d + 4 = 20$ gives $d = 8$ km.

</details>

## Check yourself

1. What is the one-output rule for a function?
2. How do you turn a table row into a point?
3. When is a function's graph a straight line?

<details><summary>Answer</summary>

1. Each input gives exactly one output.
2. Use the input as $x$ and the output as $y$.
3. When equal steps in $x$ always give equal changes in $y$.

</details>

## Try it outside the lesson

**One thing to do today:** Pick one price you pay by the item. Write a small table of the cost of 1, 2 and 3 of them.

**Worth keeping:** A function gives exactly one output for each input.

## Where this goes next

- [Lines through zero](./07-lines-through-zero.md) looks at the simplest straight lines, the ones that start from nothing.
- [Slope and straight lines](./03-slope-and-lines.md)

## Sources and credits

The number machine and taxi problem are written for this lesson. See [Credits](../../../credits.md).
