---
id: math.geometry.pythagorean-theorem
title: "The Pythagorean theorem"
summary: "Find a missing side of a right triangle and explain why the squares add up."
level: 3
tags: [math, geometry, pythagoras]
track: math
unit: geometry
prerequisites: [math.geometry.area-and-perimeter, math.geometry.angles]
sims: [stretchy-shapes]
sources:
  - { title: "Illustrative Mathematics, Grade 8 Unit 8: Pythagorean Theorem and Irrational Numbers", url: "https://im.kendallhunt.com/MS/teachers/3/8/index.html", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax Prealgebra 2e, 9.3 Use Properties of Angles, Triangles, and the Pythagorean Theorem", url: "https://openstax.org/books/prealgebra-2e/pages/9-3-use-properties-of-angles-triangles-and-the-pythagorean-theorem", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grade 8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - state the theorem and say which triangles it fits
> - find a missing side of a right triangle
> - explain why it's true with a picture

## Start here

You want to get from one corner of a park to the opposite corner. Which is shorter: walking along two edges, or straight across the grass?

<details><summary>Answer</summary>

Straight across. You already know this one: the long side of a triangle is shorter than the other two put together.

</details>

A rectangular field is 30 m by 40 m. Walking along two edges from one corner to the opposite one is 70 m. Guess the length of the straight path across.

## The common wrong idea

"The long side is the two short sides added: $c = a + b$."

It feels right because adding is the usual way to put two lengths together.

That would make cutting across no shorter than going round. A straight line is always shorter than the bent route. It's the **squares** on the sides that add, not the sides.

## The idea

In a **right triangle**, a triangle with one square corner of 90°, call the two sides at the right angle $a$ and $b$, and the longest side, opposite the right angle, $c$. Then

$$a^2 + b^2 = c^2$$

$a^2$ means $a \times a$, the area of a square on that side. The **square root** undoes it: $\sqrt{25} = 5$.

**Why it's true:** draw a square with side $a + b$. Put four copies of the triangle in its corners one way, and the gap left is one tilted square of area $c^2$. Slide the same four triangles into two rectangles, and the gap is two squares, $a^2$ and $b^2$. The big square and the four triangles never changed, so the gaps are equal.

The rule holds only when the angle is 90°.

## Play with it

[![Stretchy shapes simulation](../../../sims/stretchy-shapes/preview.png)](../../../sims/stretchy-shapes/index.html?mode=pythagoras)

Open the sim: [Stretchy shapes](../../../sims/stretchy-shapes/index.html?mode=pythagoras)

Try this:
1. With sides 3 and 4, count the little squares in all three big squares.
2. Open the corner past 90°. Is the square on side $c$, across from the corner, bigger or smaller than the other two together?
3. Close it below 90° and check again.

At home: on squared paper, cut squares of side 3, 4 and 5. Lay them edge to edge to make a triangle and check the corner with a sheet of paper.

## Worked example

A right triangle has short sides 6 cm and 8 cm. Find the long side. Then find the other short side of a triangle with long side 13 cm and one side 5 cm.

1. The long side is $c$, so add the two squares: $c^2 = 6^2 + 8^2 = 36 + 64 = 100$.
2. Undo the square with a square root: $c = 10$ cm, because $10 \times 10 = 100$.
3. Now 13 is the long side, so it is $c$ and stands alone: $5^2 + b^2 = 13^2$, so $25 + b^2 = 169$.
4. Subtract 25 from both sides to leave $b^2$ alone: $b^2 = 144$.
5. Take the square root: $b = 12$ cm.

## Your turn (faded example)

A screen is 9 units high and 12 wide. How long is its diagonal?

1. $c^2 = \square + \square = \square$
2. $c = \square$

<details><summary>Answer</summary>

$c^2 = 81 + 144 = 225$, so $c = 15$ units.

</details>

## Practice

1. The short sides are 5 and 12. Find the longest side.

<details><summary>Answer</summary>

$25 + 144 = 169$, so $c = 13$.

</details>

2. The longest side is 17 and one other side is 8. Find the third.

<details><summary>Answer</summary>

$289 - 64 = 225$, so the side is 15.

</details>

3. Is a triangle with sides 4, 5 and 6 right-angled?

<details><summary>Answer</summary>

$16 + 25 = 41$ but $36$ is not 41, so no. Since $6^2$ is smaller than the sum, the largest angle is less than 90°.

</details>

4. A 5 m ladder leans with its foot 1.4 m from a wall. How high does it reach?

<details><summary>Answer</summary>

$h^2 = 25 - 1.96 = 23.04$, so $h = 4.8$ m. (This is a paper problem, not a guide to setting up a real ladder.)

</details>

5. A box is 3 by 4 by 12 units. How long is the diagonal from one corner to the far opposite corner?

<details><summary>Answer</summary>

Across the floor: $9 + 16 = 25$, so 5. That floor diagonal and the height 12 make another right triangle: $25 + 144 = 169$, so the answer is 13.

</details>

## Check yourself

1. Which side is $c$?
2. When does the theorem apply?
3. A right triangle has short sides 6 and 8. How long is the longest side?

<details><summary>Answer</summary>

1. The longest side, opposite the right angle.
2. Only to triangles with a right angle.
3. The answer is 10, because $36 + 64 = 100$ and $10 \times 10 = 100$.

</details>

## Try it outside the lesson

**One thing to do today:** Measure the two sides of a book that meet at a corner. Use them and a calculator's square root key to work out the distance from one corner to the opposite corner, then measure it to check.

**Worth keeping:** In a right triangle, the squares add up, not the sides.

## Where this goes next

- [The coordinate plane](../08-graphs-and-functions/01-the-coordinate-plane.md) lets you measure slanted distances on a grid.

## Sources and credits

The four-triangle argument is a well-known proof, retold here. The problems are written for this lesson. See [Credits](../../../credits.md).
