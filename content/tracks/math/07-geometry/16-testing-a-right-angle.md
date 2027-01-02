---
id: math.geometry.testing-a-right-angle
title: "Is the corner square?"
summary: "Decide from its three sides whether a triangle has a right angle."
level: 3
tags: [math, geometry, pythagoras, right-angle]
track: math
unit: geometry
prerequisites: [math.geometry.pythagorean-theorem, math.geometry.distance-on-a-grid, math.geometry.which-three-lengths]
sims: [grid-triangle]
sources: []
audience: ["grade 8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - test three side lengths for a right angle
> - test three points on a grid for a right angle
> - say why the theorem also works backwards

## From earlier lessons

- From [The Pythagorean theorem](./04-pythagorean-theorem.md), unit 9: in a right triangle, the squares on the two short sides add up to the square on the long side.
- From [The distance between two points](./15-distance-on-a-grid.md), unit 9: a slanted distance is the long side of a right triangle.
- From [Which three lengths make a triangle?](./17-which-three-lengths.md), unit 9: three side lengths fix one triangle.

A corner is square and its sides are 6 and 8. How long is the slant across it?

<details><summary>Answer</summary>

10, because 36 + 64 = 100.

</details>

## Start here

A triangle has a square corner and short sides 3 and 4. How long is its long side?

<details><summary>Answer</summary>

5, since $9 + 16 = 25$. You already know this one.

</details>

Now turn the question round. Someone hands you three sticks of lengths 9, 12 and 15. You lay them into a triangle. Will one corner be square?

## The common wrong idea

"It looks square, so it is."

It feels right because a corner of 88° or 92° looks the same as 90° in a sketch.

The eye can't tell. The side lengths can.

## The idea

If the squares of the two shorter sides add to the square of the longest side, the triangle has a right angle, and if they don't, it has none.

The Pythagorean theorem starts from a right angle and gives the sum. This rule goes the other way, and it is true too. Here is why. Take your triangle with $a^2 + b^2 = c^2$. Build a second one with a square corner and the same short sides $a$ and $b$. The theorem says its long side is $c$ as well. Two triangles with the same three sides are the same shape and size, so your triangle has the square corner.

The right angle, when there is one, is **across from the longest side**.

If the longest side's square is **bigger** than the sum, the angle across from it is over 90°. If it is **smaller**, every angle is under 90°.

On a grid you don't need the side lengths themselves. Find each side's **square** as in [the distance lesson](./15-distance-on-a-grid.md), and compare those whole numbers. No square roots are needed.

## Play with it

[![Grid triangle simulation](../../../sims/grid-triangle/preview.png)](../../../sims/grid-triangle/index.html?mode=corner)

Open the sim: [Grid triangle](../../../sims/grid-triangle/index.html?mode=corner)

Try this:
1. A is at $(1, 1)$ and B at $(7, 4)$. The board opens with C at $(3, 8)$. Is any corner square? Guess, then untick **Hide the answer**.
2. Tick **Hide the answer** and move C to 7 across and 1 up. Which corner looks square? Work out the three squares, then untick.
3. Tick **Hide the answer**. Move C to 0 across and 3 up. Work out the three squares yourself, then untick.
4. Move C to 8 across and 1 up. The corner at B looks nearly square. Which numbers show that it is not?
5. Find a place for C that puts a square corner at B.

## Worked example

**Do sides 9, 12 and 15 make a right triangle? What about 7, 8 and 11?**

1. The longest of the first set is 15. Square the others and add: $81 + 144 = 225$.
2. $15^2 = 225$. They match, so yes. The square corner is across from the side of 15.
3. For the second set: $49 + 64 = 113$, and $11^2 = 121$.
4. They don't match, so there is no right angle. Since 121 is bigger, the angle across from 11 is over 90°.

## Your turn (faded example)

**Test the sides 10, 24 and 26.**

1. The longest side is $\square$.
2. The shorter squares add to $\square + \square = \square$.
3. The longest side squared is $\square$.
4. Right angle? $\square$

<details><summary>Answer</summary>

26. Then $100 + 576 = 676$ and $26^2 = 676$, so yes.

</details>

## Say why

Why does a long side that fits the squares prove the corner is square? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A square corner with those two sides has exactly that long side.
- Three sides fix one triangle, so yours is the same triangle, square corner included.

</details>

## Practice

1. Is a triangle with sides 5, 12 and 13 right-angled?

<details><summary>Answer</summary>

$25 + 144 = 169 = 13^2$. Yes.

</details>

2. Is a triangle with sides 6, 7 and 9 right-angled?

<details><summary>Answer</summary>

$36 + 49 = 85$, and $9^2 = 81$. No. Every angle is under 90°.

</details>

3. Points $(0, 0)$, $(4, 1)$ and $(3, 5)$ make a triangle. Is there a square corner?

<details><summary>Answer</summary>

The squared sides are $17$ (from $(0,0)$ to $(4,1)$), $17$ (from $(4,1)$ to $(3,5)$) and $34$. Since $17 + 17 = 34$, yes, at $(4, 1)$.

</details>

4. A builder measures 60 cm along one wall, 80 cm along the next, and 100 cm between the two marks. Is the corner square?

<details><summary>Answer</summary>

$3600 + 6400 = 10{,}000 = 100^2$, so yes.

</details>

## Check yourself

1. Which side do you leave on its own in the test?
2. Where is the right angle, when there is one?
3. What does it mean if the longest side's square is bigger than the sum?

<details><summary>Answer</summary>

1. The longest one.
2. Across from the longest side.
3. The angle across from it is over 90°.

</details>

## Try it outside the lesson

**One thing to do today:** Test a corner of a table or a room: measure along each edge from the corner, then between the two marks, and compare the squares. Real measurements are a little off, so expect a close match, not an exact one.

**Worth keeping:** Compare the squares, not the look of the corner.

## Where this goes next

- [Circles and pi](./05-circles-and-pi.md)

## Sources and credits

The side lengths are made up for this lesson. See [Credits](../../../credits.md).
