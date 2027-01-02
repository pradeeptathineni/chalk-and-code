---
id: math.geometry.cylinders-cones-spheres
title: "Cylinders, cones, and spheres"
summary: "Find the volume of a cylinder, a cone, and a ball, and see how the three are related."
level: 3
tags: [math, geometry, volume, circles]
track: math
unit: geometry
prerequisites: [math.geometry.volume, math.geometry.circles-and-pi]
sims: [round-solids]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - find the volume of a cylinder from its radius and height
> - find the volume of a cone and of a ball
> - explain the "one third" and "two thirds" by comparing each with the can that just holds it

## From earlier lessons


- From [Volume: filling a box](./02-volume.md), unit 9: volume is one layer, times the number of layers.
- From [Circles and pi](./05-circles-and-pi.md), unit 9: the area of a circle is π × r × r, where r is the radius.

Before you go on: a box has a floor of 12 square centimeters and is 5 cm tall. What is its volume?

<details><summary>Answer</summary>

60 cubic centimeters: each layer holds 12, and there are 5 layers. If that was new, open the first lesson above, then come back.

</details>

## Start here

Two soup cans are the same width, and one is twice as tall. Which holds more soup?

<details><summary>Answer</summary>

The taller one. You already know this one: with the same width, more height means more room inside.

</details>

Find a drinking glass shaped like a cylinder, which is the shape of a soup can. Roll a sheet of paper into a cone that is as wide as the glass at the top and as tall as the glass, and tape it.

Fill the cone with rice or water and tip it into the glass. Before you do: how many cones do you think it takes to fill the glass? Two? Then try it.

## The common wrong idea

"A cone is half a cylinder." It feels right because, seen from the side, a cone is a triangle and a cylinder is a rectangle, and a triangle is half of a rectangle.

That is true of the flat side view. But a cone narrows in every direction at once, so it loses more than half. It holds exactly **one third**.

## The idea

A round solid fills a set share of the smallest can that holds it.

**Cylinder.** A box's volume is its base area times its height, because the base is stacked up layer by layer. A cylinder is the same thing with a circle for a base. One layer 1 cm high holds as many cubic centimeters as the circle has square centimeters, π × r × r. There are h layers, so:

$$V = \pi r^2 h$$

**Cone.** A cone with the same base and the same height holds one third of that:

$$V = \tfrac{1}{3} \pi r^2 h$$

Your rice told you so: three cones fill the glass. (Proving it takes more math than this course has, so here the experiment is the evidence. A pyramid and a box with the same base and height are related in the same way.)

**Ball.** First a guess: a ball sits in the smallest can that holds it. Does it fill more or less than half of it? The can's radius is the ball's radius $r$, and its height is one ball-width, $2r$. The ball fills exactly **two thirds** of the can:

$$V = \tfrac{2}{3} \times \pi r^2 \times 2r = \tfrac{4}{3} \pi r^3$$

**A test for the two thirds.** With the ball in the can, fill the can to the brim with water. Then lift the ball out without spilling. The water drops to **one third** of the height. A can is the same width all the way up, so a third of the height is a third of the room. The water was what the ball didn't fill, so the ball filled the other two thirds. A jar and a ball that only nearly fit give a rougher answer. This is evidence, not a proof; the proof takes more math than this course has.

Archimedes found this about 2,250 years ago. He is said to have asked for a ball inside a can to be carved on his tomb.

**Reading the formulas.** Each one multiplies three lengths, because volume is measured in cubic units. In the cylinder and cone, the radius counts twice and the height once, so doubling the height doubles the volume, and doubling the radius makes it four times as big. In the ball, everything is the radius, so doubling it gives eight times the volume.

## Play with it

[![Round solids simulation](../../../sims/round-solids/preview.png)](../../../sims/round-solids/index.html)

Open the sim: [Round solids](../../../sims/round-solids/index.html)

Try this:
1. In **Cylinder**, set **Radius** to 2 and **Height** to 4, and note the volume. Double the height to 8. Then put it back to 4 and double the radius to 4 instead. Which change did more, and by how much?
2. In **Cone**, pour the cones in one at a time. How full is the can after each?
3. In **Ball**, change the radius and compare the two readouts for the ball's volume. Do "two thirds of the can" and the formula always agree?

## Worked example

A can of soup is 8 cm across and 11 cm tall. How much does it hold? Use 3.14 for pi.

1. The radius is half the width: 4 cm.
2. Base area: $\pi r^2 = 3.14 \times 4 \times 4 = 50.24$ cm².
3. Volume: $50.24 \times 11 = 552.64$ cm³. A cubic centimeter is a milliliter, so the can holds about 550 ml.
4. Estimate check: $3 \times 16 \times 11 = 528$. Close enough to trust.

## Your turn (faded example)

An ice cream cone is 6 cm across at the top and 10 cm deep. How much ice cream fits inside, level with the top? Use 3.14.

1. Radius: $\square$ cm.
2. The can with the same base and height: $3.14 \times \square \times \square \times 10 = \square$ cm³.
3. The cone holds one third: $\square \div 3 = \square$ cm³.

<details><summary>Answer</summary>

The radius is 3 cm. The can would hold $3.14 \times 3 \times 3 \times 10 = 282.6$ cm³. The cone holds $282.6 \div 3 = 94.2$ cm³.

</details>

## Say why


In the water test, why does the level left behind tell you the ball's volume? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The full can held the ball and the water together.
- The water fills one third of the height, and every layer of a can is the same size, so the water is one third of the can.
- What is left, two thirds, is the ball.

A new case: a cone, a ball and a can all have radius r, and the cone and the can are 2r tall, the same as the ball. How do the three volumes compare? Decide, then open the next answer.

</details>

<details><summary>The new case</summary>

The cone holds one third of the can and the ball two thirds. So cone : ball : can is 1 : 2 : 3, and the cone and the ball together hold exactly as much as the can. With r = 3 cm and π as 3.14: the can is 169.56 cm³, the cone 56.52 and the ball 113.04.

</details>

## Practice

Use 3.14 for pi.

1. A cylinder has radius 5 cm and height 10 cm. Find its volume.

<details><summary>Answer</summary>

$3.14 \times 25 \times 10 = 785$ cm³.

</details>

2. A cone has radius 6 cm and height 9 cm. Find its volume.

<details><summary>Answer</summary>

$\tfrac{1}{3} \times 3.14 \times 36 \times 9 = 339.12$ cm³.

</details>

3. A ball has radius 3 cm. Find its volume.

<details><summary>Answer</summary>

$\tfrac{4}{3} \times 3.14 \times 27 = 113.04$ cm³.

</details>

4. Glass A is 6 cm across and 12 cm tall. Glass B is 12 cm across and 6 cm tall. Which holds more?

<details><summary>Answer</summary>

A: $3.14 \times 3^2 \times 12 = 339.12$ cm³. B: $3.14 \times 6^2 \times 6 = 678.24$ cm³. B holds twice as much. The radius counts twice.

</details>

5. A ball of dough with radius 2 cm is rolled into a ball with radius 4 cm using more dough. How many times as much dough is in the larger ball?

<details><summary>Answer</summary>

The radius doubled, and it is multiplied in three times: $2 \times 2 \times 2 = 8$ times as much dough.

</details>

6. A water tank is a cylinder 2 m across and 3 m tall. How many liters does it hold? (One cubic meter is 1,000 liters.)

<details><summary>Answer</summary>

$3.14 \times 1^2 \times 3 = 9.42$ m³, which is 9,420 liters.

</details>

## Check yourself

1. What does $\pi r^2$ stand for in the cylinder's formula?
2. How do a cone and a cylinder with the same base and height compare?
3. How much of its tightest can does a ball fill?

<details><summary>Answer</summary>

1. The area of the circular base.
2. The cone holds one third of what the cylinder holds.
3. Two thirds.

</details>

## Try it outside the lesson

**One thing to do today:** Find a can whose label gives milliliters, such as a drink can. Measure across it and up its side, work out its volume, and compare.

**Worth keeping:** A cone holds one third of its can, and a ball fills two thirds of its can.

## Where this goes next

- [Exponents](../11-powers-and-roots/01-exponents.md): the $r^2$ and $r^3$ in these formulas.

## Sources and credits

The comparison of a ball with its can is Archimedes' result, from *On the Sphere and Cylinder*. The examples are invented. See [Credits](../../../credits.md).
