---
id: physics.motion.relative-velocity
title: "Relative velocity: crossing a river"
summary: "Add velocities as vectors and solve boat, plane and walkway problems."
level: 3
tags: [physics, kinematics, vectors, two-dimensions]
track: physics
unit: motion
prerequisites: [physics.motion.where-is-it, physics.motion.how-fast, physics.motion.projectile-motion]
sims: [river-crossing]
sources:
  - { title: "OpenStax College Physics 2e, 3.5 Addition of Velocities", url: "https://openstax.org/books/college-physics-2e/pages/3-5-addition-of-velocities", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["middle school learners comfortable with trigonometry", "high school learners"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - write a velocity "relative to" something, and add velocities as vectors (a vector is an arrow: a size with a direction)
> - find the fastest way across a river and the way that lands straight opposite
> - explain why those two are different headings

## From earlier lessons

- From [Where is it? Position, distance and displacement](./01-where-is-it.md), unit 2: the zero point is a choice you make.
- From [How fast? Speed, velocity and the slope of a position graph](./02-how-fast.md), unit 2: velocity is the change in position divided by the time it took, and its sign says which way.
- From [Projectile motion: two motions at once](./04-projectile-motion.md), unit 4: the sideways motion and the falling happen at the same time, and neither changes the other.

You walk 30 m east and then 10 m west. How far are you from where you started?

<details><summary>Answer</summary>

20 m east.

</details>

## Start here

You walk forward on a moving walkway at an airport. Do you pass the shops faster or slower than if you stood still on it?

<details><summary>Answer</summary>

Faster. Your walking adds to the walkway's motion. You already know this one.

</details>

You swim straight across a river, aiming at a tree on the far bank. The current pushes you as you swim. Do you reach the tree? If not, which way should you have aimed?

## The common wrong idea

"To land straight across, aim straight across."

It feels right because on dry ground you get to a spot by heading straight at it.

The water moves you whether you like it or not. Aiming straight across gives you the **quickest** crossing, but it lands you downstream. To land opposite you must aim partly **upstream**, which makes the crossing slower.

## The idea

**Every motion is measured relative to something.** "Relative to" and "with respect to" mean the same: measured from. Someone sitting on a train is still relative to the seat, and moving at 100 km/h relative to the ground. Both are true. Neither is the real one.

The thing you measure from is called a **reference frame**: a place you treat as standing still, with directions marked on it. The riverbank is one frame. A raft drifting with the current is another. Pick one, say which, and keep to it.

Directions need a frame too. Up means away from Earth's center, for the person standing there. That is why up in Spain and up in New Zealand are nearly opposite, as you saw in [Why things fall](../05-space-and-gravity/01-why-things-fall.md).

**Why velocities add.** Watch the boat for one second. Seen from the raft, it moves 4 m across the water. In the same second the water, and the raft with it, moves 3 m downstream past the bank. So seen from the bank the boat did both: 4 m across and 3 m down. Changes in position add, and a velocity is a change in position each second, so velocities add the same way.

Name both ends of each velocity, the thing that moves and the frame it is measured from:

$$\vec v_\text{boat, ground} = \vec v_\text{boat, water} + \vec v_\text{water, ground}$$

The inner labels "chain" (water … water), which is a handy check that you have set it up right.

For a river of width $w$, current $u$, and a boat speed $v$ through the water at heading $\theta$ from straight across (negative = upstream):

- across-river speed: $v\cos\theta$, so crossing time $t = \dfrac{w}{v\cos\theta}$
- downstream speed: $u + v\sin\theta$, so drift $= (u + v\sin\theta)\thinspace t$

**Fastest crossing:** $\theta = 0$, because that makes $\cos\theta$ as big as possible.
**Land opposite:** make the downstream speed zero, $\sin\theta = -u/v$. This is only possible if $v > u$.

To get the angle back from its sine, use the calculator's **inverse sine** key, marked $\sin^{-1}$. It answers the question "which angle has this sine?" For example, $\sin 30° = 0.5$, so $\sin^{-1}(0.5) = 30°$.

## Play with it

[![River crossing simulation](../../../sims/river-crossing/preview.png)](../../../sims/river-crossing/index.html)

Open the sim: [River crossing](../../../sims/river-crossing/index.html)

Try this:
1. Heading 0°, current 2 m/s. Note the time to cross. Now change the current to 5 m/s. Did the crossing time change? Why not?
2. Try to land on the green marker by changing only the heading. Then press **Show me: land opposite** and compare.
3. Set the current faster than the boat. Can you land opposite at all? What heading minimizes the drift?

## Worked example

A boat moves at $5\text{ m/s}$ through the water across a $60\text{ m}$ river flowing at $3\text{ m/s}$. It wants to land straight opposite.

1. Downstream speed must be zero: $3 + 5\sin\theta = 0 \Rightarrow \sin\theta = -0.6 \Rightarrow \theta \approx -36.9°$ (36.9° upstream).
2. Across speed: $5\cos(36.9°) = 4\text{ m/s}$. (A 3-4-5 triangle.)
3. Time: $60 / 4 = 15\text{ s}$. Compare with $60/5 = 12\text{ s}$ if it aimed straight across and accepted the drift.

## Your turn (faded example)

Same boat and river, but now the current is $4\text{ m/s}$. The boat wants to land straight opposite.

1. Downstream speed must be zero: $4 + 5\sin\theta = 0 \Rightarrow \sin\theta = -0.8$
2. Across speed: $5\cos\theta = \square$
3. Time: $60 / \square = \square$

<details><summary>Answer</summary>

$\theta \approx -53.1°$ (53.1° upstream), so the across speed is $3\text{ m/s}$ (a 3-4-5 triangle). The time is $60 / 3 = 20\text{ s}$.

</details>

## Say why

Why does a boat's speed need the words "relative to" something? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its velocity through the water and its velocity over the ground are different.
- The water's own velocity over the ground is the difference between them.

</details>

## Practice

1. A plane flies at $200\text{ km/h}$ through the air, heading due north. A wind blows at $50\text{ km/h}$ due east. What is its velocity over the ground?

<details><summary>Answer</summary>

$\sqrt{200^2 + 50^2} \approx 206\text{ km/h}$, at $\tan^{-1}(50/200) \approx 14°$ east of north. The calculator's $\tan^{-1}$ key turns the ratio of the two parts, up over across, back into an angle.

</details>

2. You walk at $1.5\text{ m/s}$ on an airport walkway moving at $1\text{ m/s}$. How fast are you moving relative to the floor if you walk with it? Against it?

<details><summary>Answer</summary>

$2.5\text{ m/s}$ with it. Against it, $1.5 - 1 = 0.5\text{ m/s}$ in the direction you are walking.

</details>

## Check yourself

1. Write the velocity-addition equation with all the "relative to" labels.
2. Which heading gives the fastest crossing?
3. When is landing straight opposite impossible?

<details><summary>Answer</summary>

1. $\vec v_{A/C}=\vec v_{A/B}+\vec v_{B/C}$. The middle reference frame matches, so the velocities add.
2. Aim straight across for the fastest crossing. Any upstream angle reduces the across-river component of the boat’s speed.
3. Landing straight opposite is impossible when the current is at least as fast as the boat’s speed across the water. The boat cannot cancel the full downstream current.

</details>

## Try it outside the lesson

**One thing to do today:** as a passenger in a car, watch a car in the next lane going the same way, and say whether it is faster or slower than yours from how it seems to move.

**Worth keeping:** a velocity always means relative to something, so name what.

## Where this goes next

- [Going in circles](../07-two-directions/02-going-in-circles.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
