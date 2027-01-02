---
id: math.geometry.distance-on-a-grid
title: "The distance between two points"
summary: "Find the straight distance between two points on a grid, even when the line is slanted."
level: 3
tags: [math, geometry, coordinates, pythagoras, distance]
track: math
unit: geometry
prerequisites: [math.geometry.pythagorean-theorem, math.graphs-and-functions.the-coordinate-plane, math.negative-numbers.multiplying-and-dividing-negatives]
sims: [grid-triangle]
sources: []
audience: ["grade 8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - find the distance between two points that are not in line across or up
> - draw the level and upright sides that go with a slanted line
> - estimate a distance that doesn't come out whole

## From earlier lessons

- From [The Pythagorean theorem](./04-pythagorean-theorem.md), unit 9: in a right triangle, the squares on the two short sides add up to the square on the long side.
- From [The coordinate plane](../08-graphs-and-functions/01-the-coordinate-plane.md), unit 8: a point is named across first, then up.
- From [Multiplying and dividing negatives](../04-negative-numbers/04-multiplying-and-dividing-negatives.md), unit 5: two numbers with the same sign multiply to a positive one.

A right triangle has short sides 3 and 4. How long is its long side?

<details><summary>Answer</summary>

5, because 9 + 16 = 25.

</details>

## Start here

On squared paper, two points sit on the same row, one at 2 across and the other at 9 across. How far apart are they?

<details><summary>Answer</summary>

7 squares. You already know this one: on a level line you subtract.

</details>

Now put one point at $(2, 1)$ and another at $(8, 9)$. The line between them is slanted, so you can't count squares along it.

## The common wrong idea

"Count across, count up, and add."

It feels right because you would walk that far if you could only follow the grid lines.

That walk goes round a corner. The straight line cuts across it and is shorter, just as a path across a park beats the pavement round it.

## The idea

A slanted distance is the long side of a right triangle whose other two sides run level and upright along the grid.

1. Draw a level side from one point until you are under or over the other point.
2. Draw an upright side from there to the other point.
3. Find the lengths of those two sides by subtracting coordinates.
4. Use [the Pythagorean theorem](./04-pythagorean-theorem.md): square both, add, and take the square root.

For points $(x_1, y_1)$ and $(x_2, y_2)$, where the small 1 and 2 only mark the first point and the second, the level side is the difference of the $x$ numbers and the upright side is the difference of the $y$ numbers:

$$\text{distance}^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2$$

A difference may come out negative if you subtract the other way round. Its square is positive either way, so the order of the two points doesn't matter.

## Play with it

[![Grid triangle simulation](../../../sims/grid-triangle/preview.png)](../../../sims/grid-triangle/index.html?mode=distance)

Open the sim: [Grid triangle](../../../sims/grid-triangle/index.html?mode=distance)

Try this:
1. The board opens with A at $(1, 2)$ and B at $(5, 5)$. Count the level side and the upright side along the dashed lines, work out the distance, then untick **Hide the answer**.
2. Tick **Hide the answer** and move **Point B, across** to 9. Decide which two whole numbers the distance falls between, then untick.
3. Tick **Hide the answer**. Set B to 5 across and 9 up. Work out the squares added, then untick.
4. Set B to 1 across and 8 up. What has happened to the level side, and how is the distance found now?
5. Besides $(5, 5)$, find a place for B, off the row and the column of A, that is exactly 5 from A.

## Worked example

**How far is it from $(2, 1)$ to $(8, 9)$?**

1. Level side: $8 - 2 = 6$.
2. Upright side: $9 - 1 = 8$.
3. Square and add: $36 + 64 = 100$.
4. Take the square root: the distance is 10.

Adding 6 and 8 would give 14, which is the walk round the corner.

## Your turn (faded example)

**Find the distance from $(1, 2)$ to $(13, 7)$.**

1. Level side: $13 - 1 = \square$
2. Upright side: $7 - 2 = \square$
3. Squares added: $\square + \square = \square$
4. Distance: $\square$

<details><summary>Answer</summary>

12 and 5, then $144 + 25 = 169$, so the distance is 13.

</details>

## Say why

Why does the Pythagorean theorem give the distance between two points? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The level gap and the upright gap meet at a right angle.
- The slanted distance between the points is the long side of that right triangle.

</details>

## Practice

1. How far is $(0, 0)$ from $(9, 12)$?

<details><summary>Answer</summary>

$81 + 144 = 225$, so 15.

</details>

2. How far is $(-6, -1)$ from $(5, 59)$?

<details><summary>Answer</summary>

Level side $5 - (-6) = 11$, upright side $59 - (-1) = 60$. Then $121 + 3600 = 3721$, and $61^2 = 3721$, so the distance is 61.

</details>

3. Between which two whole numbers is the distance from $(0, 0)$ to $(4, 7)$?

<details><summary>Answer</summary>

$16 + 49 = 65$. Since $64 < 65 < 81$, it is between 8 and 9.

</details>

4. Which is farther from $(0, 0)$: $(5, 5)$ or $(1, 7)$?

<details><summary>Answer</summary>

The squares are 50 and 50. They are the same distance away.

</details>

## Check yourself

1. Which way do the two short sides of the triangle run?
2. How do you find their lengths?
3. Why doesn't it matter which point you subtract from which?

<details><summary>Answer</summary>

1. One level and one upright.
2. By subtracting the $x$ numbers and the $y$ numbers.
3. The difference is squared, and a square is positive either way.

</details>

## Try it outside the lesson

**One thing to do today:** On squared paper, mark two points that are not in a row or column. Work out their distance, then measure it with a ruler in squares to check.

**Worth keeping:** A slanted distance is the long side of a right triangle.

## Where this goes next

- [Is the corner square?](./16-testing-a-right-angle.md)

## Sources and credits

The points are made up for this lesson. See [Credits](../../../credits.md).
