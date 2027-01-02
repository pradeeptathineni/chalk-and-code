---
id: physics.energy.roller-coasters
title: "Roller coasters: height and speed"
summary: "Build the rules for height energy and motion energy from work and F = ma, then predict how fast a cart goes and which hills it can climb."
level: 2
tags: [physics, energy, motion]
track: physics
unit: energy
prerequisites: [physics.energy.kinds-and-changes, physics.energy.work-and-power, physics.pushes-and-pulls.force-mass-acceleration, physics.motion.speeding-up]
sims: [energy-coaster]
sources:
  - { title: "OpenStax College Physics 2e, 7.2 Kinetic Energy and the Work-Energy Theorem", url: "https://openstax.org/books/college-physics-2e/pages/7-2-kinetic-energy-and-the-work-energy-theorem", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 7.3 Gravitational Potential Energy", url: "https://openstax.org/books/college-physics-2e/pages/7-3-gravitational-potential-energy", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say where the rules for height energy and motion energy come from
> - predict how fast a cart goes, and whether it can get over a hill
> - explain why the cart's mass doesn't change its speed

## From earlier lessons

- From [Energy changing form](./01-kinds-and-changes.md), unit 6: energy changes form or moves, and the total stays the same.
- From [Work and power](./04-work-and-power.md), unit 6: work = force × distance moved along the force, and it is the energy handed over, in joules.
- From [Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3: net force = mass × acceleration. Weight is mass × 9.8 newtons for each kilogram.
- From [Speeding up: acceleration and the constant-acceleration equations](../01-motion/03-speeding-up.md), unit 2: starting from rest, $v^2 = 2 \times a \times \text{distance}$.

Before you go on: a cart weighs 980 N. How much work does it take to raise it 6 m?

<details><summary>Answer</summary>

$980 \times 6 = 5880$ J, by any route. If that was new, open the second lesson above, then come back.

</details>

## Start here

First, one from daily life. You let a swing go from one side without pushing. Does it come up higher on the other side than where you started?

<details><summary>Answer</summary>

No. You already know this one. A coaster cart follows the same rule.

</details>

A coaster with no motor after the first hill has to get over every later hill. Which should be the tallest hill, and why?

## The common wrong idea

"A heavier cart goes much faster down the hill."

It feels right because gravity does pull harder on a heavier cart.

You have met this mistake before, in [Why things fall](../05-space-and-gravity/01-why-things-fall.md). The heavier cart is pulled harder, and it also has more mass to get moving. Watch for the moment below when the mass drops out.

## The idea

**Energy of height.** To haul a cart up, the motor does work: its weight times the height. The weight is $mg$, where $m$ is the mass in kilograms and $g$ is 9.8 N for each kilogram. Going up a slope takes a smaller force over a longer distance, and the work comes out the same. So at a height of $h$ meters above the lowest point, the cart holds

$$E_\text{height} = mgh$$

**Energy of motion.** How many joules does a moving cart hold? As many as it took to get it moving. Push a cart from rest with a net force $F$ over a distance $d$:

1. The work done on it is $F \times d$.
2. The force is $F = ma$, so the work is $m \times a \times d$.
3. Starting from rest, $v^2 = 2ad$, so $a \times d = \tfrac12 v^2$.
4. Put that in: the work is $m \times \tfrac12 v^2$.

$$E_\text{motion} = \tfrac12 mv^2$$

Here $v$ is the speed in meters per second. The force and the distance have both dropped out. A short hard push and a long gentle one that reach the same speed hand over the same energy. The speed is squared, so going twice as fast takes **four** times the energy.

**Put them together.** Take a track with no friction, and no air. Two forces act on the cart: its weight, and the push of the track. Without friction a surface can only push straight out from itself, at right angles to the way the cart moves. The cart moves no distance along that push, so the track does no work. Nothing takes energy away and nothing adds any. So whatever height energy the cart loses becomes motion energy. Starting from rest, after a drop of $h$:

$$mgh = \tfrac12 mv^2$$

There is an $m$ on both sides. Divide both by it:

$$v^2 = 2gh$$

To get $v$, find the number that gives this when multiplied by itself: its square root, the √ key on a calculator. If $v^2 = 16$, then $v = 4$.

Read what that says.

- **Mass is gone.** A cart with twice the mass holds twice the height energy, and it takes twice the energy to reach any speed. So both carts arrive equally fast. This is the same reason that everything falls alike.
- **Only the drop counts.** A steep track and a gentle one of the same height give the same speed at the bottom.
- **Twice the drop isn't twice the speed.** It is twice the **energy**, and so twice $v^2$. The speed is only about 1.4 times as great. Twice the speed needs four times the drop.

**How high can it climb?** On a slope too tall to cross, the cart slows, stops for an instant, and rolls back. At that instant all its energy is height again. The total hasn't changed, so it is at the height it started from, and it can never be higher.

**Friction** acts backward along the track, so it does take energy from the cart. That energy becomes heat in the wheels, the track, and the air. The total is still the same, but less is left for height and motion, so the cart can't get back to its starting height, and the longer it rolls, the lower the hills it can cross.

## Play with it

[![Roller coaster energy simulation](../../../sims/energy-coaster/preview.png)](../../../sims/energy-coaster/index.html)

Open the sim: [Roller coaster energy](../../../sims/energy-coaster/index.html) and press **Everything**.

1. Release from 6 m with a 4 m hill and no friction. Where is the bar for motion energy tallest? Say why from the drop.
2. Use $v^2 = 2gh$ to predict the speed at the lowest point, 0.5 m up. Then release, pause it there, and read **Speed**.
3. Predict first: with **Mass of the car and riders** at 400 kg in place of 100, will it be faster, slower, or the same? Release again. Which readings did change?
4. Raise the middle hill to 7 m. Predict where the cart turns back, then release.
5. Set friction to 0.05. Before you release, say which bar must grow. Where does the cart rest, and what do the bars add up to?

At home, curve a strip of card or a length of foam pipe insulation cut in half, and roll a marble. It will be slower than $v^2 = 2gh$ says, because some of its energy goes into spinning. The height rule still holds: it never climbs above its start. Keep marbles away from small children, who can choke on them.

## Worked example

A 100 kg cart starts at rest at 6 m. The track bottom is at 0.5 m. No friction. How fast is it at the bottom?

1. It drops $6 - 0.5 = 5.5$ m.
2. Height energy released: $100 \times 9.8 \times 5.5 = 5{,}390$ J.
3. All of it becomes motion energy: $\tfrac12 \times 100 \times v^2 = 5{,}390$.
4. Divide both sides by 50: $v^2 = 107.8$, so $v \approx 10.4$ m/s.
5. Check it with the short rule: $v^2 = 2 \times 9.8 \times 5.5 = 107.8$. The 100 kg was never needed.

## Your turn (faded example)

The same cart reaches the top of the 4 m hill.

1. Drop from the start: $6 - 4 = \square$ m
2. Motion energy: $100 \times 9.8 \times \square = \square$ J
3. Speed: $\tfrac12 \times 100 \times v^2 = \square$, so $v^2 = \square$ and $v \approx \square$ m/s

<details><summary>Answer</summary>

2 m, then $100 \times 9.8 \times 2 = 1{,}960$ J. From $50v^2 = 1{,}960$ we get $v^2 = 39.2$ and $v \approx 6.3$ m/s.

</details>

## Say why

Two carts start from rest at the top of the same hill, with no friction. One is empty and the other is full and has twice the mass. Explain why they reach the bottom at the same speed, even though one has twice the energy. Then compare.

<details><summary>Compare with a model answer</summary>

- The full cart has twice the mass, so it loses twice the height energy, $mgh$.
- It also needs twice the energy to reach any given speed, $\tfrac12 mv^2$.
- So the mass cancels, and the speed depends only on the drop and on gravity.

</details>

Now a new case. A coaster is built on the Moon, where there is no air and $g$ is 1.6 in place of 9.8. A cart drops 5 m from rest with no friction. How fast is it going? Does it still climb back to its starting height?

<details><summary>Answer</summary>

$v^2 = 2 \times 1.6 \times 5 = 16$, so $v = 4$ m/s. On Earth the same drop gives about 9.9 m/s. It still climbs back to the starting height: gravity took part in both directions, so weaker gravity means less speed gained and less speed needed.

</details>

## Practice

1. Where on a frictionless track is a cart fastest?

<details><summary>Answer</summary>

At the lowest point, where the most height energy has turned into motion energy.

</details>

2. How much height energy does a 2 kg bag have on a shelf 1.5 m above the floor?

<details><summary>Answer</summary>

$2 \times 9.8 \times 1.5 = 29.4$ J, measured from the floor.

</details>

3. A sled starts from rest 5 m up a smooth hill. How fast is it at the bottom?

<details><summary>Answer</summary>

The mass cancels: $\tfrac12 v^2 = 9.8 \times 5 = 49$, so $v^2 = 98$ and $v \approx 9.9$ m/s.

</details>

4. A swing is pulled back to 1 m above its lowest point and let go. A friend stands where the other side would reach 1.3 m. Can the swing get there on its own?

<details><summary>Answer</summary>

No. Without a push it has only the energy of the 1 m start, and air and the pivot take a little. It rises to slightly less than 1 m. Still, never stand in a swing's path, because a push changes that.

</details>

## Check yourself

1. Where is motion energy greatest on a coaster?
2. Without friction, how high can a cart climb?
3. What does friction do to the energy?
4. Why does the mass of the cart drop out?

<details><summary>Answer</summary>

1. At the lowest point.
2. As high as where it started from rest.
3. It turns some into heat. The total is unchanged, but less is left for height and motion.
4. Height energy and motion energy both contain the mass once, so it cancels.

</details>

## Try it outside the lesson

**One thing to do today:** on stairs, notice that you could give back only the height you have climbed. That stored height is what a coaster spends.

**Worth keeping:** height energy lost becomes motion energy, so the speed depends on the drop and not on the mass.

## Where this goes next

- [Levers and simple machines](./03-levers.md)
- [Motors and generators](../../invisible-world/02-magnets-and-electricity/03-motors-and-generators.md), where motion energy becomes electrical

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. The listed sources are good places to read more. See [Credits](../../../credits.md) for licenses.
