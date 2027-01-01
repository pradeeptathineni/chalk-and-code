---
id: math.geometry.circles-and-pi
title: "Circles and pi"
summary: "Find the distance around a circle and the area inside it, and say where pi comes from."
level: 2
tags: [math, geometry, circles, pi]
track: math
unit: geometry
prerequisites: [math.geometry.area-and-perimeter, math.division-and-factors.what-division-means]
sims: [circle-unroll]
sources: []
audience: ["grades 6–7"]
defaultView: learn
---

> **After this lesson you can:**
> - measure pi for yourself with string and a ruler
> - find the circumference of a circle from its radius or diameter
> - find the area of a circle, and explain why the formula has $r$ twice

## Start here

You have a small plate and a large plate. Which one needs the longer string to go once around its edge?

<details><summary>Answer</summary>

The large plate. You already know this one: a wider circle has a longer way around.

</details>

Collect three round things of different sizes: a mug, a plate, a roll of tape. For each one, wrap a string once around it and measure the string. Then measure straight across the widest part.

Divide the first number by the second, on a calculator. Do it for all three. What do you notice about the three answers?

## The common wrong idea

"A circle twice as wide has twice the area." It feels right because the distance around **does** double.

But area grows in two directions at once. A pizza twice as wide is four times as much pizza. The formula says so: the radius, the distance from the center to the edge, is multiplied in twice.

One more to watch for: mixing up the two formulas, $2 \pi r$ for the distance around and $\pi r^2$ for the space inside. The check is the units. A distance around is a length (cm), so it has one $r$. An area is in square centimeters, so it needs $r \times r$.

## The idea

**The words.** The **radius** $r$ runs from the center to the edge. The **diameter** $d$ runs straight across through the center, so $d = 2r$. The distance around is the **circumference** $C$.

**Pi.** Your three answers were all a little more than 3. For every circle ever drawn, large or small,

$$\frac{\text{distance around}}{\text{distance across}} = \pi \approx 3.14159\ldots$$

Pi is one fixed number. Its decimal digits go on forever with no repeating pattern, so we give it a name instead of writing it out. For most work 3.14 is close enough; for a quick estimate, use 3.

**Circumference.** Turn that sentence around and you have the formula:

$$C = \pi d = 2 \pi r$$

**Area.** Cut a circle into thin wedges and stand them in a row, every second one upside down. The row is very nearly a rectangle. Its height is the radius $r$. Its length is half the wedges' curved edges, which is half the circumference: $\pi r$. So

$$A = \pi r \times r = \pi r^2$$

The more wedges, the straighter the row's edges, and the closer it is to a true rectangle.

## Play with it

[![Unroll a circle simulation](../../../sims/circle-unroll/preview.png)](../../../sims/circle-unroll/index.html)

Open the sim: [Unroll a circle](../../../sims/circle-unroll/index.html)

Try this:
1. In **Around**, predict where a 30 cm wheel will be after one full turn, then roll it. Change the width to 10 cm and to 60 cm. What stays the same?
2. In **Area**, slide 8 wedges into a row. Then use 48 wedges. What happens to the bumpy top and bottom?
3. Read the row's length and height for a 20 cm wide circle. Multiply them yourself and compare with the area shown.

## Worked example

A round table is 120 cm across. How much edging goes around it, and how much cloth covers it exactly?

1. The diameter is 120 cm, so the radius is 60 cm.
2. Circumference: $C = \pi d = 3.14 \times 120 = 376.8$ cm of edging. Estimate check: $3 \times 120 = 360$, close.
3. Area: $A = \pi r^2 = 3.14 \times 60 \times 60 = 3.14 \times 3600 = 11{,}304$ cm². That is about 1.13 square meters, since one square meter is $100 \times 100 = 10{,}000$ cm².

## Your turn (faded example)

A circular pond has a radius of 5 m. Find its circumference and its area. Use 3.14 for pi.

1. $C = 2 \pi r = 2 \times 3.14 \times \square = \square$ m
2. $A = \pi r^2 = 3.14 \times \square \times \square = \square$ m²
3. Estimate check with $\pi \approx 3$: about $\square$ m around and $\square$ m² inside.

<details><summary>Answer</summary>

$C = 2 \times 3.14 \times 5 = 31.4$ m. $A = 3.14 \times 5 \times 5 = 78.5$ m². Estimates: 30 m and 75 m².

</details>

## Practice

Use 3.14 for pi.

1. A bicycle wheel is 70 cm across. How far does the bicycle go in one turn of the wheel?

<details><summary>Answer</summary>

$C = \pi d = 3.14 \times 70 = 219.8$ cm, about 2.2 m.

</details>

2. Find the area of a circle with radius 10 cm.

<details><summary>Answer</summary>

$3.14 \times 10 \times 10 = 314$ cm².

</details>

3. A 20 cm pizza costs USD 8 and a 40 cm pizza costs USD 20. The sizes are diameters. Which gives more pizza for each dollar?

<details><summary>Answer</summary>

Areas: $3.14 \times 10^2 = 314$ cm² and $3.14 \times 20^2 = 1{,}256$ cm². The large one is four times the pizza for two and a half times the price. Per dollar: about 39 cm² against about 63 cm². The large one.

</details>

4. A string 62.8 cm long just fits around a tin. How wide is the tin?

<details><summary>Answer</summary>

$d = C \div \pi = 62.8 \div 3.14 = 20$ cm.

</details>

5. A running track has two straight sides of 100 m and two half-circle ends, each 60 m across. How long is one lap, to the nearest meter?

<details><summary>Answer</summary>

The two half circles make one whole circle: $3.14 \times 60 = 188.4$ m. Add the straights: $188.4 + 200 = 388.4$, about 388 m.

</details>

6. A circle has a circumference of 31.4 cm. What is its area?

<details><summary>Answer</summary>

$d = 31.4 \div 3.14 = 10$ cm, so $r = 5$ cm and $A = 3.14 \times 25 = 78.5$ cm².

</details>

## Check yourself

1. What two lengths do you divide to get pi?
2. Which formula has $r^2$, and how do the units tell you?
3. If the radius triples, what happens to the circumference and to the area?

<details><summary>Answer</summary>

1. The distance around a circle by the distance across it.
2. The area. Area is in square units, so it needs a length times a length.
3. The circumference triples. The area becomes nine times as large.

</details>

## Try it outside the lesson

**One thing to do today:** Find one round thing. Measure straight across it, multiply by 3, and check your estimate with a string around the edge.

**Worth keeping:** The distance around a circle is a little more than three times the distance across.

## Where this goes next

- [Compass and straightedge](./06-compass-and-straightedge.md): drawing with circles.
- [Cylinders, cones, and spheres](./09-cylinders-cones-spheres.md): circles stacked into solids.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
