---
id: math.powers-and-roots.square-roots
title: "Square roots, cube roots, and irrational numbers"
summary: "Find and estimate square roots and cube roots, and say what makes a number like the square root of 2 irrational."
level: 3
tags: [math, square-roots, cube-roots, irrational-numbers]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.exponents, math.geometry.pythagorean-theorem, math.decimals-and-percents.fractions-as-decimals]
sims: [root-zoom]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - find the square root of a perfect square and estimate any other between two whole numbers
> - trap a square root between closer and closer decimals
> - find the cube root of a perfect cube and estimate any other between two whole numbers
> - say what an irrational number is and give examples

## From earlier lessons

- From [Exponents: multiplying again and again](./01-exponents.md), unit 10: 5 to the power 2 means 5 × 5.
- From [The Pythagorean theorem](../07-geometry/04-pythagorean-theorem.md), unit 9: in a right triangle, the squares on the two short sides add up to the square on the long side.
- From [Fractions as decimals: ending and repeating](../03-decimals-and-percents/06-fractions-as-decimals.md), unit 4: a fraction's decimal either ends or falls into a repeat.

A right triangle has short sides 1 and 1. What is the area of the square on its long side?

<details><summary>Answer</summary>

2.

</details>

## Start here

A floor has 3 rows of tiles with 3 tiles in each row. How many tiles is that?

<details><summary>Answer</summary>

9 tiles. You already know this one: you found the area of a square from its side.

</details>

On squared paper, draw a square that covers exactly 4 small squares. Its side is 2. Now draw one that covers exactly 9.

Now draw a square that covers exactly **2**. (It can be done. Hint: tilt it. Join the middles of the sides of your 4-square.) How long is its side? Measure it as carefully as you can.

## The common wrong idea

"The square root of a number is half of it." People believe it because for 4 it works: half of 4 is 2, and $\sqrt{4} = 2$.

Try 9: half is 4.5, but $4.5 \times 4.5$ is over 20. The square root of 9 is 3. A square root asks "what number **times itself** gives this?", which has nothing to do with halving.

A second slip: thinking a calculator's answer, like 1.414213562, is the exact square root of 2. It is only as many digits as the screen holds.

## The idea

A root undoes a power: it gives the side of a square from its area, or the edge of a cube from its volume.

**Square root.** The square root of a number is the side of a square with that area.

$$\sqrt{25} = 5 \quad \text{because} \quad 5 \times 5 = 25$$

Numbers like 1, 4, 9, 16, 25, 36, ... are **perfect squares**: their roots are whole numbers. (Also, $(-5) \times (-5) = 25$, so 25 has two square roots, 5 and $-5$. The sign $\sqrt{\phantom{0}}$ means the positive one.)

**Estimating.** Most numbers aren't perfect squares. Trap them between two that are. For $\sqrt{30}$: $5^2 = 25$ and $6^2 = 36$, so the root is between 5 and 6, a bit nearer to 5.5. Try it: $5.5^2 = 30.25$. Just over, so $\sqrt{30}$ is a shade under 5.5.

**Cube roots.** A cube that is 2 long, 2 wide and 2 tall holds $2 \times 2 \times 2 = 8$ little cubes. The **cube root** goes the other way, from the volume to the edge, and is written with a small 3:

$$\sqrt[3]{8} = 2 \quad \text{because} \quad 2 \times 2 \times 2 = 8$$

The **perfect cubes** begin 1, 8, 27, 64, 125. A negative number has a cube root too: $(-2) \times (-2) \times (-2) = -8$, so $\sqrt[3]{-8} = -2$. You estimate one the same way as a square root, by trapping it between cubes: 20 lies between 8 and 27, so $\sqrt[3]{20}$ is between 2 and 3.

**The square of area 2.** Its side is $\sqrt{2}$. Trap it:

- $1^2 = 1$ and $2^2 = 4$, so it is between 1 and 2.
- $1.4^2 = 1.96$ and $1.5^2 = 2.25$, so it is between 1.4 and 1.5.
- $1.41^2 = 1.9881$ and $1.42^2 = 2.0164$, so between 1.41 and 1.42.

You can go on forever and never land exactly on 2.

**Irrational numbers.** A **rational** number can be written as a fraction of two whole numbers, like $\tfrac{3}{4}$ or $\tfrac{22}{7}$. As a decimal it either stops (0.75) or repeats ($0.333\ldots$).

$\sqrt{2}$ can't be written as any fraction. This was proved in ancient Greece, and the story goes that it upset people who believed everything was built from whole numbers. Its decimal never stops and never repeats. Such numbers are **irrational**. So is the square root of any whole number that isn't a perfect square, the cube root of any whole number that isn't a perfect cube, and $\pi$.

Irrational doesn't mean vague. $\sqrt{2}$ is an exact place on the number line, the side of a square you drew. It just has no finite name in decimals, so we write $\sqrt{2}$ and round only at the end.

## Play with it

[![Zoom in on a square root simulation](../../../sims/root-zoom/preview.png)](../../../sims/root-zoom/index.html)

Open the sim: [Zoom in on a square root](../../../sims/root-zoom/index.html)

Try this:
1. With the target at 2, predict which two tenths the root lies between, then press **Zoom into the gap**. Keep zooming. Does a square ever come out as exactly 2?
2. Set the target to 9, then 16. What does the sim say, and why?
3. Set the target to 10. Before you zoom, estimate $\sqrt{10}$ to one decimal place. How close were you?
4. Press **Cube root** and set the target to 8, then 27. Before you move it to 20, predict which two whole numbers the cube root of 20 lies between. Then set 20 and zoom.

## Worked example

A square garden has an area of 50 m². How long is each side, to one decimal place?

1. Trap it: $7^2 = 49$ and $8^2 = 64$. The side is between 7 and 8, and very close to 7.
2. Try 7.1: $7.1^2 = 50.41$. Too big. So it is between 7.0 and 7.1.
3. Which is closer? $7.05^2 = 49.7025$, which is under 50, so the root is above 7.05 and rounds to **7.1 m**.

A cube-shaped tank holds 40 m³. How long is each edge, to one decimal place?

1. Trap it: $3^3 = 27$ and $4^3 = 64$, so the edge is between 3 and 4.
2. Try 3.4: $3.4^3 = 39.304$, just under 40. Try 3.5: $3.5^3 = 42.875$, over.
3. The middle, 3.45, gives about 41.06, which is over 40. So the edge rounds to **3.4 m**.

## Your turn (faded example)

Estimate $\sqrt{20}$ to one decimal place.

1. $4^2 = \square$ and $5^2 = \square$, so it is between 4 and 5.
2. Try 4.5: $4.5^2 = \square$. Too $\square$.
3. Try 4.4: $4.4^2 = \square$. Too $\square$. So it is between 4.4 and 4.5.
4. $4.45^2 = 19.8025$, which is under 20, so $\sqrt{20}$ rounds to $\square$.

<details><summary>Answer</summary>

$16$ and $25$. $4.5^2 = 20.25$, too big. $4.4^2 = 19.36$, too small. Since $4.45^2$ is under 20, the root is above 4.45 and rounds to 4.5.

</details>

## Say why

Why can you trap a square root between two guesses? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A longer side always makes a bigger square.
- So a guess whose square is too small is below the root, and one too big is above it.

</details>

## Practice

1. Find $\sqrt{81}$, $\sqrt{144}$, and $\sqrt{1}$.

<details><summary>Answer</summary>

9, 12, and 1.

</details>

2. Between which two whole numbers is $\sqrt{70}$?

<details><summary>Answer</summary>

Between 8 and 9, since $64 < 70 < 81$.

</details>

3. Which of these are rational: $\sqrt{16}$, $\sqrt{7}$, $0.25$, $\pi$, $\tfrac{2}{3}$?

<details><summary>Answer</summary>

$\sqrt{16} = 4$, $0.25$, and $\tfrac{2}{3}$ are rational. $\sqrt{7}$ and $\pi$ are irrational.

</details>

4. A right triangle has two short sides of 1 cm each. How long is the long side, exactly and to two decimal places?

<details><summary>Answer</summary>

$1^2 + 1^2 = 2$, so the long side is exactly $\sqrt{2}$ cm, about 1.41 cm. This is the tilted square's side from Start here.

</details>

5. A square has an area of 200 cm². Estimate its side to the nearest whole centimeter.

<details><summary>Answer</summary>

$14^2 = 196$ and $15^2 = 225$. 200 is much nearer to 196: about 14 cm.

</details>

6. A calculator shows $\sqrt{3} = 1.7320508$. Multiply 1.7320508 by itself by hand or on the calculator. Do you get exactly 3? What does that tell you?

<details><summary>Answer</summary>

You get 2.99999997..., not 3. The display is a rounded value. The true decimal goes on forever.

</details>

7. Find $\sqrt[3]{64}$ and $\sqrt[3]{-27}$.

<details><summary>Answer</summary>

4, and $-3$.

</details>

8. Between which two whole numbers is $\sqrt[3]{90}$?

<details><summary>Answer</summary>

Between 4 and 5, since $64 < 90 < 125$.

</details>

## Check yourself

1. What question does a square root ask?
2. How do you estimate $\sqrt{40}$ without a calculator?
3. What makes a number irrational?
4. What question does a cube root ask?

<details><summary>Answer</summary>

1. Which number, multiplied by itself, gives this one?
2. Trap it between perfect squares: 36 and 49, so between 6 and 7, nearer 6.
3. It can't be written as a fraction of whole numbers. Its decimal never ends and never repeats.
4. Which number, used three times in a multiplication, gives this one?

</details>

## Try it outside the lesson

**One thing to do today:** Find something square, such as a floor tile or a sheet of sticky notes. Measure one side, work out the area, then take its square root on a calculator.

**Worth keeping:** A square root is the side of a square, and a cube root is the edge of a cube.

## Where this goes next

- [The slide rule](./04-the-slide-rule.md)
- [The Pythagorean theorem](../07-geometry/04-pythagorean-theorem.md): now with sides that don't come out whole.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
