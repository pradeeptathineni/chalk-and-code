---
id: physics.motion.speeding-up
title: "Speeding up: acceleration and the constant-acceleration equations"
summary: "Treat acceleration as the rate of change of velocity, read it from graphs, and use the four kinematic equations."
level: 2
tags: [physics, kinematics, graphs, equations]
track: physics
unit: motion
prerequisites: [physics.motion.how-fast]
sims: [motion-graphs]
sources:
  - { title: "OpenStax College Physics 2e, 2.5 Motion Equations for Constant Acceleration in One Dimension", url: "https://openstax.org/books/college-physics-2e/pages/2-5-motion-equations-for-constant-acceleration-in-one-dimension", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["middle school learners comfortable with algebra", "high school learners"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - say what acceleration measures, including when it is negative
> - read acceleration as the slope of a velocity–time graph, and displacement as the area under it
> - choose and use the right constant-acceleration equation

## Start here

A bus pulls away from a stop and you feel pressed back into your seat. Is the bus's speed staying the same or changing?

<details><summary>Answer</summary>

Changing. It was stopped and now it is getting faster. You already know this one: you can feel it.

</details>

A ball thrown straight up stops for an instant at the top. At that instant, is its acceleration zero?

Hold that thought. Most people say yes. The sim below is going to argue with them.

## The common wrong idea

"Zero velocity means zero acceleration," and its cousin, "negative acceleration means slowing down."

They feel right because a parked car has neither speed nor acceleration, and "negative" sounds like "less".

Acceleration is about how velocity is **changing**, not what it is right now. At the top of the throw the velocity is zero, but it is changing from up to down, so the acceleration is still $9.8\text{ m/s}^2$ downward. And negative acceleration only means slowing down if the velocity is positive.

## The idea

**Acceleration** is how fast the velocity changes:

$$a = \frac{\Delta v}{\Delta t}$$

Its unit is meters per second, per second, written $\text{m/s}^2$. Read $a = 2\text{ m/s}^2$ as "the velocity grows by 2 m/s every second". Starting from rest:

| time (s) | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| velocity (m/s) | 0 | 2 | 4 | 6 | 8 |

Acceleration has a sign, as velocity does. When the two signs match, the object speeds up. When they differ, it slows down. A cart with $v = -4\text{ m/s}$ and $a = +1.5\text{ m/s}^2$ is moving in the negative direction and slowing.

**The velocity graph holds everything.** With constant acceleration, the $v$–$t$ graph is a straight line that starts at $v_0$, the velocity at time zero.

- Its **slope** is the acceleration. After a time $t$ the velocity has changed by $at$, so $v = v_0 + at$.
- The **area** under it is the displacement. The shape under the line is a trapezoid with sides $v_0$ and $v$ and width $t$, so $\Delta x = \tfrac12 (v_0 + v)\thinspace t$. In words: the average of the first and last velocity, times the time. It works because each thin strip under the line is a velocity times a short time, which is the distance covered in that time.

The other two equations are those two put together. Write $v_0 + at$ in place of $v$ in the area, and $v$ drops out: $\Delta x = v_0 t + \tfrac12 a t^2$. Write $(v - v_0)/a$ in place of $t$, and the time drops out: $v^2 = v_0^2 + 2a\thinspace \Delta x$.

So there are four equations, and each one leaves out one quantity. Pick the one that leaves out what you neither know nor want:

| Equation | Leaves out |
|---|---|
| $v = v_0 + at$ | $\Delta x$ |
| $\Delta x = v_0 t + \tfrac12 a t^2$ | $v$ |
| $v^2 = v_0^2 + 2a\thinspace \Delta x$ | $t$ |
| $\Delta x = \tfrac12 (v_0 + v)\thinspace t$ | $a$ |

They hold only while $a$ stays constant.

On the position graph, steepness is velocity. With constant, non-zero acceleration the steepness changes steadily, so the $x$–$t$ graph is a curve called a **parabola**.

## Play with it

[![Motion graphs simulation](../../../sims/motion-graphs/preview.png)](../../../sims/motion-graphs/index.html)

Open the sim: [Motion graphs](../../../sims/motion-graphs/index.html)

Try this:
1. Press **Numbers**, then **Try: turn around** ($v_0 = 5$, $a = -2$), then **Go**. Pause when the velocity graph crosses zero. Look at the acceleration graph at that moment. Is it zero?
2. Set $v_0 = -4$ and $a = +1.5$. Is the cart speeding up or slowing down at first? Does the sign of $a$ alone tell you?
3. Watch the position graph curve. Where is it steepest? Check that against the velocity graph at the same time.
4. Press **3** and use the push buttons. Can you turn the cart around without letting go of one button?

## Worked example

A car at $15\text{ m/s}$ brakes at $3\text{ m/s}^2$. How far does it travel before stopping?

1. Knowns: $v_0 = 15$, $v = 0$, $a = -3$ (taking the direction of travel as positive). Unknown: $\Delta x$. We don't know or need $t$.
2. The equation that leaves out $t$: $v^2 = v_0^2 + 2a\thinspace \Delta x$.
3. $0 = 225 + 2(-3)\Delta x \Rightarrow \Delta x = 225 / 6 = 37.5\text{ m}$.

## Your turn (faded example)

A skateboarder starts from rest and accelerates at $2\text{ m/s}^2$ for $4\text{ s}$. How far do they go?

1. Knowns: $v_0 = 0$, $a = 2$, $t = 4$. Unknown: $\Delta x$. Leaves out $v$, so use $\Delta x = v_0 t + \tfrac12 a t^2$.
2. $\Delta x = 0 + \tfrac12 (2)(4)^2 = \square$

<details><summary>Answer</summary>

$16\text{ m}$.

</details>

## Practice

1. A ball is thrown straight up at $12\text{ m/s}$. How high does it go? (Use $g = 9.8\text{ m/s}^2$.)

<details><summary>Answer</summary>

At the top $v = 0$. With up positive, $a = -9.8$. $0 = 144 - 19.6\thinspace \Delta x \Rightarrow \Delta x \approx 7.3\text{ m}$.

</details>

2. A velocity graph is a straight line from $(0\text{ s}, 2\text{ m/s})$ to $(6\text{ s}, 14\text{ m/s})$. Find the acceleration and the displacement.

<details><summary>Answer</summary>

Slope: $(14-2)/6 = 2\text{ m/s}^2$. Area (a trapezoid): $\tfrac12(2+14)(6) = 48\text{ m}$.

</details>

## Check yourself

1. At the top of a vertical throw, what are the velocity and the acceleration?
2. Which kinematic equation would you use if the problem never mentions time?
3. What does the area under a velocity–time graph represent?

<details><summary>Answer</summary>

1. At the top, velocity is zero and acceleration is downward at about $9.8\text{ m/s}^2$. Gravity still acts there.
2. Use $v^2=v_0^2+2a\Delta x$. It relates the known velocities and acceleration without time.
3. It represents displacement. The signed area adds velocity over each time interval.

</details>

## Try it outside the lesson

**One thing to do today:** on your next ride as a passenger, notice when you are pushed back, pushed forward, or not at all, and say whether the speed is rising, falling, or steady.

**Worth keeping:** acceleration is how fast velocity changes, not how fast something is going.

## Where this goes next

- [Frame by frame: measuring motion from a picture](./06-frame-by-frame.md), where you measure an acceleration yourself
- [Projectile motion](./04-projectile-motion.md), after the forces unit

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
