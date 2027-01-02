---
id: physics.waves-and-sound.why-a-swing-keeps-time
title: "Why a swing keeps time: springs and pendulums"
summary: "Time a mass bouncing on a spring, find what sets its period, and use the rules for a spring and for a pendulum."
level: 3
tags: [physics, vibrations, period, springs, pendulum]
track: physics
unit: waves-and-sound
prerequisites: [physics.waves-and-sound.vibrations, physics.pushes-and-pulls.springs, physics.pushes-and-pulls.force-mass-acceleration]
sims: [spring-swing, pendulum]
sources:
  - { title: "OpenStax College Physics 2e, 16.4 The Simple Pendulum", url: "https://openstax.org/books/college-physics-2e/pages/16-4-the-simple-pendulum", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what makes a bouncing mass or a swinging pendulum come back, again and again
> - predict how the period of a mass on a spring changes with its mass and the spring's stiffness
> - work out the period of a pendulum from its length

## From earlier lessons

- From [Vibrations: back and forth, on time](./01-vibrations.md), unit 7: a pull back to the middle plus overshooting makes a vibration, and a heavy pendulum swings in the same time as a light one.
- From [Springs and the spring scale](../02-pushes-and-pulls/05-springs.md), unit 3: a spring's force = stiffness × stretch.
- From [Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3: net force = mass × acceleration, so $a = F \div m$.

Before you go on: a spring is stretched twice as far. What happens to its pull, and to the acceleration of the mass it pulls?

<details><summary>Answer</summary>

Both double. Twice the stretch is twice the force, and the same mass under twice the force has twice the acceleration. If that was new, open the second and third lessons above, then come back.

</details>

## Start here

First, one from daily life. You stretch a rubber band a little, then gently stretch it farther. When does it pull back harder?

<details><summary>Answer</summary>

When it is stretched farther. You already know this one.

</details>

Hang a mass on a spring, pull it down, and let go. It bounces. Swap it for a mass four times as heavy on the same spring. Does it bounce in the same time, a longer time, or a shorter time?

Write down your guess, and one sentence saying why.

## The common wrong idea

"Mass never changes how long a swing takes. The pendulum proved it."

It feels right because the pendulum result is so surprising that it sticks.

But it is a fact about pendulums. It does not hold for everything that swings. On a spring, four times the mass takes twice as long for each bounce. The reason the pendulum escapes is worth knowing, and it comes below.

## The idea

**A pull back toward the middle.** A mass hanging still on a spring is at its **rest place**. Move it away, up or down, and the spring pulls it back toward that place. The farther you move it, the harder the pull back. The spring still pulls up at the rest place, just enough to hold the weight, so the **net** force there is zero. Away from it, the net force is stiffness × the distance from the rest place, by the [spring rule](../02-pushes-and-pulls/05-springs.md).

**It overshoots.** Let go, and the pull speeds the mass up toward the rest place. When it gets there the net force is zero, but the mass is moving fast, so it carries on through. Now the pull points the other way and slows it, stops it, and brings it back. Nothing rubs much, so it repeats.

**Why the size of the bounce doesn't matter.** Pull the mass twice as far and the spring pulls back twice as hard at every matching point along the way. By $a = F \div m$ the acceleration doubles too. So it has twice as far to go and moves twice as fast, and the time is the same. That is what makes a spring a timekeeper: big bounces and small ones take the same time.

**What does matter.** Two things set the period $T$:

- More **mass** under the same force has less acceleration, by $a = F \div m$, so the bounce is slower.
- A **stiffer** spring gives more force on the same mass, so more acceleration and a quicker bounce.

$$T = 2\pi\sqrt{\frac{m}{k}}$$

Here $m$ is the mass in kilograms and $k$ is the stiffness in newtons for each meter of stretch. (A spring of 0.2 N/cm is 20 N/m.) Why a square root? Four times the mass means a quarter of the acceleration. From rest, distance = ½ × acceleration × time², so to cover the same distance with a quarter of the acceleration takes **twice** the time. Four times the mass doubles the period, and four times the stiffness halves it. (The $2\pi$ comes from the exact shape of the motion, and it takes more mathematics than this to show it.)

**The pendulum.** A pendulum's pull back comes from gravity, not a spring. Twice the mass means twice the pull, and $F \div m$ comes out the same. So the mass drops out:

$$T = 2\pi\sqrt{\frac{L}{g}}$$

$L$ is the length in meters and $g$ is 9.8 N/kg on Earth. The longer the string, the farther there is to go at the same acceleration, which is why $L$ is on top. A spring's pull doesn't grow with the mass hung on it, so nothing cancels, and the mass stays in its rule.

The pendulum rule holds for small swings. In [How sure are you?](../06-measuring/03-how-sure.md) you saw that wide swings run a little slow.

## Play with it

[![Spring swing simulation](../../../sims/spring-swing/preview.png)](../../../sims/spring-swing/index.html?mode=spring)

Open the sim: [A mass on a spring](../../../sims/spring-swing/index.html?mode=spring)

Try this:
1. Press **Let go** and watch the readout "Whole bounces finished". When it reaches 10, read "The 10th bounce ended at". What is one period? Then press **Show the period** to check.
2. Press the first button again to hold the mass, and press the second to hide the period, so you can predict before you check. Set **Pulled down by** to 2 cm, then to 20 cm, timing 10 bounces each time. What changed on the chart, and what didn't?
3. Set **Mass** to 2.0 kg, four times what it was. Predict the period, then time it.
4. Put the mass back to 0.5 kg and set **Stiffness of the spring** to 80 N/m. Predict, then time it.
5. Find two different pairs of mass and stiffness that bounce once a second. What do the pairs have in common?

Then open the [Pendulum](../../../sims/pendulum/index.html), press **Everything**, set its string length to 1 m and its start angle to 10°, and time ten swings. Does the rule give the same?

At home, hang a bag from a few rubber bands looped together and put coins in it. Time 10 bounces with 5 coins and then with 20. Rubber bands are not perfect springs, so expect roughly double, not exactly.

## Worked example

A 0.5 kg mass hangs on a spring of stiffness 20 N/m. Find its period.

1. $m / k = 0.5 / 20 = 0.025$
2. $\sqrt{0.025} \approx 0.158$
3. $T = 2\pi \times 0.158 \approx 0.99$ s. Ten bounces take about 9.9 s.

Now a pendulum 1 m long.

4. $L / g = 1 / 9.8 \approx 0.102$
5. $\sqrt{0.102} \approx 0.319$
6. $T = 2\pi \times 0.319 \approx 2.01$ s. That is the 2 s pendulum from Vibrations.

## Your turn (faded example)

The mass is now 2 kg, on the same 20 N/m spring.

1. $m / k = 2 / 20 = \square$
2. $\sqrt{\square} \approx \square$
3. $T = 2\pi \times \square \approx \square$ s

<details><summary>Answer</summary>

$2 / 20 = 0.1$, and $\sqrt{0.1} \approx 0.316$, so $T \approx 1.99$ s. Four times the mass, twice the period.

</details>

## Say why

Four times the mass doubles the period of a spring but leaves a pendulum's alone. Explain the difference. Then compare.

<details><summary>Compare with a model answer</summary>

- At the same distance from its rest place, a spring gives the same net pull whatever the mass, so four times the mass has a quarter of the acceleration and takes twice as long.
- Gravity is what pulls a pendulum back, and it pulls four times as hard on four times the mass.
- So the pendulum's acceleration, and its period, stay the same.

</details>

Now a new case. You take a pendulum clock and a clock run by a mass on a spring to the Moon. Which still keeps good time, and why?

<details><summary>Answer</summary>

The spring clock. Its period depends on the mass and the stiffness, and neither changes on the Moon. The pendulum's pull back comes from gravity, which is about a sixth as strong there, so it swings more slowly and the clock runs slow.

</details>

## Practice

1. A mass on a spring bounces with a period of 0.6 s. You pull it twice as far before letting go. What is the period now?

<details><summary>Answer</summary>

Still 0.6 s. A bigger pull gives a bigger bounce in the same time.

</details>

2. A 0.4 kg mass bounces on a 10 N/m spring. Find the period.

<details><summary>Answer</summary>

$\sqrt{0.4 / 10} = \sqrt{0.04} = 0.2$, so $T = 2\pi \times 0.2 \approx 1.26$ s.

</details>

3. A pendulum is 0.25 m long. Find its period, and say how it compares with a 1 m pendulum.

<details><summary>Answer</summary>

$\sqrt{0.25 / 9.8} \approx 0.160$, so $T \approx 1.00$ s. A quarter of the length gives half the period.

</details>

4. An empty car bounces on its springs about once a second after a bump. With four passengers and luggage, does it bounce faster or slower? Why?

<details><summary>Answer</summary>

Slower. The springs are the same and the mass is greater, so the period is longer.

</details>

5. An astronaut in orbit can't stand on a scale, because nothing presses down. How could a spring and a stopwatch still find the astronaut's mass?

<details><summary>Answer</summary>

Fix the astronaut to a spring of known stiffness and time the bounce. The period depends on mass and stiffness, not on weight, so it works where a scale doesn't. Space stations carry a device that does exactly this.

</details>

## Check yourself

1. What brings a bouncing mass back toward its rest place?
2. What two things set the period of a mass on a spring?
3. Why does mass drop out of the pendulum's rule but not the spring's?

<details><summary>Answer</summary>

1. The spring's pull, which always points toward the rest place and grows with distance from it.
2. The mass and the spring's stiffness.
3. Gravity pulls harder on a heavier bob by exactly as much as the bob is harder to move, so the two cancel. A spring pulls the same whatever is hung on it.

</details>

## Try it outside the lesson

**One thing to do today:** let a sock with a second sock stuffed in its toe dangle from your fingers, and count whether ten small swings and ten wider swings take about the same time.

**Worth keeping:** for a mass on a spring, more mass means a slower bounce and a stiffer spring means a faster one.

## Where this goes next

- [Making notes](./02-making-notes.md), where strings and bottles turn out to be springs too
- [Resonance: pushing in time](./06-resonance.md), where small pushes at the right rate build a big swing

## Sources and credits

The simulation, the numbers and the problems are original. The listed source is a good place to read more. The spring in the simulation has no mass of its own and nothing rubs, so its bounce never dies away. See [Credits](../../../credits.md).
