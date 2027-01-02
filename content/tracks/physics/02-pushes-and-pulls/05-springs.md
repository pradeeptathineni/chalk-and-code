---
id: physics.pushes-and-pulls.springs
title: "Springs and the spring scale"
summary: "Hang known weights on a spring, find the rule it follows, and use the spring to weigh things nobody has weighed for you."
level: 2
tags: [physics, forces, springs, Hooke's law, spring scale, measurement]
track: physics
unit: pushes-and-pulls
prerequisites: [physics.pushes-and-pulls.forces-and-balance]
sims: [spring-scale]
sources: []
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - find a spring's constant from a few measurements
> - use a spring to measure a force you don't know
> - say why a spring scale reads weight, and what happens past a spring's limit

## From earlier lessons

- From [Pushes, pulls and balance](./01-forces-and-balance.md), unit 3: forces that balance leave the motion as it was, and a net force changes it.

A bag hangs still from a hook. What do you know about the forces on it?

<details><summary>Answer</summary>

They balance: the hook pulls up as hard as gravity pulls down.

</details>

## Start here

First, one from daily life. You hang one bag of apples from a stretchy cord, then hang a second bag with it. Does the cord stretch more or less?

<details><summary>Answer</summary>

More. You already know this one.

</details>

So far a force has been an arrow with a number of newtons beside it. Where does the number come from? Somebody has to measure it.

A spring is 12 cm long with nothing on it. You hang a 2 N weight on it and it becomes 16 cm long.

How long will it be with 4 N on it? Write down your answer.

## The common wrong idea

"Twice the weight makes the spring twice as long."

It seems fair: double one thing, double the other.

That gives 32 cm, and the real spring shows 20 cm. The spring's whole length doesn't double. Its **stretch** does: the extra length beyond where it started. Here 2 N stretched it by 4 cm, so 4 N stretches it by 8 cm, and $12 + 8 = 20$ cm. Always measure from where the pointer sits with nothing hanging.

## The idea

**The stretch of a spring is proportional to the force pulling on it.** Twice the force, twice the stretch. Three times the force, three times the stretch. This is **Hooke's law**, after Robert Hooke, who published it in 1678.

$$\text{force} = k \times \text{stretch}$$

The number $k$ is the **spring constant**. It says how stiff the spring is: how many newtons it takes for each centimeter of stretch. A soft spring might have $k = 0.1$ N/cm. A car's spring has hundreds.

Find $k$ once, by hanging a weight you know:

$$k = \frac{\text{force}}{\text{stretch}}$$

After that the spring is a measuring tool. Read a stretch, multiply by $k$, and you have a force. That is all a **spring scale** is: a spring, a pointer, and a strip marked in newtons by somebody who did this job at the factory. Luggage scales and kitchen scales work this way.

**Why the load hangs still.** Two forces act on it. Gravity pulls it down with its weight. The spring pulls it up. It hangs still, so they balance, as in [Pushes, pulls and balance](./01-forces-and-balance.md). The spring's pull equals the weight, which is why reading the spring tells you the weight.

**Weights for testing.** Weight = mass × 9.8 N for each kilogram, so each 100 g, which is 0.1 kg, weighs 0.98 N. So a 200 g brass mass pulls with 1.96 N.

**A spring scale reads weight.** It answers to the pull, wherever it is. Take the same brass to the Moon, where gravity pulls about a sixth as hard, and the spring stretches about a sixth as far. The brass hasn't changed. Its weight has.

**Every spring has a limit.** Pull too hard and the coils open for good. The rule stops working and the spring never goes back. A scale is only good up to the largest number on it.

## Play with it

[![Spring scale simulation](../../../sims/spring-scale/preview.png)](../../../sims/spring-scale/index.html)

Open the sim: [Spring scale](../../../sims/spring-scale/index.html)

1. Spring A opens with 100 g of brass on it. Read the stretch. Press **Put this reading on the graph**.
2. Raise **Brass on the hook** to 200 g. Before you look, predict the stretch. Put it on the graph. Do the same for 300 g. What shape do your points make?
3. Work out $k$ for spring A from any one reading: force divided by stretch, in newtons per centimeter. Check that another reading gives the same $k$.
4. Choose **A stone**. Nobody has told you its weight. Read the stretch and work it out. Then tick **Show the object's weight** to check, and untick it again.
5. Choose **Spring B** and go back to **Brass masses**. Find its $k$. Which spring is stiffer? Which would you pick to weigh something light, and why?
6. Weigh **An apple** and **A mug** on the spring you prefer.
7. Go back to spring A with 100 g of brass and tick **On the Moon**. What happened to the stretch? What happened to the mass?
8. Untick it. On spring A, keep adding brass past 400 g. What does the sim tell you, and what does the new point do on the graph?

## Worked example

A spring is 12 cm long. With 2 N hanging on it, it is 16 cm long. How long is it with 5 N?

1. Stretch with 2 N: $16 - 12 = 4$ cm.
2. Spring constant: $k = 2 \div 4 = 0.5$ N/cm.
3. Stretch with 5 N: $5 \div 0.5 = 10$ cm.
4. Length: $12 + 10 = 22$ cm.

The length did not go up two and a half times. The stretch did: from 4 cm to 10 cm.

## Your turn (faded example)

A 3 N weight stretches a spring by 7.5 cm. A lunch box then stretches it by 5 cm. What does the lunch box weigh?

1. $k = 3 \div 7.5 = \square$ N/cm
2. Weight of the lunch box: $\square \times 5 = \square$ N

<details><summary>Answer</summary>

$k = 0.4$ N/cm, so the lunch box weighs $0.4 \times 5 = 2$ N.

</details>

## Say why

Why can a stretched spring tell you what something weighs? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- When the load hangs still, the spring pulls up as hard as the weight pulls down.
- The stretch grows in step with the force, so the stretch shows that force.

</details>

## Practice

1. A spring has $k = 2$ N/cm. How far does 9 N stretch it?

<details><summary>Answer</summary>

$9 \div 2 = 4.5$ cm.

</details>

2. A spring stretches 3 cm under 1.2 N. What force stretches it 8 cm?

<details><summary>Answer</summary>

$k = 1.2 \div 3 = 0.4$ N/cm. Force: $0.4 \times 8 = 3.2$ N.

</details>

3. Two springs are tested, and force is plotted upward against stretch. One line is steeper than the other. Which spring is stiffer?

<details><summary>Answer</summary>

The steeper one. It needs more force for each centimeter, and the slope of that graph is $k$.

</details>

4. A 0.5 kg bag hangs on a spring with $k = 0.7$ N/cm. How far does it stretch on Earth, where the bag weighs 4.9 N? How far on the Moon, where it weighs 0.8 N?

<details><summary>Answer</summary>

Earth: $4.9 \div 0.7 = 7$ cm. Moon: $0.8 \div 0.7 \approx 1.1$ cm. The bag is still 0.5 kg in both places.

</details>

5. A spring scale is marked up to 5 N. Somebody hangs a bag on it and the pointer goes past the end of the marks. What can they say about the bag, and what should they worry about?

<details><summary>Answer</summary>

Only that it weighs more than 5 N. Past its limit the spring no longer follows the rule, and it may be stretched for good, so its later readings can't be trusted either.

</details>

6. One spring stretches 6 cm under a load. Two springs just like it are hung side by side and share the same load. How far does each stretch?

<details><summary>Answer</summary>

3 cm. Each spring carries half the load, so each has half the stretch. Together they act like one spring twice as stiff.

</details>

## Check yourself

1. What is proportional to the force on a spring: its length or its stretch?
2. What does the spring constant tell you?
3. Why does a spring scale read less on the Moon?

<details><summary>Answer</summary>

1. Its stretch.
2. How many newtons it takes to stretch the spring by one unit of length: how stiff it is.
3. It measures the pull of gravity on the load, and the Moon pulls less. The mass is the same.

</details>

## Try it outside the lesson

**Keep this:** Draw your graph for spring A in your notebook, with your value of $k$ beside it and the weight you found for the stone. You have made a measuring tool and checked it.

**One thing to do today:** find something with a spring in it, such as a clicking pen, press it gently and then a bit harder, and notice how far it moves each time.

**Worth keeping:** a spring's stretch or squeeze grows with the force, until it is pushed too far.

## Where this goes next

- [Friction: the grip between surfaces](./02-friction.md), a force you can now measure by pulling a block with a spring scale
- [Work and power](../03-energy/04-work-and-power.md), for the energy a stretched spring holds

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
