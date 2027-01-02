---
id: physics.land-it.predict-the-landing
title: "Predict the landing"
summary: "Turn a measured speed and a table height into the spot where the ball will land, with a doubt on it, and set the cup."
level: 3
tags: [physics, project, projectiles, falling, prediction]
track: physics
unit: land-it
prerequisites: [physics.motion.speeding-up, physics.motion.projectile-motion, physics.space-and-gravity.why-things-fall, physics.land-it.measure-the-launch]
sims: [table-launch]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - find how long a fall from a known height takes
> - predict where a ball leaving a table sideways will land
> - say how far off the prediction could be, before testing it

## From earlier lessons

- From [Speeding up: acceleration and the constant-acceleration equations](../01-motion/03-speeding-up.md), unit 2: at a steady acceleration, the speed grows by the same amount each second.
- From [Projectile motion: two motions at once](../01-motion/04-projectile-motion.md), unit 4: the sideways motion and the falling happen at the same time, and neither changes the other.
- From [Why things fall](../05-space-and-gravity/01-why-things-fall.md), unit 3: without air, all things speed up alike as they fall.
- From [Measure the launch](./01-measure-the-launch.md), unit 9: one reading can't tell you how far off it is; several can.

One ball is dropped as another rolls off the same table. Which lands first?

<details><summary>Answer</summary>

They land together.

</details>

## Start here

First, one from daily life. You roll a ball off a table slowly, then again faster. Which time does it land farther from the table?

<details><summary>Answer</summary>

The faster time. You already know this one.

</details>

You know the ball's speed as it leaves: 1.65 m/s, give or take 0.02. The table is 80 cm high.

You settled one thing in [Projectile motion](../01-motion/04-projectile-motion.md): a ball that rolls off a table and a ball dropped from its edge hit the floor together. Gravity pulls down, and only down, so the fall is a clock. It runs for the same time whatever the ball's speed, and that time is how long the ball has to travel sideways.

Here is a new question to settle before any arithmetic. You move the whole launch to a table twice as high. Does the ball land twice as far out?

Decide, and say why, before you read on.

## The common wrong idea

"Twice the height, twice the reach."

It feels right because twice the drop ought to take twice as long.

But a falling ball keeps gaining speed, so it covers the second half of a drop much faster than the first. Twice the height takes only about 1.4 times as long, and the reach grows by the same 1.4. To double the reach you would need a table four times as high. The rule below says exactly how the time goes with the height.

## The idea

**Down:** a thing dropped from rest falls a distance

$$\text{height} = \tfrac{1}{2} g t^2$$

where $g$ is 9.81 m/s² near the ground. You know the height and want the time, so turn it round:

$$t = \sqrt{\frac{2 \times \text{height}}{g}}$$

**Across:** nothing pushes the ball sideways once it leaves, so it keeps its speed.

$$\text{reach} = \text{speed} \times t$$

Two measurements go in: the speed, from your gate times, and the table's height, from a ruler. One number comes out: how far from the foot of the table to put the cup.

**How far off could it be?** The speed carries a doubt of about 1 part in 100. The reach is the speed times a fixed time, so the reach carries the same 1 part in 100. A ruler read to the nearest half centimeter on an 80 cm table adds less than that. So the prediction is good to roughly a centimeter, and the cup is 8 cm across. On paper, you should hit it.

## Play with it

[![Table launch simulation](../../../sims/table-launch/preview.png)](../../../sims/table-launch/index.html)

Open the sim: [Table launch](../../../sims/table-launch/index.html)

Your setup from the last lesson opens with it. Keep **Catch the ball at the edge** ticked.

1. Work out the fall time for your table, on paper.
2. Multiply by your speed. That is your predicted reach.
3. Slide **Cup's middle, from the table's edge** to your number. You can also tap the floor.
4. Change **Table height** to 60 cm and predict again. Did the reach shrink by a quarter, like the height? Why not?
5. Put the table back, set the cup on your first prediction, and press **Keep this experiment**. Don't let the ball fall yet.

This is a good page for the whiteboard: draw the table from the side, mark the speed along the top and the height down the side, and write each step beside the drawing.

## Worked example

Speed 1.65 m/s. Table 0.80 m.

1. $2 \times 0.80 = 1.60$
2. $1.60 / 9.81 \approx 0.163$
3. $t = \sqrt{0.163} \approx 0.404$ s
4. Reach $= 1.65 \times 0.404 \approx 0.667$ m

Put the cup's middle 66.7 cm from the foot of the table.

The doubt: 1 part in 100 of 66.7 cm is about 0.7 cm. So the claim is **66.7 ± 0.7 cm**, and it is made before the ball has ever fallen.

## Your turn (faded example)

Speed 1.17 m/s, from the 10 cm release. Table 0.80 m, so the fall time is the same 0.404 s.

1. Reach $= \square \times 0.404 \approx \square$ m
2. That is $\square$ cm from the foot of the table.

<details><summary>Answer</summary>

$1.17 \times 0.404 \approx 0.473$ m, which is 47.3 cm.

</details>

## Say why

Why do you need only the height and the launch speed to predict the landing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The height and gravity set how long the fall lasts.
- The sideways speed stays the same, so distance is that speed times the fall time.

</details>

## Practice

1. How long does a fall from 1.25 m take? Use $g = 9.81$ m/s².

<details><summary>Answer</summary>

$2 \times 1.25 = 2.50$, and $2.50 / 9.81 \approx 0.255$. The square root is about 0.505 s.

</details>

2. A ball leaves a 1.25 m shelf at 2.0 m/s. Where does it land?

<details><summary>Answer</summary>

$2.0 \times 0.505 \approx 1.01$ m from the foot of the shelf.

</details>

3. You raise a table to four times its height. What happens to the fall time, and to the reach?

<details><summary>Answer</summary>

Both double. The time goes with the square root of the height, and the square root of 4 is 2.

</details>

4. A friend says a heavier ball would land closer, because it falls faster. What would you test, and what would you expect?

<details><summary>Answer</summary>

Roll two solid balls of the same size, one steel and one wood, from the same height on the ramp. They leave at the same speed and take the same time to fall, so they land in the same place. Mass is in neither formula.

</details>

5. On the Moon, things fall with $g = 1.62$ m/s². The same ball leaves the same 0.80 m table at 1.65 m/s. How far does it go?

<details><summary>Answer</summary>

$1.60 / 1.62 \approx 0.988$, and the square root is about 0.994 s. Reach $= 1.65 \times 0.994 \approx 1.64$ m, about two and a half times as far. The ball would also come off the ramp slower there, which is a question for another day.

</details>

## Check yourself

1. What sets how long the ball is in the air?
2. What sets how far it travels in that time?
3. Why does the doubt in the speed pass straight into the reach?

<details><summary>Answer</summary>

1. The height of the table and the pull of gravity, and nothing else.
2. Its sideways speed, which doesn't change during the fall.
3. The reach is the speed times a fixed time, so a speed 1 part in 100 too big gives a reach 1 part in 100 too big.

</details>

## Try it outside the lesson

**Keep this:** Write in your notebook, as one sentence with numbers in it: "I predict the ball lands ___ cm from the foot of the table, give or take ___ cm." Sign it. In the next lesson the catch comes off.

**One thing to do today:** before you roll a ball off a low table, point to where you think it will land, then roll it, compare, and pick it up.

**Worth keeping:** the height sets how long the fall lasts, and the speed sets how far the ball gets in that time.

## Where this goes next

- [Test it, and say how sure](./03-test-it.md)
- [Projectile motion](../01-motion/04-projectile-motion.md), for launches that aren't level

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
