---
id: physics.energy.balance-point
title: "The balance point: where the weight acts"
summary: "Find the one point where a loaded plank balances, work it out before you look, and find it by hanging for any flat shape."
level: 2
tags: [physics, turning, balance, center-of-mass]
track: physics
unit: energy
prerequisites: [physics.energy.levers, physics.pushes-and-pulls.force-mass-acceleration]
sims: [balance-point]
sources: []
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - say what a center of mass is
> - work out where a loaded plank balances
> - find the center of mass of a flat shape with a string and a weight

## From earlier lessons

- From [Levers and simple machines](./03-levers.md), unit 6: force times distance from the pivot decides it.
- From [Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3: weight is the force of gravity on a mass, and on Earth weight = mass × 9.8, in newtons.

10 N sits 3 m from a pivot. What force 1 m out on the other side balances it?

<details><summary>Answer</summary>

30 N.

</details>

## Start here

First, one from daily life. To balance a ruler flat on one finger, do you put your finger near one end or near the middle?

<details><summary>Answer</summary>

Near the middle. You already know this one.

</details>

A broom balances on one finger, but not at its middle. Slide your finger toward the brush end and it settles. If you sawed the broom in two at that spot, would the two pieces weigh the same?

## The common wrong idea

"The balance point is where half the weight is on each side."

It feels right because a seesaw with two equal children balances at its middle.

In [Levers](./03-levers.md) a small force far from the pivot held a big force close to it. Balance is about turning effect, which is force × distance, so a little weight far out matches a lot of weight close in. The brush piece of the broom is shorter and heavier. The handle piece is longer and lighter.

## The idea

Every bit of an object has weight. Together those weights turn the object exactly as if all of it sat at one point. That point is the **center of mass**. It is also called the balance point, or the center of gravity.

- Hold the object up under its center of mass and it balances.
- Hold it up anywhere else and it turns, with the center of mass going down.

The reason is the lever rule. Held right under that point, the weight on one side has the same turning effect as the weight on the other. Held anywhere else, the weight acts at a distance from your support, so it has a turning effect.

For things in a row, the center of mass is an average of where they sit, with each one counted as many times as its kilograms:

$$\text{center of mass} = \frac{m_1 x_1 + m_2 x_2 + \dots}{m_1 + m_2 + \dots}$$

Each $x$ is a mark on a ruler laid along the row. An even plank counts as one thing sitting at its own middle. The average works because it is the one mark where the turning effects on both sides cancel.

The center of mass doesn't have to be inside the material. A ring's is in the hole. Its material is spread evenly all around that point.

## Play with it

[![Balance point simulation](../../../sims/balance-point/preview.png)](../../../sims/balance-point/index.html)

Open the sim: [Balance point](../../../sims/balance-point/index.html?mode=plank)

Try this:
1. The plank is 200 cm long and has a mass of 2 kg. Set **Block A mass** and **Block B mass** to 0. The bare plank balances at 100 cm. Move **Pivot stands at** to 60 cm. Which end drops? The readout says 7.8 N m, which is the plank's whole weight, 19.6 N, acting 0.4 m from the pivot.
2. Put the pivot back at 100 cm. Set block A to 4 kg at 20 cm and block B to 2 kg at 160 cm. The left end drops. Move only the pivot until the plank balances. Where is it?
3. Press **Show the balance point**. Does the mark sit where your pivot is? Read the two turning effects.
4. Press the button again to hide the balance point. Take block B off (0 kg) and set block A to 6 kg at 60 cm. Work out the balance point on paper first, then check.
5. Set block A to 2 kg at 0 cm and block B to 6 kg at 200 cm. Predict, then check.

At home, cut an odd shape from stiff card. Pin it loosely near one edge so it swings freely, and hang a string with a washer on it from the same pin. Draw along the string. Do it again from another spot on the edge. The center of mass is where the lines cross: try balancing the shape there on a pencil's flat end. It works because a hanging object always settles with its center of mass straight under the pin. There the weight pulls straight through the line to the pin, so it has no turning effect.

## Worked example

The 2 kg plank carries 5 kg at the 30 cm mark and 3 kg at the 190 cm mark. Where does it balance?

1. List each thing and its mark: 2 kg at 100, 5 kg at 30, 3 kg at 190.
2. Mass × mark, added up: $2 \times 100 + 5 \times 30 + 3 \times 190 = 200 + 150 + 570 = 920$.
3. Total mass: $2 + 5 + 3 = 10$ kg.
4. Center of mass: $920 / 10 = 92$ cm.

Check with turning effects about 92 cm, in kg × cm since every weight has the same 9.8 in it. Left side: $5 \times 62 = 310$. Right side: $2 \times 8 + 3 \times 98 = 16 + 294 = 310$. They match.

## Your turn (faded example)

The same plank carries 1 kg at the 10 cm mark and 5 kg at the 150 cm mark.

1. Mass × mark, added up: $2 \times 100 + 1 \times 10 + 5 \times 150 = \square$
2. Total mass: $\square$ kg
3. Center of mass: $\square$ cm

<details><summary>Answer</summary>

$200 + 10 + 750 = 960$, the total is 8 kg, and $960 / 8 = 120$ cm. It is toward the heavy block, as it should be.

</details>

## Say why

Why can two sides with unequal weights balance? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- What must match is the turning effect, weight times distance from the support.
- A little weight far out matches more weight close in.

</details>

## Practice

1. A hammer balances on a finger near its head, not at the middle of its length. Why?

<details><summary>Answer</summary>

Most of its mass is in the head, so the center of mass is close to the head. The long, light handle on the other side has less weight, but it acts farther out.

</details>

2. A 1 kg ball and a 3 kg ball are fixed to the ends of a very light rod 80 cm long. How far from the 3 kg ball does the rod balance?

<details><summary>Answer</summary>

Measure from the 3 kg ball: $(3 \times 0 + 1 \times 80) / 4 = 20$ cm. Check: $3 \times 20 = 60$ and $1 \times 60 = 60$.

</details>

3. Where is the center of mass of an empty picture frame?

<details><summary>Answer</summary>

In the middle of the opening, where there is no frame at all. A center of mass can be in empty space.

</details>

4. You hang a card shape from a pin and it settles. Where is its center of mass, compared with the pin?

<details><summary>Answer</summary>

Somewhere on the line straight down from the pin. Hanging it from a second point gives a second line, and the two cross at the center of mass.

</details>

## Check yourself

1. What is a center of mass?
2. A plank carries a heavy block at one end. Is its balance point at the middle, toward the block, or away from it?
3. Why doesn't a balance point split the weight in half?

<details><summary>Answer</summary>

1. The one point where all of an object's weight seems to act.
2. Toward the block.
3. Balance needs equal turning effects, and turning effect is force × distance. Less weight farther out matches more weight close in.

</details>

## Try it outside the lesson

**One thing to do today:** over a table, balance a wooden spoon on one finger and notice which end the balance point is closer to.

**Worth keeping:** things balance when the support is under the center of mass, even if the two sides weigh different amounts.

## Where this goes next

- [Will it tip?](./06-will-it-tip.md), where the center of mass decides whether something stays standing

## Sources and credits

The plank, the numbers and the problems are original. The plank in the simulation is stiff and even, and its blocks sit at one mark each. See [Credits](../../../credits.md).
