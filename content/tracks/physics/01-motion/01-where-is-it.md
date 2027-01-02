---
id: physics.motion.where-is-it
title: "Where is it? Position, distance and displacement"
summary: "Describe where something is and how far it moved, and tell distance and displacement apart."
level: 1
tags: [physics, kinematics, vectors]
track: physics
unit: motion
prerequisites: [math.negative-numbers.below-zero, math.negative-numbers.subtracting-negatives]
sims: [motion-graphs]
sources:
  - { title: "OpenStax College Physics 2e, 2.1 Displacement", url: "https://openstax.org/books/college-physics-2e/pages/2-1-displacement", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - say where something is using a number line, a zero point and a positive direction
> - work out displacement as "final minus initial"
> - explain why distance and displacement can be different numbers for the same trip

## From earlier lessons

- From [Below zero: temperature, debt and the number line](../../math/04-negative-numbers/01-below-zero.md), unit 5 of Math: zero is a chosen point, the sign says which side you are on, and $|-3| = 3$ is the distance from zero.
- From [Subtracting negative numbers](../../math/04-negative-numbers/03-subtracting-negatives.md), unit 5 of Math: subtracting a number does the same as adding its opposite.

What is 3 − (−1)?

<details><summary>Answer</summary>

4. Subtracting −1 is the same as adding 1.

</details>

## Start here

First, one from daily life. A friend asks where the shop is. You say it is 100 meters from the bus stop. What else do they need to know to find it?

<details><summary>Answer</summary>

Which way to go. You already know this one.

</details>

You walk 4 m to the fridge, then 4 m back to your desk. How far did you go?

There are two honest answers. You covered 8 m of floor. But you ended up exactly where you started, so in another sense you went nowhere. Physics keeps both answers and gives them different names.

## The common wrong idea

"Distance and displacement are the same thing with a fancier word."

It feels right because on a one-way walk the two numbers match.

They agree only when you move in one direction and never turn back. The moment you turn around, they split apart. Walk 4 m out and 4 m back: distance 8 m, displacement 0.

## The idea

**Position** needs three choices before it means anything:

1. a **zero point** (the origin),
2. a **positive direction**,
3. a **unit** (usually meters).

With those choices, position is just a number, $x$. A cart at $x = -3\text{ m}$ is 3 m on the negative side of the origin.

**Displacement** is the change in position:

$$\Delta x = x_\text{final} - x_\text{initial}$$

It has a sign. A positive displacement means you ended up further in the positive direction.

**Distance** is the total length of path you covered. It never goes negative, and it never goes down.

For the fridge trip, taking the desk as $x=0$ and the fridge direction as positive:

| | value |
|---|---|
| distance | $4 + 4 = 8\text{ m}$ |
| displacement | $0 - 0 = 0\text{ m}$ |

## Play with it

[![Motion graphs simulation](../../../sims/motion-graphs/preview.png)](../../../sims/motion-graphs/index.html)

Open the sim: [Motion graphs](../../../sims/motion-graphs/index.html)

Try this. The cart starts at $x = -6$ m.
1. Drag the cart to 5 m. Before you work it out: is the displacement positive or negative? Then find it.
2. Drag it back to 0 m. What is the displacement from where it started? What distance has it covered?
3. Drag it back to -6 m. One of the two numbers is now zero. Which one, and why?

<details><summary>Answer</summary>

First drag: positive, $5 - (-6) = +11$ m. Second: displacement $0 - (-6) = +6$ m, distance $11 + 5 = 16$ m. Third: displacement is zero, because the cart ended where it began. Distance is $16 + 6 = 22$ m, because it counts every leg.

</details>

## Worked example

A runner starts at $x = 2\text{ m}$, runs to $x = 10\text{ m}$, then jogs back to $x = 6\text{ m}$.

1. Displacement only cares about start and end: $\Delta x = 6 - 2 = +4\text{ m}$.
2. Distance adds up each leg: $|10 - 2| + |6 - 10| = 8 + 4 = 12\text{ m}$. The bars mean the size without the sign, so every leg counts as positive.
3. Sanity check: distance is bigger than the size of the displacement, which always happens when you turn around.

## Your turn (faded example)

A cat starts at $x = 5\text{ m}$, walks to $x = -1\text{ m}$, then to $x = 3\text{ m}$.

1. Displacement: $\Delta x = 3 - 5 = \square$
2. Distance: $|{-1} - 5| + |3 - (-1)| = \square$

<details><summary>Answer</summary>

Displacement is $-2\text{ m}$ (the cat ended 2 m on the negative side of where it started). Distance is $6 + 4 = 10\text{ m}$.

</details>

## Practice

1. An elevator goes from floor 3 up to floor 9, then down to floor 1. Each floor is 3 m. Find the distance and the displacement, taking up as positive.

<details><summary>Answer</summary>

Distance: $(6 + 8)\times 3 = 42\text{ m}$. Displacement: $(1 - 3)\times 3 = -6\text{ m}$, so 6 m down.

</details>

2. Can displacement ever be bigger than distance? Explain in one sentence.

<details><summary>Answer</summary>

No. The straight line from start to end is the shortest possible path, so the size of the displacement is at most the distance.

</details>

## Check yourself

1. What three choices do you need before a position means anything?
2. You walk 5 m east, then 2 m back west. East is positive. What are your distance and displacement?
3. Which one can be negative: distance or displacement?

<details><summary>Answer</summary>

1. Choose an origin, a direction that counts as positive, and a unit. Those choices define the coordinate.
2. Distance is 7 m, the whole path. Displacement is $+3$ m, because you end 3 m east of the start.
3. Displacement can be negative. Distance is the length of the path and cannot be negative.

</details>

## Try it outside the lesson

**One thing to do today:** tell someone where a thing is by naming a starting point, a direction, and a distance, such as three steps from the door toward the window.

**Worth keeping:** distance counts the whole path; displacement counts only the change from start to end.

## Where this goes next

- [How fast? Speed and velocity](./02-how-fast.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
