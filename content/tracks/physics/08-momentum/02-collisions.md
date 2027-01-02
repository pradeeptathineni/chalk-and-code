---
id: physics.momentum.collisions
title: "Collisions: what is kept"
summary: "Run a dozen collisions, find the one number none of them changes, and use it to predict the next."
level: 3
tags: [physics, momentum, collisions, conservation, rockets]
track: physics
unit: momentum
prerequisites: [physics.momentum.momentum, physics.pushes-and-pulls.forces-in-pairs]
sims: [collision-track]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - predict the result of a collision from the total momentum before it
> - say what is kept in every collision and what is kept only in some
> - explain a rocket, a recoil, and a push-off with the same idea

## From earlier lessons

- From [Momentum: hard to stop](./01-momentum.md), unit 5: momentum is mass times velocity, and force × time is the change in momentum.
- From [Pushing back: forces come in pairs](../02-pushes-and-pulls/04-forces-in-pairs.md), unit 3: forces come in pairs that are equal and opposite and act on two different things.

A 3 kg cart moves at 2 m/s. What is its momentum?

<details><summary>Answer</summary>

6 kg m/s, in the direction it moves.

</details>

## Start here

First, one from daily life. A rolling toy car bumps into one that is standing still. What usually happens to the one that was still?

<details><summary>Answer</summary>

It starts to move. You already know this one.

</details>

This lesson starts with an experiment, and you are not told what to look for.

[![Collision track simulation](../../../sims/collision-track/preview.png)](../../../sims/collision-track/index.html)

Open the sim: [Collision track](../../../sims/collision-track/index.html)

Draw a table in your notebook with these columns: bumpers, mass of A, mass of B, total momentum before, total momentum after, motion energy before, motion energy after.

Motion energy is what a thing has from moving: ½ × mass × speed², in joules. The next unit explains it. Here you only need to work it out.

Run at least eight collisions and fill in a row for each. Make them as different as you can: heavy into light, light into heavy, head-on, one cart chasing the other, **Springy**, **Half springy**, **Sticky**.

Then look down your columns. Is anything the same in every row? Is anything the same in some rows and not in others?

Don't read on until you have a claim.

## The common wrong idea

"In a crash, momentum gets used up."

It feels right because things stop after they crash.

But look at your table. Momentum left one cart only by arriving in the other. The total didn't shrink once, in any run, with any bumper. What does get used up in a crash is motion *energy*, which goes into heat, noise, and bent metal. The two are different quantities with different rules.

## The idea

**The total momentum of two things that push only on each other never changes.** Add the two momentums before, with their signs. Add them after. The sums match.

This is called the **conservation of momentum**, and you just found it yourself.

**Why it must be so.** While the carts touch, A pushes B and B pushes A. You know from [Forces come in pairs](../02-pushes-and-pulls/04-forces-in-pairs.md) that those two forces are equal and opposite, and they last exactly as long as each other. Force times time is change in momentum. So B gains exactly what A loses. Nothing about the bumpers enters that argument, which is why the bumpers don't matter.

**Energy is another story.** Motion energy is kept only when the bumpers are perfectly springy. Sticky pads keep the least of it. The lost part hasn't vanished: it has become heat, sound, and dents. A springy bumper squashes and then pushes all the way back out, returning the energy it took. A sticky pad doesn't spring back. Even so, stuck carts must keep moving if the total momentum isn't zero, so some motion energy remains.

| | Total momentum | Total motion energy |
|---|---|---|
| Springy | kept | kept |
| Half springy | kept | some lost |
| Sticky | kept | most lost that can be |

**Starting from nothing.** If two things at rest push each other apart, the total was zero and must stay zero. They leave in opposite directions with equal and opposite momentums. The lighter one gets the bigger speed. That is a rifle's recoil, a skater pushing off a wall, and a rocket: the rocket throws gas backward, so the rocket goes forward. It needs nothing to push against but its own exhaust.

## Play with it

Back in the [Collision track](../../../sims/collision-track/index.html):

1. Make both carts 1 kg with **Springy** bumpers, A at 2 m/s and B at rest. Predict first. Then run it. Where have you seen this, with steel balls hanging in a row?
2. Make B 3 kg. Predict which way A goes afterwards.
3. Choose **Sprung apart**. Make A 1 kg and B 3 kg. Which leaves faster, and by how many times? Check the arrow for Both.
4. Choose **Sticky**. Use the rule to predict the final speed for A at 3 kg and 1 m/s into B at 1 kg and at rest, *before* running it. How close were you?

A two-row sketch on the whiteboard helps here: carts with arrows before, carts with arrows after, and the sum written under each row.

## Worked example

A 2 kg cart rolling right at 1.5 m/s meets a 1 kg cart rolling left at 1 m/s. They stick.

1. Momentum before: $2 \times 1.5 = 3$ and $1 \times (-1) = -1$. Total: $+2$ kg·m/s.
2. After, one lump of 3 kg carries all of it: $3 \times v = 2$.
3. $v = 2 / 3 \approx 0.67$ m/s, to the right.

Now the energy, using $\tfrac{1}{2} m v^2$.

1. Before: $\tfrac{1}{2} \times 2 \times 1.5^2 = 2.25$ J and $\tfrac{1}{2} \times 1 \times 1^2 = 0.5$ J. Total: 2.75 J.
2. After: $\tfrac{1}{2} \times 3 \times 0.67^2 \approx 0.67$ J.
3. About 2.08 J became heat, sound, and bent pads. Momentum was kept. Three quarters of the motion energy was not.

## Your turn (faded example)

A 3 kg cart at 1 m/s runs into a 1 kg cart at rest. They stick.

1. Momentum before: $3 \times 1 + 1 \times 0 = \square$ kg·m/s
2. Mass after: $\square$ kg
3. $v = \square / \square = \square$ m/s

<details><summary>Answer</summary>

The momentum is 3 kg·m/s and the mass after is 4 kg, so $v = 3 / 4 = 0.75$ m/s.

</details>

## Say why

Why does one cart gain exactly what the other loses? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The two push each other equally hard, in opposite directions.
- The pushes last the same time, so force times time is the same size for both.

</details>

## Practice

1. A 50 kg skater at rest on ice throws a 5 kg ball forward at 4 m/s. What happens to the skater?

<details><summary>Answer</summary>

The total was zero. The ball takes $5 \times 4 = 20$ kg·m/s forward, so the skater gets 20 kg·m/s backward: $20 / 50 = 0.4$ m/s backward.

</details>

2. A 1 kg cart at 2 m/s hits a 3 kg cart at rest, with springy bumpers. Afterwards the 3 kg cart moves at 1 m/s. What is the 1 kg cart doing?

<details><summary>Answer</summary>

Total before: 2 kg·m/s. The big cart has $3 \times 1 = 3$. So the small cart has $2 - 3 = -1$ kg·m/s: it bounces back at 1 m/s.

</details>

3. Check that the collision in question 2 kept its motion energy.

<details><summary>Answer</summary>

Before: $\tfrac{1}{2} \times 1 \times 2^2 = 2$ J. After: $\tfrac{1}{2} \times 1 \times 1^2 + \tfrac{1}{2} \times 3 \times 1^2 = 0.5 + 1.5 = 2$ J. Kept, as springy bumpers do.

</details>

4. Two identical cars crash head-on at the same speed and lock together. Where do they end up moving, and where did all the motion energy go?

<details><summary>Answer</summary>

Nowhere: the total momentum was zero, so the wreck is at rest. All of the motion energy went into crumpling, heat, and sound, which is why head-on crashes are so destructive.

</details>

5. An astronaut drifts 10 m from the ship, at rest, holding a wrench. How can they get back?

<details><summary>Answer</summary>

Throw the wrench directly away from the ship. The astronaut gets an equal and opposite momentum toward it. The harder the throw, the faster the trip.

</details>

## Check yourself

1. What is kept in every collision?
2. What is kept only when the bumpers are perfectly springy?
3. Why does the lighter of two things pushed apart leave faster?

<details><summary>Answer</summary>

1. The total momentum.
2. The total motion energy.
3. They get equal and opposite momentums, and for the same momentum, less mass means more speed.

</details>

## Try it outside the lesson

**Keep this:** Keep your table of eight collisions in your notebook, with your claim written under it in your own words. It is a discovery, and it is the same one Newton's generation made with pendulums and clay balls.

**One thing to do today:** on a table, slide one coin into another that is sitting still and watch what each one does afterward.

**Worth keeping:** in a collision, what one thing loses in momentum the other gains.

## Where this goes next

- [Energy changing form](../03-energy/01-kinds-and-changes.md), for where the lost motion energy goes
- [Orbits: falling and missing](../05-space-and-gravity/02-orbits.md), reached by rockets that work this way

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
