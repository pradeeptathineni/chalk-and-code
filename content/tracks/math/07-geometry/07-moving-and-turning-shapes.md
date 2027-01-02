---
id: math.geometry.moving-and-turning-shapes
title: "Moving and turning shapes"
summary: "Slide, flip, and turn a shape on a grid, and use those moves to say when two shapes are the same."
level: 3
tags: [math, geometry, transformations, congruence]
track: math
unit: geometry
prerequisites: [math.graphs-and-functions.the-coordinate-plane, math.negative-numbers.below-zero, math.geometry.angles]
sims: [shape-moves]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - slide, flip, and turn a shape on a coordinate grid and write where each corner lands
> - say what each move keeps the same
> - show two shapes are congruent by finding moves that carry one onto the other

## From earlier lessons


- From [The coordinate plane](../08-graphs-and-functions/01-the-coordinate-plane.md), unit 8: a point (x, y) is x across from the origin, then y up.
- From [Below zero: temperature, debt and the number line](../04-negative-numbers/01-below-zero.md), unit 5: on a grid, a negative across means go left, and a negative up means go down.
- From [Angles](./03-angles.md), unit 9: a quarter turn is 90°, and half a turn is 180°.

Before you go on: where do you end up if you start at the origin and walk to (−3, 2)?

<details><summary>Answer</summary>

Three squares left, then two up. If that was new, open the first two lessons above, then come back.

</details>

## Start here

You turn a playing card a quarter of the way around on a table. Does the card get bigger, get smaller or stay the same size?

<details><summary>Answer</summary>

It stays the same size. You already know this one: moving a thing doesn't change its size or shape.

</details>

Cut an L shape out of squared paper and lay it on another sheet. Trace it. Now move the cut-out somewhere else on the sheet, any way you like, and trace it again.

How could you describe to someone on the phone **exactly** how to get from the first tracing to the second? What is the smallest set of instructions that would do?

## The common wrong idea

"A flipped shape is a different shape." That seems sensible, because a flipped L looks wrong, the way writing looks wrong in a mirror.

In geometry, two shapes are the same (**congruent**) when every side and every angle matches. A flip changes which way the shape faces. It doesn't change any length or any angle.

Another trap: turning a shape "about its own middle" when the question says "about the origin". A turn always has a center, and the whole plane (the flat surface the grid is on) swings around that point. The origin is the point $(0, 0)$.

## The idea

There are three **rigid moves**, ways to carry a shape without changing its size or shape. Each is a rule for what happens to any point $(x, y)$.

| Move | Its proper name | Rule (for the cases used here) |
|---|---|---|
| Slide by $a$ across and $b$ up | translation | $(x, y) \to (x + a, y + b)$ |
| Flip over the x-axis | reflection | $(x, y) \to (x, -y)$ |
| Flip over the y-axis | reflection | $(x, y) \to (-x, y)$ |
| Quarter turn counterclockwise about the origin | rotation | $(x, y) \to (-y, x)$ |

The shape you start with is the **original**, and where it ends up is the **image**. Corner $A$ lands on $A'$ ("A prime").

**Why the rules are what they are.** Think of the point (3, 1) as a walk from the origin O: 3 right, then 1 up. A move does something to the walk, and the point goes with it.

- **Slide.** Every point takes the same extra walk, a across and b up. So add a to x and b to y.
- **Flip over the x-axis.** The axis is a mirror lying flat. Right is still right, but up becomes down. So x stays and y changes sign: (3, −1).
- **Quarter turn counterclockwise.** Turn the whole walk a quarter turn about O. "3 right" now points up, and "1 up" now points left. So you end 1 left and 3 up: (−1, 3). The two numbers have traded places, and the one that came from "up" changed sign. That is (x, y) → (−y, x).

```text
before: 3 right, 1 up        after: 1 left, 3 up

                        (−1, 3) •──┐
                                   │
                                   │
                                   │       • (3, 1)
                                   O───────┘
```

**What rigid moves keep.** Every side length, every angle, and the area. Parallel sides stay parallel. That is why they are called rigid: the shape is carried, never stretched.

**What they can change.** Position, and which way the shape faces. A flip also reverses the order of the corners: if they read A, B, C clockwise before, they read counterclockwise after. A slide or a turn never does that, so a reversed order tells you a flip was used.

**Congruent** now has an exact meaning: two shapes are congruent if some chain of slides, flips, and turns carries one exactly onto the other.

## Play with it

[![Move a shape simulation](../../../sims/shape-moves/preview.png)](../../../sims/shape-moves/index.html)

Open the sim: [Move a shape](../../../sims/shape-moves/index.html)

Try this:
1. Predict where corner A, at $(1, 1)$, lands after a slide of 3 across and 2 down. Then press **Slide** and read the readout.

   Before each of the next two, say where A will land and why, using "right becomes up" or "up becomes down".
2. Press **Start over**, then **Quarter turn about O** four times, predicting A each time. What happens after the fourth?
3. Flip over the x-axis, then over the y-axis. Which single move would have done the same job?

## Worked example

Triangle $P(2, 1)$, $Q(5, 1)$, $R(5, 3)$ is flipped over the y-axis and then slid 4 down. Where does it land, and is $P'Q'$ the same length as $PQ$?

1. Flip over the y-axis: change the sign of each $x$. $P(-2, 1)$, $Q(-5, 1)$, $R(-5, 3)$.
2. Slide 4 down: subtract 4 from each $y$. $P'(-2, -3)$, $Q'(-5, -3)$, $R'(-5, -1)$.
3. $PQ$ ran from $x = 2$ to $x = 5$: length 3. $P'Q'$ runs from $x = -2$ to $x = -5$: length 3. Same, as it must be.

## Your turn (faded example)

Point $A(4, 1)$ is given a quarter turn counterclockwise about the origin, then flipped over the x-axis.

1. Quarter turn: $(x, y) \to (-y, x)$, so $(4, 1) \to (\square, \square)$.
2. Flip over the x-axis: $(x, y) \to (x, -y)$, so that becomes $(\square, \square)$.

<details><summary>Answer</summary>

The turn gives $(-1, 4)$. The flip gives $(-1, -4)$.

</details>

## Say why


A quarter turn swaps the two numbers of a point and changes one sign. Why? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A point is a walk: x across, then y up.
- Turning the walk a quarter turn makes "across" point up and "up" point left.
- So the old x is now the up number, and the old y is now a leftward, negative, across number.

A new case: a quarter turn **clockwise** about the origin is not in the table. Where does (4, 1) land, and what is the rule? Work it out from the walk, then open the next answer.

</details>

<details><summary>The new case</summary>

Clockwise, "4 right" points down and "1 up" points right. So you end 1 right and 4 down: (1, −4). The rule is (x, y) → (y, −x). Check it: a counterclockwise quarter turn of (1, −4) gives (4, 1), back where you started.

</details>

## Practice

1. Slide $(3, -2)$ by 5 left and 4 up.

<details><summary>Answer</summary>

$(3 - 5, -2 + 4) = (-2, 2)$.

</details>

2. Flip $(-4, 6)$ over the x-axis, and separately over the y-axis.

<details><summary>Answer</summary>

Over the x-axis: $(-4, -6)$. Over the y-axis: $(4, 6)$.

</details>

3. Give $(2, 5)$ a half turn about the origin by doing two quarter turns. What single rule does a half turn follow?

<details><summary>Answer</summary>

$(2, 5) \to (-5, 2) \to (-2, -5)$. A half turn follows $(x, y) \to (-x, -y)$.

</details>

4. A shape has corners A, B, C in clockwise order. Its image has A', B', C' in counterclockwise order. What can you say about the moves used?

<details><summary>Answer</summary>

A flip was used (or three flips, or any odd number). Slides and turns keep the order.

</details>

5. Square 1 has corners $(1, 1)$, $(3, 1)$, $(3, 3)$, $(1, 3)$. Square 2 has corners $(-3, 2)$, $(-1, 2)$, $(-1, 4)$, $(-3, 4)$. Describe a move that carries Square 1 onto Square 2.

<details><summary>Answer</summary>

Slide 4 left and 1 up. (A flip over the y-axis followed by a slide of 1 up also works.) Either way the squares are congruent.

</details>

## Check yourself

1. Name the three rigid moves.
2. What do they all keep the same?
3. What does "congruent" mean, in terms of moves?

<details><summary>Answer</summary>

1. Slide (translation), flip (reflection), and turn (rotation).
2. Lengths, angles, and area.
3. One shape can be carried exactly onto the other by slides, flips, and turns.

</details>

## Try it outside the lesson

**One thing to do today:** Pick up a book and set it down somewhere else on the table. Say which slides and turns would take it from the first place to the second.

**Worth keeping:** Slides, flips and turns move a shape without changing its size or shape.

## Where this goes next

- [Similar shapes and scale drawings](./08-similar-shapes-and-scale.md): the one move that changes size.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
