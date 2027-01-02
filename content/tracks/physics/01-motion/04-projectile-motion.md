---
id: physics.motion.projectile-motion
title: "Projectile motion: two motions at once"
summary: "Split a launch into independent horizontal and vertical motions and solve for time, range and height."
level: 2
tags: [physics, kinematics, vectors, two-dimensions]
track: physics
unit: motion
prerequisites: [physics.motion.speeding-up, physics.two-directions.splitting-an-arrow]
sims: [projectile-motion]
sources:
  - { title: "OpenStax College Physics 2e, 3.4 Projectile Motion", url: "https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "PhET Projectile Motion (for comparison)", url: "https://phet.colorado.edu/en/simulations/projectile-motion", license: "CC-BY-4.0", use: reference }
audience: ["middle school learners comfortable with trigonometry", "high school learners"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - split a launch velocity into horizontal and vertical components
> - explain why the horizontal velocity stays constant (with no air resistance)
> - find time of flight, maximum height and range

## Start here

You roll a ball off the edge of a table. Does it drop straight down, or does it keep moving forward while it falls?

<details><summary>Answer</summary>

It keeps moving forward while it falls, so it lands away from the table. You already know this one from anything you have knocked off a table.

</details>

You drop one coin and flick another off the edge of a table at the same moment. Which one hits the floor first?

## The common wrong idea

"The flicked coin is moving faster, so it stays up longer" (or "lands sooner").

It feels right because the flicked coin travels farther, so it seems to need a different time.

They land together. Falling is a vertical motion. How fast you are going sideways does not change how fast you fall. The reason is that gravity pulls only downward. Nothing pushes sideways, so the sideways speed stays as it was. The downward pull, and so the downward acceleration, is the same however fast the thing is moving sideways. That one fact is the whole lesson.

## The idea

Treat the flight as **two separate one-dimensional problems** that share the same clock:

| | horizontal ($x$) | vertical ($y$) |
|---|---|---|
| start velocity | $v_0\cos\theta$ | $v_0\sin\theta$ |
| acceleration | $0$ | $-g$ |
| so | $x = v_0\cos\theta \medspace t$ | $y = h + v_0\sin\theta\medspace t - \tfrac12 g t^2$ |

Useful results for a launch from ground level, landing at the same height:

$$t_\text{flight} = \frac{2v_0\sin\theta}{g} \qquad H_\text{max} = \frac{(v_0\sin\theta)^2}{2g} \qquad R = \frac{v_0^2\sin 2\theta}{g}$$

Here $\sin 2\theta$ means the sine of twice the launch angle. $\theta$ is the launch angle above level, and $h$ is the height you launch from.

Don't memorize those three. Derive them once from the table above, and you'll be able to rebuild them whenever you need them.

## Play with it

[![Projectile motion simulation](../../../sims/projectile-motion/preview.png)](../../../sims/projectile-motion/index.html)

Open the sim: [Projectile motion](../../../sims/projectile-motion/index.html)

Try this:
1. Launch at 45°. Watch the blue $v_x$ arrow the whole way. Does it ever change length?
2. Press **Try: 30° vs 60°**. Why do they land in the same place? Use $\sin 2\theta$ to explain.
3. Turn air drag up to about 0.1 and launch again with **Keep earlier paths** on. What happens to the range, and to the shape of the way down?
4. Set launch height to 10 m. Is 45° still the angle that goes furthest? Try 35° and 40°.

## Worked example

A ball is kicked at $20\text{ m/s}$ at $30°$ above flat ground. Find its range.

1. Split the launch velocity, so each direction can be solved alone (cosine for along, sine for up): $v_x = 20\cos 30° \approx 17.3\text{ m/s}$, $v_y = 20\sin 30° = 10\text{ m/s}$.
2. Vertical problem for the time: it lands when $y = 0$, so $0 = 10t - 4.9t^2$. One answer is $t = 0$, the kick itself. For the landing, divide by $t$: $0 = 10 - 4.9t \Rightarrow t = 10/4.9 \approx 2.04\text{ s}$.
3. Horizontal problem for the distance: $x = 17.3 \times 2.04 \approx 35.3\text{ m}$.
4. Check with the sim: speed 20, angle 30, height 0.

## Your turn (faded example)

A stone is thrown horizontally at $8\text{ m/s}$ off a $20\text{ m}$ cliff. How far from the base does it land?

1. Vertical: thrown level, so it starts with $v_y = 0$ and only has to fall $20\text{ m}$: $20 = \tfrac12 (9.8) t^2 \Rightarrow t = \square$
2. Horizontal: $x = 8t = \square$

<details><summary>Answer</summary>

$t = \sqrt{40/9.8} \approx 2.02\text{ s}$, so $x \approx 16.2\text{ m}$.

</details>

## Practice

1. On the Moon ($g = 1.6\text{ m/s}^2$) you throw a ball at $10\text{ m/s}$ and $45°$. Compare its range with the same throw on Earth.

<details><summary>Answer</summary>

Range scales as $1/g$. Earth: $100/9.8 \approx 10.2\text{ m}$. Moon: $100/1.6 = 62.5\text{ m}$, about 6 times further.

</details>

2. What is the velocity of a projectile at the very top of its path?

<details><summary>Answer</summary>

Purely horizontal: $v_0\cos\theta$. The vertical part is zero at that instant, but the acceleration is still $g$ downward.

</details>

## Check yourself

1. Which component of velocity stays constant, and why?
2. What decides how long a projectile is in the air?
3. Which other launch angle gives the same range on flat ground as 20°?

<details><summary>Answer</summary>

1. The horizontal component stays constant because there is no horizontal acceleration in the model. Gravity acts vertically.
2. The vertical motion decides the time in the air. The projectile lands when its vertical position returns to the ground.
3. The other angle is 70°. Complementary launch angles have the same value of $\sin 2\theta$ and range.

</details>

## Try it outside the lesson

**One thing to do today:** roll a coin off a table twice, once slowly and once fast, and mark where each lands.

**Worth keeping:** the sideways motion and the falling happen at the same time, and neither one changes the other.

## Where this goes next

- [Relative velocity: crossing a river](./05-relative-velocity.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
